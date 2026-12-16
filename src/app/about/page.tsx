import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Mail,
  MapPin,
  Phone,
  UploadCloud,
} from "lucide-react";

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
    <div className="bg-[#F4F7FB] min-h-screen pb-24">
      {/* Direct Editorial Page Header (zero eyebrow pills) */}
      <section className="bg-white border-b border-[#E4E7EC] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h1 className="font-sans text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium text-[#123B65] leading-[1.08] tracking-[-0.03em]">
            Hồ sơ học thuật
          </h1>
          <p className="text-base leading-relaxed text-[#344054] mt-4 max-w-[62ch]">
            Lý lịch đào tạo, quá trình giảng dạy, định hướng nghiên cứu khoa học và các hoạt động chuyên môn của ThS. Trịnh Minh Phú.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 space-y-20">
        {/* 1. Lecturer Portrait & Biography */}
        <Reveal>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pb-16 border-b border-[#E4E7EC]">
            <div className="lg:col-span-4">
              <div className="relative aspect-[4/5] w-full max-w-[320px] rounded-2xl overflow-hidden border border-[#E4E7EC] bg-[#E4E7EC]">
                <Image
                  src="/images/lecturer-portrait.jpg"
                  alt="ThS. Trịnh Minh Phú"
                  fill
                  sizes="(max-width: 1024px) 320px, 340px"
                  className="object-cover object-top"
                  priority
                />
              </div>
            </div>

            <div className="lg:col-span-8 space-y-6">
              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl tracking-tight font-medium text-[#123B65]">
                  {profile?.fullName || "ThS. Trịnh Minh Phú"}
                </h2>
                <p className="text-base leading-relaxed font-medium text-[#2F80ED]">
                  {profile?.title || "Giảng viên Công nghệ Thông tin"}
                </p>
                <p className="text-sm text-[#344054]">
                  {profile?.workplace || "Khoa Toán - Tin, Trường Đại học Khoa học"}
                </p>
              </div>

              <p className="text-base leading-relaxed text-[#1D2939] max-w-[64ch]">
                {profile?.bio ||
                  "Giảng viên công tác trong lĩnh vực Công nghệ Thông tin, định hướng gắn kết chặt chẽ giữa lý thuyết nền tảng khoa học máy tính và kỹ năng triển khai hệ thống thực tiễn."}
              </p>

              {/* Contact Ledger */}
              <dl className="pt-6 border-t border-[#E4E7EC] grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                <div className="flex items-start gap-2.5 text-[#1D2939]">
                  <Building2 className="w-4 h-4 text-[#2F80ED] mt-0.5 shrink-0" />
                  <span>{profile?.officeLocation || "Phòng 504, Khu nhà Hiệu bộ"}</span>
                </div>
                <div className="flex items-start gap-2.5 text-[#1D2939]">
                  <MapPin className="w-4 h-4 text-[#2F80ED] mt-0.5 shrink-0" />
                  <span>{profile?.address || "Phường Phan Đình Phùng, Thái Nguyên"}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#1D2939]">
                  <Mail className="w-4 h-4 text-[#2F80ED] shrink-0" />
                  <a
                    href={`mailto:${profile?.email || "phutm@tnus.edu.vn"}`}
                    className="hover:text-[#2F80ED] transition-colors duration-200 truncate"
                  >
                    {profile?.email || "phutm@tnus.edu.vn"}
                  </a>
                </div>
                <div className="flex items-center gap-2.5 text-[#1D2939]">
                  <Phone className="w-4 h-4 text-[#2F80ED] shrink-0" />
                  <a
                    href={`tel:${profile?.phone || "0975090666"}`}
                    className="hover:text-[#2F80ED] transition-colors duration-200 tabular-nums"
                  >
                    {profile?.phone || "0975090666"}
                  </a>
                </div>
              </dl>

              {/* Academic Profile Links */}
              {socialLinks.length > 0 && (
                <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2">
                  {socialLinks.map((link: any, idx: number) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#123B65] hover:text-[#2F80ED] transition-colors duration-200"
                    >
                      <span>{link.platform}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#2F80ED]" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </section>
        </Reveal>

        {/* 2. Education & Career Timeline */}
        <Reveal>
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-14 pb-16 border-b border-[#E4E7EC]">
            {/* Học vấn */}
            <div>
              <h2 className="text-xl sm:text-2xl tracking-tight font-medium text-[#123B65] pb-5 border-b border-[#E4E7EC]">
                Học vấn và bằng cấp
              </h2>
              <div className="mt-8 space-y-8 border-l border-[#E4E7EC] pl-6">
                {education.length === 0 ? (
                  <p className="text-base leading-relaxed text-[#344054]">Đang cập nhật thông tin học vấn.</p>
                ) : (
                  education.map((edu: any, index: number) => (
                    <div key={index} className="relative space-y-1.5">
                      <span
                        className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#2F80ED]"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-semibold text-[#2F80ED] tabular-nums">
                        {edu.period}
                      </p>
                      <h3 className="text-base leading-relaxed font-semibold text-[#123B65]">
                        {edu.degree}
                      </h3>
                      <p className="text-sm font-medium text-[#344054]">
                        {edu.institution}
                      </p>
                      <p className="text-base leading-relaxed text-[#344054] pt-1">{edu.description}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quá trình công tác */}
            <div>
              <h2 className="text-xl sm:text-2xl tracking-tight font-medium text-[#123B65] pb-5 border-b border-[#E4E7EC]">
                Quá trình công tác
              </h2>
              <div className="mt-8 space-y-8 border-l border-[#E4E7EC] pl-6">
                {teachingExp.length === 0 ? (
                  <p className="text-base leading-relaxed text-[#344054]">Đang cập nhật quá trình công tác.</p>
                ) : (
                  teachingExp.map((exp: any, index: number) => (
                    <div key={index} className="relative space-y-1.5">
                      <span
                        className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#123B65]"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-semibold text-[#123B65] tabular-nums">
                        {exp.period}
                      </p>
                      <h3 className="text-base leading-relaxed font-semibold text-[#123B65]">
                        {exp.role}
                      </h3>
                      <p className="text-sm font-medium text-[#344054]">
                        {exp.organization}
                      </p>
                      <p className="text-base leading-relaxed text-[#344054] pt-1">{exp.description}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </Reveal>

        {/* 3. Research & Specialization */}
        <Reveal>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 border-b border-[#E4E7EC]">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-xl sm:text-2xl tracking-tight font-medium text-[#123B65]">
                Chuyên môn và nghiên cứu
              </h2>
              <p className="text-base leading-relaxed text-[#344054]">
                Các hướng nghiên cứu học thuật và ứng dụng công nghệ trọng điểm trong giảng dạy.
              </p>
            </div>
            <div className="lg:col-span-8 divide-y divide-[#E4E7EC] border-t border-b border-[#E4E7EC]">
              {research.map((res: any, index: number) => (
                <div key={index} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <h3 className="sm:col-span-5 font-sans text-base font-semibold text-[#123B65]">
                    {res.topic}
                  </h3>
                  <p className="sm:col-span-7 text-base leading-relaxed text-[#344054]">{res.description}</p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* 4. Activities & Achievements */}
        <Reveal>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-xl sm:text-2xl tracking-tight font-medium text-[#123B65]">
                Hoạt động chuyên môn và thành tích
              </h2>
              <p className="text-base leading-relaxed text-[#344054]">
                Các chứng chỉ, giải thưởng và hoạt động cố vấn học thuật tiêu biểu.
              </p>
            </div>
            <div className="lg:col-span-8 divide-y divide-[#E4E7EC] border-t border-b border-[#E4E7EC]">
              {activities.map((act: any, index: number) => (
                <div key={index} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
                  <span className="sm:col-span-2 text-sm font-semibold text-[#2F80ED] tabular-nums">
                    {act.year}
                  </span>
                  <div className="sm:col-span-10 space-y-1.5">
                    <h3 className="text-base leading-relaxed font-semibold text-[#123B65]">{act.title}</h3>
                    <p className="text-base leading-relaxed text-[#344054]">{act.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Bottom Callout (single primary CTA) */}
        <Reveal>
          <section className="bg-[#123B65] text-white rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-xl sm:text-2xl tracking-tight font-medium text-white">
                Truy cập cổng nộp bài tập trực tuyến
              </h2>
              <p className="text-base leading-relaxed text-[#B8C7D0]">
                Sinh viên các lớp học phần có thể nộp bài tập, nhận mã biên nhận tự động và tra cứu kết quả chấm điểm trực tiếp.
              </p>
            </div>
            <Link
              href="/submissions"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold bg-[#2F80ED] hover:bg-[#206BC9] text-white transition-colors duration-200 shrink-0"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Nộp bài tập ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
