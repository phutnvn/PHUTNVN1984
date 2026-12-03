import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUserFromRequest } from "@/lib/auth";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const submissionId = params.id;
    const { searchParams } = new URL(req.url);
    const receiptCodeParam = searchParams.get("receiptCode")?.trim().toUpperCase();
    const studentIdParam = searchParams.get("studentId")?.trim().toUpperCase();

    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: { assignment: true },
    });

    if (!submission) {
      return NextResponse.json({ error: "Không tìm thấy bài nộp." }, { status: 404 });
    }

    // Check authorization:
    // 1. Either user is an authenticated lecturer / admin
    const session = await getSessionUserFromRequest(req);
    const isLecturer =
      !!session &&
      (session.role?.toUpperCase() === "LECTURER" || session.role?.toUpperCase() === "ADMIN");

    // 2. Or requester provides BOTH matching receiptCode AND studentId
    const isOwner =
      !!receiptCodeParam &&
      !!studentIdParam &&
      receiptCodeParam === submission.receiptCode.toUpperCase() &&
      studentIdParam === submission.studentId.toUpperCase();

    if (!isLecturer && !isOwner) {
      return NextResponse.json(
        { error: "Truy cập bị từ chối. Bạn không có quyền tải tệp này." },
        { status: 403 }
      );
    }

    let fileBuffer: Buffer | null = null;
    const filePath = path.resolve(submission.filePath);

    if (fs.existsSync(filePath)) {
      fileBuffer = fs.readFileSync(filePath);
    } else if (submission.fileData) {
      fileBuffer = Buffer.from(submission.fileData);
    }

    if (!fileBuffer) {
      return NextResponse.json(
        { error: "Tệp tin không tồn tại trên hệ thống lưu trữ hoặc đã bị di chuyển." },
        { status: 404 }
      );
    }

    const encodedFileName = encodeURIComponent(submission.fileOriginalName);

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Disposition": `attachment; filename*=UTF-8''${encodedFileName}`,
        "Content-Type": submission.mimeType || "application/octet-stream",
        "Content-Length": fileBuffer.length.toString(),
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json({ error: "Lỗi tải tệp tin." }, { status: 500 });
  }
}
