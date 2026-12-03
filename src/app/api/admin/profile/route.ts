import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { isSafeUrl, isValidEmail, sanitizeText } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const profile = await prisma.lecturerProfile.findUnique({
      where: { id: "default" },
    });
    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Get admin profile error:", error);
    return NextResponse.json({ error: "Lỗi tải thông tin." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await req.json();
    const fullName = sanitizeText(body.fullName, 120);
    const title = sanitizeText(body.title, 180);
    const tagline = sanitizeText(body.tagline, 300);
    const email = sanitizeText(body.email, 160);
    const phone = sanitizeText(body.phone, 40);
    const workplace = sanitizeText(body.workplace, 250);
    const officeLocation = sanitizeText(body.officeLocation, 250);
    const address = sanitizeText(body.address, 250);
    const bio = sanitizeText(body.bio, 4000);

    if (email && !isValidEmail(email)) {
      return NextResponse.json({ error: "Email công tác không hợp lệ." }, { status: 400 });
    }

    if (body.avatarUrl && !isSafeUrl(String(body.avatarUrl))) {
      return NextResponse.json({ error: "Đường dẫn ảnh đại diện không hợp lệ." }, { status: 400 });
    }

    const toJsonString = (val: unknown) => {
      if (val === undefined) return undefined;
      if (typeof val === "string") {
        JSON.parse(val); // Validate JSON format
        return val;
      }
      return JSON.stringify(val);
    };

    const educationJson = toJsonString(body.educationJson);
    const researchJson = toJsonString(body.researchJson);
    const teachingExpJson = toJsonString(body.teachingExpJson);
    const activitiesJson = toJsonString(body.activitiesJson);
    const socialLinksJson = toJsonString(body.socialLinksJson);

    const updated = await prisma.lecturerProfile.upsert({
      where: { id: "default" },
      update: {
        fullName: fullName || undefined,
        title: title || undefined,
        tagline: tagline || undefined,
        email: email || undefined,
        phone: phone || undefined,
        workplace: workplace || undefined,
        officeLocation: officeLocation || undefined,
        address: address || undefined,
        bio: bio || undefined,
        educationJson,
        researchJson,
        teachingExpJson,
        activitiesJson,
        socialLinksJson,
        avatarUrl: body.avatarUrl !== undefined ? body.avatarUrl : undefined,
      },
      create: {
        id: "default",
        fullName: fullName || "TRỊNH MINH PHÚ",
        title: title || "Giảng viên | Công nghệ thông tin",
        tagline: tagline || "Giảng viên | Công nghệ thông tin | Giáo dục và sáng tạo",
        email: email || "phutm@tnus.edu.vn",
        phone: phone || "0975090666",
        workplace: workplace || "Khoa Toán - Tin, Trường Đại học Khoa học",
        officeLocation: officeLocation || "Phòng 504, Khu nhà Hiệu bộ",
        address: address || "Phường Phan Đình Phùng, Thái Nguyên",
        bio: bio || "",
        educationJson: educationJson || "[]",
        researchJson: researchJson || "[]",
        teachingExpJson: teachingExpJson || "[]",
        activitiesJson: activitiesJson || "[]",
        socialLinksJson: socialLinksJson || "[]",
        avatarUrl: body.avatarUrl || "/images/lecturer-portrait.jpg",
      },
    });

    await logActivity({
      userId: auth.user.userId,
      userEmail: auth.user.email,
      action: "UPDATE",
      entityType: "PROFILE",
      entityId: "default",
      details: "Cập nhật hồ sơ và thông tin liên hệ giảng viên",
    });

    return NextResponse.json({ success: true, profile: updated });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json({ error: "Lỗi lưu thông tin giảng viên." }, { status: 500 });
  }
}
