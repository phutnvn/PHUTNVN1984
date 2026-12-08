import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-[#F8FAFC] bg-editorial-grid">
      <div className="text-center max-w-md bg-white p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-editorial space-y-5">
        <div className="w-14 h-14 rounded-xl bg-slate-100 text-[#0F2942] flex items-center justify-center mx-auto border border-slate-200">
          <FileQuestion className="w-7 h-7 text-[#2563EB]" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
            Lỗi 404
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F2942]">
            Không Tìm Thấy Trang
          </h1>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Đường dẫn bạn vừa truy cập không tồn tại hoặc tài liệu đã được chuyển sang vị trí khác.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#0F2942] hover:bg-[#163A5F] transition-colors duration-200"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay về Trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
