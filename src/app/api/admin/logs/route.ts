import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const entityType = searchParams.get("entityType");
    const limit = Math.min(100, Math.max(10, parseInt(searchParams.get("limit") || "50", 10) || 50));

    const where: any = {};
    if (entityType && entityType !== "all") {
      where.entityType = entityType;
    }

    const logs = await prisma.activityLog.findMany({
      where,
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ logs });
  } catch (error) {
    console.error("Activity logs error:", error);
    return NextResponse.json({ error: "Lỗi tải nhật ký hoạt động." }, { status: 500 });
  }
}
