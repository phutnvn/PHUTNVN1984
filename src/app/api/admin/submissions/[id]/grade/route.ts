import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { sanitizeText, validateScore } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ALLOWED_GRADING_STATUS = new Set(["PENDING", "GRADED", "NEEDS_REVISION"]);

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const submissionId = params.id;
    const body = await req.json();
    const { score, feedback, gradingStatus } = body;

    const scoreValidation = validateScore(score);
    if (!scoreValidation.valid) {
      return NextResponse.json(
        { error: "Điểm số phải nằm trong khoảng từ 0 đến 10." },
        { status: 400 }
      );
    }

    const parsedScore = scoreValidation.value;
    const nextStatus =
      gradingStatus && ALLOWED_GRADING_STATUS.has(gradingStatus)
        ? gradingStatus
        : parsedScore !== null
        ? "GRADED"
        : "PENDING";

    const updated = await prisma.submission.update({
      where: { id: submissionId },
      data: {
        score: parsedScore,
        feedback: feedback ? sanitizeText(feedback, 2000) : null,
        gradingStatus: nextStatus,
      },
      select: {
        id: true,
        receiptCode: true,
        studentName: true,
        studentId: true,
        score: true,
        feedback: true,
        gradingStatus: true,
      },
    });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "GRADE",
      entityType: "SUBMISSION",
      entityId: updated.id,
      details: `Chấm bài ${updated.receiptCode} (${updated.studentName} - ${updated.studentId}): ${
        updated.score !== null ? `${updated.score} điểm` : updated.gradingStatus
      }`,
    });

    return NextResponse.json({
      success: true,
      message: "Đã cập nhật điểm số và nhận xét thành công.",
      submission: updated,
    });
  } catch (error) {
    console.error("Grading error:", error);
    return NextResponse.json({ error: "Lỗi cập nhật điểm bài nộp." }, { status: 500 });
  }
}
