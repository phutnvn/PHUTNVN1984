import Link from "next/link";
import { GraduationCap, Mail, MapPin, Phone, ShieldCheck, Building2, ArrowUpRight } from "lucide-react";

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
    <footer className="bg-[#0F2942] text-slate-200 pt-16 pb-10 border-t border-slate-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Col 1: Bio / Brand */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif text-xl font-bold tracking-tight text-white block leading-tight">
                  TRỊNH MINH PHÚ
                </span>
                <span className="text-xs text-slate-300">{workplace}</span>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              Cổng thông tin học thuật, kho tài liệu bài giảng và hệ thống thu nhận bài tập trực tuyến chính thức phục vụ sinh viên các học phần Công nghệ Thông tin.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
              <span>Cổng nộp bài đang hoạt động</span>
            </div>
          </div>

          {/* Col 2: Điều hướng chính */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-semibold tracking-widest uppercase text-slate-300 mb-4">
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
                    className="text-slate-300 hover:text-white transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Dành cho Sinh viên */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-widest uppercase text-slate-300 mb-4">
              Dành cho Sinh viên
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Nộp bài tập trực tuyến", href: "/submissions?tab=submit" },
                { label: "Tra cứu biên nhận nộp bài", href: "/submissions?tab=lookup" },
                { label: "Tải Slide bài giảng (PDF)", href: "/resources?fileType=PDF" },
                { label: "Đề cương chi tiết môn học", href: "/teaching" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-300 hover:text-white transition-colors duration-200 inline-flex items-center gap-1.5 group"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-blue-400 opacity-70 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Thông tin Liên hệ */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-widest uppercase text-slate-300 mb-4">
              Liên hệ
            </h3>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                <span>{officeLocation}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-white transition-colors duration-200">
                  {email}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <a href={`tel:${phone}`} className="hover:text-white transition-colors duration-200">
                  {phone}
                </a>
              </div>
              <div className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center text-xs font-medium text-slate-200 hover:text-white bg-white/10 hover:bg-white/15 px-3.5 py-2 rounded-lg border border-white/15 transition-colors duration-200"
                >
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-blue-300" />
                  Đăng nhập Quản trị Giảng viên
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-4">
          <p>&copy; {new Date().getFullYear()} TRINH MINH PHU. Bảo lưu mọi quyền học thuật.</p>
          <p>
            Cổng học thuật giảng dạy đại học &bull; Bảo mật thông tin &amp; bài nộp sinh viên.
          </p>
        </div>
      </div>
    </footer>
  );
}
