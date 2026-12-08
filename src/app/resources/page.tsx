"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Download,
  ExternalLink,
  Eye,
  FileCheck,
  FileText,
  Lock,
  Search,
  Unlock,
  X,
} from "lucide-react";
import { formatDateVN } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

interface Resource {
  id: string;
  title: string;
  description: string | null;
  chapter: string | null;
  version: string | null;
  fileType: string;
  fileUrl: string;
  isRestricted: boolean;
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
  course: {
    id: string;
    code: string;
    name: string;
  } | null;
}

interface CourseOption {
  id: string;
  code: string;
  name: string;
}

function ResourcesContent() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const initialCourseId = searchParams.get("courseId") || "all";
  const initialType = searchParams.get("type") || searchParams.get("fileType") || "all";

  const [resources, setResources] = useState<Resource[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>(initialCourseId);
  const [selectedType, setSelectedType] = useState<string>(initialType);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [previewResource, setPreviewResource] = useState<Resource | null>(null);

  useEffect(() => {
    fetch("/api/courses")
      .then((res) => res.json())
      .then((data) => {
        if (data.courses) setCourses(data.courses);
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCourse !== "all") params.set("courseId", selectedCourse);
    if (selectedType !== "all") params.set("fileType", selectedType);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    fetch(`/api/resources?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.resources) {
          setResources(data.resources);
        }
      })
      .catch(() => {
        showToast("Lỗi tải danh mục tài liệu học tập.", "error");
      })
      .finally(() => setLoading(false));
  }, [selectedCourse, selectedType, searchQuery, showToast]);

  const trackAndOpenResource = async (resItem: Resource) => {
    try {
      await fetch(`/api/resources/${resItem.id}/download`, { method: "POST" });
      setResources((prev) =>
        prev.map((r) =>
          r.id === resItem.id ? { ...r, downloadCount: r.downloadCount + 1 } : r
        )
      );
    } catch {
      // Vẫn cho phép mở file nếu ghi nhận count lỗi
    }
  };

  const getBadgeForType = (type: string) => {
    switch (type.toUpperCase()) {
      case "PDF":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "DOCX":
      case "DOC":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "PPTX":
      case "PPT":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "XLSX":
      case "XLS":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "ZIP":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "LINK":
        return "bg-purple-50 text-purple-700 border-purple-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const canPreviewPdf = (resItem: Resource) =>
    resItem.fileType.toUpperCase() === "PDF" &&
    (resItem.fileUrl.startsWith("/") || resItem.fileUrl.endsWith(".pdf"));

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Editorial Page Header */}
      <section className="bg-[#F8FAFC] bg-editorial-grid border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0F2942] mb-3">
            <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Kho Học Liệu Số &amp; Bài Giảng</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F2942]">
            Tài liệu Học tập
          </h1>
          <p className="text-base text-slate-600 mt-3 max-w-3xl leading-relaxed">
            Tìm kiếm bài giảng, slide trình chiếu, tập dữ liệu thực hành và học liệu mở được phân loại theo từng học phần chuyên ngành.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {/* Filter Controls Bar */}
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 shadow-editorial">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-5 relative">
              <label htmlFor="resource-search" className="sr-only">
                Tìm kiếm tài liệu
              </label>
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="resource-search"
                type="text"
                placeholder="Tìm theo tên bài giảng, chương hoặc từ khóa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] bg-white"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="resource-course" className="sr-only">
                Lọc theo học phần
              </label>
              <select
                id="resource-course"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-700 focus:border-[#2563EB]"
              >
                <option value="all">Tất cả các học phần</option>
                <option value="general">Tài liệu học thuật chung</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="resource-type" className="sr-only">
                Lọc theo loại định dạng
              </label>
              <select
                id="resource-type"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-700 focus:border-[#2563EB]"
              >
                <option value="all">Tất cả loại định dạng</option>
                <option value="PDF">Tài liệu PDF</option>
                <option value="DOCX">Văn bản Word (.docx)</option>
                <option value="PPTX">Bài giảng PowerPoint (.pptx)</option>
                <option value="XLSX">Bảng tính / Dữ liệu (.xlsx)</option>
                <option value="ZIP">Mã nguồn / Tệp nén (.zip)</option>
                <option value="LINK">Liên kết học liệu trực tuyến</option>
              </select>
            </div>
          </div>
        </div>

        {/* Resources Grid */}
        <div>
          {loading ? (
            <div className="text-center py-16 text-slate-600">
              <div className="w-8 h-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm">Đang tải danh mục học liệu...</p>
            </div>
          ) : resources.length === 0 ? (
            <div className="text-center py-16 bg-[#F8FAFC] rounded-2xl border border-dashed border-slate-300">
              <FileCheck className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="font-serif text-xl font-bold text-[#0F2942]">
                Không tìm thấy tài liệu phù hợp
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Vui lòng thử từ khóa khác hoặc điều chỉnh bộ lọc học phần.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((res) => (
                <article
                  key={res.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 shadow-editorial card-hover flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border uppercase ${getBadgeForType(
                            res.fileType
                          )}`}
                        >
                          {res.fileType}
                        </span>
                        {res.version && (
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-slate-100 text-slate-600">
                            {res.version}
                          </span>
                        )}
                      </div>

                      {res.isRestricted ? (
                        <span className="inline-flex items-center text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          <Lock className="w-3 h-3 mr-1" />
                          Nội bộ lớp
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          <Unlock className="w-3 h-3 mr-1" />
                          Công khai
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-semibold text-[#2563EB] tracking-wide mb-1">
                      {res.course ? `${res.course.code} — ${res.course.name}` : "Tài liệu học thuật chung"}
                    </p>

                    {res.chapter && (
                      <p className="text-xs font-medium text-slate-500 mb-1.5">{res.chapter}</p>
                    )}

                    <h3 className="font-serif text-xl font-bold text-[#0F2942] line-clamp-2 mb-2 leading-snug">
                      {res.title}
                    </h3>

                    {res.description && (
                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                        {res.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Cập nhật: {formatDateVN(res.updatedAt || res.createdAt)}</span>
                      <span>{res.downloadCount} lượt tải</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewResource(res)}
                        className="flex-1 inline-flex items-center justify-center px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 text-[#0F2942] hover:bg-slate-50 transition-colors duration-200"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1.5" />
                        Chi tiết
                      </button>

                      <a
                        href={res.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={res.fileType !== "LINK"}
                        onClick={() => trackAndOpenResource(res)}
                        className="flex-1 inline-flex items-center justify-center px-3 py-2 rounded-lg text-xs font-semibold bg-[#0F2942] text-white hover:bg-[#2563EB] transition-colors duration-200"
                      >
                        {res.fileType === "LINK" ? (
                          <>
                            <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                            Mở liên kết
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5 mr-1.5" />
                            Tải xuống
                          </>
                        )}
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* DETAIL & PREVIEW MODAL */}
        {previewResource && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="resource-modal-title"
          >
            <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-xs font-semibold text-[#2563EB] block mb-1">
                    {previewResource.course
                      ? `${previewResource.course.code} — ${previewResource.course.name}`
                      : "Tài liệu học thuật chung"}
                  </span>
                  <h3
                    id="resource-modal-title"
                    className="font-serif text-2xl font-bold text-[#0F2942]"
                  >
                    {previewResource.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewResource(null)}
                  className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                  aria-label="Đóng cửa sổ"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8FAFC] p-4 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block mb-0.5">Định dạng</span>
                  <strong className="text-[#0F2942] font-mono">{previewResource.fileType}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Phiên bản</span>
                  <strong className="text-[#0F2942] font-mono">
                    {previewResource.version || "v1.0"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Chủ đề / Chương</span>
                  <strong className="text-[#0F2942]">{previewResource.chapter || "Chung"}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Lượt tải</span>
                  <strong className="text-[#0F2942]">{previewResource.downloadCount}</strong>
                </div>
              </div>

              {previewResource.description && (
                <div className="text-sm text-slate-600 leading-relaxed">
                  {previewResource.description}
                </div>
              )}

              {canPreviewPdf(previewResource) && (
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <iframe
                    src={previewResource.fileUrl}
                    title={previewResource.title}
                    className="w-full h-80"
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setPreviewResource(null)}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Đóng
                </button>
                <a
                  href={previewResource.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={previewResource.fileType !== "LINK"}
                  onClick={() => trackAndOpenResource(previewResource)}
                  className="inline-flex items-center px-5 py-2.5 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors"
                >
                  <Download className="w-4 h-4 mr-1.5" />
                  {previewResource.fileType === "LINK" ? "Mở liên kết gốc" : "Tải tài liệu về máy"}
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ResourcesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen py-24 text-center">
          <div className="w-8 h-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Đang tải kho học liệu...</p>
        </div>
      }
    >
      <ResourcesContent />
    </Suspense>
  );
}
