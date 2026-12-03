import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { isSafeUrl, sanitizeText } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await req.json();
    const title = sanitizeText(body.title, 250);
    const description = sanitizeText(body.description, 2000) || null;
    const chapter = sanitizeText(body.chapter, 120) || null;
    const version = sanitizeText(body.version, 40) || "v1.0";
    const fileType = sanitizeText(body.fileType, 20).toUpperCase();
    const fileUrl = sanitizeText(body.fileUrl, 1000);
    const courseId = body.courseId && body.courseId !== "none" ? body.courseId : null;

    if (!title || !fileType || !fileUrl) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên tài liệu, loại tệp và đường dẫn." },
        { status: 400 }
      );
    }

    if (!isSafeUrl(fileUrl)) {
      return NextResponse.json(
        { error: "Đường dẫn tài liệu phải là URL http(s):// hoặc đường dẫn nội bộ /..." },
        { status: 400 }
      );
    }

    const resource = await prisma.resource.create({
      data: {
        title,
        description,
        courseId,
        chapter,
        version,
        fileType,
        fileUrl,
        isRestricted: Boolean(body.isRestricted),
      },
    });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "CREATE",
      entityType: "RESOURCE",
      entityId: resource.id,
      details: `Thêm tài liệu ${resource.title} (${resource.fileType})`,
    });

    return NextResponse.json({ success: true, resource });
  } catch (error) {
    console.error("Create resource error:", error);
    return NextResponse.json({ error: "Lỗi thêm tài liệu." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await req.json();
    const { id } = body;
    if (!id) return NextResponse.json({ error: "Thiếu ID tài liệu." }, { status: 400 });

    const fileUrl = sanitizeText(body.fileUrl, 1000);
    if (fileUrl && !isSafeUrl(fileUrl)) {
      return NextResponse.json(
        { error: "Đường dẫn tài liệu phải là URL http(s):// hoặc đường dẫn nội bộ /..." },
        { status: 400 }
      );
    }

    const resource = await prisma.resource.update({
      where: { id },
      data: {
        title: body.title ? sanitizeText(body.title, 250) : undefined,
        description: sanitizeText(body.description, 2000) || null,
        courseId: body.courseId && body.courseId !== "none" ? body.courseId : null,
        chapter: sanitizeText(body.chapter, 120) || null,
        version: sanitizeText(body.version, 40) || null,
        fileType: body.fileType ? sanitizeText(body.fileType, 20).toUpperCase() : undefined,
        fileUrl: fileUrl || undefined,
        isRestricted: body.isRestricted !== undefined ? Boolean(body.isRestricted) : undefined,
      },
    });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "UPDATE",
      entityType: "RESOURCE",
      entityId: resource.id,
      details: `Cập nhật tài liệu ${resource.title}`,
    });

    return NextResponse.json({ success: true, resource });
  } catch (error) {
    console.error("Update resource error:", error);
    return NextResponse.json({ error: "Lỗi cập nhật tài liệu." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu ID tài liệu." }, { status: 400 });

    const existing = await prisma.resource.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy tài liệu." }, { status: 404 });
    }

    await prisma.resource.delete({ where: { id } });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "DELETE",
      entityType: "RESOURCE",
      entityId: id,
      details: `Xóa tài liệu ${existing.title}`,
    });

    return NextResponse.json({ success: true, message: "Đã xóa tài liệu." });
  } catch (error) {
    console.error("Delete resource error:", error);
    return NextResponse.json({ error: "Lỗi xóa tài liệu." }, { status: 500 });
  }
}
