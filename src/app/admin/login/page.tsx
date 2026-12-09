"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Lock, Mail } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    <div className="min-h-[82vh] bg-[#F9FAF8] flex flex-col justify-center py-14 px-5 sm:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-3 text-center">
        <h1 className="font-serif text-[clamp(2rem,4vw,2.75rem)] font-medium text-[#0B1F2E] leading-tight">
          Cổng quản trị giảng viên
        </h1>
        <p className="type-sm text-[#4A5D6A] text-balance">
          Hệ thống quản lý học tập và thu bài tập trực tuyến của ThS. Trịnh Minh Phú.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-9 px-6 sm:px-9 rounded-2xl border border-[#D6DFE3] shadow-editorial space-y-6">
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 type-sm flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block type-sm font-medium text-[#0B1F2E] mb-1.5"
              >
                Email giảng viên
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#4A5D6A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@tnus.edu.vn"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D6DFE3] type-sm text-[#0D1B24] placeholder:text-[#6B7E8A] focus:border-[#0F6E56] bg-[#F9FAF8]"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block type-sm font-medium text-[#0B1F2E] mb-1.5"
              >
                Mật khẩu quản trị
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#4A5D6A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D6DFE3] type-sm text-[#0D1B24] placeholder:text-[#6B7E8A] focus:border-[#0F6E56] bg-[#F9FAF8]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-lg type-sm font-semibold text-white bg-[#0F6E56] hover:bg-[#0B5643] disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <span>{loading ? "Đang xác thực..." : "Đăng nhập cổng quản trị"}</span>
            </button>
          </form>

          <div className="text-center pt-4 border-t border-[#EEF2F0]">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 type-sm font-medium text-[#4A5D6A] hover:text-[#0B1F2E] transition-colors duration-200"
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
