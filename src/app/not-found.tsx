import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-60px)] mt-[60px] bg-[#E7E3DA] flex items-center justify-center px-5 py-20">
      <div className="max-w-lg w-full border-y border-[rgba(26,25,23,0.16)] py-12 space-y-6">
        <p className="editorial-label text-[#9B3418] tabular-nums">ERR · 404</p>
        <h1 className="editorial-serif text-[clamp(36px,5vw,60px)] leading-[1.02] text-[#1A1917]">
          Không tìm thấy <em className="editorial-italic">trang</em> này.
        </h1>
        <p className="editorial-body text-[#4A4741]">
          Đường dẫn bạn vừa truy cập không tồn tại hoặc tài liệu đã được chuyển sang vị trí khác.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-block editorial-label px-6 py-3.5 rounded-none bg-[#1A1917] text-[#E7E3DA] hover:bg-[#4A4741] transition-colors"
          >
            &larr; Quay về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
