"use client";

import { useEffect, useState } from "react";
import { Edit, ExternalLink, FileText, Lock, Plus, Trash2, Unlock, X } from "lucide-react";
import { formatDateVN } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import ConfirmModal from "@/components/ui/ConfirmModal";

export default function AdminResourcesPage() {
  const { showToast } = useToast();
  const [resources, setResources] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courseId, setCourseId] = useState("none");
  const [chapter, setChapter] = useState("");
  const [version, setVersion] = useState("v1.0");
  const [fileType, setFileType] = useState("PDF");
  const [fileUrl, setFileUrl] = useState("");
  const [isRestricted, setIsRestricted] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchResources = () => {
    setLoading(true);
    fetch("/api/resources")
      .then((res) => res.json())
      .then((data) => {
        if (data.resources) setResources(data.resources);
      })
      .catch(() => showToast("Lỗi tải danh mục tài liệu.", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchResources();
    fetch("/api/admin/courses")
      .then((r) => r.json())
      .then((d) => {
        if (d.courses) setCourses(d.courses);
      })
      .catch(() => {});
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setCourseId("none");
    setChapter("");
    setVersion("v1.0");
    setFileType("PDF");
    setFileUrl("");
    setIsRestricted(false);
    setIsModalOpen(true);
  };

  const openEditModal = (r: any) => {
    setEditingId(r.id);
    setTitle(r.title);
    setDescription(r.description || "");
    setCourseId(r.courseId || "none");
    setChapter(r.chapter || "");
    setVersion(r.version || "v1.0");
    setFileType(r.fileType);
    setFileUrl(r.fileUrl);
    setIsRestricted(!!r.isRestricted);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const method = editingId ? "PUT" : "POST";
      const res = await fetch("/api/admin/resources", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title,
          description,
          courseId,
          chapter,
          version,
          fileType,
          fileUrl,
          isRestricted,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        showToast(
          editingId ? "Cập nhật tài liệu thành công!" : "Thêm tài liệu mới thành công!",
          "success"
        );
        setIsModalOpen(false);
        fetchResources();
      } else {
        showToast(data.error || "Lỗi lưu tài liệu.", "error");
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
      const res = await fetch(`/api/admin/resources?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Đã xóa tài liệu thành công.", "success");
        setDeleteTarget(null);
        fetchResources();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.error || "Lỗi xóa tài liệu.", "error");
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
            Kho học liệu số
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#0B1F2E] mt-1">
            Quản lý Tài liệu &amp; Học liệu số
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Đăng tải slide bài giảng, phân loại theo chương/chủ đề, phiên bản và quản lý quyền truy cập.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0F6E56] text-white hover:bg-[#0B5643] transition-colors duration-200 shrink-0"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Thêm tài liệu mới
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-editorial">
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-2 border-[#0F6E56] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Đang tải danh mục tài liệu...</p>
          </div>
        ) : resources.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-serif text-lg font-bold text-[#0B1F2E]">Chưa có tài liệu nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9FAF8] text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Tên Tài Liệu</th>
                  <th className="py-3.5 px-3">Loại / Phiên bản</th>
                  <th className="py-3.5 px-3">Học Phần / Chương</th>
                  <th className="py-3.5 px-3">Quyền</th>
                  <th className="py-3.5 px-3 text-center">Lượt Tải</th>
                  <th className="py-3.5 px-3">Cập Nhật</th>
                  <th className="py-3.5 px-4 text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {resources.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-[#0B1F2E] line-clamp-1">{r.title}</p>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {r.description || "—"}
                      </p>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="tabular-nums font-bold bg-[#0B1F2E]/5 border border-[#0B1F2E]/10 text-[#0B1F2E] px-2 py-0.5 rounded-md text-[11px]">
                        {r.fileType}
                      </span>
                      {r.version && (
                        <span className="ml-1.5 text-[11px] tabular-nums text-slate-500">
                          {r.version}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-3">
                      {r.course ? (
                        <span className="tabular-nums font-semibold text-[#0B1F2E] block">
                          {r.course.code}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic block">Chung</span>
                      )}
                      {r.chapter && (
                        <span className="text-[11px] text-slate-500">{r.chapter}</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {r.isRestricted ? (
                        <span className="inline-flex items-center text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          <Lock className="w-3 h-3 mr-1" />
                          Nội bộ
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          <Unlock className="w-3 h-3 mr-1" />
                          Công khai
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-center font-serif text-base font-bold text-[#0B1F2E]">
                      {r.downloadCount ?? 0}
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                      {formatDateVN(r.updatedAt || r.createdAt)}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      <a
                        href={r.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center p-2 text-slate-600 hover:text-[#0F6E56] hover:bg-blue-50 rounded-lg transition-colors"
                        title="Mở liên kết"
                        aria-label={`Mở ${r.title}`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => openEditModal(r)}
                        className="p-2 text-slate-600 hover:text-[#0F6E56] hover:bg-blue-50 rounded-lg transition-colors"
                        title="Chỉnh sửa"
                        aria-label={`Chỉnh sửa ${r.title}`}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(r)}
                        className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Xóa"
                        aria-label={`Xóa ${r.title}`}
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
          aria-labelledby="resource-edit-modal-title"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-200">
              <h3
                id="resource-edit-modal-title"
                className="font-serif text-2xl font-bold text-[#0B1F2E]"
              >
                {editingId ? "Chỉnh Sửa Tài Liệu" : "Thêm Tài Liệu Học Tập Mới"}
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
              <div>
                <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                  Tên tài liệu / Bài giảng <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  placeholder="VD: Giáo trình & Slide Chương 3 - Next.js App Router"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">Mô tả ngắn</label>
                <textarea
                  rows={2}
                  placeholder="Mô tả tóm tắt nội dung tài liệu..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Thuộc học phần
                  </label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-900 focus:border-[#0F6E56]"
                  >
                    <option value="none">-- Tài liệu chung --</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Loại định dạng
                  </label>
                  <select
                    value={fileType}
                    onChange={(e) => setFileType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-900 focus:border-[#0F6E56]"
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOCX">DOCX (Word)</option>
                    <option value="PPTX">PPTX (PowerPoint)</option>
                    <option value="XLSX">XLSX (Excel)</option>
                    <option value="ZIP">ZIP (Mã nguồn / Nén)</option>
                    <option value="LINK">Liên kết trực tuyến</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                    Chương / Chủ đề / Tuần học
                  </label>
                  <input
                    type="text"
                    placeholder="VD: Chương 1 / Tuần 1"
                    value={chapter}
                    onChange={(e) => setChapter(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:border-[#0F6E56]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">Phiên bản</label>
                  <input
                    type="text"
                    placeholder="VD: v1.0"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs tabular-nums text-slate-900 focus:border-[#0F6E56]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                  Đường dẫn tệp (URL hoặc /materials/...) <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  placeholder="https://drive.google.com/... hoặc /materials/ten-file.pdf"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 tabular-nums focus:border-[#0F6E56]"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="restricted-check"
                  checked={isRestricted}
                  onChange={(e) => setIsRestricted(e.target.checked)}
                  className="rounded border-slate-300 text-[#0F6E56] focus:ring-[#0F6E56]"
                />
                <label htmlFor="restricted-check" className="text-xs font-semibold text-[#0B1F2E]">
                  Chỉ dành cho sinh viên nội bộ của học phần (Có gắn nhãn Nội bộ)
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
                  {saving ? "Đang lưu..." : "Lưu Tài Liệu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Xác nhận xóa tài liệu"
        description={`Bạn có chắc chắn muốn xóa tài liệu "${deleteTarget?.title}"?`}
        confirmLabel="Xóa tài liệu"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
