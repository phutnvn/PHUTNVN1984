import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateReceiptCode } from "@/lib/utils";
import {
  isDangerousFileExtension,
  isValidEmail,
  sanitizeText,
} from "@/lib/validation";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const DEFAULT_MAX_MB = 50;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const studentName = sanitizeText(formData.get("studentName"), 120);
    const studentId = sanitizeText(formData.get("studentId"), 40).toUpperCase();
    const studentClass = sanitizeText(formData.get("studentClass"), 60);
    const studentEmail = sanitizeText(formData.get("studentEmail"), 160).toLowerCase();
    const assignmentId = sanitizeText(formData.get("assignmentId"), 80);
    const notes = sanitizeText(formData.get("notes"), 2000);
    const file = formData.get("file") as File | null;

    // 1. Validate required fields
    if (!studentName || !studentId || !studentClass || !studentEmail || !assignmentId || !file) {
      return NextResponse.json(
        { error: "Vui lòng điền đầy đủ các thông tin bắt buộc và đính kèm tệp bài làm." },
        { status: 400 }
      );
    }

    if (!isValidEmail(studentEmail)) {
      return NextResponse.json(
        { error: "Địa chỉ email sinh viên không hợp lệ." },
        { status: 400 }
      );
    }

    if (file.size <= 0) {
      return NextResponse.json(
        { error: "Tệp đính kèm bị rỗng (0 bytes). Vui lòng kiểm tra lại tệp bài làm." },
        { status: 400 }
      );
    }

    // 2. Find assignment
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: { course: true },
    });

    if (!assignment) {
      return NextResponse.json(
        { error: "Không tìm thấy bài tập được chỉ định hoặc bài tập đã bị xóa." },
        { status: 404 }
      );
    }

    if (assignment.status === "CLOSED") {
      return NextResponse.json(
        { error: "Bài tập này đã đóng và không còn nhận bài nộp." },
        { status: 400 }
      );
    }

    const serverNow = new Date();
    if (assignment.openAt && serverNow < new Date(assignment.openAt)) {
      return NextResponse.json(
        { error: "Bài tập này chưa đến thời gian mở nhận bài." },
        { status: 400 }
      );
    }

    // 3. Validate file size
    const maxMb = assignment.maxFileSizeMb || DEFAULT_MAX_MB;
    const maxBytes = maxMb * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: `Dung lượng tệp vượt quá giới hạn cho phép (${maxMb} MB). Tệp của bạn là ${(
            file.size /
            (1024 * 1024)
          ).toFixed(2)} MB.`,
        },
        { status: 400 }
      );
    }

    // 4. Validate file extension & block dangerous executables
    const originalName = path.basename(file.name || "submission");
    const fileExt = originalName.includes(".")
      ? originalName.split(".").pop()?.toUpperCase() || ""
      : "";

    if (!fileExt || isDangerousFileExtension(fileExt)) {
      return NextResponse.json(
        {
          error: "Định dạng tệp không an toàn hoặc thiếu phần mở rộng hợp lệ.",
        },
        { status: 400 }
      );
    }

    const acceptedExtensions = assignment.acceptedFormats
      .split(",")
      .map((ext) => ext.trim().toUpperCase().replace(/^\./, ""))
      .filter(Boolean);

    if (acceptedExtensions.length > 0 && !acceptedExtensions.includes(fileExt)) {
      return NextResponse.json(
        {
          error: `Định dạng tệp .${fileExt.toLowerCase()} không được chấp nhận. Các định dạng hợp lệ: ${assignment.acceptedFormats}`,
        },
        { status: 400 }
      );
    }

    // 5. Check deadline & attempt history
    const isLate = serverNow > new Date(assignment.deadline);
    const previousAttemptsCount = await prisma.submission.count({
      where: {
        assignmentId,
        studentId: { equals: studentId, mode: "insensitive" },
      },
    });
    const attemptNumber = previousAttemptsCount + 1;

    // 6. Save file securely (support both serverless /tmp and local storage)
    const storageDir = path.resolve(
      process.env.STORAGE_DIR && process.env.STORAGE_DIR.startsWith("/tmp")
        ? process.env.STORAGE_DIR
        : process.platform === "win32"
        ? path.resolve(process.cwd(), "private_storage/submissions")
        : "/tmp/submissions"
    );

    const receiptCode = generateReceiptCode();
    const sanitizedExt = `.${fileExt.toLowerCase()}`;
    const sanitizedBase = studentId.replace(/[^a-zA-Z0-9]/g, "");
    const uniqueFileName = `${receiptCode}_${sanitizedBase}_${Date.now()}${sanitizedExt}`;
    const destinationPath = path.join(storageDir, uniqueFileName);

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    try {
      if (!fs.existsSync(storageDir)) {
        fs.mkdirSync(storageDir, { recursive: true });
      }
      fs.writeFileSync(destinationPath, buffer);
    } catch (fsErr) {
      console.warn("Filesystem write skipped (handled via database persistence):", fsErr);
    }

    // 7. Record in database with fileData binary backup for 100% cloud persistence
    const submission = await prisma.submission.create({
      data: {
        receiptCode,
        studentName,
        studentId,
        studentClass,
        studentEmail,
        assignmentId,
        attemptNumber,
        fileName: uniqueFileName,
        fileOriginalName: originalName,
        filePath: destinationPath,
        fileData: buffer,
        fileSize: file.size,
        mimeType: file.type || "application/octet-stream",
        notes: notes || null,
        submittedAt: serverNow,
        isLate,
        gradingStatus: "PENDING",
      },
      include: {
        assignment: {
          include: {
            course: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: isLate
        ? `Đã nộp bài thành công lần ${attemptNumber} (Ghi nhận nộp muộn sau hạn chót).`
        : `Đã nộp bài thành công đúng hạn (Lần nộp #${attemptNumber})!`,
      receipt: {
        submissionId: submission.id,
        receiptCode: submission.receiptCode,
        studentName: submission.studentName,
        studentId: submission.studentId,
        studentClass: submission.studentClass,
        attemptNumber: submission.attemptNumber,
        assignmentTitle: submission.assignment.title,
        courseName: `${submission.assignment.course.code} - ${submission.assignment.course.name}`,
        fileName: submission.fileOriginalName,
        fileSize: submission.fileSize,
        submittedAt: submission.submittedAt,
        deadline: submission.assignment.deadline,
        isLate: submission.isLate,
      },
    });
  } catch (error) {
    console.error("Submission error:", error);
    return NextResponse.json(
      { error: "Đã xảy ra lỗi trong quá trình tải lên hoặc xử lý bài nộp. Vui lòng thử lại sau." },
      { status: 500 }
    );
  }
}
