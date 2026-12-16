"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bell,
  BookOpen,
  ChevronRight,
  ExternalLink,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  UploadCloud,
  User,
  Users,
  X,
} from "lucide-react";

const ADMIN_NAV = [
  { label: "Tổng quan thống kê", href: "/admin", icon: LayoutDashboard, group: "Tổng quan" },
  { label: "Quản lý bài tập", href: "/admin/assignments", icon: UploadCloud, group: "Đào tạo và thu bài" },
  { label: "Quản lý bài nộp", href: "/admin/submissions", icon: FileText, group: "Đào tạo và thu bài" },
  { label: "Quản lý học phần", href: "/admin/courses", icon: BookOpen, group: "Đào tạo và thu bài" },
  { label: "Quản lý tài liệu", href: "/admin/resources", icon: GraduationCap, group: "Đào tạo và thu bài" },
  { label: "Quản lý sinh viên", href: "/admin/students", icon: Users, group: "Đào tạo và thu bài" },
  { label: "Quản lý thông báo", href: "/admin/announcements", icon: Bell, group: "Nội dung và hệ thống" },
  { label: "Hồ sơ giảng viên", href: "/admin/profile", icon: User, group: "Nội dung và hệ thống" },
  { label: "Thư liên hệ", href: "/admin/messages", icon: Mail, group: "Nội dung và hệ thống" },
  { label: "Cài đặt và nhật ký", href: "/admin/settings", icon: Settings, group: "Nội dung và hệ thống" },
];

const NAV_GROUPS = ["Tổng quan", "Đào tạo và thu bài", "Nội dung và hệ thống"];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (!sidebarOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen]);

  useEffect(() => {
    if (isLoginPage) {
      setCheckingAuth(false);
      return;
    }

    fetch("/api/admin/auth/me")
      .then((res) => {
        if (!res.ok) {
          router.replace("/admin/login");
        } else {
          return res.json();
        }
      })
      .then((data) => {
        if (data && data.user) {
          setCurrentUser(data.user);
          setCheckingAuth(false);
        }
      })
      .catch(() => {
        router.replace("/admin/login");
      });
  }, [pathname, isLoginPage, router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#2F80ED] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium text-[#123B65]">
            Đang xác thực quyền truy cập giảng viên...
          </p>
        </div>
      </div>
    );
  }

  const activeNav = ADMIN_NAV.find((item) =>
    item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
  );

  return (
    <div className="min-h-screen bg-[#F4F7FB] font-sans text-base text-[#1D2939] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#123B65] text-[#D7E2E8] shrink-0 border-r border-white/10">
        {/* Brand */}
        <div className="px-5 py-6 border-b border-white/10">
          <p className="font-sans font-semibold text-xl tracking-tight text-white leading-tight truncate">
            Trịnh Minh Phú
          </p>
          <p className="text-[13px] text-[#9FB3BF] mt-0.5">Cổng quản trị giảng viên</p>
        </div>

        {/* Grouped Navigation */}
        <nav aria-label="Điều hướng quản trị" className="flex-1 px-3 py-5 space-y-6 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group} className="space-y-1">
              <p className="px-3 text-[13px] font-medium text-[#8FA4B0] mb-1.5">
                {group}
              </p>
              {ADMIN_NAV.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors duration-200 ${
                      isActive
                        ? "bg-[#2F80ED] text-white font-semibold"
                        : "text-[#B8C7D0] hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Profile & Logout */}
        <div className="p-4 border-t border-white/10 space-y-3 bg-black/15">
          <div className="px-1">
            <p className="text-[13px] font-semibold text-white truncate">
              {currentUser?.name || "ThS. Trịnh Minh Phú"}
            </p>
            <p className="text-[13px] text-[#9FB3BF] truncate">
              {currentUser?.email}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-[13px] font-semibold bg-white/10 text-white hover:bg-rose-600 transition-colors duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E4E7EC] h-16 flex items-center justify-between px-5 sm:px-8 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#123B65] hover:bg-[#E4E7EC]"
              aria-label="Mở thanh điều hướng"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-[#344054] min-w-0">
              <span className="truncate">Hệ thống quản lý giảng dạy</span>
              <ChevronRight className="w-4 h-4 shrink-0 text-[#9FB3BF]" />
              <span className="font-semibold text-[#123B65] truncate">
                {activeNav?.label || "Trang quản trị"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-semibold text-[#123B65] bg-[#F4F7FB] border border-[#E4E7EC] hover:border-[#2F80ED] hover:text-[#2F80ED] transition-colors duration-200"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Xem trang chính</span>
            </Link>

            <span className="text-[13px] font-medium text-[#123B65] hidden md:inline">
              {currentUser?.name || "Giảng viên"}
            </span>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-5 sm:p-8 overflow-y-auto max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#123B65]/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-[#123B65] text-white flex flex-col z-10 p-5 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <span className="font-sans font-semibold text-xl">Trịnh Minh Phú</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-2 text-[#B8C7D0] hover:text-white rounded-lg"
                aria-label="Đóng menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? "bg-[#2F80ED] text-white font-semibold"
                        : "text-[#B8C7D0] hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2.5 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 min-h-[44px] text-center text-sm font-semibold bg-rose-600 hover:bg-rose-700 rounded-lg text-white transition-colors duration-200"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
