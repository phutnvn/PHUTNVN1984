"use client";

import { useEffect, useState } from "react";
import { Activity, DatabaseBackup, KeyRound, RefreshCw, Shield } from "lucide-react";
import { formatDateTimeVN } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

export default function AdminSettingsPage() {
  const { showToast } = useToast();

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPass, setChangingPass] = useState(false);

  // Activity logs state
  const [logs, setLogs] = useState<any[]>([]);
  const [entityFilter, setEntityFilter] = useState("all");
  const [loadingLogs, setLoadingLogs] = useState(true);

  const fetchLogs = () => {
    setLoadingLogs(true);
    const params = new URLSearchParams();
    if (entityFilter !== "all") params.set("entityType", entityFilter);

    fetch(`/api/admin/logs?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.logs) setLogs(data.logs);
      })
      .catch(() => showToast("Lỗi tải nhật ký hoạt động.", "error"))
      .finally(() => setLoadingLogs(false));
  };

  useEffect(() => {
    fetchLogs();
  }, [entityFilter]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("Mật khẩu mới nhập lại không khớp.", "error");
      return;
    }
    if (newPassword.length < 8) {
      showToast("Mật khẩu mới phải có ít nhất 8 ký tự.", "error");
      return;
    }

    setChangingPass(true);
    try {
      const res = await fetch("/api/admin/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (res.ok) {
        showToast("Đã đổi mật khẩu quản trị thành công!", "success");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        fetchLogs();
      } else {
        showToast(data.error || "Không thể đổi mật khẩu.", "error");
      }
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#0F6E56]">
          Hệ thống &amp; An toàn
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#0B1F2E] mt-1">
          Cài đặt Bảo mật, Sao lưu &amp; Nhật ký Hoạt động
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Quản lý mật khẩu đăng nhập, sao lưu dữ liệu hệ thống và theo dõi lịch sử thao tác quản trị.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Change Password & Backup */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-editorial space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3.5">
              <div className="w-9 h-9 rounded-lg bg-[#0B1F2E]/5 text-[#0F6E56] flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-serif text-xl font-bold text-[#0B1F2E]">
                  Đổi mật khẩu quản trị
                </h2>
                <p className="text-xs text-slate-500">Bảo vệ tài khoản giảng viên định kỳ</p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label
                  htmlFor="current-pass"
                  className="block text-xs font-semibold text-[#0B1F2E] mb-1.5"
                >
                  Mật khẩu hiện tại <span className="text-rose-600">*</span>
                </label>
                <input
                  id="current-pass"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="new-pass"
                  className="block text-xs font-semibold text-[#0B1F2E] mb-1.5"
                >
                  Mật khẩu mới (tối thiểu 8 ký tự) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="new-pass"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-pass"
                  className="block text-xs font-semibold text-[#0B1F2E] mb-1.5"
                >
                  Xác nhận mật khẩu mới <span className="text-rose-600">*</span>
                </label>
                <input
                  id="confirm-pass"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={changingPass}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0B1F2E] text-white text-xs font-semibold hover:bg-[#143147] disabled:bg-slate-400 transition-colors"
              >
                {changingPass ? "Đang cập nhật..." : "Cập nhật mật khẩu mới"}
              </button>
            </form>
          </div>

          <div className="bg-[#F9FAF8] border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#0B1F2E] text-white flex items-center justify-center shrink-0">
                <DatabaseBackup className="w-4 h-4 text-blue-300" />
              </div>
              <div>
                <h2 className="font-serif text-xl font-bold text-[#0B1F2E]">
                  Sao lưu dữ liệu hệ thống
                </h2>
                <p className="text-xs text-slate-600">
                  Xuất toàn bộ hồ sơ, học phần, bài tập, điểm số &amp; thông báo ra tệp JSON.
                </p>
              </div>
            </div>

            <a
              href="/api/admin/backup"
              className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
            >
              <DatabaseBackup className="w-4 h-4 mr-1.5" />
              Tải bản sao lưu JSON ngay
            </a>
          </div>
        </div>

        {/* Right: Activity Logs */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-editorial space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#0F6E56]" />
              <h2 className="font-serif text-xl font-bold text-[#0B1F2E]">
                Nhật ký hoạt động gần đây
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={entityFilter}
                onChange={(e) => setEntityFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-700 bg-white focus:border-[#0F6E56]"
              >
                <option value="all">Tất cả đối tượng</option>
                <option value="AUTH">Xác thực &amp; Mật khẩu</option>
                <option value="COURSE">Học phần</option>
                <option value="ASSIGNMENT">Bài tập</option>
                <option value="SUBMISSION">Bài nộp &amp; Chấm điểm</option>
                <option value="RESOURCE">Tài liệu</option>
                <option value="ANNOUNCEMENT">Thông báo</option>
                <option value="PROFILE">Hồ sơ giảng viên</option>
              </select>

              <button
                type="button"
                onClick={fetchLogs}
                className="p-2 rounded-lg border border-slate-300 text-slate-600 hover:text-[#0F6E56] hover:bg-slate-50 transition-colors"
                title="Làm mới nhật ký"
                aria-label="Làm mới nhật ký"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {loadingLogs ? (
            <div className="text-center py-12">
              <div className="w-7 h-7 border-2 border-[#0F6E56] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs text-slate-500">Đang tải nhật ký...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-500">
              <Shield className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              Chưa có nhật ký hoạt động nào được ghi nhận.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto pr-1">
              {logs.map((log) => (
                <div key={log.id} className="py-3.5 flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-[#0B1F2E]/5 border border-[#0B1F2E]/10 text-[#0B1F2E] tabular-nums text-[11px] font-semibold">
                        {log.action}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 tabular-nums text-[11px]">
                        {log.entityType}
                      </span>
                      <span className="text-xs text-slate-500">{log.userEmail}</span>
                    </div>
                    <p className="text-slate-700 font-medium">{log.details}</p>
                  </div>
                  <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                    {formatDateTimeVN(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
