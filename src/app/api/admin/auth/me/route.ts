import { NextRequest, NextResponse } from "next/server";
import { getSessionUserFromRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getSessionUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const role = (user.role || "").toUpperCase();
  if (role !== "ADMIN" && role !== "LECTURER") {
    return NextResponse.json({ authenticated: false }, { status: 403 });
  }
  return NextResponse.json({ authenticated: true, user });
}
