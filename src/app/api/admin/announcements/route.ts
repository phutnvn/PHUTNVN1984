import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { sanitizeText } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await req.json();
    const title = sanitizeText(body.title, 250);
    const content = sanitizeText(body.content, 5000);
    const category = sanitizeText(body.category, 60) || "Chung";
    const courseId = body.courseId && body.courseId !== "none" ? body.courseId : null;
    const expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Vui lòng nhập tiêu đề và nội dung thông báo." },
        { status: 400 }
      );
    }

    if (expiresAt && isNaN(expiresAt.getTime())) {
      return NextResponse.json({ error: "Thời gian hết hiệu lực không hợp lệ." }, { status: 400 });
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        category,
        courseId,
        isPinned: Boolean(body.isPinned),
        expiresAt,
      },
    });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "CREATE",
      entityType: "ANNOUNCEMENT",
      entityId: announcement.id,
      details: `Đăng thông báo: ${announcement.title}`,
    });

    return NextResponse.json({ success: true, announcement });
  } catch (error) {
    console.error("Create announcement error:", error);
    return NextResponse.json({ error: "Lỗi tạo thông báo." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await req.json();
    const { id } = body;
    if (!id) return NextResponse.json({ error: "Thiếu ID thông báo." }, { status: 400 });

    const expiresAt =
      body.expiresAt === "" || body.expiresAt === null
        ? null
        : body.expiresAt
        ? new Date(body.expiresAt)
        : undefined;

    if (expiresAt instanceof Date && isNaN(expiresAt.getTime())) {
      return NextResponse.json({ error: "Thời gian hết hiệu lực không hợp lệ." }, { status: 400 });
    }

    const announcement = await prisma.announcement.update({
      where: { id },
      data: {
        title: body.title ? sanitizeText(body.title, 250) : undefined,
        content: body.content ? sanitizeText(body.content, 5000) : undefined,
        category: body.category ? sanitizeText(body.category, 60) : undefined,
        courseId:
          body.courseId === undefined
            ? undefined
            : body.courseId && body.courseId !== "none"
            ? body.courseId
            : null,
        isPinned: body.isPinned !== undefined ? Boolean(body.isPinned) : undefined,
        expiresAt,
      },
    });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "UPDATE",
      entityType: "ANNOUNCEMENT",
      entityId: announcement.id,
      details: `Cập nhật thông báo: ${announcement.title}`,
    });

    return NextResponse.json({ success: true, announcement });
  } catch (error) {
    console.error("Update announcement error:", error);
    return NextResponse.json({ error: "Lỗi cập nhật thông báo." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu ID thông báo." }, { status: 400 });

    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy thông báo." }, { status: 404 });
    }

    await prisma.announcement.delete({ where: { id } });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "DELETE",
      entityType: "ANNOUNCEMENT",
      entityId: id,
      details: `Xóa thông báo: ${existing.title}`,
    });

    return NextResponse.json({ success: true, message: "Đã xóa thông báo." });
  } catch (error) {
    console.error("Delete announcement error:", error);
    return NextResponse.json({ error: "Lỗi xóa thông báo." }, { status: 500 });
  }
}
