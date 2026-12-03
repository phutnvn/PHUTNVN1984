import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim();
    const assignmentId = searchParams.get("assignmentId");
    const courseId = searchParams.get("courseId");
    const status = searchParams.get("status"); // PENDING, GRADED, NEEDS_REVISION
    const timing = searchParams.get("timing"); // on_time, late
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "50", 10) || 50));

    const where: any = {};

    if (assignmentId && assignmentId !== "all") {
      where.assignmentId = assignmentId;
    }

    if (courseId && courseId !== "all") {
      where.assignment = {
        ...(where.assignment || {}),
        courseId: courseId,
      };
    }

    if (status && status !== "all") {
      where.gradingStatus = status;
    }

    if (timing === "late") {
      where.isLate = true;
    } else if (timing === "on_time") {
      where.isLate = false;
    }

    if (search) {
      where.OR = [
        { studentName: { contains: search, mode: "insensitive" } },
        { studentId: { contains: search, mode: "insensitive" } },
        { studentClass: { contains: search, mode: "insensitive" } },
        { receiptCode: { contains: search, mode: "insensitive" } },
        { studentEmail: { contains: search, mode: "insensitive" } },
      ];
    }

    const [total, lateCount, submissions] = await Promise.all([
      prisma.submission.count({ where }),
      prisma.submission.count({ where: { ...where, isLate: true } }),
      prisma.submission.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          receiptCode: true,
          studentName: true,
          studentId: true,
          studentClass: true,
          studentEmail: true,
          fileName: true,
          fileOriginalName: true,
          fileSize: true,
          attemptNumber: true,
          notes: true,
          submittedAt: true,
          isLate: true,
          score: true,
          feedback: true,
          gradingStatus: true,
          assignment: {
            select: {
              id: true,
              title: true,
              deadline: true,
              course: {
                select: {
                  id: true,
                  code: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: { submittedAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      submissions,
      pagination: {
        page,
        limit,
        total,
        lateCount,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Admin submissions error:", error);
    return NextResponse.json({ error: "Lỗi tải danh sách bài nộp." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID bài nộp." }, { status: 400 });
    }

    const existing = await prisma.submission.findUnique({
      where: { id },
      select: {
        id: true,
        receiptCode: true,
        studentName: true,
        studentId: true,
        filePath: true,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy bài nộp." }, { status: 404 });
    }

    await prisma.submission.delete({ where: { id } });

    try {
      const fullPath = path.resolve(existing.filePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    } catch {
      // Ignore disk unlink warnings on serverless
    }

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "DELETE",
      entityType: "SUBMISSION",
      entityId: id,
      details: `Xóa bài nộp ${existing.receiptCode} của ${existing.studentName} (${existing.studentId})`,
    });

    return NextResponse.json({ success: true, message: "Đã xóa bài nộp thành công." });
  } catch (error) {
    console.error("Delete submission error:", error);
    return NextResponse.json({ error: "Lỗi xóa bài nộp." }, { status: 500 });
  }
}
