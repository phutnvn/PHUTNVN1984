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
  { label: "Dashboard Thống kê", href: "/admin", icon: LayoutDashboard, group: "Tổng quan" },
  { label: "Quản lý Bài tập", href: "/admin/assignments", icon: UploadCloud, group: "Đào tạo & Thu bài" },
  { label: "Quản lý Bài nộp", href: "/admin/submissions", icon: FileText, group: "Đào tạo & Thu bài" },
  { label: "Quản lý Học phần", href: "/admin/courses", icon: BookOpen, group: "Đào tạo & Thu bài" },
  { label: "Quản lý Tài liệu", href: "/admin/resources", icon: GraduationCap, group: "Đào tạo & Thu bài" },
  { label: "Quản lý Sinh viên", href: "/admin/students", icon: Users, group: "Đào tạo & Thu bài" },
  { label: "Quản lý Thông báo", href: "/admin/announcements", icon: Bell, group: "Nội dung & Hệ thống" },
  { label: "Hồ sơ Giảng viên", href: "/admin/profile", icon: User, group: "Nội dung & Hệ thống" },
  { label: "Thư Liên hệ", href: "/admin/messages", icon: Mail, group: "Nội dung & Hệ thống" },
  { label: "Cài đặt & Nhật ký", href: "/admin/settings", icon: Settings, group: "Nội dung & Hệ thống" },
];

const NAV_GROUPS = ["Tổng quan", "Đào tạo & Thu bài", "Nội dung & Hệ thống"];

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
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <div className="w-9 h-9 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-[#0F2942]">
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
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#0F2942] text-slate-200 shrink-0 border-r border-slate-800">
        {/* Brand */}
        <div className="px-5 py-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-serif font-bold text-base tracking-tight text-white leading-tight truncate">
              TRINH MINH PHU
            </p>
            <p className="text-[11px] text-slate-300">Cổng Quản trị Giảng viên</p>
          </div>
        </div>

        {/* Grouped Navigation */}
        <nav aria-label="Điều hướng quản trị" className="flex-1 px-3 py-5 space-y-5 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group} className="space-y-1">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5">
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
                    className={`flex items-center px-3 py-2.5 rounded-lg text-xs font-medium transition-colors duration-200 ${
                      isActive
                        ? "bg-[#2563EB] text-white font-semibold shadow-sm"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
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
        <div className="p-4 border-t border-white/10 space-y-3 bg-slate-950/20">
          <div className="flex items-center gap-2.5 px-1">
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-white font-serif font-bold text-sm shrink-0">
              P
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {currentUser?.name || "ThS. Trịnh Minh Phú"}
              </p>
              <p className="text-[10px] text-slate-400 truncate font-mono">
                {currentUser?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-3 py-2 rounded-lg text-xs font-semibold bg-rose-500/15 text-rose-200 border border-rose-500/20 hover:bg-rose-600 hover:text-white transition-colors duration-200"
          >
            <LogOut className="w-3.5 h-3.5 mr-2" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 h-16 flex items-center justify-between px-4 sm:px-8 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Mở thanh điều hướng"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 min-w-0">
              <span className="truncate">Hệ thống Quản lý Giảng dạy</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span className="font-semibold text-[#0F2942] truncate">
                {activeNav?.label || "Trang Quản trị"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0F2942] bg-[#F8FAFC] border border-slate-200 hover:bg-slate-100 transition-colors duration-200"
            >
              <ExternalLink className="w-3.5 h-3.5 mr-1.5 text-[#2563EB]" />
              Xem trang chính
            </Link>

            <div className="h-4 w-px bg-slate-200" aria-hidden="true" />

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#0F2942] hidden md:inline">
                {currentUser?.name || "Giảng viên"}
              </span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-[#0F2942] text-white flex flex-col z-10 p-4 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-white" />
                </div>
                <span className="font-serif font-bold text-base">TRINH MINH PHU</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-2 text-slate-300 hover:text-white rounded-lg"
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
                    className={`flex items-center px-3 py-2.5 min-h-[44px] rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? "bg-[#2563EB] text-white font-semibold"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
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
              className="w-full py-2.5 min-h-[44px] text-center text-xs font-semibold bg-rose-600 hover:bg-rose-700 rounded-lg text-white transition-colors"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
