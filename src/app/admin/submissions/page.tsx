"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { formatDateTimeVN, formatBytes } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import ConfirmModal from "@/components/ui/ConfirmModal";

interface SubmissionItem {
  id: string;
  receiptCode: string;
  studentName: string;
  studentId: string;
  studentClass: string;
  studentEmail: string;
  attemptNumber: number;
  fileName: string;
  fileOriginalName: string;
  fileSize: number;
  notes: string | null;
  submittedAt: string;
  isLate: boolean;
  score: number | null;
  feedback: string | null;
  gradingStatus: string;
  assignment: {
    id: string;
    title: string;
    deadline: string;
    course: {
      id: string;
      code: string;
      name: string;
    };
  };
}

export default function AdminSubmissionsPage() {
  const { showToast } = useToast();
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [assignmentFilter, setAssignmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [timingFilter, setTimingFilter] = useState("all");

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [lateCount, setLateCount] = useState(0);

  const [courses, setCourses] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [batchDownloading, setBatchDownloading] = useState(false);

  // Grading Modal
  const [activeGradingSub, setActiveGradingSub] = useState<SubmissionItem | null>(null);
  const [scoreInput, setScoreInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");
  const [gradingStatusInput, setGradingStatusInput] = useState("GRADED");
  const [gradingSaving, setGradingSaving] = useState(false);
  const [gradeSuccess, setGradeSuccess] = useState<string | null>(null);

  // Delete confirm modal
  const [deleteTarget, setDeleteTarget] = useState<SubmissionItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSubmissions = useCallback(
    (targetPage = page) => {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (courseFilter !== "all") params.set("courseId", courseFilter);
      if (assignmentFilter !== "all") params.set("assignmentId", assignmentFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (timingFilter !== "all") params.set("timing", timingFilter);
      params.set("page", String(targetPage));
      params.set("limit", "20");

      fetch(`/api/admin/submissions?${params.toString()}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.submissions) setSubmissions(data.submissions);
          if (data.pagination) {
            setTotalPages(data.pagination.totalPages);
            setTotalCount(data.pagination.total);
            setLateCount(data.pagination.lateCount);
          }
        })
        .catch(() => showToast("Lỗi tải danh sách bài nộp.", "error"))
        .finally(() => setLoading(false));
    },
    [search, courseFilter, assignmentFilter, statusFilter, timingFilter, page, showToast]
  );

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/courses").then((r) => r.json()),
      fetch("/api/assignments").then((r) => r.json()),
    ])
      .then(([courseData, assignData]) => {
        if (courseData.courses) setCourses(courseData.courses);
        if (assignData.assignments) setAssignments(assignData.assignments);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSubmissions(page);
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchSubmissions, page]);

  const handleFilterChange = (setter: (val: string) => void, val: string) => {
    setter(val);
    setPage(1);
    setSelectedIds([]);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(submissions.map((s) => s.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBatchDownload = async () => {
    if (selectedIds.length === 0 && assignmentFilter === "all") {
      showToast("Vui lòng chọn ít nhất một bài nộp hoặc chọn một bài tập cụ thể.", "warning");
      return;
    }

    setBatchDownloading(true);
    try {
      const res = await fetch("/api/admin/submissions/batch-download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionIds: selectedIds.length > 0 ? selectedIds : undefined,
          assignmentId: selectedIds.length === 0 ? assignmentFilter : undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        showToast(err.error || "Lỗi tạo tệp ZIP.", "error");
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `BaiNop_SinhVien_${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast("Đang tải tệp nén ZIP bài nộp...", "success");
    } catch {
      showToast("Lỗi tải tệp ZIP hàng loạt.", "error");
    } finally {
      setBatchDownloading(false);
    }
  };

  const handleExportCSV = () => {
    const params = new URLSearchParams();
    if (assignmentFilter !== "all") params.set("assignmentId", assignmentFilter);
    if (courseFilter !== "all") params.set("courseId", courseFilter);
    window.open(`/api/admin/submissions/export?${params.toString()}`, "_blank");
    showToast("Đang xuất báo cáo CSV...", "info");
  };

  const openGradingModal = (sub: SubmissionItem) => {
    setActiveGradingSub(sub);
    setScoreInput(sub.score !== null ? String(sub.score) : "");
    setFeedbackInput(sub.feedback || "");
    setGradingStatusInput(sub.gradingStatus || "GRADED");
    setGradeSuccess(null);
  };

  const saveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGradingSub) return;

    setGradingSaving(true);
    setGradeSuccess(null);

    try {
      const res = await fetch(`/api/admin/submissions/${activeGradingSub.id}/grade`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: scoreInput,
          feedback: feedbackInput,
          gradingStatus: gradingStatusInput,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Lỗi lưu điểm.", "error");
      } else {
        setGradeSuccess("Đã lưu điểm và nhận xét thành công!");
        showToast("Đã lưu điểm bài nộp thành công!", "success");
        setSubmissions((prev) =>
          prev.map((s) => (s.id === activeGradingSub.id ? { ...s, ...data.submission } : s))
        );
        setTimeout(() => {
          setActiveGradingSub(null);
        }, 700);
      }
    } catch {
      showToast("Lỗi kết nối khi lưu điểm.", "error");
    } finally {
      setGradingSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/submissions?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Đã xóa bài nộp.", "success");
        setDeleteTarget(null);
        setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
        fetchSubmissions(page);
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.error || "Lỗi xóa bài nộp.", "error");
      }
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Bulk Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0F6E56]">
            Thu bài &amp; Chấm điểm
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#0B1F2E] mt-1">
            Quản lý Bài nộp của Sinh viên
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Tổng cộng: <strong className="text-[#0B1F2E]">{totalCount} bài nộp</strong> ({lateCount} bài nộp muộn)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleBatchDownload}
            disabled={batchDownloading}
            className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0B1F2E] text-white hover:bg-[#143147] disabled:bg-slate-400 transition-colors duration-200 flex items-center"
          >
            <Archive className="w-3.5 h-3.5 mr-1.5" />
            <span>
              {batchDownloading
                ? "Đang đóng gói ZIP..."
                : selectedIds.length > 0
                ? `Tải ${selectedIds.length} bài đã chọn (ZIP)`
                : "Tải toàn bộ bài tập đang lọc (ZIP)"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800 transition-colors duration-200 flex items-center"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" />
            <span>Xuất Excel / CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-editorial space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Tìm theo MSSV, Họ tên, Lớp, Mã biên nhận..."
              value={search}
              onChange={(e) => handleFilterChange(setSearch, e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F6E56] bg-white"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={courseFilter}
              onChange={(e) => handleFilterChange(setCourseFilter, e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-700 bg-white focus:border-[#0F6E56]"
            >
              <option value="all">Tất cả môn học</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              value={assignmentFilter}
              onChange={(e) => handleFilterChange(setAssignmentFilter, e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-700 bg-white focus:border-[#0F6E56]"
            >
              <option value="all">Tất cả bài tập</option>
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={timingFilter}
              onChange={(e) => handleFilterChange(setTimingFilter, e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-700 bg-white focus:border-[#0F6E56]"
            >
              <option value="all">Tất cả thời gian</option>
              <option value="on_time">Đúng hạn</option>
              <option value="late">Nộp muộn</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-4">
            <span>
              Đang chọn: <strong className="text-[#0B1F2E]">{selectedIds.length}</strong> bài nộp
            </span>
            <button
              type="button"
              onClick={() => fetchSubmissions(page)}
              className="text-[#0F6E56] hover:text-[#0B1F2E] inline-flex items-center font-semibold transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1" />
              Làm mới danh sách
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500 mr-1">Trạng thái chấm:</span>
            <button
              type="button"
              onClick={() => handleFilterChange(setStatusFilter, "all")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                statusFilter === "all"
                  ? "bg-[#0B1F2E] text-white font-semibold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Tất cả
            </button>
            <button
              type="button"
              onClick={() => handleFilterChange(setStatusFilter, "PENDING")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                statusFilter === "PENDING"
                  ? "bg-amber-600 text-white font-semibold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Chờ chấm
            </button>
            <button
              type="button"
              onClick={() => handleFilterChange(setStatusFilter, "GRADED")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                statusFilter === "GRADED"
                  ? "bg-emerald-700 text-white font-semibold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Đã chấm
            </button>
            <button
              type="button"
              onClick={() => handleFilterChange(setStatusFilter, "NEEDS_REVISION")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                statusFilter === "NEEDS_REVISION"
                  ? "bg-rose-600 text-white font-semibold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Cần chỉnh sửa
            </button>
          </div>
        </div>
      </div>

      {/* Submissions Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-editorial">
        {loading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-2 border-[#0F6E56] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Đang nạp danh sách bài nộp...</p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-serif text-lg font-bold text-[#0B1F2E]">Không tìm thấy bài nộp nào</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Thử thay đổi từ khóa tìm kiếm hoặc điều chỉnh lại bộ lọc.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9FAF8] text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 w-10">
                    <input
                      type="checkbox"
                      aria-label="Chọn tất cả bài nộp"
                      checked={
                        submissions.length > 0 && selectedIds.length === submissions.length
                      }
                      onChange={handleSelectAll}
                      className="rounded border-slate-300 text-[#0F6E56] focus:ring-[#0F6E56]"
                    />
                  </th>
                  <th className="py-3.5 px-3">Mã Biên Nhận</th>
                  <th className="py-3.5 px-3">Sinh Viên</th>
                  <th className="py-3.5 px-3">Lớp &amp; Email</th>
                  <th className="py-3.5 px-3">Học Phần &amp; Bài Tập</th>
                  <th className="py-3.5 px-3">Tệp Bài Làm</th>
                  <th className="py-3.5 px-3">Thời Gian Nộp</th>
                  <th className="py-3.5 px-3">Trạng Thái</th>
                  <th className="py-3.5 px-3 text-center">Điểm</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {submissions.map((sub) => {
                  const isSelected = selectedIds.includes(sub.id);
                  return (
                    <tr
                      key={sub.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        isSelected ? "bg-blue-50/60" : ""
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <input
                          type="checkbox"
                          aria-label={`Chọn bài nộp ${sub.receiptCode}`}
                          checked={isSelected}
                          onChange={() => handleSelectOne(sub.id)}
                          className="rounded border-slate-300 text-[#0F6E56] focus:ring-[#0F6E56]"
                        />
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="tabular-nums font-bold text-[#0B1F2E] block">
                          {sub.receiptCode}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Lần #{sub.attemptNumber || 1}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <p className="font-semibold text-[#0B1F2E]">{sub.studentName}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          MSSV: {sub.studentId}
                        </p>
                      </td>

                      <td className="py-3.5 px-3">
                        <p className="font-medium text-slate-700">{sub.studentClass}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums truncate max-w-[140px]">
                          {sub.studentEmail}
                        </p>
                      </td>

                      <td className="py-3.5 px-3 max-w-[200px]">
                        <p className="font-semibold text-[#0B1F2E] truncate">
                          {sub.assignment.title}
                        </p>
                        <p className="text-[11px] tabular-nums text-slate-500">
                          {sub.assignment.course.code}
                        </p>
                      </td>

                      <td className="py-3.5 px-3">
                        <a
                          href={`/api/submissions/${sub.id}/download`}
                          className="font-medium text-[#0F6E56] hover:text-[#0B1F2E] hover:underline flex items-center truncate max-w-[160px]"
                          title="Tải tệp này"
                        >
                          <Download className="w-3 h-3 mr-1 shrink-0" />
                          <span className="truncate">{sub.fileOriginalName}</span>
                        </a>
                        <span className="text-[11px] text-slate-500 block mt-0.5">
                          {formatBytes(sub.fileSize)}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                        {formatDateTimeVN(sub.submittedAt)}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            sub.isLate
                              ? "bg-rose-100 text-rose-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {sub.isLate ? "Nộp muộn" : "Đúng hạn"}
                        </span>
                        <span
                          className={`inline-block ml-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            sub.gradingStatus === "GRADED"
                              ? "bg-blue-100 text-blue-800"
                              : sub.gradingStatus === "NEEDS_REVISION"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {sub.gradingStatus === "GRADED"
                            ? "Đã chấm"
                            : sub.gradingStatus === "NEEDS_REVISION"
                            ? "Sửa lại"
                            : "Chờ"}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        {sub.score !== null ? (
                          <span className="font-serif font-bold text-base text-[#0B1F2E] bg-blue-50 px-2.5 py-0.5 rounded-md">
                            {sub.score}
                          </span>
                        ) : (
                          <span className="text-slate-400 font-bold">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openGradingModal(sub)}
                          className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0F6E56] text-white hover:bg-[#0B5643] transition-colors"
                          title="Chấm điểm và nhận xét"
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Chấm
                        </button>
                        <a
                          href={`/api/submissions/${sub.id}/download`}
                          className="inline-flex items-center p-1.5 text-slate-600 hover:text-[#0B1F2E] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                          title="Tải tệp bài nộp"
                          aria-label={`Tải bài nộp ${sub.receiptCode}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(sub)}
                          className="inline-flex items-center p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Xóa bài nộp"
                          aria-label={`Xóa bài nộp ${sub.receiptCode}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3.5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600 bg-[#F9FAF8]">
            <span>
              Trang <strong className="text-[#0B1F2E]">{page}</strong> / {totalPages} (Tổng {totalCount} bài)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Trước
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                Sau <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* GRADING MODAL */}
      {activeGradingSub && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="grading-modal-title"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative space-y-5">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-200">
              <h3
                id="grading-modal-title"
                className="font-serif text-2xl font-bold text-[#0B1F2E]"
              >
                Chấm Điểm &amp; Đánh Giá Bài Nộp
              </h3>
              <button
                type="button"
                onClick={() => setActiveGradingSub(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#F9FAF8] p-4 rounded-xl border border-slate-200 text-xs space-y-1.5 text-slate-700">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Sinh viên:</span>
                <strong className="text-[#0B1F2E]">
                  {activeGradingSub.studentName} ({activeGradingSub.studentId})
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Lớp / Lần nộp:</span>
                <span>
                  {activeGradingSub.studentClass} &bull; Lần #{activeGradingSub.attemptNumber || 1}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Bài tập:</span>
                <span className="font-semibold text-[#0B1F2E]">{activeGradingSub.assignment.title}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Tệp bài làm:</span>
                <a
                  href={`/api/submissions/${activeGradingSub.id}/download`}
                  className="text-[#0F6E56] hover:underline font-semibold flex items-center"
                >
                  <Download className="w-3 h-3 mr-1" />
                  {activeGradingSub.fileOriginalName}
                </a>
              </div>
              {activeGradingSub.notes && (
                <div className="pt-2 border-t border-slate-200">
                  <span className="text-slate-500 block">Lời nhắn của sinh viên:</span>
                  <p className="italic text-slate-600">{activeGradingSub.notes}</p>
                </div>
              )}
            </div>

            {gradeSuccess && (
              <div
                role="status"
                className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{gradeSuccess}</span>
              </div>
            )}

            <form onSubmit={saveGrade} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="grade-score"
                    className="block text-xs font-semibold text-[#0B1F2E] mb-1.5"
                  >
                    Điểm số (Thang điểm 10)
                  </label>
                  <input
                    id="grade-score"
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    placeholder="VD: 8.5"
                    value={scoreInput}
                    onChange={(e) => setScoreInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-bold text-[#0B1F2E] focus:border-[#0F6E56]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="grade-status"
                    className="block text-xs font-semibold text-[#0B1F2E] mb-1.5"
                  >
                    Trạng thái chấm
                  </label>
                  <select
                    id="grade-status"
                    value={gradingStatusInput}
                    onChange={(e) => setGradingStatusInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 bg-white focus:border-[#0F6E56]"
                  >
                    <option value="GRADED">Đã chấm điểm</option>
                    <option value="PENDING">Chờ chấm / Chưa hoàn tất</option>
                    <option value="NEEDS_REVISION">Yêu cầu nộp lại / chỉnh sửa</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="grade-feedback"
                  className="block text-xs font-semibold text-[#0B1F2E] mb-1.5"
                >
                  Nhận xét &amp; Góp ý của Giảng viên
                </label>
                <textarea
                  id="grade-feedback"
                  rows={4}
                  placeholder="Ghi nhận ưu điểm và các lỗi kỹ thuật sinh viên cần cải thiện..."
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveGradingSub(null)}
                  className="w-1/2 py-2.5 px-4 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={gradingSaving}
                  className="w-1/2 py-2.5 px-4 rounded-lg bg-[#0F6E56] text-xs font-semibold text-white hover:bg-[#0B5643] disabled:bg-slate-400 transition-colors"
                >
                  {gradingSaving ? "Đang lưu..." : "Lưu Điểm & Phản Hồi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Xác nhận xóa bài nộp"
        description={`Bạn có chắc chắn muốn xóa bài nộp ${deleteTarget?.receiptCode} của sinh viên ${deleteTarget?.studentName} (${deleteTarget?.studentId})?`}
        confirmLabel="Xóa bài nộp"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
