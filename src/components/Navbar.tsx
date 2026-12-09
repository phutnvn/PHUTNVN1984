"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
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
  { label: "Tài liệu", href: "/resources", icon: FileText },
  { label: "Thông báo", href: "/announcements", icon: Bell },
  { label: "Nộp bài tập", href: "/submissions", icon: UploadCloud, highlight: true },
  { label: "Liên hệ", href: "/contact", icon: Mail },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // If in admin dashboard, don't show public navbar
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      {/* Subtle academic top accent bar */}
      <div className="h-0.5 w-full bg-gradient-to-r from-[#0F2942] via-[#2563EB] to-[#0F2942]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-3">
          {/* Logo / Brand Lockup */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 rounded-lg bg-[#0F2942] flex items-center justify-center text-white shadow-sm transition-colors duration-200 group-hover:bg-[#163A5F]">
              <GraduationCap className="w-5 h-5 text-blue-300" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-xl font-bold tracking-tight text-[#0F2942] leading-tight group-hover:text-[#2563EB] transition-colors duration-200">
                TRINH MINH PHU
              </span>
              <span className="text-[11px] font-medium text-slate-600 tracking-wide">
                Khoa Toán - Tin &bull; ĐH Khoa học
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Điều hướng chính" className="hidden xl:flex items-center gap-1">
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
                    className={`ml-2 inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 shadow-sm ${
                      isActive
                        ? "bg-[#0F2942] text-white ring-2 ring-[#2563EB]/30"
                        : "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                    }`}
                  >
                    <UploadCloud className="w-4 h-4 mr-1.5" />
                    {item.label}
                  </Link>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "text-[#0F2942] font-semibold bg-slate-100"
                      : "text-slate-600 hover:text-[#0F2942] hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#2563EB] rounded-full" />
                  )}
                </Link>
              );
            })}

            <div className="h-5 w-px bg-slate-200 mx-2.5" aria-hidden="true" />

            {/* Portal Link */}
            <Link
              href="/admin"
              className="inline-flex items-center px-3 py-2 text-xs font-semibold text-slate-700 hover:text-[#0F2942] hover:bg-slate-100 rounded-lg transition-colors duration-200 border border-slate-200 whitespace-nowrap"
              title="Khu vực dành cho Giảng viên quản lý"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-[#0F2942]" />
              Cổng Giảng Viên
            </Link>
          </nav>

          {/* Mobile / Tablet controls */}
          <div className="flex items-center xl:hidden gap-2">
            <Link
              href="/submissions"
              className="inline-flex items-center px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors duration-200"
            >
              <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
              Nộp bài
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-700 hover:text-[#0F2942] hover:bg-slate-100 transition-colors duration-200"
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
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 shadow-lg">
          <nav aria-label="Điều hướng di động" className="space-y-1">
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
                  className={`flex items-center px-3.5 py-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "bg-[#0F2942] text-white"
                      : "text-slate-700 hover:bg-slate-100 hover:text-[#0F2942]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 mr-3 shrink-0 ${
                      isActive ? "text-blue-300" : "text-[#2563EB]"
                    }`}
                  />
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-3 border-t border-slate-200 mt-3">
              <Link
                href="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center px-3.5 py-3 min-h-[44px] rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0F2942] transition-colors duration-200"
              >
                <ShieldCheck className="w-4 h-4 mr-3 text-[#0F2942]" />
                Cổng quản trị Giảng viên
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
