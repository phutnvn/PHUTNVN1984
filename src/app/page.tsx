import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateVN, safeJsonParse } from "@/lib/utils";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  Database,
  Download,
  FileText,
  Layers,
  UploadCloud,
  FileCheck2,
  Building2,
  MapPin,
  Pin,
} from "lucide-react";

export const revalidate = 0;

export default async function HomePage() {
  const now = new Date();
  const [
    profile,
    courses,
    activeCoursesCount,
    totalResourcesCount,
    openAssignmentsCount,
    totalSubmissionsCount,
    recentAssignments,
    recentAnnouncements,
    recentResources,
  ] = await Promise.all([
    prisma.lecturerProfile.findUnique({ where: { id: "default" } }),
    prisma.course.findMany({
      where: { isActive: true },
      take: 4,
      orderBy: { code: "asc" },
    }),
    prisma.course.count({ where: { isActive: true } }),
    prisma.resource.count(),
    prisma.assignment.count({ where: { status: { in: ["OPEN", "CLOSING_SOON"] } } }),
    prisma.submission.count(),
    prisma.assignment.findMany({
      where: { status: { in: ["OPEN", "CLOSING_SOON"] } },
      take: 3,
      include: { course: true },
      orderBy: { deadline: "asc" },
    }),
    prisma.announcement.findMany({
      where: {
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      take: 3,
      include: { course: true },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    }),
    prisma.resource.findMany({
      take: 4,
      include: { course: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const researchAreas = safeJsonParse<Array<{ topic: string; description: string }>>(
    profile?.researchJson,
    []
  );

  const displayedResearchAreas =
    researchAreas.length > 0
      ? researchAreas.slice(0, 3)
      : [
          {
            topic: "Lập trình Web Nâng cao & Full-stack",
            description:
              "Trang bị tư duy kiến trúc hiện đại, thiết kế hệ thống bảo mật và triển khai ứng dụng đám mây.",
          },
          {
            topic: "Hệ Quản trị Cơ sở Dữ liệu",
            description:
              "Chuẩn hóa dữ liệu quan hệ, tối ưu truy vấn SQL, chỉ mục chuyên sâu và lưu trữ dữ liệu.",
          },
          {
            topic: "Cấu trúc Dữ liệu & Giải thuật Ứng dụng",
            description:
              "Rèn luyện năng lực giải quyết vấn đề, phân tích độ phức tạp thuật toán và tư duy lập trình.",
          },
        ];

  return (
    <div className="space-y-20 pb-24">
      {/* 1. EDITORIAL HERO SECTION */}
      <section className="relative bg-[#F8FAFC] bg-editorial-grid border-b border-slate-200 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Left Editorial Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-xs text-xs font-semibold text-[#0F2942]">
                <span className="w-2 h-2 rounded-full bg-[#2563EB]" aria-hidden="true" />
                <span>Cổng thông tin học thuật chính thức</span>
              </div>

              <div className="space-y-3">
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-[#0F2942] leading-[1.12]">
                  {profile?.fullName || "TRỊNH MINH PHÚ"}
                </h1>
                <p className="text-lg sm:text-xl font-medium text-[#2563EB]">
                  {profile?.tagline || "Giảng viên | Công nghệ thông tin | Giáo dục và sáng tạo"}
                </p>
              </div>

              <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                {profile?.bio ||
                  "Tận tâm xây dựng nền tảng tư duy khoa học máy tính vững chắc và kỹ năng lập trình thực chiến cho sinh viên. Cùng khám phá kiến thức công nghệ hiện đại, tài liệu học tập và trải nghiệm hệ thống thu bài trực tuyến chuyên nghiệp."}
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/submissions"
                  className="inline-flex items-center px-6 py-3.5 rounded-lg text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] shadow-sm transition-colors duration-200"
                >
                  <UploadCloud className="w-4 h-4 mr-2" />
                  Nộp bài tập trực tuyến
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>

                <Link
                  href="/about"
                  className="inline-flex items-center px-6 py-3.5 rounded-lg text-sm font-semibold text-[#0F2942] bg-white border border-slate-300 hover:bg-slate-50 hover:border-slate-400 transition-colors duration-200"
                >
                  Hồ sơ học thuật
                </Link>
              </div>

              {/* Academic Credentials Row */}
              <div className="pt-6 border-t border-slate-200/90 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#0F2942] shrink-0" />
                  <span>{profile?.workplace || "Khoa Toán - Tin, Trường Đại học Khoa học"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0F2942] shrink-0" />
                  <span>{profile?.officeLocation || "Phòng 504, Khu nhà Hiệu bộ"}</span>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Hệ thống cấp Mã Biên Nhận tự động và lưu trữ bài nộp bảo mật</span>
                </div>
              </div>
            </div>

            {/* Right Framed Academic Portrait */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-sm bg-white p-3 rounded-2xl border border-slate-200 shadow-editorial">
                <div className="relative aspect-[4/5] w-full rounded-xl overflow-hidden bg-slate-100">
                  <Image
                    src="/images/lecturer-portrait.jpg"
                    alt="Giảng viên Trịnh Minh Phú"
                    fill
                    sizes="(max-width: 768px) 100vw, 384px"
                    className="object-cover object-center"
                    priority
                  />
                </div>
                <div className="pt-3.5 pb-1.5 px-2 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-serif text-lg font-bold text-[#0F2942] leading-tight">
                      ThS. Trịnh Minh Phú
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Giảng viên Công nghệ Thông tin
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-[#0F2942] border border-slate-200">
                    TNUS
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SWISS-GRID STATS OVERVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-editorial grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200 overflow-hidden">
          <Link
            href="/teaching"
            className="p-6 sm:p-7 hover:bg-slate-50 transition-colors duration-200 flex items-start gap-4 group"
          >
            <div className="w-10 h-10 rounded-lg bg-[#0F2942]/5 text-[#0F2942] flex items-center justify-center shrink-0 group-hover:bg-[#0F2942] group-hover:text-white transition-colors duration-200">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif text-3xl font-bold text-[#0F2942] leading-none">
                {activeCoursesCount}
              </p>
              <p className="text-xs font-medium text-slate-600 mt-1.5">Học phần đang mở</p>
            </div>
          </Link>

          <Link
            href="/submissions"
            className="p-6 sm:p-7 hover:bg-slate-50 transition-colors duration-200 flex items-start gap-4 group"
          >
            <div className="w-10 h-10 rounded-lg bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0 group-hover:bg-[#2563EB] group-hover:text-white transition-colors duration-200">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif text-3xl font-bold text-[#0F2942] leading-none">
                {openAssignmentsCount}
              </p>
              <p className="text-xs font-medium text-slate-600 mt-1.5">Bài tập đang nhận</p>
            </div>
          </Link>

          <Link
            href="/resources"
            className="p-6 sm:p-7 hover:bg-slate-50 transition-colors duration-200 flex items-start gap-4 group"
          >
            <div className="w-10 h-10 rounded-lg bg-[#0F2942]/5 text-[#0F2942] flex items-center justify-center shrink-0 group-hover:bg-[#0F2942] group-hover:text-white transition-colors duration-200">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif text-3xl font-bold text-[#0F2942] leading-none">
                {totalResourcesCount}
              </p>
              <p className="text-xs font-medium text-slate-600 mt-1.5">Tài liệu &amp; Học liệu</p>
            </div>
          </Link>

          <Link
            href="/submissions?tab=lookup"
            className="p-6 sm:p-7 hover:bg-slate-50 transition-colors duration-200 flex items-start gap-4 group"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-200">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif text-3xl font-bold text-[#0F2942] leading-none">
                {totalSubmissionsCount}
              </p>
              <p className="text-xs font-medium text-slate-600 mt-1.5">Bài nộp đã ghi nhận</p>
            </div>
          </Link>
        </div>
      </section>

      {/* 3. CHUYÊN MÔN & ĐỊNH HƯỚNG NGHIÊN CỨU */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-widest font-semibold text-[#2563EB]">
              Lĩnh Vực Trọng Tâm
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F2942] mt-1.5">
              Chuyên môn &amp; Định hướng Giảng dạy
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Kết hợp giữa lý thuyết nền tảng khoa học máy tính và các công nghệ thực tiễn phục vụ học tập và nghiên cứu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayedResearchAreas.map((item, idx) => {
            const icons = [Code2, Database, Layers];
            const Icon = icons[idx % icons.length];
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-7 border border-slate-200 shadow-editorial card-hover flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 text-[#0F2942] flex items-center justify-center group-hover:bg-[#0F2942] group-hover:text-white transition-colors duration-200">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#0F2942] mb-2.5 leading-snug">
                    {item.topic}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. CALLOUT: CỔNG NỘP BÀI TẬP TRỰC TUYẾN */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0F2942] rounded-2xl p-8 sm:p-10 lg:p-12 text-white shadow-editorial border border-slate-800">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-3.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-blue-200 text-xs font-semibold">
                <Clock className="w-3.5 h-3.5" />
                <span>Cổng thu bài tập trực tuyến học kỳ hiện tại</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Nộp bài tập &amp; đồ án đúng hạn, bảo mật
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Hệ thống tự động kiểm tra định dạng tệp, ghi nhận mốc thời gian máy chủ Việt Nam (GMT+7) và cấp Mã Biên Nhận duy nhất để sinh viên tra cứu kết quả chấm điểm.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
              <Link
                href="/submissions?tab=submit"
                className="px-6 py-3.5 rounded-lg text-center text-sm font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors duration-200"
              >
                Nộp bài ngay
              </Link>
              <Link
                href="/submissions?tab=lookup"
                className="px-6 py-3.5 rounded-lg text-center text-sm font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/20 transition-colors duration-200"
              >
                Tra cứu biên nhận
              </Link>
            </div>
          </div>

          {recentAssignments.length > 0 && (
            <div className="mt-9 pt-8 border-t border-white/10">
              <p className="text-xs font-semibold text-slate-300 uppercase tracking-widest mb-4">
                Các bài tập đang mở nhận bài gần nhất
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recentAssignments.map((a) => (
                  <div
                    key={a.id}
                    className="bg-white/5 hover:bg-white/10 rounded-xl p-5 border border-white/10 transition-colors duration-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs mb-2.5">
                        <span className="font-mono font-semibold bg-white/10 text-blue-200 px-2.5 py-0.5 rounded">
                          {a.course.code}
                        </span>
                        <span className="text-amber-300 font-medium inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {formatDateVN(a.deadline)}
                        </span>
                      </div>
                      <h4 className="font-sans font-semibold text-sm text-white line-clamp-2 leading-snug">
                        {a.title}
                      </h4>
                    </div>
                    <Link
                      href={`/submissions?assignmentId=${a.id}&tab=submit`}
                      className="inline-flex items-center text-xs text-blue-300 hover:text-white mt-4 font-semibold transition-colors duration-200"
                    >
                      Đi đến biểu mẫu nộp <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. HỌC PHẦN GIẢNG DẠY TIÊU BIỂU */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs uppercase tracking-widest font-semibold text-[#2563EB]">
              Chương trình đào tạo
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F2942] mt-1.5">
              Học phần đang giảng dạy
            </h2>
          </div>
          <Link
            href="/teaching"
            className="text-sm font-semibold text-[#2563EB] hover:text-[#0F2942] inline-flex items-center transition-colors duration-200"
          >
            Xem toàn bộ học phần <ArrowRight className="w-4 h-4 ml-1.5" />
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="bg-[#F8FAFC] border border-dashed border-slate-300 rounded-2xl p-10 text-center text-sm text-slate-600">
            Chưa có học phần nào đang mở trong học kỳ này.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-2xl p-7 border border-slate-200 shadow-editorial card-hover flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3.5">
                    <span className="inline-block px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-[#0F2942]/5 text-[#0F2942] border border-[#0F2942]/10">
                      {course.code}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {course.semester} &mdash; {course.academicYear}
                    </span>
                  </div>
                  <Link href={`/teaching/${encodeURIComponent(course.code)}`}>
                    <h3 className="font-serif text-2xl font-bold text-[#0F2942] hover:text-[#2563EB] transition-colors duration-200 mb-2.5 leading-snug">
                      {course.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-slate-600 line-clamp-3 mb-5 leading-relaxed">
                    {course.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <Link
                    href={`/teaching/${encodeURIComponent(course.code)}`}
                    className="text-xs font-semibold text-[#0F2942] hover:text-[#2563EB] inline-flex items-center transition-colors duration-200"
                  >
                    Xem đề cương chi tiết <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
                  <Link
                    href={`/submissions?courseId=${course.id}&tab=submit`}
                    className="inline-flex items-center text-xs font-semibold px-3.5 py-2 rounded-lg bg-slate-100 text-[#0F2942] hover:bg-[#2563EB] hover:text-white transition-colors duration-200"
                  >
                    <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
                    Nộp bài học phần
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 6. THÔNG BÁO GẦN ĐÂY & TÀI LIỆU MỚI */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Thông báo học tập */}
          <div className="lg:col-span-7 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#0F2942] text-white flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-[#0F2942]">
                    Thông báo học tập
                  </h3>
                </div>
                <Link
                  href="/announcements"
                  className="text-xs font-semibold text-[#2563EB] hover:text-[#0F2942] transition-colors"
                >
                  Xem tất cả &rarr;
                </Link>
              </div>

              {recentAnnouncements.length === 0 ? (
                <p className="text-sm text-slate-500 italic py-8 text-center">
                  Hiện chưa có thông báo mới nào.
                </p>
              ) : (
                <div className="space-y-4">
                  {recentAnnouncements.map((ann) => (
                    <article
                      key={ann.id}
                      className="bg-white rounded-xl p-5 border border-slate-200 hover:border-slate-300 transition-colors duration-200"
                    >
                      <div className="flex items-center justify-between mb-2 gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {ann.isPinned && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-semibold shrink-0">
                              <Pin className="w-3 h-3" />
                              Ghim
                            </span>
                          )}
                          <span className="text-xs font-semibold text-[#2563EB] truncate">
                            {ann.course ? `${ann.course.code} — ${ann.course.name}` : "Thông báo chung"}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 shrink-0">
                          {formatDateVN(ann.createdAt)}
                        </span>
                      </div>
                      <h4 className="font-sans font-bold text-sm text-[#0F2942] mb-1.5">
                        {ann.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {ann.content}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200">
              <Link
                href="/announcements"
                className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-lg text-xs font-semibold text-[#0F2942] bg-white border border-slate-200 hover:bg-slate-50 transition-colors duration-200"
              >
                Xem toàn bộ thông báo <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            </div>
          </div>

          {/* Tài liệu mới cập nhật */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-editorial flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-[#0F2942]">
                    Tài liệu mới nhất
                  </h3>
                </div>
                <Link
                  href="/resources"
                  className="text-xs font-semibold text-[#2563EB] hover:text-[#0F2942] transition-colors"
                >
                  Tất cả &rarr;
                </Link>
              </div>

              {recentResources.length === 0 ? (
                <p className="text-sm text-slate-500 italic py-8 text-center">
                  Chưa có tài liệu nào được đăng tải.
                </p>
              ) : (
                <div className="space-y-3">
                  {recentResources.map((res) => (
                    <div
                      key={res.id}
                      className="p-3.5 rounded-xl border border-slate-200/80 hover:border-[#2563EB]/40 hover:bg-slate-50 transition-colors duration-200 flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="shrink-0 px-2 py-1 rounded-md text-[10px] font-mono font-bold bg-[#0F2942]/5 text-[#0F2942] border border-[#0F2942]/10">
                          {res.fileType}
                        </span>
                        <div className="min-w-0">
                          <h4 className="font-sans text-xs sm:text-sm font-semibold text-[#0F2942] group-hover:text-[#2563EB] line-clamp-1 transition-colors">
                            {res.title}
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5 truncate">
                            {res.course ? res.course.code : "Tài liệu chung"}
                            {res.chapter ? ` • ${res.chapter}` : ""}
                          </p>
                        </div>
                      </div>
                      <a
                        href={res.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 p-2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-500 group-hover:text-[#2563EB] hover:bg-white rounded-lg transition-colors"
                        title="Tải xuống / Xem tài liệu"
                        aria-label={`Tải xuống ${res.title}`}
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200">
              <Link
                href="/resources"
                className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-lg text-xs font-semibold text-[#0F2942] bg-slate-100 hover:bg-slate-200/80 transition-colors duration-200"
              >
                Truy cập kho học liệu đầy đủ <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
