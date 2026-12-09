"use client";

import { useEffect, useState } from "react";
import { BookOpen, Edit, Plus, Trash2, X } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import ConfirmModal from "@/components/ui/ConfirmModal";

interface Course {
  id: string;
  code: string;
  name: string;
  description: string;
  credits: number | null;
  lessonHours: number | null;
  targetStudents: string | null;
  objectives: string | null;
  syllabus: string | null;
  semester: string | null;
  academicYear: string | null;
  isActive: boolean;
  _count?: {
    assignments: number;
    resources: number;
  };
}

export default function AdminCoursesPage() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [credits, setCredits] = useState("3");
  const [lessonHours, setLessonHours] = useState("45");
  const [targetStudents, setTargetStudents] = useState("");
  const [objectives, setObjectives] = useState("");
  const [syllabus, setSyllabus] = useState("");
  const [semester, setSemester] = useState("Học kỳ 1");
  const [academicYear, setAcademicYear] = useState("2025 - 2026");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCourses = () => {
    setLoading(true);
    fetch("/api/admin/courses")
      .then((res) => res.json())
      .then((data) => {
        if (data.courses) setCourses(data.courses);
      })
      .catch(() => showToast("Lỗi tải danh sách học phần.", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setCode("");
    setName("");
    setDescription("");
    setCredits("3");
    setLessonHours("45");
    setTargetStudents("");
    setObjectives("");
    setSyllabus("");
    setSemester("Học kỳ 1");
    setAcademicYear("2025 - 2026");
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (c: Course) => {
    setEditingId(c.id);
    setCode(c.code);
    setName(c.name);
    setDescription(c.description);
    setCredits(c.credits ? String(c.credits) : "");
    setLessonHours(c.lessonHours ? String(c.lessonHours) : "");
    setTargetStudents(c.targetStudents || "");
    setObjectives(c.objectives || "");
    setSyllabus(c.syllabus || "");
    setSemester(c.semester || "Học kỳ 1");
    setAcademicYear(c.academicYear || "2025 - 2026");
    setIsActive(c.isActive);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      id: editingId,
      code,
      name,
      description,
      credits,
      lessonHours,
      targetStudents,
      objectives,
      syllabus,
      semester,
      academicYear,
      isActive,
    };

    try {
      const method = editingId ? "PUT" : "POST";
      const res = await fetch("/api/admin/courses", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        showToast(
          editingId ? "Cập nhật học phần thành công!" : "Thêm học phần mới thành công!",
          "success"
        );
        setIsModalOpen(false);
        fetchCourses();
      } else {
        showToast(data.error || "Lỗi lưu học phần.", "error");
      }
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/courses?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast("Đã xóa học phần thành công.", "success");
        setDeleteTarget(null);
        fetchCourses();
      } else {
        showToast(data.error || "Lỗi xóa học phần.", "error");
      }
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0F6E56]">
            Chương trình giảng dạy
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#0B1F2E] mt-1">
            Quản lý Học phần Giảng dạy
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Thêm mới, cập nhật đề cương, tín chỉ hoặc ẩn/hiện môn học trên giao diện sinh viên.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0F6E56] text-white hover:bg-[#0B5643] transition-colors duration-200 shrink-0"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Thêm học phần mới
        </button>
      </div>

      {/* Courses List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-editorial">
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-2 border-[#0F6E56] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Đang tải danh sách môn học...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-serif text-lg font-bold text-[#0B1F2E]">Chưa có học phần nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9FAF8] text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Mã Môn</th>
                  <th className="py-3.5 px-3">Tên Môn Học</th>
                  <th className="py-3.5 px-3">Tín Chỉ / Tiết</th>
                  <th className="py-3.5 px-3">Học Kỳ &amp; Năm Học</th>
                  <th className="py-3.5 px-3 text-center">Bài Tập</th>
                  <th className="py-3.5 px-3 text-center">Tài Liệu</th>
                  <th className="py-3.5 px-3">Hiển Thị</th>
                  <th className="py-3.5 px-4 text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="tabular-nums font-bold text-[#0B1F2E] bg-[#0B1F2E]/5 border border-[#0B1F2E]/10 px-2 py-0.5 rounded-md">
                        {c.code}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-semibold text-[#0B1F2E]">{c.name}</p>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {c.description}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                      {c.credits ? `${c.credits} TC` : "—"}
                      {c.lessonHours ? ` (${c.lessonHours} tiết)` : ""}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                      {c.semester} &mdash; {c.academicYear}
                    </td>
                    <td className="py-3.5 px-3 text-center font-serif text-base font-bold text-[#0B1F2E]">
                      {c._count?.assignments ?? 0}
                    </td>
                    <td className="py-3.5 px-3 text-center font-serif text-base font-bold text-[#0B1F2E]">
                      {c._count?.resources ?? 0}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          c.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {c.isActive ? "Đang mở" : "Đã ẩn"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(c)}
                        className="p-2 text-slate-600 hover:text-[#0F6E56] hover:bg-blue-50 rounded-lg transition-colors"
                        title="Chỉnh sửa"
                        aria-label={`Chỉnh sửa ${c.code}`}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Xóa"
                        aria-label={`Xóa ${c.code}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
        >
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-200">
              <h3
                id="course-modal-title"
                className="font-serif text-2xl font-bold text-[#0B1F2E]"
              >
                {editingId ? "Chỉnh Sửa Học Phần" : "Thêm Học Phần Mới"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Mã môn học <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="VD: IT3010"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs sm:text-sm tabular-nums uppercase text-slate-900 focus:border-[#0F6E56]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Tên môn học <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="VD: Lập trình Web Nâng cao"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs sm:text-sm text-slate-900 focus:border-[#0F6E56]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Số tín chỉ
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    placeholder="3"
                    value={credits}
                    onChange={(e) => setCredits(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Tổng số tiết
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="300"
                    placeholder="45"
                    value={lessonHours}
                    onChange={(e) => setLessonHours(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                  Mô tả môn học <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Mô tả tóm tắt nội dung và mục tiêu học phần..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                  Đối tượng sinh viên
                </label>
                <input
                  type="text"
                  placeholder="VD: Sinh viên năm 3 ngành CNTT..."
                  value={targetStudents}
                  onChange={(e) => setTargetStudents(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                  Chuẩn đầu ra / Mục tiêu học tập (phân cách bằng dấu chấm phẩy ;)
                </label>
                <textarea
                  rows={2}
                  placeholder="1. Thành thạo Next.js; 2. Thiết kế RESTful API; 3. Triển khai Cloud"
                  value={objectives}
                  onChange={(e) => setObjectives(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                  Khung đề cương chi tiết
                </label>
                <textarea
                  rows={3}
                  placeholder="Chương 1: ... | Chương 2: ... | Chương 3: ..."
                  value={syllabus}
                  onChange={(e) => setSyllabus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">Học kỳ</label>
                  <input
                    type="text"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">Năm học</label>
                  <input
                    type="text"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="course-active"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-slate-300 text-[#0F6E56] focus:ring-[#0F6E56]"
                />
                <label htmlFor="course-active" className="text-xs font-semibold text-[#0B1F2E]">
                  Hiển thị học phần công khai cho sinh viên
                </label>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-1/2 py-2.5 px-4 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-1/2 py-2.5 px-4 rounded-lg bg-[#0F6E56] text-xs font-semibold text-white hover:bg-[#0B5643] disabled:bg-slate-400 transition-colors"
                >
                  {saving ? "Đang lưu..." : "Lưu Học Phần"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Xác nhận xóa học phần"
        description={`Bạn có chắc chắn muốn xóa học phần "${deleteTarget?.code} — ${deleteTarget?.name}"? Toàn bộ bài tập và bài nộp thuộc học phần này cũng sẽ bị xóa vĩnh viễn.`}
        confirmLabel="Xóa học phần"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
