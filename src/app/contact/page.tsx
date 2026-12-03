import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import ContactForm from "@/components/ContactForm";
import {
  Building2,
  Clock,
  ExternalLink,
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
    <div className="bg-white min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="border-b border-gray-200 pb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#123B65]/10 text-[#123B65] text-xs font-semibold mb-3">
            <Mail className="w-3.5 h-3.5 text-[#2F80ED]" />
            <span>Kết nối &amp; Trao đổi thông tin</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123B65]">
            Thông tin Liên hệ
          </h1>
          <p className="text-base text-[#344054] mt-2 max-w-3xl">
            Kênh liên lạc chính thức dành cho sinh viên, đồng nghiệp và đối tác nghiên cứu khoa học trao đổi học thuật với ThS. Trịnh Minh Phú.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Dynamic Contact details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#F4F7FB] border border-[#E4E7EC] rounded-3xl p-8 space-y-6 shadow-xs">
              <h2 className="text-xl font-bold text-[#123B65]">Thông tin Giảng viên</h2>

              <div className="space-y-5 text-sm text-[#344054]">
                <div className="flex items-start space-x-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#2F80ED] border border-gray-200 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-400 block uppercase">
                      Đơn vị công tác
                    </span>
                    <p className="font-semibold text-[#123B65] mt-0.5">{workplace}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#2F80ED] border border-gray-200 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-400 block uppercase">
                      Địa chỉ liên hệ
                    </span>
                    <p className="font-semibold text-[#123B65] mt-0.5">{address}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#2F80ED] border border-gray-200 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-400 block uppercase">
                      Email công vụ
                    </span>
                    <a
                      href={`mailto:${email}`}
                      className="font-mono font-semibold text-[#2F80ED] hover:underline mt-0.5 block"
                    >
                      {email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#2F80ED] border border-gray-200 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-400 block uppercase">
                      Điện thoại liên hệ
                    </span>
                    <a
                      href={`tel:${phone}`}
                      className="font-semibold text-[#123B65] hover:text-[#2F80ED] mt-0.5 block"
                    >
                      {phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#2F80ED] border border-gray-200 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-400 block uppercase">
                      Văn phòng làm việc
                    </span>
                    <p className="font-semibold text-[#123B65] mt-0.5">{officeLocation}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#2F80ED] border border-gray-200 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-400 block uppercase">
                      Lịch tiếp sinh viên
                    </span>
                    <p className="font-semibold text-[#123B65] mt-0.5">
                      Chiều Thứ 3 &amp; Thứ 5 (14:00 — 16:30)
                    </p>
                  </div>
                </div>
              </div>

              {socialLinks.length > 0 && (
                <div className="pt-6 border-t border-gray-200">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-3">
                    Hồ sơ học thuật &amp; Mạng lưới
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {socialLinks.map((link, i) => (
                      <a
                        key={i}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-xl bg-white border border-gray-200 text-[#123B65] hover:border-[#2F80ED] hover:text-[#2F80ED] transition-colors flex items-center justify-between"
                      >
                        <span className="truncate">{link.platform}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-gray-400 shrink-0 ml-1" />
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
