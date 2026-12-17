"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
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
    <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-2xl p-7 sm:p-10 space-y-6">
      <div className="pb-5 border-b border-[#E4E7EC]">
        <h2 className="text-xl sm:text-2xl tracking-tight font-medium text-[#123B65]">
          Gửi tin nhắn trực tuyến
        </h2>
        <p className="text-sm text-[#344054] mt-1.5">
          Điền thông tin bên dưới để gửi câu hỏi hoặc trao đổi về học phần tới giảng viên.
        </p>
      </div>

      {successMsg && (
        <div
          role="status"
          className="p-4 rounded-xl bg-[#EFF6FF] border border-[#2F80ED]/25 text-[#206BC9] text-sm flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-[#1D63C9] shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-fullname"
              className="block text-sm font-medium text-[#123B65] mb-1.5"
            >
              Họ và tên <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-fullname"
              type="text"
              placeholder="Nguyễn Văn A"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E7EC] text-sm text-[#1D2939] placeholder:text-[#526071] focus:border-[#2F80ED] bg-[#F4F7FB]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-sm font-medium text-[#123B65] mb-1.5"
            >
              Địa chỉ email phản hồi <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              placeholder="email@student.edu.vn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E7EC] text-sm text-[#1D2939] placeholder:text-[#526071] focus:border-[#2F80ED] bg-[#F4F7FB]"
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="block text-sm font-medium text-[#123B65] mb-1.5"
          >
            Chủ đề trao đổi <span className="text-rose-600">*</span>
          </label>
          <input
            id="contact-subject"
            type="text"
            placeholder="Ví dụ: Thắc mắc về bài tập lớn môn Lập trình Web..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E7EC] text-sm text-[#1D2939] placeholder:text-[#526071] focus:border-[#2F80ED] bg-[#F4F7FB]"
            required
          />
        </div>

        <div>
          <label
            htmlFor="contact-content"
            className="block text-sm font-medium text-[#123B65] mb-1.5"
          >
            Nội dung chi tiết <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="contact-content"
            rows={5}
            placeholder="Kính thưa Thầy, em có câu hỏi về nội dung..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E7EC] text-sm text-[#1D2939] placeholder:text-[#526071] focus:border-[#2F80ED] bg-[#F4F7FB]"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg text-sm font-semibold text-white bg-[#1D63C9] hover:bg-[#174FA3] disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-200"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? "Đang gửi tin nhắn..." : "Gửi tin nhắn đến giảng viên"}</span>
        </button>
      </form>
    </div>
  );
}
