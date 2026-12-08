"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";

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
    <div className="min-h-[82vh] bg-[#F8FAFC] bg-editorial-grid flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-14 h-14 rounded-xl bg-[#0F2942] flex items-center justify-center text-white shadow-editorial mx-auto">
          <GraduationCap className="w-7 h-7 text-blue-300" />
        </div>
        <h1 className="mt-4 font-serif text-3xl font-bold text-[#0F2942]">
          Cổng Quản trị Giảng viên
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Hệ thống Quản lý Học tập &amp; Thu Bài tập Trực tuyến — ThS. Trịnh Minh Phú
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-9 shadow-editorial rounded-2xl border border-slate-200 space-y-6">
          <div className="flex items-center gap-2.5 text-xs text-[#0F2942] bg-[#F8FAFC] p-3.5 rounded-xl border border-slate-200">
            <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>Khu vực bảo mật chỉ dành cho Giảng viên và Quản trị viên.</span>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[#0F2942] mb-1.5"
              >
                Email Giảng viên
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@tnus.edu.vn"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] bg-white"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#0F2942] mb-1.5"
              >
                Mật khẩu quản trị
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] bg-white"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-lg text-sm font-semibold text-white bg-[#0F2942] hover:bg-[#163A5F] disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <span>{loading ? "Đang xác thực..." : "Đăng nhập Cổng Quản trị"}</span>
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <Link
              href="/"
              className="inline-flex items-center text-xs font-medium text-slate-600 hover:text-[#0F2942] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
              Quay về Trang chủ công khai
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
