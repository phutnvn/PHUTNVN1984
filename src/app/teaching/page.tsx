import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateVN } from "@/lib/utils";
import {
  ArrowRight,
  BookOpen,
  CheckCircle,
  Clock,
  Download,
  FileText,
  ListCheck,
  Target,
  UploadCloud,
  Users,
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
    <div className="bg-white min-h-screen pb-20">
      {/* Editorial Page Header */}
      <section className="bg-[#F8FAFC] bg-editorial-grid border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0F2942] mb-3">
            <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Kế hoạch đào tạo &amp; Học phần</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F2942]">
            Học phần Giảng dạy
          </h1>
          <p className="text-base text-slate-600 mt-3 max-w-3xl leading-relaxed">
            Danh sách các môn học đại học do ThS. Trịnh Minh Phú trực tiếp phụ trách, kèm đề cương chi tiết, chuẩn đầu ra, bài tập và kho học liệu trực tuyến.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {courses.length === 0 ? (
          <div className="text-center py-16 bg-[#F8FAFC] rounded-2xl border border-dashed border-slate-300">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <p className="font-serif text-xl font-bold text-[#0F2942]">
              Hiện chưa có học phần nào đang mở
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Danh sách học phần học kỳ mới sẽ được cập nhật sớm.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {courses.map((course) => (
              <article
                key={course.id}
                id={course.code}
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-9 shadow-editorial scroll-mt-24 space-y-8"
              >
                {/* Course Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-slate-200 pb-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2.5">
                      <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-[#0F2942] text-white">
                        {course.code}
                      </span>
                      <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 border border-slate-200 text-slate-700">
                        {course.semester} &mdash; {course.academicYear}
                      </span>
                      {course.credits && (
                        <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-[#0F2942] border border-blue-200/70">
                          {course.credits} tín chỉ
                          {course.lessonHours ? ` (${course.lessonHours} tiết)` : ""}
                        </span>
                      )}
                    </div>
                    <Link href={`/teaching/${encodeURIComponent(course.code)}`}>
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942] hover:text-[#2563EB] transition-colors duration-200">
                        {course.name}
                      </h2>
                    </Link>
                  </div>

                  <div className="flex flex-wrap gap-2.5 shrink-0">
                    <Link
                      href={`/teaching/${encodeURIComponent(course.code)}`}
                      className="inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0F2942] text-white hover:bg-[#163A5F] transition-colors duration-200"
                    >
                      Chi tiết &amp; Đề cương
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </Link>
                    <Link
                      href={`/resources?courseId=${course.id}`}
                      className="inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-[#0F2942] hover:bg-slate-50 transition-colors duration-200"
                    >
                      <FileText className="w-3.5 h-3.5 mr-1.5 text-[#2563EB]" />
                      Tài liệu
                    </Link>
                    <Link
                      href={`/submissions?courseId=${course.id}&tab=submit`}
                      className="inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors duration-200"
                    >
                      <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
                      Nộp bài tập
                    </Link>
                  </div>
                </div>

                {/* Course Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left col */}
                  <div className="lg:col-span-7 space-y-5">
                    <div>
                      <h3 className="font-sans text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">
                        Mô tả học phần
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {course.description}
                      </p>
                    </div>

                    {course.targetStudents && (
                      <div className="bg-[#F8FAFC] rounded-xl p-4 border border-slate-200/80">
                        <div className="flex items-center text-xs font-bold text-[#0F2942] mb-1">
                          <Users className="w-4 h-4 mr-2 text-[#2563EB]" />
                          Đối tượng sinh viên
                        </div>
                        <p className="text-sm text-slate-600 pl-6">{course.targetStudents}</p>
                      </div>
                    )}

                    {course.objectives && (
                      <div className="bg-[#F8FAFC] rounded-xl p-4 border border-slate-200/80">
                        <div className="flex items-center text-xs font-bold text-[#0F2942] mb-2.5">
                          <Target className="w-4 h-4 mr-2 text-emerald-600" />
                          Mục tiêu học tập &amp; Chuẩn đầu ra
                        </div>
                        <div className="text-sm text-slate-600 space-y-2 pl-6">
                          {course.objectives
                            .split(";")
                            .filter((o) => o.trim())
                            .map((obj, i) => (
                              <div key={i} className="flex items-start gap-2">
                                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{obj.trim()}</span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {course.syllabus && (
                      <div className="bg-[#F8FAFC] rounded-xl p-4 border border-slate-200/80">
                        <div className="flex items-center text-xs font-bold text-[#0F2942] mb-2">
                          <ListCheck className="w-4 h-4 mr-2 text-[#2563EB]" />
                          Khung đề cương chi tiết
                        </div>
                        <p className="text-sm text-slate-600 pl-6 leading-relaxed whitespace-pre-line">
                          {course.syllabus}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Right col: Assignments & Materials */}
                  <div className="lg:col-span-5 space-y-5">
                    <div className="bg-[#F8FAFC] rounded-xl p-5 border border-slate-200">
                      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
                        <h4 className="font-sans text-sm font-bold text-[#0F2942] flex items-center">
                          <UploadCloud className="w-4 h-4 mr-2 text-[#2563EB]" />
                          Bài tập &amp; Hạn nộp
                        </h4>
                        <span className="text-xs font-semibold text-slate-500">
                          {course.assignments.length} bài tập
                        </span>
                      </div>

                      {course.assignments.length === 0 ? (
                        <p className="text-xs text-slate-500 italic py-2">
                          Hiện chưa có bài tập nào cho học phần này.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {course.assignments.map((assign) => {
                            const isClosed = assign.status === "CLOSED";
                            return (
                              <div
                                key={assign.id}
                                className={`p-4 rounded-xl border text-xs transition-colors duration-200 ${
                                  isClosed
                                    ? "bg-slate-100/70 border-slate-200 text-slate-500"
                                    : "bg-white border-slate-200 hover:border-[#2563EB]/40"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                      isClosed
                                        ? "bg-slate-200 text-slate-600"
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
                                  <span className="text-slate-500 inline-flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {formatDateVN(assign.deadline)}
                                  </span>
                                </div>

                                <p className="font-bold text-sm text-[#0F2942] mb-1.5 line-clamp-1">
                                  {assign.assignmentCode ? `[${assign.assignmentCode}] ` : ""}
                                  {assign.title}
                                </p>

                                {!isClosed && (
                                  <Link
                                    href={`/submissions?assignmentId=${assign.id}&tab=submit`}
                                    className="inline-flex items-center text-xs font-semibold text-[#2563EB] hover:text-[#0F2942] transition-colors"
                                  >
                                    Nộp bài tập này &rarr;
                                  </Link>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {course.resources.length > 0 && (
                      <div className="bg-[#F8FAFC] rounded-xl p-5 border border-slate-200">
                        <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-200">
                          <h4 className="font-sans text-sm font-bold text-[#0F2942] flex items-center">
                            <FileText className="w-4 h-4 mr-2 text-[#2563EB]" />
                            Học liệu tiêu biểu
                          </h4>
                          <Link
                            href={`/resources?courseId=${course.id}`}
                            className="text-xs font-semibold text-[#2563EB] hover:text-[#0F2942] transition-colors"
                          >
                            Xem tất cả
                          </Link>
                        </div>

                        <div className="space-y-2">
                          {course.resources.map((res) => (
                            <div
                              key={res.id}
                              className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200/80 hover:border-[#2563EB]/40 text-xs transition-colors"
                            >
                              <span className="truncate pr-2 font-medium text-slate-700">
                                {res.title}
                              </span>
                              <a
                                href={res.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-slate-500 hover:text-[#2563EB] p-1.5 rounded-md transition-colors shrink-0"
                                title="Tải xuống / Mở tài liệu"
                                aria-label={`Tải xuống ${res.title}`}
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
