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
    <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#123B65]">Gửi Tin nhắn Trực tuyến</h2>
        <p className="text-xs text-[#344054] mt-1">
          Điền thông tin vào biểu mẫu dưới đây để gửi câu hỏi hoặc thắc mắc về học phần tới Giảng viên.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#123B65] mb-1.5">
              Họ và tên của bạn <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Nguyễn Văn A"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#2F80ED] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#123B65] mb-1.5">
              Địa chỉ Email phản hồi <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              placeholder="email@student.edu.vn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#2F80ED] focus:outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#123B65] mb-1.5">
            Chủ đề trao đổi <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            placeholder="VD: Thắc mắc về bài tập lớn môn Lập trình Web..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#2F80ED] focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#123B65] mb-1.5">
            Nội dung chi tiết <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={5}
            placeholder="Kính thưa Thầy, em có câu hỏi về nội dung..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#2F80ED] focus:outline-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 px-6 rounded-xl text-sm font-bold text-white bg-[#123B65] hover:bg-[#1a4a7e] disabled:bg-gray-400 transition-all shadow-md flex items-center justify-center space-x-2"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? "Đang gửi tin nhắn..." : "Gửi tin nhắn đến Giảng viên"}</span>
        </button>
      </form>
    </div>
  );
}
