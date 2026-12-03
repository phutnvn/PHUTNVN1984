import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const studentId = typeof body.studentId === "string" ? body.studentId.trim() : "";
    const queryKey = typeof body.queryKey === "string" ? body.queryKey.trim() : "";

    if (!studentId || !queryKey) {
      return NextResponse.json(
        { error: "Vui lòng nhập Mã sinh viên (MSSV) và Mã biên nhận (hoặc Email đã dùng khi nộp bài)." },
        { status: 400 }
      );
    }

    const submissions = await prisma.submission.findMany({
      where: {
        studentId: { equals: studentId, mode: "insensitive" },
        OR: [
          { receiptCode: { equals: queryKey, mode: "insensitive" } },
          { studentEmail: { equals: queryKey, mode: "insensitive" } },
        ],
      },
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
        gradingStatus: true,
        score: true,
        feedback: true,
        notes: true,
        assignment: {
          select: {
            title: true,
            deadline: true,
            course: {
              select: {
                code: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        submittedAt: "desc",
      },
    });

    if (!submissions || submissions.length === 0) {
      return NextResponse.json(
        {
          error:
            "Không tìm thấy bài nộp nào phù hợp với thông tin đã cung cấp. Vui lòng kiểm tra lại MSSV và Mã biên nhận.",
        },
        { status: 404 }
      );
    }

    const results = submissions.map((sub) => ({
      id: sub.id,
      receiptCode: sub.receiptCode,
      studentName: sub.studentName,
      studentId: sub.studentId,
      studentClass: sub.studentClass,
      attemptNumber: sub.attemptNumber,
      assignmentTitle: sub.assignment.title,
      courseName: `${sub.assignment.course.code} - ${sub.assignment.course.name}`,
      fileOriginalName: sub.fileOriginalName,
      fileSize: sub.fileSize,
      submittedAt: sub.submittedAt,
      deadline: sub.assignment.deadline,
      isLate: sub.isLate,
      gradingStatus: sub.gradingStatus,
      score: sub.score,
      feedback: sub.feedback,
      notes: sub.notes,
    }));

    return NextResponse.json({
      success: true,
      submissions: results,
    });
  } catch (error) {
    console.error("Lookup error:", error);
    return NextResponse.json(
      { error: "Lỗi hệ thống khi tra cứu dữ liệu. Vui lòng thử lại sau." },
      { status: 500 }
    );
  }
}
