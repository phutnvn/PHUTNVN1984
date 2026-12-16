import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import ContactForm from "@/components/ContactForm";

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
    <div className="bg-[#E7E3DA] min-h-screen pt-[60px] pb-24 text-[#1A1917]">
      {/* Header */}
      <section className="bg-[#DCD7CB] border-b border-[rgba(26,25,23,0.16)] py-14 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 space-y-4">
          <p className="editorial-label text-[#9B3418]">05 · LIÊN HỆ HỌC THUẬT</p>
          <h1 className="editorial-serif text-[clamp(36px,5vw,68px)] leading-[1.02] text-[#1A1917]">
            Thông tin <em className="editorial-italic">liên hệ</em>.
          </h1>
          <p className="editorial-body text-[#4A4741] max-w-[58ch]">
            Kênh liên lạc chính thức dành cho sinh viên, đồng nghiệp và đối tác nghiên cứu trao đổi học thuật với ThS. Trịnh Minh Phú.
          </p>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          {/* Left: Hairline-ruled contact ledger */}
          <div className="lg:col-span-5 space-y-8">
            <h2 className="editorial-serif text-[clamp(24px,2.5vw,32px)] text-[#1A1917] pb-4 border-b border-[rgba(26,25,23,0.16)]">
              Văn phòng &amp; lịch tiếp sinh viên
            </h2>

            <dl className="divide-y divide-[rgba(26,25,23,0.16)] border-b border-[rgba(26,25,23,0.16)]">
              <div className="py-4 space-y-1">
                <dt className="editorial-label text-[#9B3418]">ĐƠN VỊ CÔNG TÁC</dt>
                <dd className="editorial-body text-[#1A1917]">{workplace}</dd>
              </div>
              <div className="py-4 space-y-1">
                <dt className="editorial-label text-[#9B3418]">VĂN PHÒNG &amp; ĐỊA CHỈ</dt>
                <dd className="editorial-body text-[#1A1917]">
                  {officeLocation} · {address}
                </dd>
              </div>
              <div className="py-4 space-y-1">
                <dt className="editorial-label text-[#9B3418]">EMAIL CÔNG VỤ</dt>
                <dd className="editorial-body">
                  <a
                    href={`mailto:${email}`}
                    className="text-[#1A1917] border-b border-[#9B3418] hover:text-[#9B3418] transition-colors"
                  >
                    {email}
                  </a>
                </dd>
              </div>
              <div className="py-4 space-y-1">
                <dt className="editorial-label text-[#9B3418]">ĐIỆN THOẠI</dt>
                <dd className="editorial-body tabular-nums">
                  <a
                    href={`tel:${phone}`}
                    className="text-[#1A1917] border-b border-transparent hover:border-[#9B3418] transition-colors"
                  >
                    {phone}
                  </a>
                </dd>
              </div>
              <div className="py-4 space-y-1">
                <dt className="editorial-label text-[#9B3418]">LỊCH TIẾP SINH VIÊN</dt>
                <dd className="editorial-body text-[#1A1917] tabular-nums">
                  Chiều Thứ 3 &amp; Thứ 5 (14:00 – 16:30)
                </dd>
              </div>
            </dl>

            {socialLinks.length > 0 && (
              <div className="space-y-3 pt-2">
                <p className="editorial-label text-[#6E6A61]">HỒ SƠ HỌC THUẬT</p>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {socialLinks.map((link, i) => (
                    <a
                      key={i}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-label text-[#1A1917] border-b border-[#9B3418] hover:text-[#9B3418] transition-colors"
                    >
                      {link.platform} &nearr;
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Editorial Contact Form */}
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
