import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-5 py-20 bg-[#F9FAF8]">
      <div className="text-center max-w-md space-y-5">
        <p className="type-sm font-semibold text-[#0F6E56] tabular-nums">404</p>
        <h1 className="font-serif text-[clamp(2rem,4vw,3rem)] font-medium text-[#0B1F2E] leading-tight">
          Không tìm thấy trang
        </h1>
        <p className="type-body text-[#4A5D6A]">
          Đường dẫn bạn vừa truy cập không tồn tại hoặc tài liệu đã được chuyển sang vị trí khác.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg type-sm font-semibold text-white bg-[#0F6E56] hover:bg-[#0B5643] transition-colors duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay về trang chủ</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
