"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface FooterProfileProps {
  workplace?: string | null;
  address?: string | null;
  officeLocation?: string | null;
  email?: string | null;
  phone?: string | null;
}

export default function Footer({ profile }: { profile?: FooterProfileProps | null }) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    return null;
  }

  const workplace = profile?.workplace || "Khoa Toán - Tin, Trường Đại học Khoa học";
  const address = profile?.address || "Phường Phan Đình Phùng, Thái Nguyên";
  const officeLocation = profile?.officeLocation || "Phòng 504, Khu nhà Hiệu bộ";
  const email = profile?.email || "phutm@tnus.edu.vn";
  const phone = profile?.phone || "0975090666";

  return (
    <footer className="bg-[#E7E3DA] text-[#1A1917] border-t border-[rgba(26,25,23,0.16)] overflow-hidden">
      {/* Close Section */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-14 border-b border-[rgba(26,25,23,0.16)]">
          <div className="space-y-4 max-w-2xl">
            <p className="editorial-label text-[#9B3418]">
              Cổng học thuật · {workplace}
            </p>
            <h2 className="editorial-serif text-[clamp(32px,4.5vw,60px)] leading-[1.02] text-[#1A1917]">
              Trao đổi học thuật và <em className="editorial-italic">nộp bài</em> trực tuyến.
            </h2>
            <p className="editorial-body text-[#4A4741]">
              {officeLocation} · {address} ·{" "}
              <a
                href={`mailto:${email}`}
                className="text-[#1A1917] border-b border-[rgba(26,25,23,0.3)] hover:border-[#9B3418] transition-colors"
              >
                {email}
              </a>{" "}
              ·{" "}
              <a
                href={`tel:${phone}`}
                className="text-[#1A1917] border-b border-[rgba(26,25,23,0.3)] hover:border-[#9B3418] transition-colors tabular-nums"
              >
                {phone}
              </a>
            </p>
          </div>

          {/* Two square buttons pushed to opposite edge */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/submissions"
              className="editorial-label px-6 py-3.5 rounded-none bg-[#1A1917] text-[#E7E3DA] hover:bg-[#4A4741] transition-colors whitespace-nowrap"
            >
              Nộp bài tập
            </Link>
            <Link
              href="/contact"
              className="editorial-label px-6 py-3.5 rounded-none border border-[#1A1917] text-[#1A1917] hover:border-[#9B3418] hover:text-[#9B3418] transition-colors whitespace-nowrap"
            >
              Liên hệ giảng viên
            </Link>
          </div>
        </div>

        {/* Hairline Footer Strip */}
        <div className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[rgba(26,25,23,0.16)]">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href="/about"
              className="editorial-label text-[#4A4741] hover:text-[#1A1917] border-b border-transparent hover:border-[#9B3418] transition-colors"
            >
              Giới thiệu
            </Link>
            <Link
              href="/teaching"
              className="editorial-label text-[#4A4741] hover:text-[#1A1917] border-b border-transparent hover:border-[#9B3418] transition-colors"
            >
              Giảng dạy
            </Link>
            <Link
              href="/resources"
              className="editorial-label text-[#4A4741] hover:text-[#1A1917] border-b border-transparent hover:border-[#9B3418] transition-colors"
            >
              Tài liệu
            </Link>
            <Link
              href="/announcements"
              className="editorial-label text-[#4A4741] hover:text-[#1A1917] border-b border-transparent hover:border-[#9B3418] transition-colors"
            >
              Thông báo
            </Link>
            <Link
              href="/submissions?tab=lookup"
              className="editorial-label text-[#4A4741] hover:text-[#1A1917] border-b border-transparent hover:border-[#9B3418] transition-colors"
            >
              Tra cứu biên nhận
            </Link>
            <Link
              href="/admin"
              className="editorial-label text-[#9B3418] hover:text-[#1A1917] border-b border-transparent hover:border-[#9B3418] transition-colors"
            >
              Cổng giảng viên
            </Link>
          </div>

          <p className="editorial-label text-[#6E6A61]">
            &copy; {new Date().getFullYear()} TRINH MINH PHU · BẢO LƯU MỌI QUYỀN HỌC THUẬT
          </p>
        </div>
      </div>

      {/* Full-Width Cropped Wordmark Bookending the Hero */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden select-none leading-[0.82] text-center"
      >
        <p className="editorial-serif text-[clamp(64px,16.5vw,280px)] tracking-[-0.025em] text-[#1A1917] whitespace-nowrap translate-y-[0.17em]">
          TRINH MINH PHU<span className="text-[#9B3418]">.</span>
        </p>
      </div>
    </footer>
  );
}
