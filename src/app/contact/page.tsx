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
      {/* Direct Editorial Page Header */}
      <section className="bg-white border-b border-[#E4E7EC] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h1 className="font-sans text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium text-[#123B65] leading-[1.08] tracking-[-0.03em]">
            Thông tin liên hệ
          </h1>
          <p className="text-base leading-relaxed text-[#344054] mt-4 max-w-[62ch]">
            Kênh liên lạc chính thức dành cho sinh viên, đồng nghiệp và đối tác nghiên cứu trao đổi học thuật với ThS. Trịnh Minh Phú.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Contact Details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-2 pb-5 border-b border-[#E4E7EC]">
              <h2 className="text-xl sm:text-2xl tracking-tight font-medium text-[#123B65]">
                Văn phòng và lịch tiếp sinh viên
              </h2>
            </div>

            <dl className="space-y-6 text-base leading-relaxed">
              <div className="flex items-start gap-3.5">
                <Building2 className="w-5 h-5 text-[#2F80ED] mt-0.5 shrink-0" />
                <div>
                  <dt className="text-sm text-[#344054]">Đơn vị công tác</dt>
                  <dd className="font-semibold text-[#123B65] mt-0.5">{workplace}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#2F80ED] mt-0.5 shrink-0" />
                <div>
                  <dt className="text-sm text-[#344054]">Địa chỉ và văn phòng</dt>
                  <dd className="font-semibold text-[#123B65] mt-0.5">
                    {officeLocation}, {address}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-[#2F80ED] mt-0.5 shrink-0" />
                <div>
                  <dt className="text-sm text-[#344054]">Email công vụ</dt>
                  <dd className="mt-0.5">
                    <a
                      href={`mailto:${email}`}
                      className="font-semibold text-[#2F80ED] hover:text-[#123B65] transition-colors duration-200"
                    >
                      {email}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#2F80ED] mt-0.5 shrink-0" />
                <div>
                  <dt className="text-sm text-[#344054]">Điện thoại liên hệ</dt>
                  <dd className="mt-0.5">
                    <a
                      href={`tel:${phone}`}
                      className="font-semibold text-[#123B65] hover:text-[#2F80ED] transition-colors duration-200 tabular-nums"
                    >
                      {phone}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-[#2F80ED] mt-0.5 shrink-0" />
                <div>
                  <dt className="text-sm text-[#344054]">Lịch tiếp sinh viên</dt>
                  <dd className="font-semibold text-[#123B65] mt-0.5 tabular-nums">
                    Chiều Thứ 3 và Thứ 5 (14:00 đến 16:30)
                  </dd>
                </div>
              </div>
            </dl>

            {socialLinks.length > 0 && (
              <div className="pt-6 border-t border-[#E4E7EC]">
                <h3 className="text-sm font-semibold text-[#123B65] mb-3">
                  Hồ sơ học thuật và mạng lưới
                </h3>
                <div className="flex flex-wrap gap-x-6 gap-y-2.5">
                  {socialLinks.map((link, i) => (
                    <a
                      key={i}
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
              </div>
            )}
          </div>

          {/* Right Column: Contact Form */}
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
