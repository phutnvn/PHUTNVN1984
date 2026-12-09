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
    <div className="bg-[#F9FAF8] min-h-screen pb-24">
      {/* Direct Editorial Page Header */}
      <section className="bg-white border-b border-[#D6DFE3] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h1 className="font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium text-[#0B1F2E] leading-[1.08] tracking-[-0.03em]">
            Thông tin liên hệ
          </h1>
          <p className="type-body text-[#4A5D6A] mt-4 max-w-[62ch]">
            Kênh liên lạc chính thức dành cho sinh viên, đồng nghiệp và đối tác nghiên cứu trao đổi học thuật với ThS. Trịnh Minh Phú.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Contact Details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-2 pb-5 border-b border-[#D6DFE3]">
              <h2 className="type-heading font-medium text-[#0B1F2E]">
                Văn phòng và lịch tiếp sinh viên
              </h2>
            </div>

            <dl className="space-y-6 type-body">
              <div className="flex items-start gap-3.5">
                <Building2 className="w-5 h-5 text-[#0F6E56] mt-0.5 shrink-0" />
                <div>
                  <dt className="type-sm text-[#4A5D6A]">Đơn vị công tác</dt>
                  <dd className="font-semibold text-[#0B1F2E] mt-0.5">{workplace}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#0F6E56] mt-0.5 shrink-0" />
                <div>
                  <dt className="type-sm text-[#4A5D6A]">Địa chỉ và văn phòng</dt>
                  <dd className="font-semibold text-[#0B1F2E] mt-0.5">
                    {officeLocation}, {address}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-[#0F6E56] mt-0.5 shrink-0" />
                <div>
                  <dt className="type-sm text-[#4A5D6A]">Email công vụ</dt>
                  <dd className="mt-0.5">
                    <a
                      href={`mailto:${email}`}
                      className="font-semibold text-[#0F6E56] hover:text-[#0B1F2E] transition-colors duration-200"
                    >
                      {email}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#0F6E56] mt-0.5 shrink-0" />
                <div>
                  <dt className="type-sm text-[#4A5D6A]">Điện thoại liên hệ</dt>
                  <dd className="mt-0.5">
                    <a
                      href={`tel:${phone}`}
                      className="font-semibold text-[#0B1F2E] hover:text-[#0F6E56] transition-colors duration-200 tabular-nums"
                    >
                      {phone}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-[#0F6E56] mt-0.5 shrink-0" />
                <div>
                  <dt className="type-sm text-[#4A5D6A]">Lịch tiếp sinh viên</dt>
                  <dd className="font-semibold text-[#0B1F2E] mt-0.5 tabular-nums">
                    Chiều Thứ 3 và Thứ 5 (14:00 đến 16:30)
                  </dd>
                </div>
              </div>
            </dl>

            {socialLinks.length > 0 && (
              <div className="pt-6 border-t border-[#D6DFE3]">
                <h3 className="type-sm font-semibold text-[#0B1F2E] mb-3">
                  Hồ sơ học thuật và mạng lưới
                </h3>
                <div className="flex flex-wrap gap-x-6 gap-y-2.5">
                  {socialLinks.map((link, i) => (
                    <a
                      key={i}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 type-sm font-semibold text-[#0B1F2E] hover:text-[#0F6E56] transition-colors duration-200"
                    >
                      <span>{link.platform}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#0F6E56]" />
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
