"use client";

import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import { formatDateTimeVN } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

interface StudentSummary {
  studentId: string;
  studentName: string;
  studentClass: string;
  studentEmail: string;
  totalSubmissions: number;
  lateSubmissions: number;
  gradedCount: number;
  averageScore: number | null;
  courses: string[];
  lastSubmittedAt: string;
}

export default function AdminStudentsPage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchStudents = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (classFilter !== "all") params.set("studentClass", classFilter);

    fetch(`/api/admin/students?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.students) setStudents(data.students);
        if (data.classes) setClasses(data.classes);
      })
      .catch(() => showToast("Lỗi tải danh sách sinh viên.", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => fetchStudents(), 200);
    return () => clearTimeout(timer);
  }, [search, classFilter]);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#0F6E56]">
          Theo dõi học tập
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#0B1F2E] mt-1">
          Quản lý Sinh viên Tham gia Học phần
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Tổng hợp tiến độ nộp bài, tình trạng đúng hạn và điểm trung bình theo từng sinh viên ({students.length} sinh viên).
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-editorial">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Tìm theo MSSV, Họ tên, Lớp hoặc Email sinh viên..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F6E56] bg-white"
            />
          </div>

          <div className="sm:col-span-4">
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-700 bg-white focus:border-[#0F6E56]"
            >
              <option value="all">Tất cả các lớp ({classes.length})</option>
              {classes.map((cls) => (
                <option key={cls} value={cls}>
                  Lớp {cls}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-editorial">
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-2 border-[#0F6E56] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Đang tổng hợp dữ liệu sinh viên...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-serif text-lg font-bold text-[#0B1F2E]">
              Chưa có dữ liệu sinh viên phù hợp
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9FAF8] text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">MSSV</th>
                  <th className="py-3.5 px-3">Họ và Tên</th>
                  <th className="py-3.5 px-3">Lớp &amp; Email</th>
                  <th className="py-3.5 px-3">Học Phần</th>
                  <th className="py-3.5 px-3 text-center">Tổng Bài Nộp</th>
                  <th className="py-3.5 px-3 text-center">Nộp Muộn</th>
                  <th className="py-3.5 px-3 text-center">Điểm TB</th>
                  <th className="py-3.5 px-4">Hoạt Động Gần Nhất</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((st) => (
                  <tr key={st.studentId} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 tabular-nums font-bold text-[#0B1F2E]">
                      {st.studentId}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-[#0B1F2E]">{st.studentName}</td>
                    <td className="py-3.5 px-3">
                      <span className="font-medium text-slate-700 block">{st.studentClass}</span>
                      <span className="text-[11px] text-slate-500 tabular-nums">{st.studentEmail}</span>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap gap-1">
                        {st.courses.map((code) => (
                          <span
                            key={code}
                            className="px-2 py-0.5 rounded-md bg-[#0B1F2E]/5 border border-[#0B1F2E]/10 text-[#0B1F2E] tabular-nums text-[11px] font-semibold"
                          >
                            {code}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-center font-serif text-base font-bold text-[#0B1F2E]">
                      {st.totalSubmissions}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          st.lateSubmissions > 0
                            ? "bg-rose-100 text-rose-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {st.lateSubmissions}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-center font-serif text-base font-bold text-[#0F6E56]">
                      {st.averageScore !== null ? st.averageScore : "—"}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {formatDateTimeVN(st.lastSubmittedAt)}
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
