import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Get messages error:", error);
    return NextResponse.json({ error: "Lỗi tải thư liên hệ." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await req.json();
    const { id, isRead } = body;
    if (!id) return NextResponse.json({ error: "Thiếu ID tin nhắn." }, { status: 400 });

    const updated = await prisma.contactMessage.update({
      where: { id },
      data: { isRead: Boolean(isRead) },
    });

    return NextResponse.json({ success: true, message: updated });
  } catch (error) {
    console.error("Update message error:", error);
    return NextResponse.json({ error: "Lỗi cập nhật trạng thái thư." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu ID tin nhắn." }, { status: 400 });

    await prisma.contactMessage.delete({ where: { id } });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "DELETE",
      entityType: "MESSAGE",
      entityId: id,
      details: `Xóa thư liên hệ #${id}`,
    });

    return NextResponse.json({ success: true, message: "Đã xóa tin nhắn." });
  } catch (error) {
    console.error("Delete message error:", error);
    return NextResponse.json({ error: "Lỗi xóa tin nhắn." }, { status: 500 });
  }
}
