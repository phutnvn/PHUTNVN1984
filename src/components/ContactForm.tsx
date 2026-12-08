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
    <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-7 sm:p-9 shadow-editorial space-y-6">
      <div className="pb-4 border-b border-slate-100">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942]">
          Gửi Tin nhắn Trực tuyến
        </h2>
        <p className="text-sm text-slate-600 mt-1.5">
          Điền thông tin vào biểu mẫu dưới đây để gửi câu hỏi hoặc thắc mắc về học phần tới Giảng viên.
        </p>
      </div>

      {successMsg && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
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
              className="block text-xs font-semibold text-[#0F2942] mb-1.5"
            >
              Họ và tên của bạn <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-fullname"
              type="text"
              placeholder="Nguyễn Văn A"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] bg-white"
              required
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-semibold text-[#0F2942] mb-1.5"
            >
              Địa chỉ Email phản hồi <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              placeholder="email@student.edu.vn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] bg-white"
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="block text-xs font-semibold text-[#0F2942] mb-1.5"
          >
            Chủ đề trao đổi <span className="text-rose-600">*</span>
          </label>
          <input
            id="contact-subject"
            type="text"
            placeholder="VD: Thắc mắc về bài tập lớn môn Lập trình Web..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] bg-white"
            required
          />
        </div>

        <div>
          <label
            htmlFor="contact-content"
            className="block text-xs font-semibold text-[#0F2942] mb-1.5"
          >
            Nội dung chi tiết <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="contact-content"
            rows={5}
            placeholder="Kính thưa Thầy, em có câu hỏi về nội dung..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] bg-white"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 px-6 rounded-lg text-sm font-semibold text-white bg-[#0F2942] hover:bg-[#163A5F] disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? "Đang gửi tin nhắn..." : "Gửi tin nhắn đến Giảng viên"}</span>
        </button>
      </form>
    </div>
  );
}
