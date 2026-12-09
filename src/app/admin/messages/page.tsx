"use client";

import { useEffect, useState } from "react";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import { formatDateTimeVN } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import ConfirmModal from "@/components/ui/ConfirmModal";

export default function AdminMessagesPage() {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMessages = () => {
    setLoading(true);
    fetch("/api/admin/messages")
      .then((res) => res.json())
      .then((data) => {
        if (data.messages) setMessages(data.messages);
      })
      .catch(() => showToast("Lỗi tải thư liên hệ.", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const toggleRead = async (id: string, currentRead: boolean) => {
    try {
      const res = await fetch("/api/admin/messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isRead: !currentRead }),
      });
      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, isRead: !currentRead } : m))
        );
        showToast(!currentRead ? "Đã đánh dấu đã đọc." : "Đã đánh dấu chưa đọc.", "info");
      }
    } catch {
      showToast("Lỗi cập nhật trạng thái thư.", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/messages?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
        showToast("Đã xóa thư liên hệ.", "success");
        setDeleteTarget(null);
      } else {
        showToast("Lỗi xóa thư liên hệ.", "error");
      }
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#0F6E56]">
          Trao đổi trực tuyến
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#0B1F2E] mt-1">
          Hòm Thư Liên Hệ Từ Sinh Viên
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Các tin nhắn gửi từ biểu mẫu liên hệ trực tuyến trên website.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-editorial">
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-2 border-[#0F6E56] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Đang tải thư liên hệ...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-16">
            <Mail className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-serif text-lg font-bold text-[#0B1F2E]">Hòm thư trống</p>
            <p className="text-xs text-slate-500 mt-0.5">Chưa có tin nhắn liên hệ mới nào.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-6 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                  msg.isRead ? "bg-white" : "bg-blue-50/40 border-l-4 border-l-[#0F6E56]"
                }`}
              >
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        msg.isRead
                          ? "bg-slate-100 text-slate-600"
                          : "bg-[#0F6E56] text-white"
                      }`}
                    >
                      {msg.isRead ? "Đã đọc" : "Chưa đọc"}
                    </span>
                    <strong className="text-xs text-[#0B1F2E]">{msg.fullName}</strong>
                    <span className="text-xs tabular-nums text-slate-500">
                      &lt;{msg.email}&gt;
                    </span>
                    <span className="text-xs text-slate-500">
                      &bull; {formatDateTimeVN(msg.createdAt)}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-[#0B1F2E]">{msg.subject}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line bg-[#F9FAF8] p-4 rounded-xl border border-slate-200/80">
                    {msg.content}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleRead(msg.id, msg.isRead)}
                    className="p-2 text-slate-600 hover:text-[#0F6E56] hover:bg-blue-50 rounded-lg transition-colors"
                    title={msg.isRead ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc"}
                    aria-label={msg.isRead ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc"}
                  >
                    {msg.isRead ? <Mail className="w-4 h-4" /> : <MailOpen className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(msg)}
                    className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Xóa thư"
                    aria-label="Xóa thư"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Xác nhận xóa thư liên hệ"
        description={`Bạn có chắc chắn muốn xóa tin nhắn "${deleteTarget?.subject}" từ ${deleteTarget?.fullName}?`}
        confirmLabel="Xóa thư"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
