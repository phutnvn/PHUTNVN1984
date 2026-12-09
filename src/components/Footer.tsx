import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck, Building2, ArrowUpRight } from "lucide-react";

interface FooterProfileProps {
  workplace?: string | null;
  address?: string | null;
  officeLocation?: string | null;
  email?: string | null;
  phone?: string | null;
}

export default function Footer({ profile }: { profile?: FooterProfileProps | null }) {
  const workplace = profile?.workplace || "Khoa Toán - Tin, Trường Đại học Khoa học";
  const address = profile?.address || "Phường Phan Đình Phùng, Thái Nguyên";
  const officeLocation = profile?.officeLocation || "Phòng 504, Khu nhà Hiệu bộ";
  const email = profile?.email || "phutm@tnus.edu.vn";
  const phone = profile?.phone || "0975090666";

  return (
    <footer className="bg-[#0B1F2E] text-[#D7E2E8] pt-16 pb-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/12">
          {/* Col 1: Brand & Bio */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <span className="font-serif text-2xl font-semibold tracking-tight text-white block leading-tight">
                Trịnh Minh Phú
              </span>
              <span className="text-sm text-[#9FB3BF] mt-1 block">{workplace}</span>
            </div>
            <p className="text-sm text-[#B8C7D0] leading-relaxed max-w-sm">
              Cổng thông tin học thuật, kho học liệu bài giảng và hệ thống thu nhận bài tập trực tuyến dành cho sinh viên các học phần Công nghệ Thông tin.
            </p>
          </div>

          {/* Col 2: Điều hướng */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-sm font-semibold text-white mb-4">
              Điều hướng
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Trang chủ", href: "/" },
                { label: "Giới thiệu", href: "/about" },
                { label: "Giảng dạy", href: "/teaching" },
                { label: "Tài liệu số", href: "/resources" },
                { label: "Thông báo", href: "/announcements" },
                { label: "Liên hệ", href: "/contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#B8C7D0] hover:text-white transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Dành cho sinh viên */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-sm font-semibold text-white mb-4">
              Dành cho sinh viên
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Nộp bài tập trực tuyến", href: "/submissions?tab=submit" },
                { label: "Tra cứu biên nhận nộp bài", href: "/submissions?tab=lookup" },
                { label: "Tải slide bài giảng (PDF)", href: "/resources?fileType=PDF" },
                { label: "Đề cương chi tiết môn học", href: "/teaching" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#B8C7D0] hover:text-white transition-colors duration-200 inline-flex items-center gap-1.5 group"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#5EEAD4] opacity-75 group-hover:opacity-100 transition-opacity duration-200" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Liên hệ */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-sm font-semibold text-white mb-4">
              Thông tin liên hệ
            </h3>
            <div className="space-y-3 text-sm text-[#B8C7D0]">
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-[#5EEAD4] mt-0.5 shrink-0" />
                <span>{officeLocation}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#5EEAD4] mt-0.5 shrink-0" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#5EEAD4] shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="hover:text-white transition-colors duration-200"
                >
                  {email}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#5EEAD4] shrink-0" />
                <a
                  href={`tel:${phone}`}
                  className="hover:text-white transition-colors duration-200 tabular-nums"
                >
                  {phone}
                </a>
              </div>
              <div className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#B9E6D8] border-b border-white/25 hover:border-[#5EEAD4] pb-0.5 transition-colors duration-200"
                >
                  <ShieldCheck className="w-4 h-4 text-[#5EEAD4]" />
                  <span>Cổng quản trị giảng viên</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center text-sm text-[#8FA4B0] gap-3">
          <p className="tabular-nums">
            &copy; {new Date().getFullYear()} Trịnh Minh Phú. Bảo lưu mọi quyền học thuật.
          </p>
          <p>Khoa Toán - Tin, Trường Đại học Khoa học, Đại học Thái Nguyên.</p>
        </div>
      </div>
    </footer>
  );
}
