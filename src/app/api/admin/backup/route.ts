import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const [profile, courses, assignments, submissions, resources, announcements, messages] =
      await Promise.all([
        prisma.lecturerProfile.findUnique({ where: { id: "default" } }),
        prisma.course.findMany(),
        prisma.assignment.findMany(),
        prisma.submission.findMany({
          select: {
            id: true,
            receiptCode: true,
            studentName: true,
            studentId: true,
            studentClass: true,
            studentEmail: true,
            assignmentId: true,
            attemptNumber: true,
            fileName: true,
            fileOriginalName: true,
            fileSize: true,
            mimeType: true,
            notes: true,
            submittedAt: true,
            isLate: true,
            score: true,
            feedback: true,
            gradingStatus: true,
          },
        }),
        prisma.resource.findMany(),
        prisma.announcement.findMany(),
        prisma.contactMessage.findMany(),
      ]);

    const backupPayload = {
      exportedAt: new Date().toISOString(),
      exportedBy: auth.user.email,
      data: {
        profile,
        courses,
        assignments,
        submissions,
        resources,
        announcements,
        messages,
      },
    };

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "EXPORT",
      entityType: "AUTH",
      details: "Xuất tệp sao lưu dữ liệu hệ thống (JSON)",
    });

    return new NextResponse(JSON.stringify(backupPayload, null, 2), {
      status: 200,
      headers: {
        "Content-Disposition": `attachment; filename="Backup_PHUTNVN_${new Date()
          .toISOString()
          .slice(0, 10)}.json"`,
        "Content-Type": "application/json; charset=utf-8",
      },
    });
  } catch (error) {
    console.error("Backup error:", error);
    return NextResponse.json({ error: "Lỗi tạo bản sao lưu dữ liệu." }, { status: 500 });
  }
}
