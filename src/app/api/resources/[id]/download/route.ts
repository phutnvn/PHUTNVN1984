import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isSafeUrl } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const resource = await prisma.resource.findUnique({
      where: { id: params.id },
    });

    if (!resource) {
      return NextResponse.json({ error: "Không tìm thấy tài liệu." }, { status: 404 });
    }

    if (!isSafeUrl(resource.fileUrl)) {
      return NextResponse.json({ error: "Đường dẫn tài liệu không hợp lệ." }, { status: 400 });
    }

    const updated = await prisma.resource.update({
      where: { id: params.id },
      data: { downloadCount: { increment: 1 } },
      select: { id: true, downloadCount: true, fileUrl: true },
    });

    return NextResponse.json({ success: true, ...updated });
  } catch (error) {
    console.error("Resource download track error:", error);
    return NextResponse.json({ error: "Lỗi ghi nhận lượt tải." }, { status: 500 });
  }
}
