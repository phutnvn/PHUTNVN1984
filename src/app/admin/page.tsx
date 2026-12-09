"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle,
  Clock,
  Download,
  FileCheck,
  Plus,
  TrendingUp,
  UploadCloud,
} from "lucide-react";
import { formatDateTimeVN } from "@/lib/utils";

interface DashboardStats {
  totalCourses: number;
  openAssignments: number;
  totalSubmissions: number;
  unreviewedSubmissions: number;
  lateSubmissions: number;
  unreadMessagesCount: number;
  recentSubmissions: any[];
  courseStats: Array<{
    id: string;
    code: string;
    name: string;
    submissionsCount: number;
  }>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setStats(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-8 h-8 border-2 border-[#0F6E56] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs text-slate-500">Đang tổng hợp dữ liệu học phần và bài nộp...</p>
      </div>
    );
  }

  const s = stats || {
    totalCourses: 0,
    openAssignments: 0,
    totalSubmissions: 0,
    unreviewedSubmissions: 0,
    lateSubmissions: 0,
    unreadMessagesCount: 0,
    recentSubmissions: [],
    courseStats: [],
  };

  const maxSub = Math.max(...s.courseStats.map((c) => c.submissionsCount), 1);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0F6E56]">
            Tổng quan học kỳ
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#0B1F2E] mt-1">
            Dashboard Quản trị
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Theo dõi tiến độ nộp bài, tình trạng học phần và thống kê học tập sinh viên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/admin/assignments"
            className="inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0B1F2E] text-white hover:bg-[#143147] transition-colors duration-200"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Tạo bài tập mới
          </Link>
          <Link
            href="/admin/submissions"
            className="inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0F6E56] text-white hover:bg-[#0B5643] transition-colors duration-200"
          >
            Quản lý bài nộp
          </Link>
        </div>
      </div>

      {/* 1. KEY METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-editorial">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">Tổng Học Phần</span>
            <div className="w-8 h-8 rounded-lg bg-[#0B1F2E]/5 text-[#0B1F2E] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <p className="font-serif text-3xl font-bold text-[#0B1F2E] leading-none">
            {s.totalCourses}
          </p>
          <p className="text-xs text-slate-500 mt-2">Đang hoạt động trong kỳ</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-editorial">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">Bài Tập Đang Mở</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <UploadCloud className="w-4 h-4" />
            </div>
          </div>
          <p className="font-serif text-3xl font-bold text-emerald-700 leading-none">
            {s.openAssignments}
          </p>
          <p className="text-xs text-slate-500 mt-2">Đang tiếp nhận bài làm</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-editorial">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">Tổng Số Bài Nộp</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0F6E56] flex items-center justify-center">
              <FileCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="font-serif text-3xl font-bold text-[#0B1F2E] leading-none">
            {s.totalSubmissions}
          </p>
          <p className="text-xs text-slate-500 mt-2">Tất cả bài sinh viên gửi</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-editorial">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">Bài Chưa Chấm</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="font-serif text-3xl font-bold text-amber-700 leading-none">
            {s.unreviewedSubmissions}
          </p>
          <p className="text-xs text-slate-500 mt-2">Cần đánh giá &amp; cho điểm</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-editorial">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">Bài Nộp Muộn</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="font-serif text-3xl font-bold text-rose-700 leading-none">
            {s.lateSubmissions}
          </p>
          <p className="text-xs text-slate-500 mt-2">Sau mốc hạn chót</p>
        </div>
      </div>

      {/* 2. CHARTS & STATISTICS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-editorial space-y-5">
          <div className="border-b border-slate-100 pb-3.5">
            <h2 className="font-serif text-xl font-bold text-[#0B1F2E] flex items-center">
              <TrendingUp className="w-4 h-4 mr-2 text-[#0F6E56]" />
              Phân Bổ Bài Nộp Theo Học Phần
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Thống kê số lượng bài sinh viên đã nộp ở từng môn học
            </p>
          </div>

          <div className="space-y-4">
            {s.courseStats.length === 0 ? (
              <p className="text-xs text-slate-500 italic">Chưa có dữ liệu học phần.</p>
            ) : (
              s.courseStats.map((cs) => {
                const percent = Math.round((cs.submissionsCount / maxSub) * 100);
                return (
                  <div key={cs.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-[#0B1F2E]">
                      <span className="truncate pr-3">
                        <span className="tabular-nums text-[#0F6E56]">{cs.code}</span> &mdash; {cs.name}
                      </span>
                      <span className="shrink-0 tabular-nums">{cs.submissionsCount} bài</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-[#0B1F2E] h-2.5 rounded-full transition-colors duration-300"
                        style={{ width: `${Math.max(percent, 6)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-editorial flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-100 pb-3.5 mb-5">
              <h2 className="font-serif text-xl font-bold text-[#0B1F2E] flex items-center">
                <CheckCircle className="w-4 h-4 mr-2 text-emerald-600" />
                Tỷ Lệ Hoàn Thành &amp; Chấm Bài
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F9FAF8] border border-slate-200">
                <p className="text-xs text-slate-600 font-medium">Tỷ lệ nộp đúng hạn</p>
                <p className="font-serif text-3xl font-bold text-emerald-700 mt-1.5 leading-none">
                  {s.totalSubmissions > 0
                    ? `${Math.round(
                        ((s.totalSubmissions - s.lateSubmissions) / s.totalSubmissions) * 100
                      )}%`
                    : "100%"}
                </p>
                <p className="text-xs text-slate-500 mt-1.5">
                  {s.totalSubmissions - s.lateSubmissions} / {s.totalSubmissions} bài đúng hạn
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F9FAF8] border border-slate-200">
                <p className="text-xs text-slate-600 font-medium">Tỷ lệ đã chấm điểm</p>
                <p className="font-serif text-3xl font-bold text-[#0F6E56] mt-1.5 leading-none">
                  {s.totalSubmissions > 0
                    ? `${Math.round(
                        ((s.totalSubmissions - s.unreviewedSubmissions) / s.totalSubmissions) * 100
                      )}%`
                    : "0%"}
                </p>
                <p className="text-xs text-slate-500 mt-1.5">
                  {s.totalSubmissions - s.unreviewedSubmissions} / {s.totalSubmissions} bài đã chấm
                </p>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-blue-50/70 border border-blue-200/70 text-xs text-[#0B1F2E] space-y-1">
              <p className="font-semibold">Lối tắt nhanh cho giảng viên</p>
              <p className="text-slate-600 leading-relaxed">
                Bạn có <strong>{s.unreviewedSubmissions}</strong> bài nộp đang chờ chấm điểm. Truy cập mục Quản lý Bài nộp để tải hàng loạt tệp ZIP hoặc nhập điểm số và nhận xét.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-5">
            <Link
              href="/admin/submissions"
              className="inline-flex items-center text-xs font-semibold text-[#0F6E56] hover:text-[#0B1F2E] transition-colors"
            >
              Vào chấm bài tập ngay <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. RECENT SUBMISSIONS TABLE */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-editorial space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0B1F2E]">
              Bài Nộp Mới Nhất Cần Xem Xét
            </h2>
            <p className="text-xs text-slate-500">
              Danh sách các bài làm sinh viên gửi gần đây nhất
            </p>
          </div>
          <Link
            href="/admin/submissions"
            className="text-xs font-semibold text-[#0F6E56] hover:text-[#0B1F2E] inline-flex items-center transition-colors"
          >
            Xem toàn bộ ({s.totalSubmissions}) <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {s.recentSubmissions.length === 0 ? (
          <p className="text-sm text-slate-500 italic py-6 text-center">Chưa có bài nộp nào.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9FAF8] text-slate-600 font-semibold border-y border-slate-200">
                <tr>
                  <th className="py-3 px-3">Mã Biên Nhận</th>
                  <th className="py-3 px-3">Sinh Viên</th>
                  <th className="py-3 px-3">Học Phần &amp; Bài Tập</th>
                  <th className="py-3 px-3">Thời Gian Nộp</th>
                  <th className="py-3 px-3">Trạng Thái</th>
                  <th className="py-3 px-3">Điểm Số</th>
                  <th className="py-3 px-3 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {s.recentSubmissions.map((sub: any) => (
                  <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 tabular-nums font-bold text-[#0B1F2E]">
                      {sub.receiptCode}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-[#0B1F2E]">{sub.studentName}</p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {sub.studentId} &mdash; {sub.studentClass}
                      </p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-[#0B1F2E]">{sub.assignment.title}</p>
                      <p className="text-[11px] tabular-nums text-slate-500">
                        {sub.assignment.course.code}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      {formatDateTimeVN(sub.submittedAt)}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          sub.isLate
                            ? "bg-rose-100 text-rose-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {sub.isLate ? "Nộp muộn" : "Đúng hạn"}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-[#0B1F2E]">
                      {sub.score !== null ? `${sub.score} đ` : "—"}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <a
                        href={`/api/submissions/${sub.id}/download`}
                        className="inline-flex items-center p-2 text-slate-600 hover:text-[#0F6E56] rounded-lg bg-slate-100 hover:bg-blue-50 transition-colors"
                        title="Tải tệp bài nộp"
                        aria-label={`Tải tệp bài nộp ${sub.receiptCode}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
