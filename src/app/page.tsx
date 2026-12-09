import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateVN, safeJsonParse } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Download,
  Pin,
  UploadCloud,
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
            topic: "Lập trình Web Nâng cao và Kiến trúc Hệ thống",
            description:
              "Trang bị tư duy kiến trúc hiện đại, thiết kế hệ thống bảo mật và triển khai ứng dụng web hiệu năng cao.",
          },
          {
            topic: "Hệ Quản trị Cơ sở Dữ liệu",
            description:
              "Chuẩn hóa dữ liệu quan hệ, tối ưu truy vấn SQL, đánh chỉ mục chuyên sâu và đảm bảo toàn vẹn dữ liệu.",
          },
          {
            topic: "Cấu trúc Dữ liệu và Giải thuật Ứng dụng",
            description:
              "Rèn luyện năng lực phân tích độ phức tạp thuật toán, thiết kế cấu trúc dữ liệu tối ưu và tư duy giải quyết vấn đề.",
          },
        ];

  return (
    <div className="bg-[#F7FAFF]">
      {/* 1. FULL-BLEED LUMINOUS STEM HERO (bleeds to y = 0 behind borderless header) */}
      <section className="relative min-h-[92dvh] flex flex-col justify-between bg-[#032357] text-white overflow-hidden pt-28 pb-12 sm:pt-36 sm:pb-14">
        {/* User-supplied STEM & Vietnamese Campus Artwork */}
        <div className="absolute inset-0 pointer-events-none select-none">
          <Image
            src="/images/hero-stem-campus.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-right lg:object-center"
          />
          {/* Mobile readability veil */}
          <div className="absolute inset-0 bg-[#021942]/55 lg:bg-transparent" />
          {/* Smooth top-edge scrim for seamless borderless navbar legibility */}
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#021942]/80 via-[#021942]/35 to-transparent" />
          {/* Directional left-to-right readability veil keeping right-side robotics, flag & hoa phượng vivid */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#021942]/88 via-[#032969]/55 to-transparent" />
          {/* Lower horizon readability gradient for the lecturer identity bar */}
          <div className="absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-[#021942]/95 via-[#021942]/65 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 flex-1 flex flex-col justify-between gap-12">
          {/* Monumental Display Headline positioned cleanly in the left cobalt clearing */}
          <div className="max-w-3xl pt-4 sm:pt-8">
            <h1 className="animate-hero-rise font-serif font-medium text-white tracking-[-0.032em] leading-[1.0] text-[clamp(2.85rem,6vw,5.25rem)] drop-shadow-[0_2px_20px_rgba(2,25,66,0.35)]">
              Giảng dạy Khoa học Máy tính và thu bài trực tuyến
            </h1>

            <p className="animate-hero-rise-delay-1 mt-6 text-base text-[#E6F1FF] max-w-lg leading-relaxed">
              Không gian học thuật của ThS. Trịnh Minh Phú tại Khoa Toán - Tin, Trường Đại học Khoa học.
            </p>

            <div className="animate-hero-rise-delay-2 mt-8">
              <Link
                href="/submissions"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg text-sm font-semibold text-[#032357] bg-white hover:bg-[#EAF3FF] shadow-[0_8px_24px_rgba(2,25,66,0.28)] transition-colors duration-200"
              >
                <UploadCloud className="w-4 h-4 text-[#0052CC]" />
                <span>Nộp bài tập trực tuyến</span>
                <ArrowRight className="w-4 h-4 text-[#0052CC]" />
              </Link>
            </div>
          </div>

          {/* Horizon-Anchored Editorial Portrait & Academic Identity */}
          <div className="animate-hero-rise-delay-2 bg-[#021942]/60 backdrop-blur-md border border-white/15 rounded-2xl px-5 py-4 sm:px-6 sm:py-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-7 lg:col-span-8 flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden shrink-0 border-2 border-white/35 bg-[#032357] shadow-lg">
                <Image
                  src="/images/lecturer-portrait.jpg"
                  alt="ThS. Trịnh Minh Phú"
                  fill
                  sizes="96px"
                  className="object-cover object-top"
                  priority
                />
              </div>
              <div className="space-y-1">
                <p className="font-serif text-xl font-medium text-white leading-snug">
                  {profile?.fullName || "ThS. Trịnh Minh Phú"}
                </p>
                <p className="text-sm text-[#DCEBFF]">
                  {profile?.workplace || "Khoa Toán - Tin, Trường Đại học Khoa học"}
                </p>
                <p className="text-sm text-[#B7D3F7]">
                  {profile?.officeLocation || "Phòng 504, Khu nhà Hiệu bộ"}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 lg:col-span-4 flex md:justify-end">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#FDE68A] transition-colors duration-200"
              >
                <span>Xem lý lịch học thuật đầy đủ</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ASYMMETRIC EDITORIAL LEDGER: CHUYÊN MÔN & HOẠT ĐỘNG HỌC KỲ */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left column: Section title + quiet ledger metrics */}
            <div className="lg:col-span-5 space-y-6">
              <h2 className="type-heading font-medium text-[#032357]">
                Chuyên môn và định hướng giảng dạy
              </h2>
              <p className="type-body text-[#425B76] max-w-[46ch]">
                Kết hợp nền tảng lý thuyết khoa học máy tính với năng lực thiết kế, triển khai phần mềm thực tế trong từng học phần đại học.
              </p>

              {/* Integrated Typographic Ledger */}
              <dl className="pt-6 border-t border-[#D5E2F2] grid grid-cols-2 gap-x-8 gap-y-6">
                <div>
                  <dt className="type-sm text-[#425B76]">Học phần đang mở</dt>
                  <dd className="font-serif text-[2rem] leading-tight text-[#032357] tabular-nums mt-1">
                    {activeCoursesCount}
                  </dd>
                </div>
                <div>
                  <dt className="type-sm text-[#425B76]">Bài tập đang nhận</dt>
                  <dd className="font-serif text-[2rem] leading-tight text-[#0052CC] tabular-nums mt-1">
                    {openAssignmentsCount}
                  </dd>
                </div>
                <div>
                  <dt className="type-sm text-[#425B76]">Tài liệu và học liệu</dt>
                  <dd className="font-serif text-[2rem] leading-tight text-[#032357] tabular-nums mt-1">
                    {totalResourcesCount}
                  </dd>
                </div>
                <div>
                  <dt className="type-sm text-[#425B76]">Bài nộp đã ghi nhận</dt>
                  <dd className="font-serif text-[2rem] leading-tight text-[#032357] tabular-nums mt-1">
                    {totalSubmissionsCount}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right column: Hairline-separated editorial rows */}
            <div className="lg:col-span-7 divide-y divide-[#D5E2F2] border-t border-b border-[#D5E2F2]">
              {displayedResearchAreas.map((item, idx) => (
                <div
                  key={idx}
                  className="py-7 first:pt-6 last:pb-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline"
                >
                  <h3 className="sm:col-span-5 font-serif text-base font-semibold text-[#032357] leading-snug">
                    {item.topic}
                  </h3>
                  <p className="sm:col-span-7 type-body text-[#425B76]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3. FULL-BLEED PORTAL SPOTLIGHT: CỔNG NỘP BÀI TẬP TRỰC TUYẾN */}
      <section className="relative bg-gradient-to-br from-[#032357] via-[#04327A] to-[#021C49] text-white py-20 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end pb-12 border-b border-white/15">
              <div className="lg:col-span-8 space-y-4">
                <h2 className="type-heading font-medium text-white">
                  Nộp bài tập và tra cứu kết quả an toàn
                </h2>
                <p className="type-body text-[#C8DEF8] max-w-[60ch]">
                  Hệ thống tự động kiểm định định dạng tệp, ghi nhận mốc thời gian máy chủ Việt Nam (GMT+7) và cấp mã biên nhận riêng biệt để sinh viên theo dõi điểm số bảo mật.
                </p>
              </div>
              <div className="lg:col-span-4 flex lg:justify-end">
                <Link
                  href="/submissions?tab=submit"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold bg-white hover:bg-[#EAF3FF] text-[#032357] transition-colors duration-200"
                >
                  <span>Mở cổng nộp bài</span>
                  <ArrowRight className="w-4 h-4 text-[#0052CC]" />
                </Link>
              </div>
            </div>

            {recentAssignments.length > 0 ? (
              <div className="divide-y divide-white/15">
                {recentAssignments.map((a) => (
                  <Link
                    key={a.id}
                    href={`/submissions?assignmentId=${a.id}&tab=submit`}
                    className="group py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center hover:bg-white/[0.06] -mx-4 px-4 rounded-xl transition-colors duration-200"
                  >
                    <div className="md:col-span-2 type-sm font-semibold text-[#7DD3FC] tabular-nums">
                      {a.course.code}
                    </div>
                    <div className="md:col-span-6">
                      <h3 className="type-body font-semibold text-white group-hover:text-[#BAE6FD] transition-colors duration-200">
                        {a.title}
                      </h3>
                    </div>
                    <div className="md:col-span-3 type-sm text-[#C8DEF8] inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-4 h-4 text-[#FBBF24] shrink-0" />
                      <span>Hạn nộp: {formatDateVN(a.deadline)}</span>
                    </div>
                    <div className="md:col-span-1 flex md:justify-end text-[#7DD3FC]">
                      <ArrowUpRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="type-body text-[#C8DEF8] pt-8">
                Hiện chưa có bài tập nào đang mở nhận bài. Sinh viên vẫn có thể tra cứu mã biên nhận các bài đã nộp tại cổng nộp bài.
              </p>
            )}

            <div className="pt-8">
              <Link
                href="/submissions?tab=lookup"
                className="inline-flex items-center gap-1.5 type-sm font-medium text-[#BAE6FD] hover:text-white transition-colors duration-200"
              >
                <span>Đã nộp bài? Tra cứu biên nhận và kết quả chấm điểm</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. HỌC PHẦN ĐANG GIẢNG DẠY + ARCHITECTURAL CAMPUS STAGE */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#D5E2F2]">
            <div className="space-y-2">
              <h2 className="type-heading font-medium text-[#032357]">
                Học phần đang giảng dạy
              </h2>
              <p className="type-body text-[#425B76] max-w-[54ch]">
                Đề cương chi tiết, chuẩn đầu ra học phần và lộ trình thực hành cập nhật theo từng học kỳ.
              </p>
            </div>
            <Link
              href="/teaching"
              className="type-sm font-semibold text-[#0052CC] hover:text-[#032357] inline-flex items-center gap-1.5 transition-colors duration-200 shrink-0"
            >
              <span>Xem toàn bộ học phần</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Full-width Architectural Image Stage */}
          <div className="mt-10 relative aspect-[21/9] w-full rounded-2xl overflow-hidden border border-[#D5E2F2] bg-[#EDF4FC]">
            <Image
              src="/images/academic-studio-banner.jpg"
              alt="Không gian học tập và nghiên cứu Khoa Toán - Tin"
              fill
              sizes="(max-width: 1280px) 100vw, 1216px"
              className="object-cover object-center"
            />
          </div>

          {courses.length === 0 ? (
            <div className="mt-10 py-12 text-center type-body text-[#425B76] border-b border-[#D5E2F2]">
              Chưa có học phần nào đang mở trong học kỳ này.
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10">
              {courses.map((course) => (
                <article
                  key={course.id}
                  className="bg-white rounded-2xl p-7 sm:p-8 border border-[#D5E2F2] surface-lift hover:border-[#0052CC]/50 hover:shadow-editorial flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4 type-sm text-[#425B76] tabular-nums">
                      <span className="font-semibold text-[#0052CC]">{course.code}</span>
                      <span>
                        {course.semester}, {course.academicYear}
                      </span>
                    </div>

                    <Link href={`/teaching/${encodeURIComponent(course.code)}`}>
                      <h3 className="font-serif text-[1.45rem] font-semibold text-[#032357] hover:text-[#0052CC] transition-colors duration-200 leading-snug">
                        {course.name}
                      </h3>
                    </Link>

                    <p className="type-body text-[#425B76] line-clamp-3">
                      {course.description}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-[#EDF4FC] flex items-center justify-between gap-4">
                    <Link
                      href={`/teaching/${encodeURIComponent(course.code)}`}
                      className="type-sm font-semibold text-[#032357] hover:text-[#0052CC] inline-flex items-center gap-1.5 transition-colors duration-200"
                    >
                      <span>Xem đề cương</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href={`/submissions?courseId=${course.id}&tab=submit`}
                      className="type-sm font-medium text-[#425B76] hover:text-[#0052CC] transition-colors duration-200"
                    >
                      Nộp bài học phần
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Reveal>
      </section>

      {/* 5. THÔNG BÁO HỌC TẬP & TÀI LIỆU MỚI NHẤT */}
      <section className="bg-[#EDF4FC]/70 border-t border-[#D5E2F2] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16">
              {/* Announcements */}
              <div className="lg:col-span-7">
                <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-[#D5E2F2]">
                  <h2 className="type-heading font-medium text-[#032357]">
                    Thông báo học tập
                  </h2>
                  <Link
                    href="/announcements"
                    className="type-sm font-semibold text-[#0052CC] hover:text-[#032357] transition-colors duration-200"
                  >
                    Tất cả thông báo
                  </Link>
                </div>

                {recentAnnouncements.length === 0 ? (
                  <p className="type-body text-[#425B76] py-8">
                    Hiện chưa có thông báo mới nào.
                  </p>
                ) : (
                  <div className="divide-y divide-[#D5E2F2]">
                    {recentAnnouncements.map((ann) => (
                      <article key={ann.id} className="py-6 space-y-2">
                        <div className="flex items-center justify-between gap-4 type-sm text-[#425B76]">
                          <div className="flex items-center gap-2 min-w-0">
                            {ann.isPinned && (
                              <Pin
                                className="w-3.5 h-3.5 text-[#D97706] shrink-0"
                                aria-label="Thông báo được ghim"
                              />
                            )}
                            <span className="font-semibold text-[#0052CC] truncate">
                              {ann.course
                                ? `${ann.course.code}: ${ann.course.name}`
                                : "Thông báo chung"}
                            </span>
                          </div>
                          <span className="shrink-0 tabular-nums">
                            {formatDateVN(ann.createdAt)}
                          </span>
                        </div>

                        <h3 className="type-body font-semibold text-[#032357]">
                          {ann.title}
                        </h3>
                        <p className="type-body text-[#425B76] line-clamp-2 max-w-[62ch]">
                          {ann.content}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              {/* Latest Resources */}
              <div className="lg:col-span-5">
                <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-[#D5E2F2]">
                  <h2 className="type-heading font-medium text-[#032357]">
                    Tài liệu mới
                  </h2>
                  <Link
                    href="/resources"
                    className="type-sm font-semibold text-[#0052CC] hover:text-[#032357] transition-colors duration-200"
                  >
                    Kho học liệu
                  </Link>
                </div>

                {recentResources.length === 0 ? (
                  <p className="type-body text-[#425B76] py-8">
                    Chưa có tài liệu nào được đăng tải.
                  </p>
                ) : (
                  <div className="divide-y divide-[#D5E2F2]">
                    {recentResources.map((res) => (
                      <div
                        key={res.id}
                        className="py-5 flex items-center justify-between gap-4 group"
                      >
                        <div className="min-w-0 space-y-1">
                          <h3 className="type-body font-semibold text-[#032357] group-hover:text-[#0052CC] transition-colors duration-200 truncate">
                            {res.title}
                          </h3>
                          <p className="type-sm text-[#425B76] truncate tabular-nums">
                            {res.fileType}
                            {res.course ? ` · ${res.course.code}` : " · Tài liệu chung"}
                            {res.chapter ? ` · ${res.chapter}` : ""}
                          </p>
                        </div>
                        <a
                          href={res.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#425B76] hover:text-[#0052CC] hover:bg-white transition-colors duration-200"
                          title="Tải xuống tài liệu"
                          aria-label={`Tải xuống ${res.title}`}
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
