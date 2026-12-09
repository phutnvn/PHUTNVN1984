"use client";

import { useEffect, useState } from "react";
import { Edit, Plus, Trash2, UploadCloud, X } from "lucide-react";
import { formatDateTimeVN } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import ConfirmModal from "@/components/ui/ConfirmModal";

interface Assignment {
  id: string;
  assignmentCode: string | null;
  title: string;
  courseId: string;
  description: string;
  requirements: string | null;
  openAt: string | null;
  deadline: string;
  acceptedFormats: string;
  maxFileSizeMb: number;
  status: string;
  course: {
    id: string;
    code: string;
    name: string;
  };
  _count?: {
    submissions: number;
  };
}

export default function AdminAssignmentsPage() {
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [assignmentCode, setAssignmentCode] = useState("");
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [openAt, setOpenAt] = useState("");
  const [deadline, setDeadline] = useState("");
  const [acceptedFormats, setAcceptedFormats] = useState("PDF,DOCX,ZIP");
  const [maxFileSizeMb, setMaxFileSizeMb] = useState("50");
  const [status, setStatus] = useState("OPEN");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Assignment | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAssignments = () => {
    setLoading(true);
    fetch("/api/assignments")
      .then((res) => res.json())
      .then((data) => {
        if (data.assignments) setAssignments(data.assignments);
      })
      .catch(() => showToast("Lỗi tải danh sách bài tập.", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAssignments();
    fetch("/api/admin/courses")
      .then((res) => res.json())
      .then((data) => {
        if (data.courses) setCourses(data.courses);
      })
      .catch(() => {});
  }, []);

  const toLocalDateTimeInput = (dateVal: Date) => {
    const tzOffset = dateVal.getTimezoneOffset() * 60000;
    return new Date(dateVal.getTime() - tzOffset).toISOString().slice(0, 16);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setAssignmentCode("");
    setTitle("");
    setCourseId(courses[0]?.id || "");
    setDescription("");
    setRequirements("");
    setOpenAt("");
    setDeadline(toLocalDateTimeInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)));
    setAcceptedFormats("PDF,DOCX,ZIP");
    setMaxFileSizeMb("50");
    setStatus("OPEN");
    setIsModalOpen(true);
  };

  const openEditModal = (a: Assignment) => {
    setEditingId(a.id);
    setAssignmentCode(a.assignmentCode || "");
    setTitle(a.title);
    setCourseId(a.courseId);
    setDescription(a.description);
    setRequirements(a.requirements || "");
    setOpenAt(a.openAt ? toLocalDateTimeInput(new Date(a.openAt)) : "");
    setDeadline(toLocalDateTimeInput(new Date(a.deadline)));
    setAcceptedFormats(a.acceptedFormats);
    setMaxFileSizeMb(String(a.maxFileSizeMb));
    setStatus(a.status);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      id: editingId,
      assignmentCode,
      title,
      courseId,
      description,
      requirements,
      openAt: openAt || null,
      deadline,
      acceptedFormats,
      maxFileSizeMb,
      status,
    };

    try {
      const method = editingId ? "PUT" : "POST";
      const res = await fetch("/api/admin/assignments", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        showToast(
          editingId ? "Đã cập nhật bài tập!" : "Đã tạo bài tập mới thành công!",
          "success"
        );
        setIsModalOpen(false);
        fetchAssignments();
      } else {
        showToast(data.error || "Lỗi lưu bài tập.", "error");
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
      const res = await fetch(`/api/admin/assignments?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast("Đã xóa bài tập thành công.", "success");
        setDeleteTarget(null);
        fetchAssignments();
      } else {
        showToast(data.error || "Lỗi khi xóa bài tập.", "error");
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
            Quản trị đào tạo
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#0B1F2E] mt-1">
            Quản lý Bài tập &amp; Hạn nộp
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Thiết lập các đợt nộp bài tập, mã bài tập, thời gian mở/đóng và định dạng tệp.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0F6E56] text-white hover:bg-[#0B5643] transition-colors duration-200 shrink-0"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Tạo bài tập mới
        </button>
      </div>

      {/* Assignments List Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-editorial">
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-2 border-[#0F6E56] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Đang tải danh sách bài tập...</p>
          </div>
        ) : assignments.length === 0 ? (
          <div className="text-center py-16">
            <UploadCloud className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-serif text-lg font-bold text-[#0B1F2E]">Chưa có bài tập nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9FAF8] text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Tên Bài Tập</th>
                  <th className="py-3.5 px-3">Học Phần</th>
                  <th className="py-3.5 px-3">Hạn Nộp</th>
                  <th className="py-3.5 px-3">Định Dạng / Max</th>
                  <th className="py-3.5 px-3">Trạng Thái</th>
                  <th className="py-3.5 px-3 text-center">Đã Nộp</th>
                  <th className="py-3.5 px-4 text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assignments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-[#0B1F2E] line-clamp-1">
                        {a.assignmentCode ? (
                          <span className="tabular-nums text-[#0F6E56] mr-1.5">
                            [{a.assignmentCode}]
                          </span>
                        ) : null}
                        {a.title}
                      </p>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {a.description}
                      </p>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="tabular-nums font-bold text-[#0B1F2E] bg-[#0B1F2E]/5 border border-[#0B1F2E]/10 px-2 py-0.5 rounded-md">
                        {a.course.code}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                      {formatDateTimeVN(a.deadline)}
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="tabular-nums text-[11px] text-[#0B1F2E] font-medium block">
                        {a.acceptedFormats}
                      </span>
                      <span className="text-[11px] text-slate-500">({a.maxFileSizeMb} MB)</span>
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          a.status === "CLOSED"
                            ? "bg-slate-100 text-slate-600"
                            : a.status === "CLOSING_SOON"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {a.status === "CLOSED"
                          ? "Đã đóng"
                          : a.status === "CLOSING_SOON"
                          ? "Sắp hết hạn"
                          : "Đang mở"}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center font-serif text-base font-bold text-[#0B1F2E]">
                      {a._count?.submissions ?? 0}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(a)}
                        className="p-2 text-slate-600 hover:text-[#0F6E56] hover:bg-blue-50 rounded-lg transition-colors"
                        title="Chỉnh sửa"
                        aria-label={`Chỉnh sửa ${a.title}`}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(a)}
                        className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Xóa"
                        aria-label={`Xóa ${a.title}`}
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

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="assignment-edit-modal-title"
        >
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-200">
              <h3
                id="assignment-edit-modal-title"
                className="font-serif text-2xl font-bold text-[#0B1F2E]"
              >
                {editingId ? "Chỉnh Sửa Bài Tập" : "Tạo Bài Tập Mới"}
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Thuộc Học Phần <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white text-slate-900 focus:border-[#0F6E56]"
                    required
                  >
                    <option value="" disabled>
                      -- Chọn học phần --
                    </option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Mã bài tập
                  </label>
                  <input
                    type="text"
                    placeholder="VD: BT01"
                    value={assignmentCode}
                    onChange={(e) => setAssignmentCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs sm:text-sm tabular-nums uppercase text-slate-900 focus:border-[#0F6E56]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                  Tiêu đề bài tập <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  placeholder="VD: Bài tập lớn: Xây dựng hệ thống Web Full-stack..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                  Mô tả chi tiết <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Mô tả mục tiêu và nội dung chính của bài tập..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                  Yêu cầu thực hiện (Quy cách đóng gói, đặt tên tệp...)
                </label>
                <textarea
                  rows={3}
                  placeholder="1. Đặt tên tệp: MSSV_HoTen.zip; 2. Có file báo cáo PDF..."
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Thời gian mở bài (tùy chọn)
                  </label>
                  <input
                    type="datetime-local"
                    value={openAt}
                    onChange={(e) => setOpenAt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Hạn nộp bài <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Trạng thái thu bài
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-900 focus:border-[#0F6E56]"
                  >
                    <option value="OPEN">Đang nhận bài (OPEN)</option>
                    <option value="CLOSING_SOON">Sắp đến hạn</option>
                    <option value="CLOSED">Đã đóng (CLOSED)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Định dạng cho phép
                  </label>
                  <input
                    type="text"
                    placeholder="PDF,DOCX,ZIP"
                    value={acceptedFormats}
                    onChange={(e) => setAcceptedFormats(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs tabular-nums uppercase text-slate-900 focus:border-[#0F6E56]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Dung lượng tối đa (MB)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="200"
                    value={maxFileSizeMb}
                    onChange={(e) => setMaxFileSizeMb(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                    required
                  />
                </div>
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
                  {saving ? "Đang lưu..." : "Lưu Bài Tập"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Xác nhận xóa bài tập"
        description={`Bạn có chắc chắn muốn xóa bài tập "${deleteTarget?.title}" cùng toàn bộ ${
          deleteTarget?._count?.submissions ?? 0
        } bài nộp liên quan?`}
        confirmLabel="Xóa bài tập"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
