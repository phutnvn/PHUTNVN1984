import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateVN } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import {
  ArrowRight,
  BookOpen,
  CheckCircle,
  Clock,
  Download,
  UploadCloud,
} from "lucide-react";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Học phần Giảng dạy",
  description:
    "Danh sách các học phần đại học, đề cương chi tiết, tài liệu học tập và bài tập trực tuyến do ThS. Trịnh Minh Phú giảng dạy.",
};

export default async function TeachingPage() {
  const courses = await prisma.course.findMany({
    where: { isActive: true },
    include: {
      assignments: {
        orderBy: { deadline: "asc" },
      },
      resources: {
        take: 3,
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { code: "asc" },
  });

  return (
    <div className="bg-[#E7E3DA] min-h-screen pt-[60px] text-[#1A1917] pb-24">
      {/* Direct Editorial Page Header */}
      <section className="bg-[#E7E3DA] border-b border-[rgba(26,25,23,0.16)] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h1 className="editorial-serif text-[clamp(34px,4.8vw,64px)] text-[#1A1917] leading-[1.08] tracking-[-0.03em]">
            Học phần giảng dạy
          </h1>
          <p className="text-base leading-relaxed text-[#4A4741] mt-4 max-w-[64ch]">
            Danh sách các môn học đại học do ThS. Trịnh Minh Phú trực tiếp phụ trách, kèm đề cương chi tiết, chuẩn đầu ra, bài tập và kho học liệu trực tuyến.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14">
        {courses.length === 0 ? (
          <div className="text-center py-16 bg-[#E7E3DA] rounded-none border border-[rgba(26,25,23,0.16)]">
            <BookOpen className="w-8 h-8 text-[#4A4741] mx-auto mb-3" />
            <p className="text-xl sm:text-2xl tracking-tight font-medium text-[#1A1917]">
              Hiện chưa có học phần nào đang mở
            </p>
            <p className="text-base leading-relaxed text-[#4A4741] mt-2">
              Danh sách học phần học kỳ mới sẽ được cập nhật sớm.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {courses.map((course) => (
              <Reveal key={course.id}>
                <article
                  id={course.code}
                  className="bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)] rounded-none p-7 sm:p-10 scroll-mt-24 space-y-8"
                >
                  {/* Course Header */}
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[rgba(26,25,23,0.16)] pb-6">
                    <div className="space-y-2">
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
                      <Link href={`/teaching/${encodeURIComponent(course.code)}`}>
                        <h2 className="text-xl sm:text-2xl tracking-tight font-medium text-[#1A1917] hover:text-[#9B3418] transition-colors duration-200">
                          {course.name}
                        </h2>
                      </Link>
                    </div>

                    <div className="flex flex-wrap items-center gap-5 shrink-0">
                      <Link
                        href={`/teaching/${encodeURIComponent(course.code)}`}
                        className="text-sm font-semibold text-[#1A1917] hover:text-[#9B3418] inline-flex items-center gap-1.5 transition-colors duration-200"
                      >
                        <span>Chi tiết đề cương</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/resources?courseId=${course.id}`}
                        className="text-sm font-medium text-[#4A4741] hover:text-[#1A1917] transition-colors duration-200"
                      >
                        Tài liệu
                      </Link>
                      <Link
                        href={`/submissions?courseId=${course.id}&tab=submit`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none text-sm font-semibold bg-[#1A1917] text-white hover:bg-[#4A4741] transition-colors duration-200"
                      >
                        <UploadCloud className="w-4 h-4" />
                        <span>Nộp bài tập</span>
                      </Link>
                    </div>
                  </div>

                  {/* Course Content Grid (whitespace + hairlines, zero nested card cages) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Left col */}
                    <div className="lg:col-span-7 space-y-6">
                      <div className="space-y-2">
                        <h3 className="text-sm font-semibold text-[#1A1917]">
                          Mô tả học phần
                        </h3>
                        <p className="text-base leading-relaxed text-[#4A4741] max-w-[62ch]">
                          {course.description}
                        </p>
                      </div>

                      {course.targetStudents && (
                        <div className="pt-5 border-t border-[rgba(26,25,23,0.16)] space-y-1.5">
                          <h3 className="text-sm font-semibold text-[#1A1917]">
                            Đối tượng sinh viên
                          </h3>
                          <p className="text-base leading-relaxed text-[#4A4741]">{course.targetStudents}</p>
                        </div>
                      )}

                      {course.objectives && (
                        <div className="pt-5 border-t border-[rgba(26,25,23,0.16)] space-y-3">
                          <h3 className="text-sm font-semibold text-[#1A1917]">
                            Mục tiêu học tập và chuẩn đầu ra
                          </h3>
                          <ul className="space-y-2.5 text-base leading-relaxed text-[#4A4741]">
                            {course.objectives
                              .split(/[;\n]+/)
                              .map((o) => o.replace(/^[\s•\-–]+/, "").trim())
                              .filter(Boolean)
                              .map((obj, i) => (
                                <li key={i} className="flex items-start gap-2.5">
                                  <CheckCircle className="w-4 h-4 text-[#9B3418] shrink-0 mt-1" aria-hidden="true" />
                                  <span>{obj}</span>
                                </li>
                              ))}
                          </ul>
                        </div>
                      )}

                      {course.syllabus && (
                        <div className="pt-5 border-t border-[rgba(26,25,23,0.16)] space-y-2">
                          <h3 className="text-sm font-semibold text-[#1A1917]">
                            Khung đề cương chi tiết
                          </h3>
                          <p className="text-base leading-relaxed text-[#4A4741] whitespace-pre-line max-w-[62ch]">
                            {course.syllabus}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Right col: Assignments & Materials */}
                    <div className="lg:col-span-5 lg:border-l lg:border-[rgba(26,25,23,0.16)] lg:pl-10 space-y-8">
                      <div>
                        <div className="flex items-baseline justify-between pb-3 border-b border-[rgba(26,25,23,0.16)]">
                          <h3 className="text-sm font-semibold text-[#1A1917]">
                            Bài tập và hạn nộp
                          </h3>
                          <span className="text-sm text-[#4A4741] tabular-nums">
                            {course.assignments.length} bài tập
                          </span>
                        </div>

                        {course.assignments.length === 0 ? (
                          <p className="text-sm text-[#4A4741] py-4">
                            Hiện chưa có bài tập nào cho học phần này.
                          </p>
                        ) : (
                          <div className="divide-y divide-[rgba(26,25,23,0.16)]">
                            {course.assignments.map((assign) => {
                              const isClosed = assign.status === "CLOSED";
                              return (
                                <div key={assign.id} className="py-4 space-y-1.5">
                                  <div className="flex items-center justify-between gap-2 text-sm tabular-nums">
                                    <span
                                      className={`font-semibold ${
                                        isClosed
                                          ? "text-[#4A4741]"
                                          : assign.status === "CLOSING_SOON"
                                          ? "text-[#B45309]"
                                          : "text-[#9B3418]"
                                      }`}
                                    >
                                      {isClosed
                                        ? "Đã đóng"
                                        : assign.status === "CLOSING_SOON"
                                        ? "Sắp hết hạn"
                                        : "Đang mở"}
                                    </span>
                                    <span className="text-[#4A4741] inline-flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5" />
                                      {formatDateVN(assign.deadline)}
                                    </span>
                                  </div>

                                  <p className="text-base leading-relaxed font-semibold text-[#1A1917]">
                                    {assign.assignmentCode ? `[${assign.assignmentCode}] ` : ""}
                                    {assign.title}
                                  </p>

                                  {!isClosed && (
                                    <Link
                                      href={`/submissions?assignmentId=${assign.id}&tab=submit`}
                                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#9B3418] hover:text-[#1A1917] transition-colors duration-200"
                                    >
                                      <span>Nộp bài tập này</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {course.resources.length > 0 && (
                        <div>
                          <div className="flex items-baseline justify-between pb-3 border-b border-[rgba(26,25,23,0.16)]">
                            <h3 className="text-sm font-semibold text-[#1A1917]">
                              Học liệu tiêu biểu
                            </h3>
                            <Link
                              href={`/resources?courseId=${course.id}`}
                              className="text-sm font-semibold text-[#9B3418] hover:text-[#1A1917] transition-colors duration-200"
                            >
                              Tất cả
                            </Link>
                          </div>

                          <div className="divide-y divide-[rgba(26,25,23,0.16)]">
                            {course.resources.map((res) => (
                              <div
                                key={res.id}
                                className="flex items-center justify-between gap-3 py-3"
                              >
                                <span className="text-sm font-medium text-[#1A1917] truncate">
                                  {res.title}
                                </span>
                                <a
                                  href={res.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#4A4741] hover:text-[#9B3418] p-1.5 rounded-none transition-colors duration-200 shrink-0"
                                  title="Tải xuống tài liệu"
                                  aria-label={`Tải xuống ${res.title}`}
                                >
                                  <Download className="w-4 h-4" />
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
