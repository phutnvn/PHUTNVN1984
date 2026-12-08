"use client";

import { useEffect, useState } from "react";
import { Bell, Edit, Pin, Plus, Trash2, X } from "lucide-react";
import { formatDateVN } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import ConfirmModal from "@/components/ui/ConfirmModal";

export default function AdminAnnouncementsPage() {
  const { showToast } = useToast();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [courseId, setCourseId] = useState("none");
  const [category, setCategory] = useState("Chung");
  const [expiresAt, setExpiresAt] = useState("");
  const [isPinned, setIsPinned] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAnnouncements = () => {
    setLoading(true);
    fetch("/api/announcements?includeExpired=true")
      .then((res) => res.json())
      .then((data) => {
        if (data.announcements) setAnnouncements(data.announcements);
      })
      .catch(() => showToast("Lỗi tải danh sách thông báo.", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAnnouncements();
    fetch("/api/admin/courses")
      .then((r) => r.json())
      .then((d) => {
        if (d.courses) setCourses(d.courses);
      })
      .catch(() => {});
  }, []);

  const toLocalDateInput = (d: Date) => {
    const tz = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - tz).toISOString().slice(0, 16);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setContent("");
    setCourseId("none");
    setCategory("Chung");
    setExpiresAt("");
    setIsPinned(true);
    setIsModalOpen(true);
  };

  const openEditModal = (a: any) => {
    setEditingId(a.id);
    setTitle(a.title);
    setContent(a.content);
    setCourseId(a.courseId || "none");
    setCategory(a.category || "Chung");
    setExpiresAt(a.expiresAt ? toLocalDateInput(new Date(a.expiresAt)) : "");
    setIsPinned(!!a.isPinned);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const method = editingId ? "PUT" : "POST";
      const res = await fetch("/api/admin/announcements", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title,
          content,
          courseId,
          category,
          expiresAt: expiresAt || null,
          isPinned,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        showToast(
          editingId ? "Cập nhật thông báo thành công!" : "Đăng thông báo mới thành công!",
          "success"
        );
        setIsModalOpen(false);
        fetchAnnouncements();
      } else {
        showToast(data.error || "Lỗi lưu thông báo.", "error");
      }
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setSaving(false);
    }
  };

  const togglePin = async (a: any) => {
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: a.id, isPinned: !a.isPinned }),
      });
      if (res.ok) {
        showToast(
          !a.isPinned ? "Đã ghim thông báo lên đầu." : "Đã bỏ ghim thông báo.",
          "info"
        );
        fetchAnnouncements();
      }
    } catch {
      showToast("Lỗi cập nhật trạng thái ghim.", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/announcements?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Đã xóa thông báo.", "success");
        setDeleteTarget(null);
        fetchAnnouncements();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.error || "Lỗi xóa thông báo.", "error");
      }
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
            Truyền thông học tập
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#0F2942] mt-1">
            Quản lý Thông báo Học tập
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Đăng tải, chỉnh sửa, phân loại và thiết lập thời hạn hiển thị thông báo cho sinh viên.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors duration-200 shrink-0"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Tạo thông báo mới
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-editorial">
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Đang tải thông báo...</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-16">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-serif text-lg font-bold text-[#0F2942]">Chưa có thông báo nào</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {announcements.map((ann) => {
              const isExpired = ann.expiresAt && new Date(ann.expiresAt) < new Date();
              return (
                <div
                  key={ann.id}
                  className="p-6 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      {ann.isPinned && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-semibold">
                          <Pin className="w-3 h-3 mr-1" />
                          Đã ghim
                        </span>
                      )}
                      {ann.category && (
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#0F2942] border border-blue-200/70 text-[11px] font-semibold">
                          {ann.category}
                        </span>
                      )}
                      {isExpired && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-600 text-[11px] font-semibold">
                          Hết hiệu lực
                        </span>
                      )}
                      <span className="text-xs font-semibold text-[#2563EB]">
                        {ann.course ? `${ann.course.code} — ${ann.course.name}` : "Thông báo chung"}
                      </span>
                      <span className="text-xs text-slate-500">
                        &bull; Đăng ngày: {formatDateVN(ann.createdAt)}
                      </span>
                      {ann.expiresAt && (
                        <span className="text-xs text-slate-500">
                          &bull; Hết hạn: {formatDateVN(ann.expiresAt)}
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif text-xl font-bold text-[#0F2942]">{ann.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                      {ann.content}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePin(ann)}
                      className={`p-2 rounded-lg transition-colors ${
                        ann.isPinned
                          ? "text-amber-700 bg-amber-50 hover:bg-amber-100"
                          : "text-slate-500 hover:text-amber-700 hover:bg-amber-50"
                      }`}
                      title={ann.isPinned ? "Bỏ ghim" : "Ghim lên đầu"}
                      aria-label={ann.isPinned ? "Bỏ ghim" : "Ghim lên đầu"}
                    >
                      <Pin className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(ann)}
                      className="p-2 text-slate-600 hover:text-[#2563EB] hover:bg-blue-50 rounded-lg transition-colors"
                      title="Chỉnh sửa"
                      aria-label="Chỉnh sửa thông báo"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(ann)}
                      className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Xóa thông báo"
                      aria-label="Xóa thông báo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="announcement-modal-title"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-200">
              <h3
                id="announcement-modal-title"
                className="font-serif text-2xl font-bold text-[#0F2942]"
              >
                {editingId ? "Chỉnh Sửa Thông Báo" : "Tạo Thông Báo Mới"}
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
                  <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                    Thuộc học phần
                  </label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-900 focus:border-[#2563EB]"
                  >
                    <option value="none">-- Thông báo chung --</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                    Phân loại
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-900 focus:border-[#2563EB]"
                  >
                    <option value="Chung">Thông báo chung</option>
                    <option value="Bài tập">Bài tập &amp; Đồ án</option>
                    <option value="Lịch thi">Lịch thi &amp; Kiểm tra</option>
                    <option value="Học liệu">Học liệu mới</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                  Tiêu đề thông báo <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  placeholder="VD: Hướng dẫn nộp bài tập lớn và thời gian vấn đáp..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#2563EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                  Nội dung thông báo <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={5}
                  placeholder="Nhập nội dung thông báo chi tiết..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#2563EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F2942] mb-1.5">
                  Tự động ẩn sau thời gian (tùy chọn)
                </label>
                <input
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#2563EB]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="pin-check"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <label htmlFor="pin-check" className="text-xs font-semibold text-[#0F2942]">
                  Ghim thông báo này lên đầu danh sách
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
                  className="w-1/2 py-2.5 px-4 rounded-lg bg-[#2563EB] text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:bg-slate-400 transition-colors"
                >
                  {saving ? "Đang lưu..." : editingId ? "Lưu Cập Nhật" : "Đăng Thông Báo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Xác nhận xóa thông báo"
        description={`Bạn có chắc chắn muốn xóa thông báo "${deleteTarget?.title}"?`}
        confirmLabel="Xóa thông báo"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
