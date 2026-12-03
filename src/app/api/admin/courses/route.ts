import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { sanitizeText } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const courses = await prisma.course.findMany({
      include: {
        _count: {
          select: {
            assignments: true,
            resources: true,
          },
        },
      },
      orderBy: { code: "asc" },
    });

    return NextResponse.json({ courses });
  } catch (error) {
    console.error("Admin get courses error:", error);
    return NextResponse.json({ error: "Lỗi tải danh sách học phần." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await req.json();
    const code = sanitizeText(body.code, 30).toUpperCase();
    const name = sanitizeText(body.name, 200);
    const description = sanitizeText(body.description, 4000);
    const credits = body.credits ? parseInt(body.credits, 10) : null;
    const lessonHours = body.lessonHours ? parseInt(body.lessonHours, 10) : null;

    if (!code || !name || !description) {
      return NextResponse.json({ error: "Vui lòng nhập mã môn, tên môn và mô tả." }, { status: 400 });
    }

    const course = await prisma.course.create({
      data: {
        code,
        name,
        description,
        credits: credits && !isNaN(credits) ? credits : null,
        lessonHours: lessonHours && !isNaN(lessonHours) ? lessonHours : null,
        targetStudents: sanitizeText(body.targetStudents, 500) || null,
        objectives: sanitizeText(body.objectives, 2000) || null,
        syllabus: sanitizeText(body.syllabus, 5000) || null,
        semester: sanitizeText(body.semester, 60) || "Học kỳ 1",
        academicYear: sanitizeText(body.academicYear, 40) || "2025 - 2026",
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      },
    });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "CREATE",
      entityType: "COURSE",
      entityId: course.id,
      details: `Tạo học phần ${course.code} — ${course.name}`,
    });

    return NextResponse.json({ success: true, course });
  } catch (error: any) {
    console.error("Create course error:", error);
    if (error?.code === "P2002") {
      return NextResponse.json({ error: "Mã môn học này đã tồn tại." }, { status: 400 });
    }
    return NextResponse.json({ error: "Lỗi tạo học phần." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await req.json();
    const { id } = body;
    if (!id) return NextResponse.json({ error: "Thiếu ID môn học." }, { status: 400 });

    const credits = body.credits !== "" && body.credits !== null && body.credits !== undefined
      ? parseInt(body.credits, 10)
      : null;
    const lessonHours = body.lessonHours !== "" && body.lessonHours !== null && body.lessonHours !== undefined
      ? parseInt(body.lessonHours, 10)
      : null;

    const course = await prisma.course.update({
      where: { id },
      data: {
        code: body.code ? sanitizeText(body.code, 30).toUpperCase() : undefined,
        name: body.name ? sanitizeText(body.name, 200) : undefined,
        description: body.description ? sanitizeText(body.description, 4000) : undefined,
        credits: credits !== null && !isNaN(credits) ? credits : null,
        lessonHours: lessonHours !== null && !isNaN(lessonHours) ? lessonHours : null,
        targetStudents: sanitizeText(body.targetStudents, 500) || null,
        objectives: sanitizeText(body.objectives, 2000) || null,
        syllabus: sanitizeText(body.syllabus, 5000) || null,
        semester: body.semester ? sanitizeText(body.semester, 60) : undefined,
        academicYear: body.academicYear ? sanitizeText(body.academicYear, 40) : undefined,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
      },
    });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "UPDATE",
      entityType: "COURSE",
      entityId: course.id,
      details: `Cập nhật học phần ${course.code} — ${course.name}`,
    });

    return NextResponse.json({ success: true, course });
  } catch (error: any) {
    console.error("Update course error:", error);
    if (error?.code === "P2002") {
      return NextResponse.json({ error: "Mã môn học này đã tồn tại." }, { status: 400 });
    }
    return NextResponse.json({ error: "Lỗi cập nhật học phần." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu ID môn học." }, { status: 400 });

    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy học phần." }, { status: 404 });
    }

    await prisma.course.delete({ where: { id } });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "DELETE",
      entityType: "COURSE",
      entityId: id,
      details: `Xóa học phần ${existing.code} — ${existing.name}`,
    });

    return NextResponse.json({ success: true, message: "Đã xóa học phần." });
  } catch (error) {
    console.error("Delete course error:", error);
    return NextResponse.json({ error: "Lỗi xóa học phần." }, { status: 500 });
  }
}
