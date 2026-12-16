import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDateTimeVN, formatDateVN } from "@/lib/utils";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  CheckCircle,
  Clock,
  Download,
  ListCheck,
  Lock,
  Target,
  UploadCloud,
  Users,
} from "lucide-react";

export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: { code: string };
}): Promise<Metadata> {
  const code = decodeURIComponent(params.code);
  const course = await prisma.course.findUnique({
    where: { code },
    select: { code: true, name: true, description: true },
  });

  if (!course) {
    return { title: "Không tìm thấy học phần" };
  }

  return {
    title: `${course.code} — ${course.name}`,
    description: course.description.slice(0, 160),
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: { code: string };
}) {
  const code = decodeURIComponent(params.code);
  const now = new Date();

  const course = await prisma.course.findFirst({
    where: {
      code: { equals: code, mode: "insensitive" },
      isActive: true,
    },
    include: {
      assignments: {
        orderBy: { deadline: "asc" },
      },
      resources: {
        orderBy: [{ chapter: "asc" }, { createdAt: "desc" }],
      },
      announcements: {
        where: {
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      },
    },
  });

  if (!course) {
    notFound();
  }

  const groupedResources = course.resources.reduce<Record<string, typeof course.resources>>(
    (acc, res) => {
      const key = res.chapter?.trim() || "Tài liệu chung học phần";
      if (!acc[key]) acc[key] = [];
      acc[key].push(res);
      return acc;
    },
    {}
  );

  return (
    <div className="bg-[#E7E3DA] min-h-screen pt-[60px] text-[#1A1917] pb-24">
      {/* Direct Editorial Course Header */}
      <section className="bg-[#E7E3DA] border-b border-[rgba(26,25,23,0.16)] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-6">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#4A4741]">
            <Link href="/" className="hover:text-[#1A1917] transition-colors duration-200">
              Trang chủ
            </Link>
            <span>/</span>
            <Link href="/teaching" className="hover:text-[#1A1917] transition-colors duration-200">
              Giảng dạy
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#1A1917] tabular-nums">{course.code}</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <p className="text-sm text-[#4A4741] tabular-nums">
                <span className="font-semibold text-[#9B3418]">{course.code}</span>
                <span>
                  {" · "}
                  {course.semester}, {course.academicYear}
                </span>
                {course.credits && (
                  <span>
                    {" · "}
                    {course.credits} tín chỉ
                    {course.lessonHours ? ` (${course.lessonHours} tiết)` : ""}
                  </span>
                )}
              </p>

              <h1 className="editorial-serif text-[clamp(34px,4.8vw,64px)] text-[#1A1917] leading-[1.08] tracking-[-0.03em]">
                {course.name}
              </h1>
              <p className="text-base leading-relaxed text-[#4A4741] max-w-[62ch]">
                {course.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <Link
                href="/teaching"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A4741] hover:text-[#1A1917] transition-colors duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Tất cả học phần</span>
              </Link>
              <Link
                href={`/submissions?courseId=${course.id}&tab=submit`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-none text-sm font-semibold bg-[#1A1917] text-white hover:bg-[#4A4741] transition-colors duration-200"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Nộp bài tập học phần</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Syllabus, Objectives, Target, Resources */}
          <div className="lg:col-span-7 space-y-6">
            {course.targetStudents && (
              <section className="bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)] rounded-none p-6 shadow-none">
                <h2 className="font-sans text-xl font-bold text-[#1A1917] flex items-center mb-2.5">
                  <Users className="w-4 h-4 mr-2.5 text-[#9B3418]" />
                  Đối tượng sinh viên
                </h2>
                <p className="text-sm text-[#4A4741] leading-relaxed">{course.targetStudents}</p>
              </section>
            )}

            {course.objectives && (
              <section className="bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)] rounded-none p-6 shadow-none">
                <h2 className="font-sans text-xl font-bold text-[#1A1917] flex items-center mb-3.5">
                  <Target className="w-4 h-4 mr-2.5 text-emerald-600" />
                  Mục tiêu &amp; Chuẩn đầu ra học phần
                </h2>
                <div className="space-y-2.5 text-sm text-[#4A4741]">
                  {course.objectives
                    .split(";")
                    .filter((o) => o.trim())
                    .map((obj, idx) => (
                      <div key={idx} className="flex items-start gap-2.5">
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{obj.trim()}</span>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {course.syllabus && (
              <section className="bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)] rounded-none p-6 shadow-none">
                <h2 className="font-sans text-xl font-bold text-[#1A1917] flex items-center mb-3.5">
                  <ListCheck className="w-4 h-4 mr-2.5 text-[#9B3418]" />
                  Đề cương chi tiết &amp; Nội dung giảng dạy
                </h2>
                <div className="text-sm text-[#4A4741] leading-relaxed whitespace-pre-line bg-[#E7E3DA] p-5 rounded-none border border-[rgba(26,25,23,0.16)]/80">
                  {course.syllabus}
                </div>
              </section>
            )}

            {/* Resources grouped by Chapter */}
            <section className="bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)] rounded-none p-6 shadow-none space-y-5">
              <div className="flex items-center justify-between border-b border-[rgba(26,25,23,0.16)] pb-3.5">
                <h2 className="font-sans text-xl font-bold text-[#1A1917] flex items-center">
                  <BookOpen className="w-4 h-4 mr-2.5 text-[#9B3418]" />
                  Tài liệu &amp; Bài giảng ({course.resources.length})
                </h2>
                <Link
                  href={`/resources?courseId=${course.id}`}
                  className="text-xs font-semibold text-[#9B3418] hover:text-[#1A1917] transition-colors"
                >
                  Mở trong Kho tài liệu &rarr;
                </Link>
              </div>

              {course.resources.length === 0 ? (
                <p className="text-sm text-[#6E6A61] italic">
                  Chưa có tài liệu nào gắn với học phần này.
                </p>
              ) : (
                <div className="space-y-5">
                  {Object.entries(groupedResources).map(([chapter, items]) => (
                    <div key={chapter} className="space-y-2.5">
                      <h3 className="font-sans text-xs font-bold uppercase tracking-widest text-[#9B3418]">
                        {chapter}
                      </h3>
                      <div className="space-y-2.5">
                        {items.map((res) => (
                          <div
                            key={res.id}
                            className="flex items-center justify-between gap-3 p-3.5 rounded-none bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)]/80 hover:border-[#9B3418]/40 transition-colors duration-200"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="px-2 py-0.5 rounded text-[10px] tabular-nums font-bold bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)] text-[#1A1917]">
                                  {res.fileType}
                                </span>
                                {res.version && (
                                  <span className="text-[11px] tabular-nums text-[#6E6A61]">
                                    {res.version}
                                  </span>
                                )}
                                {res.isRestricted && (
                                  <span className="inline-flex items-center text-[11px] text-amber-700 font-semibold">
                                    <Lock className="w-3 h-3 mr-0.5" /> Nội bộ
                                  </span>
                                )}
                              </div>
                              <p className="text-sm font-semibold text-[#1A1917] truncate">
                                {res.title}
                              </p>
                            </div>

                            <a
                              href={res.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center px-3.5 py-2 rounded-none text-xs font-semibold bg-[#1A1917] text-white hover:bg-[#1A1917] shrink-0 transition-colors duration-200"
                            >
                              <Download className="w-3.5 h-3.5 mr-1.5" />
                              Tải
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right: Assignments & Announcements */}
          <div className="lg:col-span-5 space-y-6">
            {/* Assignments */}
            <section className="bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)] rounded-none p-6 shadow-none space-y-4">
              <h2 className="font-sans text-xl font-bold text-[#1A1917] flex items-center border-b border-[rgba(26,25,23,0.16)] pb-3.5">
                <UploadCloud className="w-4 h-4 mr-2.5 text-[#9B3418]" />
                Bài tập &amp; Đồ án ({course.assignments.length})
              </h2>

              {course.assignments.length === 0 ? (
                <p className="text-sm text-[#6E6A61] italic">
                  Hiện chưa có bài tập nào cho học phần này.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {course.assignments.map((assign) => {
                    const isClosed = assign.status === "CLOSED";
                    return (
                      <div
                        key={assign.id}
                        className="p-4 rounded-none border border-[rgba(26,25,23,0.16)] bg-[#E7E3DA] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              isClosed
                                ? "bg-slate-200 text-[#4A4741]"
                                : assign.status === "CLOSING_SOON"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {isClosed
                              ? "Đã đóng"
                              : assign.status === "CLOSING_SOON"
                              ? "Sắp hết hạn"
                              : "Đang mở"}
                          </span>
                          <span className="text-xs text-[#6E6A61] inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDateTimeVN(assign.deadline)}
                          </span>
                        </div>

                        <h3 className="font-sans text-sm font-bold text-[#1A1917]">
                          {assign.assignmentCode ? `[${assign.assignmentCode}] ` : ""}
                          {assign.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#4A4741] line-clamp-2 leading-relaxed">
                          {assign.description}
                        </p>
                        <p className="text-xs text-[#6E6A61]">
                          Định dạng: <span className="tabular-nums">{assign.acceptedFormats}</span> &bull; Tối đa{" "}
                          {assign.maxFileSizeMb}MB
                        </p>

                        {!isClosed && (
                          <Link
                            href={`/submissions?assignmentId=${assign.id}&tab=submit`}
                            className="inline-flex items-center text-xs font-semibold text-[#9B3418] hover:text-[#1A1917] pt-1 transition-colors"
                          >
                            Nộp bài tập này &rarr;
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Course Announcements */}
            <section className="bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)] rounded-none p-6 space-y-4">
              <h2 className="font-sans text-xl font-bold text-[#1A1917] flex items-center border-b border-[rgba(26,25,23,0.16)] pb-3.5">
                <Bell className="w-4 h-4 mr-2.5 text-[#9B3418]" />
                Thông báo học phần ({course.announcements.length})
              </h2>

              {course.announcements.length === 0 ? (
                <p className="text-sm text-[#6E6A61] italic">
                  Chưa có thông báo riêng nào cho học phần này.
                </p>
              ) : (
                <div className="space-y-3">
                  {course.announcements.map((ann) => (
                    <article
                      key={ann.id}
                      className="bg-[#E7E3DA] rounded-none p-4 border border-[rgba(26,25,23,0.16)]"
                    >
                      <div className="flex items-center justify-between text-xs text-[#6E6A61] mb-1.5">
                        <span className="font-semibold text-[#9B3418]">
                          {ann.category || "Thông báo"}
                        </span>
                        <span>{formatDateVN(ann.createdAt)}</span>
                      </div>
                      <h3 className="font-sans text-sm font-bold text-[#1A1917] mb-1">
                        {ann.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4A4741] whitespace-pre-line leading-relaxed">
                        {ann.content}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
