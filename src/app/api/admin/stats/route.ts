import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const [
      totalCourses,
      openAssignments,
      totalSubmissions,
      unreviewedSubmissions,
      lateSubmissions,
      recentSubmissions,
      coursesWithSubmissions,
      unreadMessagesCount,
      totalResources,
    ] = await Promise.all([
      prisma.course.count({ where: { isActive: true } }),
      prisma.assignment.count({ where: { status: { in: ["OPEN", "CLOSING_SOON"] } } }),
      prisma.submission.count(),
      prisma.submission.count({ where: { gradingStatus: "PENDING" } }),
      prisma.submission.count({ where: { isLate: true } }),
      prisma.submission.findMany({
        take: 8,
        orderBy: { submittedAt: "desc" },
        select: {
          id: true,
          receiptCode: true,
          studentName: true,
          studentId: true,
          studentClass: true,
          fileOriginalName: true,
          fileSize: true,
          attemptNumber: true,
          submittedAt: true,
          isLate: true,
          score: true,
          gradingStatus: true,
          assignment: {
            select: {
              id: true,
              title: true,
              course: {
                select: { id: true, code: true, name: true },
              },
            },
          },
        },
      }),
      prisma.course.findMany({
        select: {
          id: true,
          code: true,
          name: true,
          assignments: {
            select: {
              _count: {
                select: { submissions: true },
              },
            },
          },
        },
        orderBy: { code: "asc" },
      }),
      prisma.contactMessage.count({ where: { isRead: false } }),
      prisma.resource.count(),
    ]);

    const courseStats = coursesWithSubmissions.map((c) => {
      const submissionsCount = c.assignments.reduce(
        (acc, curr) => acc + curr._count.submissions,
        0
      );
      return {
        id: c.id,
        code: c.code,
        name: c.name,
        submissionsCount,
      };
    });

    return NextResponse.json({
      totalCourses,
      openAssignments,
      totalSubmissions,
      unreviewedSubmissions,
      lateSubmissions,
      unreadMessagesCount,
      totalResources,
      recentSubmissions,
      courseStats,
    });
  } catch (error) {
    console.error("Stats API error:", error);
    return NextResponse.json({ error: "Lỗi thống kê dữ liệu." }, { status: 500 });
  }
}
