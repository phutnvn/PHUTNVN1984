"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Calendar, Pin, Search, Tag } from "lucide-react";
import { formatDateVN } from "@/lib/utils";

interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  category: string | null;
  isPinned: boolean;
  expiresAt: string | null;
  createdAt: string;
  course: {
    id: string;
    code: string;
    name: string;
  } | null;
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => r.json())
      .then((d) => {
        if (d.courses) setCourses(d.courses);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCourse !== "all") params.set("courseId", selectedCourse);
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    fetch(`/api/announcements?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.announcements) setAnnouncements(data.announcements);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedCourse, selectedCategory, searchQuery]);

  return (
    <div className="bg-white min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="border-b border-gray-200 pb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#123B65]/10 text-[#123B65] text-xs font-semibold mb-3">
            <Bell className="w-3.5 h-3.5 text-[#2F80ED]" />
            <span>Bảng Tin &amp; Thông Báo Học Tập</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123B65]">
            Thông báo Giảng dạy
          </h1>
          <p className="text-base text-[#344054] mt-2 max-w-3xl">
            Cập nhật lịch học, lịch thi, hướng dẫn làm bài tập lớn và các thông tin quan trọng dành cho sinh viên.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-[#F4F7FB] border border-[#E4E7EC] rounded-2xl p-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm kiếm thông báo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F80ED] bg-white"
              />
            </div>

            <div className="md:col-span-4">
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F80ED] bg-white text-[#344054]"
              >
                <option value="all">Tất cả học phần</option>
                <option value="general">Thông báo chung</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F80ED] bg-white text-[#344054]"
              >
                <option value="all">Tất cả phân loại</option>
                <option value="Chung">Thông báo chung</option>
                <option value="Bài tập">Bài tập &amp; Đồ án</option>
                <option value="Lịch thi">Lịch thi &amp; Kiểm tra</option>
                <option value="Học liệu">Học liệu mới</option>
              </select>
            </div>
          </div>
        </div>

        {/* Announcements List */}
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-4 border-[#2F80ED] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-500">Đang tải thông báo...</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-16 bg-[#F4F7FB] rounded-2xl border border-dashed border-gray-300">
            <Bell className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-base font-bold text-[#123B65]">Không có thông báo phù hợp</p>
            <p className="text-xs text-gray-500 mt-1">
              Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc học phần.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {announcements.map((ann) => (
              <article
                key={ann.id}
                className={`rounded-2xl p-6 sm:p-8 border shadow-sm transition-all ${
                  ann.isPinned
                    ? "bg-[#F4F7FB] border-blue-200"
                    : "bg-white border-[#E4E7EC]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {ann.isPinned && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#123B65] text-white">
                        <Pin className="w-3 h-3 mr-1" />
                        Ghim quan trọng
                      </span>
                    )}
                    {ann.category && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-blue-100 text-[#123B65]">
                        <Tag className="w-3 h-3 mr-1" />
                        {ann.category}
                      </span>
                    )}
                    {ann.course ? (
                      <Link
                        href={`/teaching/${encodeURIComponent(ann.course.code)}`}
                        className="text-xs font-bold text-[#2F80ED] hover:underline"
                      >
                        {ann.course.code} — {ann.course.name}
                      </Link>
                    ) : (
                      <span className="text-xs font-semibold text-gray-500">
                        Thông báo chung
                      </span>
                    )}
                  </div>

                  <div className="flex items-center text-xs text-gray-500">
                    <Calendar className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                    <span>Đăng ngày: {formatDateVN(ann.createdAt)}</span>
                  </div>
                </div>

                <h2 className="text-xl font-bold text-[#123B65] mb-3">{ann.title}</h2>

                <div className="text-sm text-[#344054] leading-relaxed whitespace-pre-line">
                  {ann.content}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
