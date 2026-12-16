"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";

export default function ContactForm() {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!fullName.trim() || !email.trim() || !subject.trim() || !content.trim()) {
      setErrorMsg("Vui lòng điền đầy đủ thông tin trước khi gửi.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, subject, content }),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg = data.error || "Không thể gửi tin nhắn lúc này.";
        setErrorMsg(msg);
        showToast(msg, "error");
      } else {
        const msg = data.message || "Tin nhắn của bạn đã được gửi thành công!";
        setSuccessMsg(msg);
        showToast(msg, "success");
        setFullName("");
        setEmail("");
        setSubject("");
        setContent("");
      }
    } catch {
      const msg = "Lỗi kết nối máy chủ. Vui lòng thử lại sau.";
      setErrorMsg(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="lg:col-span-7 border border-[rgba(26,25,23,0.16)] bg-[#DCD7CB]/45 p-7 sm:p-10 space-y-6 rounded-none">
      <div className="pb-5 border-b border-[rgba(26,25,23,0.16)]">
        <h2 className="editorial-serif text-[clamp(24px,2.5vw,32px)] text-[#1A1917]">
          Gửi tin nhắn <em className="editorial-italic">trực tuyến</em>
        </h2>
        <p className="editorial-body text-[#4A4741] mt-1.5">
          Điền thông tin bên dưới để gửi câu hỏi hoặc trao đổi về học phần tới giảng viên.
        </p>
      </div>

      {successMsg && (
        <div
          role="status"
          className="p-4 border border-[#1A1917] bg-[#E7E3DA] text-[#1A1917] editorial-body rounded-none"
        >
          <span className="editorial-label text-[#9B3418] mr-2">ĐÃ GỬI ·</span>
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="p-4 border border-[#9B3418] bg-[#E7E3DA] text-[#9B3418] editorial-body rounded-none"
        >
          <span className="editorial-label mr-2">LỖI ·</span>
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="contact-fullname"
              className="block editorial-label text-[#1A1917] mb-2"
            >
              Họ và tên <span className="text-[#9B3418]">*</span>
            </label>
            <input
              id="contact-fullname"
              type="text"
              placeholder="Nguyễn Văn A"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-none border border-[rgba(26,25,23,0.22)] editorial-body text-[#1A1917] placeholder:text-[#6E6A61] focus:border-[#9B3418] bg-[#E7E3DA]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block editorial-label text-[#1A1917] mb-2"
            >
              Địa chỉ email phản hồi <span className="text-[#9B3418]">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              placeholder="email@student.edu.vn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-none border border-[rgba(26,25,23,0.22)] editorial-body text-[#1A1917] placeholder:text-[#6E6A61] focus:border-[#9B3418] bg-[#E7E3DA]"
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="block editorial-label text-[#1A1917] mb-2"
          >
            Chủ đề trao đổi <span className="text-[#9B3418]">*</span>
          </label>
          <input
            id="contact-subject"
            type="text"
            placeholder="Ví dụ: Thắc mắc về bài tập lớn môn Lập trình Web..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-none border border-[rgba(26,25,23,0.22)] editorial-body text-[#1A1917] placeholder:text-[#6E6A61] focus:border-[#9B3418] bg-[#E7E3DA]"
            required
          />
        </div>

        <div>
          <label
            htmlFor="contact-content"
            className="block editorial-label text-[#1A1917] mb-2"
          >
            Nội dung chi tiết <span className="text-[#9B3418]">*</span>
          </label>
          <textarea
            id="contact-content"
            rows={5}
            placeholder="Kính thưa Thầy, em có câu hỏi về nội dung..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-none border border-[rgba(26,25,23,0.22)] editorial-body text-[#1A1917] placeholder:text-[#6E6A61] focus:border-[#9B3418] bg-[#E7E3DA]"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="editorial-label px-7 py-3.5 rounded-none bg-[#1A1917] text-[#E7E3DA] hover:bg-[#4A4741] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? "Đang gửi tin nhắn..." : "Gửi tin nhắn đến giảng viên"}
        </button>
      </form>
    </div>
  );
}
