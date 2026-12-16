import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateVN, safeJsonParse } from "@/lib/utils";
import SplitWordmarkHero from "@/components/editorial/SplitWordmarkHero";
import CourseScaleDrawing from "@/components/editorial/CourseScaleDrawing";
import PinnedSemesterStudy from "@/components/editorial/PinnedSemesterStudy";
import Reveal from "@/components/Reveal";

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
      include: {
        _count: {
          select: { assignments: true, resources: true },
        },
      },
      orderBy: { code: "asc" },
    }),
    prisma.course.count({ where: { isActive: true } }),
    prisma.resource.count(),
    prisma.assignment.count({
      where: { status: { in: ["OPEN", "CLOSING_SOON"] } },
    }),
    prisma.submission.count(),
    prisma.assignment.findMany({
      where: { status: { in: ["OPEN", "CLOSING_SOON"] } },
      take: 6,
      include: { course: true },
      orderBy: { deadline: "asc" },
    }),
    prisma.announcement.findMany({
      where: {
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      take: 4,
      include: { course: true },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    }),
    prisma.resource.findMany({
      take: 5,
      include: { course: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const researchAreas = safeJsonParse<Array<{ topic: string; description: string }>>(
    profile?.researchJson,
    []
  );

  const displayResearch =
    researchAreas.length > 0
      ? researchAreas
      : [
          {
            topic: "Lập trình Web & Kiến trúc Hệ thống",
            description:
              "Xây dựng ứng dụng web hiện đại, chuẩn hóa giao tiếp API, bảo mật dữ liệu và triển khai hệ thống thực tế.",
          },
          {
            topic: "Hệ Quản trị Cơ sở Dữ liệu",
            description:
              "Chuẩn hóa mô hình quan hệ, tối ưu hóa truy vấn SQL, thiết kế chỉ mục và toàn vẹn dữ liệu.",
          },
          {
            topic: "Cấu trúc Dữ liệu & Giải thuật",
            description:
              "Phân tích độ phức tạp thuật toán, tư duy giải quyết vấn đề và năng lực lập trình nền tảng.",
          },
        ];

  const workplace = profile?.workplace || "Khoa Toán - Tin, Trường Đại học Khoa học";
  const officeLocation = profile?.officeLocation || "Phòng 504, Khu nhà Hiệu bộ";
  const address = profile?.address || "Phường Phan Đình Phùng, Thái Nguyên";
  const bio =
    profile?.bio ||
    "Giảng viên công tác trong lĩnh vực Công nghệ Thông tin, định hướng gắn kết chặt chẽ giữa lý thuyết nền tảng khoa học máy tính và kỹ năng triển khai hệ thống thực tiễn.";

  return (
    <div className="bg-[#E7E3DA] text-[#1A1917]">
      {/* SECTION 1: HERO WITH SPLIT-WORDMARK BRACKET & CUT-OUT SUBJECT */}
      <SplitWordmarkHero
        workplace={workplace}
        officeLocation={officeLocation}
        address={address}
        bio={bio}
        activeCoursesCount={activeCoursesCount}
        openAssignmentsCount={openAssignmentsCount}
        cutoutSrc="/images/lecturer-cutout.png"
        cutoutWidth={885}
        cutoutHeight={996}
      />

      {/* SECTION 2: SECTION DRAWING — TWO COLUMNS (PROSE + HAIRLINE DEF LIST | SVG TO SCALE) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 sm:py-28 border-b border-[rgba(26,25,23,0.16)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Headline, monospaced lede, hairline-ruled definition list */}
          <div className="lg:col-span-6 space-y-8">
            <Reveal>
              <p className="editorial-label text-[#9B3418] mb-3">
                01 · CẤU TRÚC ĐÀO TẠO &amp; SỐ LIỆU THỰC TẾ
              </p>
              <h2 className="editorial-serif text-[clamp(30px,3.8vw,52px)] leading-[1.04] text-[#1A1917]">
                Kiến trúc một <em className="editorial-italic">học phần</em> đại học.
              </h2>
            </Reveal>

            <Reveal delayMs={70}>
              <p className="editorial-body text-[#4A4741] max-w-[54ch]">
                Mỗi học phần được tổ chức theo tỷ lệ chuẩn giữa giờ lý thuyết và thực hành, kết hợp kho học liệu số tập trung cùng hệ thống thu bài trực tuyến có biên nhận thời gian máy chủ.
              </p>
            </Reveal>

            <Reveal delayMs={140}>
              <dl className="divide-y divide-[rgba(26,25,23,0.16)] border-y border-[rgba(26,25,23,0.16)]">
                <div className="py-4 grid grid-cols-12 gap-3 items-baseline">
                  <dt className="col-span-4 sm:col-span-3 editorial-label text-[#9B3418]">
                    HỌC PHẦN
                  </dt>
                  <dd className="col-span-5 sm:col-span-6 editorial-body text-[#4A4741]">
                    Đang giảng dạy trong học kỳ hiện tại
                  </dd>
                  <dd className="col-span-3 text-right editorial-serif text-2xl text-[#1A1917] tabular-nums">
                    {activeCoursesCount}
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-12 gap-3 items-baseline">
                  <dt className="col-span-4 sm:col-span-3 editorial-label text-[#9B3418]">
                    BÀI TẬP
                  </dt>
                  <dd className="col-span-5 sm:col-span-6 editorial-body text-[#4A4741]">
                    Đợt thu bài trực tuyến đang mở cổng
                  </dd>
                  <dd className="col-span-3 text-right editorial-serif text-2xl text-[#1A1917] tabular-nums">
                    {openAssignmentsCount}
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-12 gap-3 items-baseline">
                  <dt className="col-span-4 sm:col-span-3 editorial-label text-[#9B3418]">
                    HỌC LIỆU SỐ
                  </dt>
                  <dd className="col-span-5 sm:col-span-6 editorial-body text-[#4A4741]">
                    Bài giảng, slide và đề cương đã đăng tải
                  </dd>
                  <dd className="col-span-3 text-right editorial-serif text-2xl text-[#1A1917] tabular-nums">
                    {totalResourcesCount}
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-12 gap-3 items-baseline">
                  <dt className="col-span-4 sm:col-span-3 editorial-label text-[#9B3418]">
                    BÀI NỘP
                  </dt>
                  <dd className="col-span-5 sm:col-span-6 editorial-body text-[#4A4741]">
                    Tổng số biên nhận sinh viên đã xác nhận
                  </dd>
                  <dd className="col-span-3 text-right editorial-serif text-2xl text-[#1A1917] tabular-nums">
                    {totalSubmissionsCount}
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>

          {/* Right Column: Strictly TO SCALE SVG Line Drawing */}
          <div className="lg:col-span-6">
            <Reveal delayMs={140}>
              <CourseScaleDrawing />
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 3: PINNED COMPUTED STUDY */}
      <PinnedSemesterStudy
        totalSubmissions={totalSubmissionsCount}
        totalResources={totalResourcesCount}
        openAssignments={openAssignmentsCount}
      />

      {/* SECTION 4: MATERIAL AND PRACTICE (CHUYÊN MÔN & PHƯƠNG PHÁP) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 sm:py-28 border-b border-[rgba(26,25,23,0.16)]">
        <div className="space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <Reveal>
                <p className="editorial-label text-[#9B3418] mb-3">
                  03 · CHUYÊN MÔN &amp; PHƯƠNG PHÁP GIẢNG DẠY
                </p>
                <h2 className="editorial-serif text-[clamp(30px,3.8vw,52px)] leading-[1.04] text-[#1A1917]">
                  Lĩnh vực trọng tâm và <em className="editorial-italic">nguyên tắc</em> thực hành.
                </h2>
              </Reveal>
            </div>
            <div className="lg:col-span-5">
              <Reveal delayMs={70}>
                <p className="editorial-body text-[#4A4741]">
                  Gắn kết chặt chẽ kiến thức khoa học máy tính với bài toán thực tế. Mọi bài nộp sinh viên đều được lưu trữ riêng tư, xác thực theo đồng hồ máy chủ và cấp mã biên nhận đối chiếu.
                </p>
              </Reveal>
            </div>
          </div>

          {/* Hairline-ruled rows */}
          <div className="divide-y divide-[rgba(26,25,23,0.16)] border-y border-[rgba(26,25,23,0.16)]">
            {displayResearch.map((item, idx) => (
              <Reveal key={idx} delayMs={idx * 70}>
                <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline">
                  <div className="md:col-span-3 editorial-label text-[#9B3418]">
                    0{idx + 1} / LĨNH VỰC
                  </div>
                  <div className="md:col-span-6 space-y-1.5">
                    <h3 className="editorial-serif text-[clamp(20px,2vw,28px)] leading-tight text-[#1A1917]">
                      {item.topic}
                    </h3>
                    <p className="editorial-body text-[#4A4741]">{item.description}</p>
                  </div>
                  <div className="md:col-span-3 md:text-right editorial-label text-[#6E6A61]">
                    ĐẠI HỌC · CNTT
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Two-column prose-and-data pairing */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-4">
            <div className="lg:col-span-6 space-y-3">
              <p className="editorial-label text-[#9B3418]">QUY CHẾ NỘP BÀI TRỰC TUYẾN</p>
              <p className="editorial-body text-[#4A4741] max-w-[56ch]">
                Sinh viên nộp trực tiếp trên cổng nộp bài theo từng học phần, hệ thống tự động kiểm tra định dạng tệp, xác định đúng hạn hay nộp muộn theo thời gian máy chủ và cấp mã biên nhận để tra cứu điểm số bảo mật.
              </p>
            </div>
            <div className="lg:col-span-6 border-t lg:border-t-0 lg:border-l border-[rgba(26,25,23,0.16)] pt-6 lg:pt-0 lg:pl-10 space-y-3">
              <div className="flex justify-between py-2 border-b border-[rgba(26,25,23,0.16)]">
                <span className="editorial-label text-[#6E6A61]">ĐỊNH DẠNG HỖ TRỢ</span>
                <span className="editorial-body text-[#1A1917]">PDF · DOCX · PPTX · XLSX · ZIP</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[rgba(26,25,23,0.16)]">
                <span className="editorial-label text-[#6E6A61]">BẢO MẬT BÀI NỘP</span>
                <span className="editorial-body text-[#1A1917]">RIÊNG TƯ · TRA CỨU THEO MÃ BIÊN NHẬN</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="editorial-label text-[#6E6A61]">LỊCH TIẾP SINH VIÊN</span>
                <span className="editorial-body text-[#1A1917] tabular-nums">THỨ 3 &amp; THỨ 5 · 14:00 – 16:30</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: WORK TABLE — HỌC PHẦN GIẢNG DẠY */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 sm:py-28 border-b border-[rgba(26,25,23,0.16)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8">
          <div>
            <p className="editorial-label text-[#9B3418] mb-3">
              04 · DANH MỤC HỌC PHẦN &amp; BÀI TẬP
            </p>
            <h2 className="editorial-serif text-[clamp(30px,3.8vw,52px)] leading-[1.04] text-[#1A1917]">
              Học phần đang <em className="editorial-italic">giảng dạy</em>.
            </h2>
          </div>
          <Link
            href="/teaching"
            className="editorial-label text-[#1A1917] border-b border-[#9B3418] pb-1 hover:text-[#9B3418] transition-colors self-start sm:self-end"
          >
            Xem toàn bộ đề cương &rarr;
          </Link>
        </div>

        {/* Full-width Work Table — collapses to 2-column grid per row on narrow screens */}
        <div className="border-t border-[rgba(26,25,23,0.16)]">
          {/* Desktop table header */}
          <div className="hidden md:grid md:grid-cols-12 gap-4 py-3.5 border-b border-[rgba(26,25,23,0.16)] editorial-label text-[#6E6A61]">
            <div className="col-span-2">MÃ HP</div>
            <div className="col-span-4">TÊN HỌC PHẦN</div>
            <div className="col-span-2">HỌC KỲ</div>
            <div className="col-span-2">HỌC LIỆU / BÀI TẬP</div>
            <div className="col-span-2 text-right">TRUY CẬP</div>
          </div>

          {courses.length === 0 ? (
            <p className="py-10 editorial-body text-[#6E6A61]">
              Hiện chưa có học phần nào đang mở trong học kỳ này.
            </p>
          ) : (
            <div className="divide-y divide-[rgba(26,25,23,0.16)] border-b border-[rgba(26,25,23,0.16)]">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="py-5 grid grid-cols-2 md:grid-cols-12 gap-y-2 gap-x-4 items-baseline hover:bg-[#DCD7CB]/45 transition-colors px-2 -mx-2"
                >
                  <div className="col-span-1 md:col-span-2 editorial-label text-[#9B3418] tabular-nums">
                    {course.code}
                  </div>
                  <div className="col-span-2 md:col-span-4 order-first md:order-none">
                    <Link
                      href={`/teaching/${encodeURIComponent(course.code)}`}
                      className="editorial-serif text-[clamp(18px,1.7vw,23px)] leading-snug text-[#1A1917] hover:text-[#9B3418] transition-colors"
                    >
                      {course.name}
                    </Link>
                  </div>
                  <div className="col-span-1 md:col-span-2 editorial-body text-[#4A4741] tabular-nums">
                    {course.semester} · {course.academicYear}
                  </div>
                  <div className="col-span-1 md:col-span-2 editorial-body text-[#4A4741] tabular-nums">
                    {course._count.resources} tài liệu · {course._count.assignments} bài tập
                  </div>
                  <div className="col-span-1 md:col-span-2 text-right flex md:justify-end gap-4">
                    <Link
                      href={`/teaching/${encodeURIComponent(course.code)}`}
                      className="editorial-label text-[#1A1917] border-b border-transparent hover:border-[#9B3418] transition-colors"
                    >
                      Đề cương
                    </Link>
                    <Link
                      href={`/submissions?courseId=${course.id}&tab=submit`}
                      className="editorial-label text-[#9B3418] border-b border-[#9B3418]"
                    >
                      Nộp bài
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Open Assignments Work Table (if any) */}
        {recentAssignments.length > 0 && (
          <div className="mt-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5">
              <h3 className="editorial-serif text-[clamp(24px,2.6vw,34px)] text-[#1A1917]">
                Đợt nộp bài <em className="editorial-italic">đang mở</em>
              </h3>
              <Link
                href="/submissions"
                className="editorial-label text-[#1A1917] border-b border-[#9B3418] pb-0.5 hover:text-[#9B3418]"
              >
                Mở cổng nộp bài &rarr;
              </Link>
            </div>

            <div className="border-y border-[rgba(26,25,23,0.16)] divide-y divide-[rgba(26,25,23,0.16)]">
              {recentAssignments.map((assign) => (
                <div
                  key={assign.id}
                  className="py-4 grid grid-cols-2 md:grid-cols-12 gap-y-2 gap-x-4 items-baseline"
                >
                  <div className="col-span-1 md:col-span-2 editorial-label text-[#9B3418] tabular-nums">
                    {assign.course.code}
                  </div>
                  <div className="col-span-2 md:col-span-5 order-first md:order-none">
                    <Link
                      href={`/submissions?courseId=${assign.courseId}&assignmentId=${assign.id}&tab=submit`}
                      className="editorial-serif text-[clamp(16px,1.5vw,21px)] text-[#1A1917] hover:text-[#9B3418] transition-colors"
                    >
                      {assign.title}
                    </Link>
                  </div>
                  <div className="col-span-1 md:col-span-3 editorial-body text-[#4A4741] tabular-nums">
                    Hạn: {formatDateVN(assign.deadline)}
                  </div>
                  <div className="col-span-1 md:col-span-2 text-right">
                    <Link
                      href={`/submissions?courseId=${assign.courseId}&assignmentId=${assign.id}&tab=submit`}
                      className="editorial-label text-[#1A1917] border-b border-[#9B3418] hover:text-[#9B3418]"
                    >
                      Nộp ngay &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 6: ANNOUNCEMENTS & RECENT RESOURCES (TWO-COLUMN HAIRLINE LEDGER) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
          {/* Left: Recent Announcements */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-end justify-between pb-4 border-b border-[rgba(26,25,23,0.16)]">
              <div>
                <p className="editorial-label text-[#9B3418] mb-1.5">05 · THÔNG BÁO</p>
                <h2 className="editorial-serif text-[clamp(26px,2.8vw,38px)] leading-tight text-[#1A1917]">
                  Thông báo <em className="editorial-italic">mới nhất</em>
                </h2>
              </div>
              <Link
                href="/announcements"
                className="editorial-label text-[#4A4741] hover:text-[#9B3418] border-b border-transparent hover:border-[#9B3418]"
              >
                Tất cả &rarr;
              </Link>
            </div>

            {recentAnnouncements.length === 0 ? (
              <p className="editorial-body text-[#6E6A61] py-4">
                Hiện chưa có thông báo mới.
              </p>
            ) : (
              <div className="divide-y divide-[rgba(26,25,23,0.16)]">
                {recentAnnouncements.map((ann) => (
                  <article key={ann.id} className="py-5 space-y-2">
                    <div className="flex items-center justify-between gap-2 editorial-label text-[#6E6A61]">
                      <span className="text-[#9B3418]">
                        {ann.course ? ann.course.code : "CHUNG"}
                        {ann.isPinned ? " · GHIM" : ""}
                      </span>
                      <span className="tabular-nums">{formatDateVN(ann.createdAt)}</span>
                    </div>
                    <h3 className="editorial-serif text-[clamp(18px,1.6vw,22px)] text-[#1A1917] leading-snug">
                      {ann.title}
                    </h3>
                    <p className="editorial-body text-[#4A4741] line-clamp-2">
                      {ann.content}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right: Recent Resources */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-end justify-between pb-4 border-b border-[rgba(26,25,23,0.16)]">
              <div>
                <p className="editorial-label text-[#9B3418] mb-1.5">06 · KHO HỌC LIỆU</p>
                <h2 className="editorial-serif text-[clamp(26px,2.8vw,38px)] leading-tight text-[#1A1917]">
                  Tài liệu <em className="editorial-italic">cập nhật</em>
                </h2>
              </div>
              <Link
                href="/resources"
                className="editorial-label text-[#4A4741] hover:text-[#9B3418] border-b border-transparent hover:border-[#9B3418]"
              >
                Kho tài liệu &rarr;
              </Link>
            </div>

            {recentResources.length === 0 ? (
              <p className="editorial-body text-[#6E6A61] py-4">
                Hiện chưa có tài liệu nào được đăng tải.
              </p>
            ) : (
              <div className="divide-y divide-[rgba(26,25,23,0.16)]">
                {recentResources.map((res) => (
                  <div
                    key={res.id}
                    className="py-4 flex items-baseline justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="editorial-label text-[#6E6A61]">
                        <span className="text-[#9B3418]">{res.fileType}</span>
                        {res.course ? ` · ${res.course.code}` : ""}
                      </p>
                      <p className="editorial-serif text-[clamp(17px,1.5vw,21px)] text-[#1A1917] truncate">
                        {res.title}
                      </p>
                    </div>
                    <a
                      href={`/api/resources/${res.id}/download`}
                      className="editorial-label text-[#1A1917] border-b border-[#9B3418] hover:text-[#9B3418] shrink-0"
                    >
                      Tải về
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
