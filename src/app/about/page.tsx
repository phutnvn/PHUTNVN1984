import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import Reveal from "@/components/Reveal";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Giới thiệu Giảng viên",
  description:
    "Thông tin học vấn, quá trình công tác, lĩnh vực nghiên cứu và hoạt động chuyên môn của ThS. Trịnh Minh Phú, Khoa Toán - Tin, Trường Đại học Khoa học.",
};

export default async function AboutPage() {
  const profile = await prisma.lecturerProfile.findUnique({
    where: { id: "default" },
  });

  const education = safeJsonParse<any[]>(profile?.educationJson, []);
  const research = safeJsonParse<any[]>(profile?.researchJson, []);
  const teachingExp = safeJsonParse<any[]>(profile?.teachingExpJson, []);
  const activities = safeJsonParse<any[]>(profile?.activitiesJson, []);
  const rawSocialLinks = safeJsonParse<Array<{ platform: string; url: string }>>(
    profile?.socialLinksJson,
    []
  );
  const socialLinks = rawSocialLinks.filter((link) => {
    try {
      const parsed = new URL(link.url);
      return parsed.pathname && parsed.pathname !== "/";
    } catch {
      return false;
    }
  });

  return (
    <div className="bg-[#E7E3DA] min-h-screen pt-[60px] pb-24 text-[#1A1917]">
      {/* Page Header */}
      <section className="bg-[#DCD7CB] border-b border-[rgba(26,25,23,0.16)] py-14 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 space-y-4">
          <p className="editorial-label text-[#9B3418]">01 · HỒ SƠ GIẢNG VIÊN</p>
          <h1 className="editorial-serif text-[clamp(36px,5vw,68px)] leading-[1.02] text-[#1A1917]">
            Hồ sơ <em className="editorial-italic">học thuật</em>.
          </h1>
          <p className="editorial-body text-[#4A4741] max-w-[60ch]">
            Lý lịch đào tạo, quá trình giảng dạy, định hướng nghiên cứu khoa học và các hoạt động chuyên môn của ThS. Trịnh Minh Phú.
          </p>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-14 space-y-20">
        {/* 1. Portrait & Biography */}
        <Reveal>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start pb-16 border-b border-[rgba(26,25,23,0.16)]">
            <div className="lg:col-span-4">
              <div className="relative aspect-[4/5] w-full max-w-[340px] rounded-none overflow-hidden border border-[rgba(26,25,23,0.16)] bg-[#DCD7CB]">
                <Image
                  src="/images/lecturer-portrait.jpg"
                  alt="ThS. Trịnh Minh Phú"
                  fill
                  sizes="(max-width: 1024px) 340px, 360px"
                  className="object-cover object-top"
                  priority
                />
              </div>
              <p className="editorial-label text-[#6E6A61] mt-3">
                FIG. 00 · THS. TRỊNH MINH PHÚ
              </p>
            </div>

            <div className="lg:col-span-8 space-y-6">
              <div className="space-y-2">
                <p className="editorial-label text-[#9B3418]">
                  {profile?.title || "Giảng viên Công nghệ Thông tin"}
                </p>
                <h2 className="editorial-serif text-[clamp(30px,3.6vw,48px)] leading-[1.05] text-[#1A1917]">
                  {profile?.fullName || "ThS. Trịnh Minh Phú"}
                </h2>
                <p className="editorial-label text-[#4A4741]">
                  {profile?.workplace || "Khoa Toán - Tin, Trường Đại học Khoa học"}
                </p>
              </div>

              <p className="editorial-body text-[#1A1917] max-w-[62ch]">
                {profile?.bio ||
                  "Giảng viên công tác trong lĩnh vực Công nghệ Thông tin, định hướng gắn kết chặt chẽ giữa lý thuyết nền tảng khoa học máy tính và kỹ năng triển khai hệ thống thực tiễn."}
              </p>

              {/* Hairline Contact Ledger */}
              <dl className="divide-y divide-[rgba(26,25,23,0.16)] border-y border-[rgba(26,25,23,0.16)]">
                <div className="py-3.5 grid grid-cols-12 gap-3">
                  <dt className="col-span-4 sm:col-span-3 editorial-label text-[#9B3418]">
                    VĂN PHÒNG
                  </dt>
                  <dd className="col-span-8 sm:col-span-9 editorial-body text-[#1A1917]">
                    {profile?.officeLocation || "Phòng 504, Khu nhà Hiệu bộ"}
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-12 gap-3">
                  <dt className="col-span-4 sm:col-span-3 editorial-label text-[#9B3418]">
                    ĐỊA CHỈ
                  </dt>
                  <dd className="col-span-8 sm:col-span-9 editorial-body text-[#1A1917]">
                    {profile?.address || "Phường Phan Đình Phùng, Thái Nguyên"}
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-12 gap-3">
                  <dt className="col-span-4 sm:col-span-3 editorial-label text-[#9B3418]">
                    EMAIL
                  </dt>
                  <dd className="col-span-8 sm:col-span-9 editorial-body">
                    <a
                      href={`mailto:${profile?.email || "phutm@tnus.edu.vn"}`}
                      className="text-[#1A1917] border-b border-[#9B3418] hover:text-[#9B3418] transition-colors"
                    >
                      {profile?.email || "phutm@tnus.edu.vn"}
                    </a>
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-12 gap-3">
                  <dt className="col-span-4 sm:col-span-3 editorial-label text-[#9B3418]">
                    ĐIỆN THOẠI
                  </dt>
                  <dd className="col-span-8 sm:col-span-9 editorial-body tabular-nums">
                    <a
                      href={`tel:${profile?.phone || "0975090666"}`}
                      className="text-[#1A1917] border-b border-transparent hover:border-[#9B3418] transition-colors"
                    >
                      {profile?.phone || "0975090666"}
                    </a>
                  </dd>
                </div>
              </dl>

              {socialLinks.length > 0 && (
                <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2">
                  {socialLinks.map((link, idx) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-label text-[#1A1917] border-b border-[#9B3418] hover:text-[#9B3418]"
                    >
                      {link.platform} &nearr;
                    </a>
                  ))}
                </div>
              )}
            </div>
          </section>
        </Reveal>

        {/* 2. Education & Career */}
        <Reveal>
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-14 pb-16 border-b border-[rgba(26,25,23,0.16)]">
            <div>
              <h2 className="editorial-serif text-[clamp(26px,2.8vw,38px)] text-[#1A1917] pb-4 border-b border-[rgba(26,25,23,0.16)]">
                Học vấn &amp; <em className="editorial-italic">bằng cấp</em>
              </h2>
              <div className="divide-y divide-[rgba(26,25,23,0.16)]">
                {education.length === 0 ? (
                  <p className="editorial-body text-[#6E6A61] py-6">
                    Đang cập nhật thông tin học vấn.
                  </p>
                ) : (
                  education.map((edu: any, index: number) => (
                    <div key={index} className="py-6 space-y-1.5">
                      <p className="editorial-label text-[#9B3418] tabular-nums">
                        {edu.period}
                      </p>
                      <h3 className="editorial-serif text-2xl text-[#1A1917]">
                        {edu.degree}
                      </h3>
                      <p className="editorial-label text-[#4A4741]">
                        {edu.institution}
                      </p>
                      {edu.description && (
                        <p className="editorial-body text-[#4A4741] pt-1">
                          {edu.description}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <h2 className="editorial-serif text-[clamp(26px,2.8vw,38px)] text-[#1A1917] pb-4 border-b border-[rgba(26,25,23,0.16)]">
                Quá trình <em className="editorial-italic">công tác</em>
              </h2>
              <div className="divide-y divide-[rgba(26,25,23,0.16)]">
                {teachingExp.length === 0 ? (
                  <p className="editorial-body text-[#6E6A61] py-6">
                    Đang cập nhật quá trình công tác.
                  </p>
                ) : (
                  teachingExp.map((exp: any, index: number) => (
                    <div key={index} className="py-6 space-y-1.5">
                      <p className="editorial-label text-[#9B3418] tabular-nums">
                        {exp.period}
                      </p>
                      <h3 className="editorial-serif text-2xl text-[#1A1917]">
                        {exp.role}
                      </h3>
                      <p className="editorial-label text-[#4A4741]">
                        {exp.organization}
                      </p>
                      {exp.description && (
                        <p className="editorial-body text-[#4A4741] pt-1">
                          {exp.description}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </Reveal>

        {/* 3. Research & Specialization */}
        {research.length > 0 && (
          <Reveal>
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 border-b border-[rgba(26,25,23,0.16)]">
              <div className="lg:col-span-4 space-y-3">
                <p className="editorial-label text-[#9B3418]">CHUYÊN MÔN</p>
                <h2 className="editorial-serif text-[clamp(26px,2.8vw,38px)] leading-tight text-[#1A1917]">
                  Chuyên môn &amp; <em className="editorial-italic">nghiên cứu</em>
                </h2>
                <p className="editorial-body text-[#4A4741]">
                  Các hướng nghiên cứu học thuật và ứng dụng công nghệ trọng điểm trong giảng dạy.
                </p>
              </div>
              <div className="lg:col-span-8 divide-y divide-[rgba(26,25,23,0.16)] border-y border-[rgba(26,25,23,0.16)]">
                {research.map((res: any, index: number) => (
                  <div key={index} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
                    <h3 className="sm:col-span-5 editorial-serif text-2xl text-[#1A1917]">
                      {res.topic}
                    </h3>
                    <p className="sm:col-span-7 editorial-body text-[#4A4741]">
                      {res.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>
        )}

        {/* 4. Activities */}
        {activities.length > 0 && (
          <Reveal>
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4 space-y-3">
                <p className="editorial-label text-[#9B3418]">HOẠT ĐỘNG</p>
                <h2 className="editorial-serif text-[clamp(26px,2.8vw,38px)] leading-tight text-[#1A1917]">
                  Hoạt động chuyên môn
                </h2>
              </div>
              <div className="lg:col-span-8 divide-y divide-[rgba(26,25,23,0.16)] border-y border-[rgba(26,25,23,0.16)]">
                {activities.map((act: any, index: number) => (
                  <div key={index} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
                    <span className="sm:col-span-2 editorial-label text-[#9B3418] tabular-nums">
                      {act.year}
                    </span>
                    <div className="sm:col-span-10 space-y-1.5">
                      <h3 className="editorial-serif text-2xl text-[#1A1917]">
                        {act.title}
                      </h3>
                      <p className="editorial-body text-[#4A4741]">
                        {act.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>
        )}

        {/* Bottom Action Strip */}
        <section className="border-t border-[rgba(26,25,23,0.16)] pt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="editorial-label text-[#9B3418]">CỔNG THU BÀI TRỰC TUYẾN</p>
            <p className="editorial-serif text-2xl sm:text-3xl text-[#1A1917]">
              Sinh viên có thể nộp bài và tra cứu biên nhận trực tiếp.
            </p>
          </div>
          <Link
            href="/submissions"
            className="editorial-label px-6 py-3.5 rounded-none bg-[#1A1917] text-[#E7E3DA] hover:bg-[#4A4741] transition-colors shrink-0 self-start sm:self-auto"
          >
            Mở cổng nộp bài &rarr;
          </Link>
        </section>
      </div>
    </div>
  );
}
