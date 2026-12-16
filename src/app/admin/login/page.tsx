"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, Mail } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Email hoặc mật khẩu không chính xác.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Lỗi kết nối máy chủ khi đăng nhập.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#F4F7FB] font-sans text-base flex flex-col justify-center pt-[88px] pb-14 px-5 sm:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-2.5 text-center">
        <h1 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight text-[#123B65] leading-tight">
          Cổng quản trị giảng viên
        </h1>
        <p className="text-sm text-[#344054] text-balance">
          Hệ thống quản lý học tập và thu bài tập trực tuyến của ThS. Trịnh Minh Phú.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-9 px-6 sm:px-9 rounded-2xl border border-[#E4E7EC] shadow-editorial space-y-6">
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium text-[#123B65] mb-1.5"
              >
                Email giảng viên
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#344054] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@tnus.edu.vn"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E4E7EC] text-sm text-[#1D2939] placeholder:text-[#64748B] focus:border-[#2F80ED] bg-[#F4F7FB]"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-[#123B65] mb-1.5"
              >
                Mật khẩu quản trị
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#344054] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-[#E4E7EC] text-sm text-[#1D2939] placeholder:text-[#64748B] focus:border-[#2F80ED] bg-[#F4F7FB]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#344054] hover:text-[#123B65] hover:bg-white/80 transition-colors"
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-lg text-sm font-semibold text-white bg-[#2F80ED] hover:bg-[#206BC9] disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <span>{loading ? "Đang xác thực..." : "Đăng nhập cổng quản trị"}</span>
            </button>
          </form>

          <div className="text-center pt-4 border-t border-[#E4E7EC]">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#344054] hover:text-[#123B65] transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay về trang chủ công khai</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
