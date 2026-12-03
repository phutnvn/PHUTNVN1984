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
      <div>
        <h1 className="text-2xl font-extrabold text-[#123B65]">
          Cài đặt Bảo mật, Sao lưu &amp; Nhật ký Hoạt động
        </h1>
        <p className="text-xs text-[#344054] mt-1">
          Quản lý mật khẩu đăng nhập, sao lưu dữ liệu hệ thống và theo dõi lịch sử thao tác quản trị.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Change Password & Backup */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E4E7EC] rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2.5 border-b border-gray-100 pb-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2F80ED] flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#123B65]">Đổi mật khẩu quản trị</h2>
                <p className="text-[11px] text-gray-500">Bảo vệ tài khoản giảng viên định kỳ</p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#123B65] mb-1">
                  Mật khẩu hiện tại <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#2F80ED] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123B65] mb-1">
                  Mật khẩu mới (tối thiểu 8 ký tự) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#2F80ED] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123B65] mb-1">
                  Xác nhận mật khẩu mới <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#2F80ED] focus:outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={changingPass}
                className="w-full py-2.5 px-4 rounded-xl bg-[#123B65] text-white text-xs font-bold hover:bg-[#1a4b7f] disabled:bg-gray-400 transition-all"
              >
                {changingPass ? "Đang cập nhật..." : "Cập nhật mật khẩu mới"}
              </button>
            </form>
          </div>

          <div className="bg-[#F4F7FB] border border-[#E4E7EC] rounded-2xl p-6 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#123B65] text-white flex items-center justify-center">
                <DatabaseBackup className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#123B65]">Sao lưu dữ liệu hệ thống</h2>
                <p className="text-[11px] text-gray-500">
                  Xuất toàn bộ hồ sơ, học phần, bài tập, điểm số &amp; thông báo ra tệp JSON.
                </p>
              </div>
            </div>

            <a
              href="/api/admin/backup"
              className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-xs"
            >
              <DatabaseBackup className="w-4 h-4 mr-1.5" />
              Tải bản sao lưu JSON ngay
            </a>
          </div>
        </div>

        {/* Right: Activity Logs */}
        <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-[#2F80ED]" />
              <h2 className="text-base font-bold text-[#123B65]">Nhật ký hoạt động gần đây</h2>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={entityFilter}
                onChange={(e) => setEntityFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-[#2F80ED] focus:outline-none"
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
                className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:text-[#2F80ED] hover:bg-gray-50"
                title="Làm mới nhật ký"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {loadingLogs ? (
            <div className="text-center py-12">
              <div className="w-7 h-7 border-4 border-[#2F80ED] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs text-gray-500">Đang tải nhật ký...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 text-xs text-gray-400">
              <Shield className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              Chưa có nhật ký hoạt động nào được ghi nhận.
            </div>
          ) : (
            <div className="divide-y divide-gray-100 max-h-[520px] overflow-y-auto pr-1">
              {logs.map((log) => (
                <div key={log.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#123B65] font-mono text-[10px] font-bold">
                        {log.action}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-600 font-mono text-[10px]">
                        {log.entityType}
                      </span>
                      <span className="text-[11px] text-gray-400">{log.userEmail}</span>
                    </div>
                    <p className="text-[#344054] font-medium">{log.details}</p>
                  </div>
                  <span className="text-[11px] text-gray-400 whitespace-nowrap shrink-0">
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
