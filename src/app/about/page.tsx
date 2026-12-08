import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  UploadCloud,
  UserCheck,
} from "lucide-react";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Giới thiệu Giảng viên",
  description:
    "Thông tin học vấn, quá trình công tác, lĩnh vực nghiên cứu và hoạt động chuyên môn của ThS. Trịnh Minh Phú — Khoa Toán - Tin, Trường Đại học Khoa học.",
};

export default async function AboutPage() {
  const profile = await prisma.lecturerProfile.findUnique({
    where: { id: "default" },
  });

  const education = safeJsonParse<any[]>(profile?.educationJson, []);
  const research = safeJsonParse<any[]>(profile?.researchJson, []);
  const teachingExp = safeJsonParse<any[]>(profile?.teachingExpJson, []);
  const activities = safeJsonParse<any[]>(profile?.activitiesJson, []);
  const socialLinks = safeJsonParse<any[]>(profile?.socialLinksJson, []);

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Editorial Page Header */}
      <section className="bg-[#F8FAFC] bg-editorial-grid border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0F2942] mb-3">
            <UserCheck className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Hồ sơ Giảng viên &amp; Lý lịch Học thuật</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F2942]">
            Giới thiệu Bản thân
          </h1>
          <p className="text-base text-slate-600 mt-3 max-w-3xl leading-relaxed">
            Thông tin chi tiết về học vấn, quá trình công tác, định hướng nghiên cứu và hoạt động đào tạo của ThS. Trịnh Minh Phú.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-14">
        {/* 1. Hero Bio Card */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-editorial">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-4 flex justify-center">
              <div className="w-full max-w-[260px] bg-[#F8FAFC] p-2.5 rounded-2xl border border-slate-200">
                <div className="relative aspect-[4/5] w-full rounded-xl overflow-hidden bg-slate-100">
                  <Image
                    src="/images/lecturer-portrait.jpg"
                    alt="ThS. Trịnh Minh Phú"
                    fill
                    sizes="260px"
                    className="object-cover object-center"
                    priority
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-5">
              <div>
                <p className="text-xs font-semibold text-[#2563EB] uppercase tracking-widest">
                  {profile?.title || "Giảng viên | Công nghệ thông tin"}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F2942] mt-1">
                  {profile?.fullName || "TRỊNH MINH PHÚ"}
                </h2>
                <p className="text-sm font-medium text-slate-500 mt-1">
                  {profile?.workplace || "Khoa Toán - Tin, Trường Đại học Khoa học"}
                </p>
              </div>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {profile?.bio ||
                  "Tôi là giảng viên công tác trong lĩnh vực Công nghệ Thông tin, định hướng gắn kết chặt chẽ giữa lý thuyết nền tảng và kỹ năng thực hành nghề nghiệp."}
              </p>

              {/* Contact Info chips */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs sm:text-sm text-slate-700">
                <div className="flex items-center gap-2.5 bg-[#F8FAFC] px-4 py-3 rounded-xl border border-slate-200/80">
                  <Building2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>{profile?.officeLocation || "Phòng 504, Khu nhà Hiệu bộ"}</span>
                </div>
                <div className="flex items-center gap-2.5 bg-[#F8FAFC] px-4 py-3 rounded-xl border border-slate-200/80">
                  <MapPin className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>{profile?.address || "Phường Phan Đình Phùng, Thái Nguyên"}</span>
                </div>
                <div className="flex items-center gap-2.5 bg-[#F8FAFC] px-4 py-3 rounded-xl border border-slate-200/80">
                  <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <a
                    href={`mailto:${profile?.email || "phutm@tnus.edu.vn"}`}
                    className="hover:text-[#2563EB] transition-colors truncate"
                  >
                    {profile?.email || "phutm@tnus.edu.vn"}
                  </a>
                </div>
                <div className="flex items-center gap-2.5 bg-[#F8FAFC] px-4 py-3 rounded-xl border border-slate-200/80">
                  <Phone className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <a
                    href={`tel:${profile?.phone || "0975090666"}`}
                    className="hover:text-[#2563EB] transition-colors"
                  >
                    {profile?.phone || "0975090666"}
                  </a>
                </div>
              </div>

              {/* Social Links */}
              {socialLinks.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {socialLinks.map((link: any, idx: number) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-[#0F2942] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors duration-200"
                    >
                      <span>{link.platform}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 2. Education & Professional Timeline */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Học vấn */}
          <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-8 shadow-editorial">
            <div className="flex items-center gap-3 mb-7 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-lg bg-[#0F2942]/5 text-[#0F2942] flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-[#2563EB]" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#0F2942]">
                Học vấn &amp; Bằng cấp
              </h3>
            </div>

            <div className="space-y-6 relative border-l-2 border-slate-200 pl-6 ml-2.5">
              {education.length === 0 ? (
                <p className="text-sm text-slate-500 italic">Đang cập nhật thông tin học vấn.</p>
              ) : (
                education.map((edu: any, index: number) => (
                  <div key={index} className="relative">
                    <div className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-[#2563EB] ring-4 ring-white" />
                    <span className="inline-block text-xs font-mono font-semibold text-[#2563EB]">
                      {edu.period}
                    </span>
                    <h4 className="font-sans text-base font-bold text-[#0F2942] mt-1">
                      {edu.degree}
                    </h4>
                    <p className="text-xs font-semibold text-slate-500 mb-1.5">
                      {edu.institution}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">{edu.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quá trình công tác */}
          <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-8 shadow-editorial">
            <div className="flex items-center gap-3 mb-7 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-lg bg-[#0F2942]/5 text-[#0F2942] flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-[#0F2942]" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#0F2942]">
                Quá trình công tác
              </h3>
            </div>

            <div className="space-y-6 relative border-l-2 border-slate-200 pl-6 ml-2.5">
              {teachingExp.length === 0 ? (
                <p className="text-sm text-slate-500 italic">Đang cập nhật quá trình công tác.</p>
              ) : (
                teachingExp.map((exp: any, index: number) => (
                  <div key={index} className="relative">
                    <div className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-[#0F2942] ring-4 ring-white" />
                    <span className="inline-block text-xs font-mono font-semibold text-[#0F2942]">
                      {exp.period}
                    </span>
                    <h4 className="font-sans text-base font-bold text-[#0F2942] mt-1">
                      {exp.role}
                    </h4>
                    <p className="text-xs font-semibold text-slate-500 mb-1.5">
                      {exp.organization}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">{exp.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* 3. Lĩnh vực Nghiên cứu & Chuyên môn */}
        <section className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-7 sm:p-9">
          <div className="flex items-center gap-3.5 mb-7 pb-4 border-b border-slate-200">
            <div className="w-10 h-10 rounded-lg bg-[#0F2942] text-white flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-blue-300" />
            </div>
            <div>
              <h3 className="font-serif text-2xl font-bold text-[#0F2942]">
                Chuyên môn &amp; Lĩnh vực nghiên cứu
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Các hướng nghiên cứu học thuật và ứng dụng công nghệ trọng điểm
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {research.map((res: any, index: number) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 border border-slate-200 card-hover"
              >
                <span className="inline-block font-mono text-xs font-bold text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-md mb-4">
                  0{index + 1}
                </span>
                <h4 className="font-serif text-xl font-bold text-[#0F2942] mb-2">
                  {res.topic}
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">{res.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Hoạt động chuyên môn & Chứng chỉ */}
        <section className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-9 shadow-editorial">
          <div className="flex items-center gap-3.5 mb-7 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-lg bg-[#0F2942]/5 text-[#0F2942] flex items-center justify-center">
              <Award className="w-5 h-5 text-[#2563EB]" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#0F2942]">
              Hoạt động chuyên môn, Chứng chỉ &amp; Thành tích
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {activities.map((act: any, index: number) => (
              <div
                key={index}
                className="p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-white transition-colors duration-200"
              >
                <span className="inline-block px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold bg-[#0F2942]/5 text-[#0F2942] border border-[#0F2942]/10 mb-2.5">
                  {act.year}
                </span>
                <h4 className="font-sans font-bold text-sm text-[#0F2942] mb-1.5">
                  {act.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {act.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Banner */}
        <section className="bg-[#0F2942] text-white rounded-2xl p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border border-slate-800">
          <div>
            <h3 className="font-serif text-2xl font-bold text-white">
              Bạn là sinh viên đang theo học học phần?
            </h3>
            <p className="text-sm text-slate-300 mt-1.5 max-w-xl">
              Xem đề cương các môn học hoặc truy cập cổng nộp bài tập trực tuyến để gửi bài đúng hạn.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/teaching"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/20 transition-colors duration-200"
            >
              Học phần giảng dạy
            </Link>
            <Link
              href="/submissions"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors duration-200 inline-flex items-center"
            >
              <UploadCloud className="w-4 h-4 mr-2" />
              Nộp bài tập
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
