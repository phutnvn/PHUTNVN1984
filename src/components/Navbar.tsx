"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Menu,
  X,
  GraduationCap,
  BookOpen,
  FileText,
  UploadCloud,
  Mail,
  User,
  ShieldCheck,
  Bell,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Trang chủ", href: "/", icon: GraduationCap },
  { label: "Giới thiệu", href: "/about", icon: User },
  { label: "Giảng dạy", href: "/teaching", icon: BookOpen },
  { label: "Tài liệu học tập", href: "/resources", icon: FileText },
  { label: "Thông báo", href: "/announcements", icon: Bell },
  { label: "Nộp bài tập", href: "/submissions", icon: UploadCloud, highlight: true },
  { label: "Liên hệ", href: "/contact", icon: Mail },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // If in admin dashboard, don't show public navbar
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E4E7EC] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 h-20">
          {/* Logo / Brand Name */}
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#123B65] flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105 shrink-0">
              <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-[#1D63C9]" aria-hidden="true" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-base sm:text-xl font-bold tracking-tight text-[#123B65] group-hover:text-[#1D63C9] transition-colors truncate">
                TRINH MINH PHU
              </span>
              <span className="text-xs font-medium text-[#344054] tracking-wide truncate">
                Khoa Toán - Tin • ĐH Khoa học
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Điều hướng chính" className="hidden xl:flex items-center space-x-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              if (item.highlight) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`ml-2 inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm whitespace-nowrap ${
                      isActive
                        ? "bg-[#123B65] text-white shadow-md ring-2 ring-[#2F80ED]/30"
                        : "bg-[#1D63C9] hover:bg-[#174FA3] text-white"
                    }`}
                  >
                    <UploadCloud className="w-4 h-4 mr-1.5" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "text-[#123B65] font-semibold bg-[#F4F7FB]"
                      : "text-[#344054] hover:text-[#123B65] hover:bg-[#F4F7FB]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="h-5 w-px bg-gray-200 mx-2" aria-hidden="true" />

            {/* Portal Link */}
            <Link
              href="/admin"
              className="inline-flex items-center px-3 py-2 text-xs font-medium text-[#344054] hover:text-[#123B65] hover:bg-[#F4F7FB] rounded-lg transition-colors border border-gray-200 whitespace-nowrap"
              title="Khu vực dành cho Giảng viên quản lý"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-[#123B65]" aria-hidden="true" />
              Cổng Giảng Viên
            </Link>
          </nav>

          {/* Mobile / Tablet menu button */}
          <div className="flex items-center xl:hidden gap-2 shrink-0">
            <Link
              href="/submissions"
              className="inline-flex items-center justify-center px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-semibold bg-[#1D63C9] hover:bg-[#174FA3] active:scale-[0.98] text-white whitespace-nowrap shrink-0 shadow-sm transition-all"
            >
              <UploadCloud className="w-3.5 h-3.5 mr-1.5 shrink-0" aria-hidden="true" />
              Nộp bài
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#344054] hover:text-[#123B65] hover:bg-[#F4F7FB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F80ED] transition-colors"
              aria-label={isOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={isOpen}
            >
              {isOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <nav
          aria-label="Điều hướng di động"
          className="xl:hidden border-t border-[#E4E7EC] bg-white px-4 pt-3 pb-6 shadow-xl animate-fadeIn"
        >
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                    isActive
                      ? "bg-[#123B65] text-white"
                      : "text-[#344054] hover:bg-[#F4F7FB] hover:text-[#123B65]"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 mr-3 shrink-0 ${
                      isActive ? "text-white" : "text-[#1D63C9]"
                    }`}
                    aria-hidden="true"
                  />
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-3 border-t border-[#E4E7EC] mt-2">
              <Link
                href="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center px-3 py-3 rounded-lg text-sm font-medium text-[#344054] hover:bg-[#F4F7FB] hover:text-[#123B65] transition-colors"
              >
                <ShieldCheck className="w-5 h-5 mr-3 text-[#123B65] shrink-0" aria-hidden="true" />
                Cổng quản trị Giảng viên
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
