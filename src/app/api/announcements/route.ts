import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeExpired = searchParams.get("includeExpired") === "true";
    const courseId = searchParams.get("courseId");
    const category = searchParams.get("category");
    const q = searchParams.get("q")?.trim();

    const where: any = {};

    if (!includeExpired) {
      where.OR = [
        { expiresAt: null },
        { expiresAt: { gt: new Date() } },
      ];
    }

    if (courseId && courseId !== "all") {
      where.courseId = courseId === "general" ? null : courseId;
    }

    if (category && category !== "all") {
      where.category = category;
    }

    if (q) {
      const searchCond = {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { content: { contains: q, mode: "insensitive" } },
        ],
      };
      where.AND = where.AND ? [...where.AND, searchCond] : [searchCond];
    }

    const announcements = await prisma.announcement.findMany({
      where,
      include: {
        course: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ announcements });
  } catch (error) {
    console.error("Announcements API error:", error);
    return NextResponse.json({ error: "Lỗi tải thông báo." }, { status: 500 });
  }
}
