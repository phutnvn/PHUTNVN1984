import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim().toLowerCase() || "";
    const classFilter = searchParams.get("studentClass") || "all";

    const submissions = await prisma.submission.findMany({
      select: {
        studentId: true,
        studentName: true,
        studentClass: true,
        studentEmail: true,
        isLate: true,
        score: true,
        gradingStatus: true,
        submittedAt: true,
        assignment: {
          select: {
            course: { select: { code: true } },
          },
        },
      },
      orderBy: { submittedAt: "desc" },
    });

    const studentMap = new Map<
      string,
      {
        studentId: string;
        studentName: string;
        studentClass: string;
        studentEmail: string;
        totalSubmissions: number;
        lateSubmissions: number;
        gradedCount: number;
        scoreSum: number;
        courses: Set<string>;
        lastSubmittedAt: Date;
      }
    >();

    for (const sub of submissions) {
      const key = sub.studentId.toUpperCase();
      const existing = studentMap.get(key);
      if (!existing) {
        studentMap.set(key, {
          studentId: sub.studentId,
          studentName: sub.studentName,
          studentClass: sub.studentClass,
          studentEmail: sub.studentEmail,
          totalSubmissions: 1,
          lateSubmissions: sub.isLate ? 1 : 0,
          gradedCount: sub.score !== null ? 1 : 0,
          scoreSum: sub.score !== null ? sub.score : 0,
          courses: new Set([sub.assignment.course.code]),
          lastSubmittedAt: sub.submittedAt,
        });
      } else {
        existing.totalSubmissions += 1;
        if (sub.isLate) existing.lateSubmissions += 1;
        if (sub.score !== null) {
          existing.gradedCount += 1;
          existing.scoreSum += sub.score;
        }
        existing.courses.add(sub.assignment.course.code);
      }
    }

    const classes = Array.from(
      new Set(Array.from(studentMap.values()).map((s) => s.studentClass))
    ).sort();

    let students = Array.from(studentMap.values()).map((s) => ({
      studentId: s.studentId,
      studentName: s.studentName,
      studentClass: s.studentClass,
      studentEmail: s.studentEmail,
      totalSubmissions: s.totalSubmissions,
      lateSubmissions: s.lateSubmissions,
      gradedCount: s.gradedCount,
      averageScore:
        s.gradedCount > 0 ? Math.round((s.scoreSum / s.gradedCount) * 100) / 100 : null,
      courses: Array.from(s.courses),
      lastSubmittedAt: s.lastSubmittedAt,
    }));

    if (classFilter !== "all") {
      students = students.filter((s) => s.studentClass === classFilter);
    }

    if (search) {
      students = students.filter(
        (s) =>
          s.studentId.toLowerCase().includes(search) ||
          s.studentName.toLowerCase().includes(search) ||
          s.studentClass.toLowerCase().includes(search) ||
          s.studentEmail.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({ students, classes });
  } catch (error) {
    console.error("Admin students error:", error);
    return NextResponse.json({ error: "Lỗi tổng hợp danh sách sinh viên." }, { status: 500 });
  }
}
