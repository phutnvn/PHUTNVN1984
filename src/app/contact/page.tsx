import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import ContactForm from "@/components/ContactForm";
import {
  ArrowUpRight,
  Building2,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Liên hệ Giảng viên",
  description:
    "Thông tin liên hệ, văn phòng làm việc, lịch tiếp sinh viên và biểu mẫu trao đổi học thuật với ThS. Trịnh Minh Phú.",
};

export default async function ContactPage() {
  const profile = await prisma.lecturerProfile.findUnique({
    where: { id: "default" },
  });

  const workplace = profile?.workplace || "Khoa Toán - Tin, Trường Đại học Khoa học";
  const address = profile?.address || "Phường Phan Đình Phùng, Thái Nguyên";
  const email = profile?.email || "phutm@tnus.edu.vn";
  const phone = profile?.phone || "0975090666";
  const officeLocation = profile?.officeLocation || "Phòng 504, Khu nhà Hiệu bộ";

  const socialLinks = safeJsonParse<Array<{ platform: string; url: string }>>(
    profile?.socialLinksJson,
    [
      { platform: "Google Scholar", url: "https://scholar.google.com" },
      { platform: "GitHub", url: "https://github.com" },
      { platform: "LinkedIn", url: "https://linkedin.com" },
      { platform: "ResearchGate", url: "https://researchgate.net" },
    ]
  );

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Editorial Page Header */}
      <section className="bg-[#F8FAFC] bg-editorial-grid border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0F2942] mb-3">
            <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Kết nối &amp; Trao đổi thông tin</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F2942]">
            Thông tin Liên hệ
          </h1>
          <p className="text-base text-slate-600 mt-3 max-w-3xl leading-relaxed">
            Kênh liên lạc chính thức dành cho sinh viên, đồng nghiệp và đối tác nghiên cứu khoa học trao đổi học thuật với ThS. Trịnh Minh Phú.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Column: Contact Details */}
          <div className="lg:col-span-5">
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-7 sm:p-8 space-y-6">
              <h2 className="font-serif text-2xl font-bold text-[#0F2942] pb-3 border-b border-slate-200">
                Thông tin Giảng viên
              </h2>

              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white text-[#2563EB] border border-slate-200 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block uppercase tracking-wider">
                      Đơn vị công tác
                    </span>
                    <p className="font-semibold text-[#0F2942] mt-0.5">{workplace}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white text-[#2563EB] border border-slate-200 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block uppercase tracking-wider">
                      Địa chỉ liên hệ
                    </span>
                    <p className="font-semibold text-[#0F2942] mt-0.5">{address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white text-[#2563EB] border border-slate-200 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block uppercase tracking-wider">
                      Email công vụ
                    </span>
                    <a
                      href={`mailto:${email}`}
                      className="font-mono font-semibold text-[#2563EB] hover:text-[#0F2942] hover:underline mt-0.5 block transition-colors"
                    >
                      {email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white text-[#2563EB] border border-slate-200 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block uppercase tracking-wider">
                      Điện thoại liên hệ
                    </span>
                    <a
                      href={`tel:${phone}`}
                      className="font-semibold text-[#0F2942] hover:text-[#2563EB] mt-0.5 block transition-colors"
                    >
                      {phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white text-[#2563EB] border border-slate-200 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block uppercase tracking-wider">
                      Văn phòng làm việc
                    </span>
                    <p className="font-semibold text-[#0F2942] mt-0.5">{officeLocation}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white text-[#2563EB] border border-slate-200 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block uppercase tracking-wider">
                      Lịch tiếp sinh viên
                    </span>
                    <p className="font-semibold text-[#0F2942] mt-0.5">
                      Chiều Thứ 3 &amp; Thứ 5 (14:00 &mdash; 16:30)
                    </p>
                  </div>
                </div>
              </div>

              {socialLinks.length > 0 && (
                <div className="pt-6 border-t border-slate-200">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest block mb-3">
                    Hồ sơ học thuật &amp; Mạng lưới
                  </span>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {socialLinks.map((link, i) => (
                      <a
                        key={i}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2.5 rounded-lg bg-white border border-slate-200 text-[#0F2942] font-medium hover:border-[#2563EB] hover:text-[#2563EB] transition-colors duration-200 flex items-center justify-between"
                      >
                        <span className="truncate">{link.platform}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
