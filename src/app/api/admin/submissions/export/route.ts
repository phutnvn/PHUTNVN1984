import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const assignmentId = searchParams.get("assignmentId");
    const courseId = searchParams.get("courseId");

    const where: any = {};
    if (assignmentId && assignmentId !== "all") where.assignmentId = assignmentId;
    if (courseId && courseId !== "all") where.assignment = { courseId };

    const submissions = await prisma.submission.findMany({
      where,
      select: {
        receiptCode: true,
        studentId: true,
        studentName: true,
        studentClass: true,
        studentEmail: true,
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
              select: { code: true, name: true },
            },
          },
        },
      },
      orderBy: { submittedAt: "asc" },
    });

    let csvContent = "\ufeff"; // BOM for Excel UTF-8
    csvContent +=
      "STT,Mã Biên Nhận,Lần Nộp,Mã Sinh Viên,Họ và Tên,Lớp,Email,Học Phần,Bài Tập,Tên Tệp Tin,Dung Lượng (KB),Thời Gian Nộp,Hạn Nộp,Trạng Thái Nộp,Trạng Thái Chấm,Điểm Số,Nhận Xét Giảng Viên,Ghi Chú Sinh Viên\r\n";

    submissions.forEach((s, idx) => {
      const escape = (str: string | null | undefined) => {
        if (!str) return '""';
        return `"${str.replace(/"/g, '""')}"`;
      };

      const submittedTime = new Date(s.submittedAt).toLocaleString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
      });
      const deadlineTime = new Date(s.assignment.deadline).toLocaleString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
      });
      const sizeKb = (s.fileSize / 1024).toFixed(1);
      const timingStatus = s.isLate ? "Nộp muộn" : "Đúng hạn";
      const grading =
        s.gradingStatus === "GRADED"
          ? "Đã chấm"
          : s.gradingStatus === "NEEDS_REVISION"
          ? "Cần chỉnh sửa"
          : "Chờ chấm";

      csvContent +=
        [
          idx + 1,
          s.receiptCode,
          s.attemptNumber,
          s.studentId,
          escape(s.studentName),
          escape(s.studentClass),
          escape(s.studentEmail),
          escape(`${s.assignment.course.code} - ${s.assignment.course.name}`),
          escape(s.assignment.title),
          escape(s.fileOriginalName),
          sizeKb,
          escape(submittedTime),
          escape(deadlineTime),
          timingStatus,
          grading,
          s.score !== null ? s.score : "",
          escape(s.feedback),
          escape(s.notes),
        ].join(",") + "\r\n";
    });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "EXPORT",
      entityType: "SUBMISSION",
      details: `Xuất danh sách ${submissions.length} bài nộp ra tệp CSV`,
    });

    const fileName = `Danh_Sach_Bai_Nop_${Date.now()}.csv`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Type": "text/csv; charset=utf-8",
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json({ error: "Lỗi xuất danh sách bài nộp." }, { status: 500 });
  }
}
