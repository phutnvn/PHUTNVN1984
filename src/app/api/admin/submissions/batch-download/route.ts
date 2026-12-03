import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import JSZip from "jszip";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await req.json();
    const { submissionIds, assignmentId } = body;

    const where: any = {};
    if (Array.isArray(submissionIds) && submissionIds.length > 0) {
      where.id = { in: submissionIds };
    } else if (assignmentId && assignmentId !== "all") {
      where.assignmentId = assignmentId;
    } else {
      return NextResponse.json(
        { error: "Vui lòng chọn ít nhất một bài nộp hoặc chọn bài tập để tải về." },
        { status: 400 }
      );
    }

    const submissions = await prisma.submission.findMany({
      where,
      include: {
        assignment: {
          include: { course: true },
        },
      },
    });

    if (submissions.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy bài nộp nào." }, { status: 404 });
    }

    const zip = new JSZip();

    for (const sub of submissions) {
      let fileData: Buffer | null = null;
      const fullPath = path.resolve(sub.filePath);

      if (fs.existsSync(fullPath)) {
        fileData = fs.readFileSync(fullPath);
      } else if (sub.fileData) {
        fileData = Buffer.from(sub.fileData);
      }

      if (fileData) {
        const safeStudentName = sub.studentName
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-zA-Z0-9]/g, "_");
        const safeOriginalName = sub.fileOriginalName.replace(/[^\w\d_.-]/g, "_");
        const zipEntryName = `${sub.studentId}_${safeStudentName}_${sub.receiptCode}_${safeOriginalName}`;

        zip.file(zipEntryName, fileData);
      }
    }

    let manifestText = `DANH SÁCH BÀI NỘP - XUẤT LÚC: ${new Date().toLocaleString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
    })}\r\n`;
    manifestText += `STT,Mã Biên Nhận,Lần Nộp,MSSV,Họ và Tên,Lớp,Học Phần,Bài Tập,Thời Gian Nộp,Trạng Thái,Điểm Số\r\n`;

    submissions.forEach((s, idx) => {
      const timeStr = new Date(s.submittedAt).toLocaleString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
      });
      manifestText += `${idx + 1},${s.receiptCode},${s.attemptNumber},${s.studentId},"${s.studentName}",${s.studentClass},${s.assignment.course.code},"${s.assignment.title}","${timeStr}",${s.isLate ? "Nộp muộn" : "Đúng hạn"},${s.score ?? "Chưa chấm"}\r\n`;
    });

    zip.file("00_DANH_SACH_BAI_NOP.csv", "\ufeff" + manifestText);

    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "EXPORT",
      entityType: "SUBMISSION",
      details: `Tải hàng loạt ${submissions.length} bài nộp dạng ZIP`,
    });

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Disposition": `attachment; filename="BaiNop_SinhVien_${Date.now()}.zip"`,
        "Content-Type": "application/zip",
        "Content-Length": zipBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Batch download error:", error);
    return NextResponse.json({ error: "Lỗi nén hàng loạt bài tập." }, { status: 500 });
  }
}
