"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, UploadCloud, ShieldCheck } from "lucide-react";

const NAV_ITEMS = [
  { label: "Trang chủ", href: "/" },
  { label: "Giới thiệu", href: "/about" },
  { label: "Giảng dạy", href: "/teaching" },
  { label: "Tài liệu", href: "/resources" },
  { label: "Thông báo", href: "/announcements" },
  { label: "Liên hệ", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hide public navbar inside authenticated admin dashboard
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    return null;
  }

  const transparentHeroHeader = isHome && !scrolled && !isOpen;

  return (
    <header
      className={`${
        isHome ? "fixed top-0 left-0 right-0" : "sticky top-0"
      } z-50 transition-colors duration-200 ${
        transparentHeroHeader
          ? "bg-transparent border-b border-transparent"
          : "bg-white/95 backdrop-blur-md border-b border-[#D5E2F2]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between h-16 lg:h-[72px] gap-4 sm:gap-6">
          {/* Stronger visual presence for Brand Wordmark */}
          <Link
            href="/"
            className={`font-serif text-xl sm:text-2xl font-semibold tracking-tight shrink-0 transition-colors duration-200 ${
              transparentHeroHeader
                ? "text-white hover:text-[#BAE6FD]"
                : "text-[#032357] hover:text-[#0052CC]"
            }`}
          >
            Trịnh Minh Phú
          </Link>

          {/* Compact single-line desktop navigation */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden lg:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1 text-sm font-medium transition-colors duration-200 whitespace-nowrap ${
                    transparentHeroHeader
                      ? isActive
                        ? "text-white font-semibold"
                        : "text-white/90 hover:text-white"
                      : isActive
                      ? "text-[#032357] font-semibold"
                      : "text-[#425B76] hover:text-[#032357]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className={`absolute left-0 right-0 -bottom-1 h-[2px] rounded-full ${
                        transparentHeroHeader ? "bg-[#FBBF24]" : "bg-[#0052CC]"
                      }`}
                    />
                  )}
                </Link>
              );
            })}

            <div
              className={`h-4 w-px ${
                transparentHeroHeader ? "bg-white/25" : "bg-[#D5E2F2]"
              }`}
              aria-hidden="true"
            />

            <Link
              href="/admin"
              className={`text-sm font-medium transition-colors duration-200 whitespace-nowrap inline-flex items-center gap-1.5 ${
                transparentHeroHeader
                  ? "text-white/90 hover:text-white"
                  : "text-[#425B76] hover:text-[#032357]"
              }`}
              title="Khu vực dành cho giảng viên quản lý"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Quản trị</span>
            </Link>

            <Link
              href="/submissions"
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 whitespace-nowrap ${
                transparentHeroHeader
                  ? "bg-white text-[#032357] hover:bg-[#EAF3FF]"
                  : "bg-[#0052CC] text-white hover:bg-[#003E9E]"
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              <span>Nộp bài tập</span>
            </Link>
          </nav>

          {/* Mobile controls */}
          <div className="flex items-center lg:hidden gap-2 shrink-0">
            <Link
              href="/submissions"
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg text-sm font-semibold transition-colors duration-200 whitespace-nowrap ${
                transparentHeroHeader
                  ? "bg-white text-[#032357] hover:bg-[#EAF3FF]"
                  : "bg-[#0052CC] text-white hover:bg-[#003E9E]"
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              <span>Nộp bài</span>
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className={`p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg transition-colors duration-200 ${
                transparentHeroHeader
                  ? "text-white hover:bg-white/15"
                  : "text-[#032357] hover:bg-[#EDF4FC]"
              }`}
              aria-label={isOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="lg:hidden border-t border-[#D5E2F2] bg-white px-5 pt-3 pb-6 shadow-editorial">
          <nav aria-label="Điều hướng di động" className="divide-y divide-[#D5E2F2]/70">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center justify-between py-3.5 text-base transition-colors duration-200 ${
                    isActive
                      ? "text-[#0052CC] font-semibold"
                      : "text-[#032357] hover:text-[#0052CC]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="w-2 h-2 rounded-full bg-[#0052CC]" aria-hidden="true" />
                  )}
                </Link>
              );
            })}

            <Link
              href="/admin"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 py-3.5 text-base font-medium text-[#425B76] hover:text-[#032357] transition-colors duration-200"
            >
              <ShieldCheck className="w-4 h-4 text-[#0052CC]" />
              <span>Cổng quản trị giảng viên</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
