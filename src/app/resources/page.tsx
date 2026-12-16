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
        return "bg-[#DCD7CB]/60 text-blue-700 border-blue-200";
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
        return "bg-[#DCD7CB] text-[#4A4741] border-[rgba(26,25,23,0.16)]";
    }
  };

  const canPreviewPdf = (resItem: Resource) =>
    resItem.fileType.toUpperCase() === "PDF" &&
    (resItem.fileUrl.startsWith("/") || resItem.fileUrl.endsWith(".pdf"));

  return (
    <div className="bg-[#E7E3DA] min-h-screen pt-[60px] text-[#1A1917] pb-24">
      {/* Direct Editorial Page Header */}
      <section className="bg-[#E7E3DA] border-b border-[rgba(26,25,23,0.16)] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h1 className="editorial-serif text-[clamp(34px,4.8vw,64px)] text-[#1A1917] leading-[1.08] tracking-[-0.03em]">
            Tài liệu học tập
          </h1>
          <p className="text-base leading-relaxed text-[#4A4741] mt-4 max-w-[64ch]">
            Tìm kiếm bài giảng, slide trình chiếu, tập dữ liệu thực hành và học liệu mở được phân loại theo từng học phần chuyên ngành.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 space-y-8">
        {/* Filter Controls Bar */}
        <div className="bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)] rounded-none p-5 shadow-none">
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
                className="w-full pl-10 pr-4 py-2.5 rounded-none border border-[rgba(26,25,23,0.24)] text-sm text-[#1A1917] placeholder:text-slate-400 focus:border-[#9B3418] bg-[#E7E3DA]"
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
                className="w-full px-3.5 py-2.5 rounded-none border border-[rgba(26,25,23,0.24)] text-sm bg-[#E7E3DA] text-[#4A4741] focus:border-[#9B3418]"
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
                className="w-full px-3.5 py-2.5 rounded-none border border-[rgba(26,25,23,0.24)] text-sm bg-[#E7E3DA] text-[#4A4741] focus:border-[#9B3418]"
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
            <div className="text-center py-16 text-[#4A4741]">
              <div className="w-8 h-8 border-2 border-[#9B3418] border-t-transparent rounded-none animate-spin mx-auto mb-3" />
              <p className="text-sm">Đang tải danh mục học liệu...</p>
            </div>
          ) : resources.length === 0 ? (
            <div className="text-center py-16 bg-[#E7E3DA] rounded-none border border-dashed border-[rgba(26,25,23,0.24)]">
              <FileCheck className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="font-sans text-xl font-bold text-[#1A1917]">
                Không tìm thấy tài liệu phù hợp
              </p>
              <p className="text-sm text-[#4A4741] mt-1">
                Vui lòng thử từ khóa khác hoặc điều chỉnh bộ lọc học phần.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((res) => (
                <article
                  key={res.id}
                  className="bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)] rounded-none p-6 shadow-none  flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-none text-[11px] tabular-nums font-bold border uppercase ${getBadgeForType(
                            res.fileType
                          )}`}
                        >
                          {res.fileType}
                        </span>
                        {res.version && (
                          <span className="px-2 py-0.5 rounded-none text-[11px] tabular-nums bg-[#DCD7CB] text-[#4A4741]">
                            {res.version}
                          </span>
                        )}
                      </div>

                      {res.isRestricted ? (
                        <span className="inline-flex items-center text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-none border border-amber-200">
                          <Lock className="w-3 h-3 mr-1" />
                          Nội bộ lớp
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-none border border-emerald-200">
                          <Unlock className="w-3 h-3 mr-1" />
                          Công khai
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-semibold text-[#9B3418] tracking-wide mb-1">
                      {res.course ? `${res.course.code} — ${res.course.name}` : "Tài liệu học thuật chung"}
                    </p>

                    {res.chapter && (
                      <p className="text-xs font-medium text-[#6E6A61] mb-1.5">{res.chapter}</p>
                    )}

                    <h3 className="font-sans text-xl font-bold text-[#1A1917] line-clamp-2 mb-2 leading-snug">
                      {res.title}
                    </h3>

                    {res.description && (
                      <p className="text-xs sm:text-sm text-[#4A4741] line-clamp-3 mb-4 leading-relaxed">
                        {res.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[rgba(26,25,23,0.16)] space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#6E6A61]">
                      <span>Cập nhật: {formatDateVN(res.updatedAt || res.createdAt)}</span>
                      <span>{res.downloadCount} lượt tải</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewResource(res)}
                        className="flex-1 inline-flex items-center justify-center px-3 py-2 rounded-none text-xs font-semibold border border-[rgba(26,25,23,0.24)] text-[#1A1917] hover:bg-[#DCD7CB]/60 transition-colors duration-200"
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
                        className="flex-1 inline-flex items-center justify-center px-3 py-2 rounded-none text-xs font-semibold bg-[#1A1917] text-white hover:bg-[#1A1917] transition-colors duration-200"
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
            <div className="bg-[#E7E3DA] rounded-none max-w-3xl w-full p-6 sm:p-8 shadow-none border border-[rgba(26,25,23,0.16)] space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[rgba(26,25,23,0.16)]">
                <div>
                  <span className="text-xs font-semibold text-[#9B3418] block mb-1">
                    {previewResource.course
                      ? `${previewResource.course.code} — ${previewResource.course.name}`
                      : "Tài liệu học thuật chung"}
                  </span>
                  <h3
                    id="resource-modal-title"
                    className="font-sans text-2xl font-bold text-[#1A1917]"
                  >
                    {previewResource.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewResource(null)}
                  className="p-2 text-[#6E6A61] hover:text-[#1A1917] hover:bg-[#DCD7CB] rounded-none transition-colors"
                  aria-label="Đóng cửa sổ"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#E7E3DA] p-4 rounded-none border border-[rgba(26,25,23,0.16)] text-xs">
                <div>
                  <span className="text-[#6E6A61] block mb-0.5">Định dạng</span>
                  <strong className="text-[#1A1917] tabular-nums">{previewResource.fileType}</strong>
                </div>
                <div>
                  <span className="text-[#6E6A61] block mb-0.5">Phiên bản</span>
                  <strong className="text-[#1A1917] tabular-nums">
                    {previewResource.version || "v1.0"}
                  </strong>
                </div>
                <div>
                  <span className="text-[#6E6A61] block mb-0.5">Chủ đề / Chương</span>
                  <strong className="text-[#1A1917]">{previewResource.chapter || "Chung"}</strong>
                </div>
                <div>
                  <span className="text-[#6E6A61] block mb-0.5">Lượt tải</span>
                  <strong className="text-[#1A1917]">{previewResource.downloadCount}</strong>
                </div>
              </div>

              {previewResource.description && (
                <div className="text-sm text-[#4A4741] leading-relaxed">
                  {previewResource.description}
                </div>
              )}

              {canPreviewPdf(previewResource) && (
                <div className="border border-[rgba(26,25,23,0.16)] rounded-none overflow-hidden bg-[#DCD7CB]/60">
                  <iframe
                    src={previewResource.fileUrl}
                    title={previewResource.title}
                    className="w-full h-80"
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(26,25,23,0.16)]">
                <button
                  type="button"
                  onClick={() => setPreviewResource(null)}
                  className="px-4 py-2.5 rounded-none border border-[rgba(26,25,23,0.24)] text-xs font-semibold text-[#4A4741] hover:bg-[#DCD7CB]/60 transition-colors"
                >
                  Đóng
                </button>
                <a
                  href={previewResource.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={previewResource.fileType !== "LINK"}
                  onClick={() => trackAndOpenResource(previewResource)}
                  className="inline-flex items-center px-5 py-2.5 rounded-none text-xs font-semibold bg-[#1A1917] text-white hover:bg-[#4A4741] transition-colors"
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
          <div className="w-8 h-8 border-2 border-[#9B3418] border-t-transparent rounded-none animate-spin mx-auto mb-2" />
          <p className="text-xs text-[#6E6A61]">Đang tải kho học liệu...</p>
        </div>
      }
    >
      <ResourcesContent />
    </Suspense>
  );
}
