"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Giới thiệu", href: "/about" },
  { label: "Giảng dạy", href: "/teaching" },
  { label: "Tài liệu", href: "/resources" },
  { label: "Thông báo", href: "/announcements" },
  { label: "Liên hệ", href: "/contact" },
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

  // Hide public navbar inside authenticated admin dashboard
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    return null;
  }

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-[60px] bg-[#E7E3DA]/85 backdrop-blur-[14px] border-b border-[rgba(26,25,23,0.16)]">
      <div className="max-w-[1440px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
        {/* Serif Wordmark at 19px with pigment trailing period */}
        <Link
          href="/"
          className="editorial-serif text-[19px] leading-none text-[#1A1917] tracking-[-0.015em] whitespace-nowrap shrink-0"
        >
          TRINH MINH PHU<span className="text-[#9B3418]">.</span>
        </Link>

        {/* Desktop Monospaced Links + One Square Button */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`editorial-label py-1 border-b transition-colors duration-200 whitespace-nowrap ${
                  isActive
                    ? "text-[#1A1917] border-[#9B3418]"
                    : "text-[#4A4741] border-transparent hover:text-[#1A1917] hover:border-[#9B3418]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/submissions"
            aria-current={pathname.startsWith("/submissions") ? "page" : undefined}
            className="editorial-label px-4 py-2.5 rounded-none bg-[#1A1917] text-[#E7E3DA] hover:bg-[#4A4741] transition-colors duration-200 whitespace-nowrap"
          >
            Nộp bài tập
          </Link>
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-3 lg:hidden shrink-0">
          <Link
            href="/submissions"
            className="editorial-label px-3 py-2 rounded-none bg-[#1A1917] text-[#E7E3DA] whitespace-nowrap"
          >
            Nộp bài
          </Link>
          <button
            onClick={() => setIsOpen(!isOpen)}
            type="button"
            className="inline-flex items-center justify-center w-10 h-10 rounded-none border border-[rgba(26,25,23,0.16)] text-[#1A1917] hover:border-[#9B3418] transition-colors"
            aria-label={isOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer — Square corners, hairline-ruled */}
      {isOpen && (
        <nav
          aria-label="Điều hướng di động"
          className="lg:hidden bg-[#E7E3DA] border-b border-[rgba(26,25,23,0.16)] px-5 pb-6 pt-2 animate-fadeIn"
        >
          <div className="divide-y divide-[rgba(26,25,23,0.16)]">
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              aria-current={pathname === "/" ? "page" : undefined}
              className={`flex items-center justify-between py-3.5 editorial-label ${
                pathname === "/" ? "text-[#9B3418]" : "text-[#1A1917]"
              }`}
            >
              <span>Trang chủ</span>
              <span className="text-[#6E6A61]">00</span>
            </Link>
            {NAV_ITEMS.map((item, idx) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center justify-between py-3.5 editorial-label ${
                    isActive ? "text-[#9B3418]" : "text-[#1A1917]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-[#6E6A61]">0{idx + 1}</span>
                </Link>
              );
            })}
            <Link
              href="/submissions"
              onClick={() => setIsOpen(false)}
              aria-current={pathname.startsWith("/submissions") ? "page" : undefined}
              className={`flex items-center justify-between py-3.5 editorial-label ${
                pathname.startsWith("/submissions") ? "text-[#9B3418]" : "text-[#1A1917]"
              }`}
            >
              <span>Nộp bài tập</span>
              <span className="text-[#6E6A61]">06</span>
            </Link>
            <Link
              href="/admin"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-between py-3.5 editorial-label text-[#6E6A61] hover:text-[#1A1917]"
            >
              <span>Cổng giảng viên</span>
              <span>ADMIN</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
