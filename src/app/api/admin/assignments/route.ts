import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { sanitizeText } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set(["OPEN", "CLOSING_SOON", "CLOSED"]);

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await req.json();
    const title = sanitizeText(body.title, 250);
    const courseId = sanitizeText(body.courseId, 80);
    const description = sanitizeText(body.description, 4000);
    const requirements = sanitizeText(body.requirements, 4000) || null;
    const assignmentCode = sanitizeText(body.assignmentCode, 40).toUpperCase() || null;

    if (!title || !courseId || !description || !body.deadline) {
      return NextResponse.json(
        { error: "Vui lòng điền đủ các thông tin bắt buộc (Tiêu đề, Học phần, Mô tả, Hạn nộp)." },
        { status: 400 }
      );
    }

    const deadlineDate = new Date(body.deadline);
    if (isNaN(deadlineDate.getTime())) {
      return NextResponse.json({ error: "Thời gian hạn nộp không hợp lệ." }, { status: 400 });
    }

    const openAtDate = body.openAt ? new Date(body.openAt) : null;
    if (openAtDate && isNaN(openAtDate.getTime())) {
      return NextResponse.json({ error: "Thời gian mở nhận bài không hợp lệ." }, { status: 400 });
    }
    if (openAtDate && openAtDate >= deadlineDate) {
      return NextResponse.json({ error: "Thời gian mở bài phải trước hạn nộp." }, { status: 400 });
    }

    const maxSize = body.maxFileSizeMb ? parseInt(body.maxFileSizeMb, 10) : 50;
    const validMaxSize = !isNaN(maxSize) ? Math.min(Math.max(maxSize, 1), 200) : 50;
    const status = ALLOWED_STATUSES.has(body.status) ? body.status : "OPEN";

    const assignment = await prisma.assignment.create({
      data: {
        assignmentCode,
        title,
        courseId,
        description,
        requirements,
        openAt: openAtDate,
        deadline: deadlineDate,
        acceptedFormats: sanitizeText(body.acceptedFormats, 200).toUpperCase() || "PDF,DOCX,ZIP",
        maxFileSizeMb: validMaxSize,
        status,
      },
    });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "CREATE",
      entityType: "ASSIGNMENT",
      entityId: assignment.id,
      details: `Tạo bài tập ${assignment.assignmentCode ? `[${assignment.assignmentCode}] ` : ""}${assignment.title}`,
    });

    return NextResponse.json({ success: true, assignment });
  } catch (error) {
    console.error("Create assignment error:", error);
    return NextResponse.json({ error: "Lỗi tạo bài tập trên máy chủ." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await req.json();
    const { id } = body;
    if (!id) return NextResponse.json({ error: "Thiếu ID bài tập." }, { status: 400 });

    const deadlineDate = body.deadline ? new Date(body.deadline) : undefined;
    if (deadlineDate && isNaN(deadlineDate.getTime())) {
      return NextResponse.json({ error: "Thời gian hạn nộp không hợp lệ." }, { status: 400 });
    }

    const openAtDate = body.openAt ? new Date(body.openAt) : null;
    if (openAtDate && isNaN(openAtDate.getTime())) {
      return NextResponse.json({ error: "Thời gian mở nhận bài không hợp lệ." }, { status: 400 });
    }

    const maxSize = body.maxFileSizeMb ? parseInt(body.maxFileSizeMb, 10) : undefined;
    const status = body.status && ALLOWED_STATUSES.has(body.status) ? body.status : undefined;

    const assignment = await prisma.assignment.update({
      where: { id },
      data: {
        assignmentCode: sanitizeText(body.assignmentCode, 40).toUpperCase() || null,
        title: body.title ? sanitizeText(body.title, 250) : undefined,
        courseId: body.courseId || undefined,
        description: body.description ? sanitizeText(body.description, 4000) : undefined,
        requirements: sanitizeText(body.requirements, 4000) || null,
        openAt: openAtDate,
        deadline: deadlineDate,
        acceptedFormats: body.acceptedFormats
          ? sanitizeText(body.acceptedFormats, 200).toUpperCase()
          : undefined,
        maxFileSizeMb: maxSize && !isNaN(maxSize) ? Math.min(Math.max(maxSize, 1), 200) : undefined,
        status,
      },
    });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "UPDATE",
      entityType: "ASSIGNMENT",
      entityId: assignment.id,
      details: `Cập nhật bài tập ${assignment.title}`,
    });

    return NextResponse.json({ success: true, assignment });
  } catch (error) {
    console.error("Update assignment error:", error);
    return NextResponse.json({ error: "Lỗi cập nhật bài tập." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu ID bài tập." }, { status: 400 });

    const existing = await prisma.assignment.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy bài tập." }, { status: 404 });
    }

    await prisma.submission.deleteMany({ where: { assignmentId: id } });
    await prisma.assignment.delete({ where: { id } });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "DELETE",
      entityType: "ASSIGNMENT",
      entityId: id,
      details: `Xóa bài tập ${existing.title}`,
    });

    return NextResponse.json({ success: true, message: "Đã xóa bài tập thành công." });
  } catch (error) {
    console.error("Delete assignment error:", error);
    return NextResponse.json({ error: "Lỗi xóa bài tập trên cơ sở dữ liệu." }, { status: 500 });
  }
}
