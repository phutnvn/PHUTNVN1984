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
    <div className="bg-white min-h-screen pb-20">
      {/* Editorial Page Header */}
      <section className="bg-[#F8FAFC] bg-editorial-grid border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0F2942] mb-3">
            <Bell className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Bảng Tin &amp; Thông Báo Học Tập</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F2942]">
            Thông báo Giảng dạy
          </h1>
          <p className="text-base text-slate-600 mt-3 max-w-3xl leading-relaxed">
            Cập nhật lịch học, lịch thi, hướng dẫn làm bài tập lớn và các thông tin quan trọng dành cho sinh viên.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {/* Filter Bar */}
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 shadow-editorial">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-5 relative">
              <label htmlFor="announcement-search" className="sr-only">
                Tìm kiếm thông báo
              </label>
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="announcement-search"
                type="text"
                placeholder="Tìm kiếm thông báo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] bg-white"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="announcement-course" className="sr-only">
                Lọc theo học phần
              </label>
              <select
                id="announcement-course"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-700 focus:border-[#2563EB]"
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
              <label htmlFor="announcement-category" className="sr-only">
                Lọc theo phân loại
              </label>
              <select
                id="announcement-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-700 focus:border-[#2563EB]"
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
            <div className="w-8 h-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-600">Đang tải thông báo...</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-16 bg-[#F8FAFC] rounded-2xl border border-dashed border-slate-300">
            <Bell className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <p className="font-serif text-xl font-bold text-[#0F2942]">
              Không có thông báo phù hợp
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc học phần.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {announcements.map((ann) => (
              <article
                key={ann.id}
                className={`rounded-2xl p-6 sm:p-8 border shadow-editorial transition-colors duration-200 ${
                  ann.isPinned
                    ? "bg-[#F8FAFC] border-[#2563EB]/30 border-l-4 border-l-[#2563EB]"
                    : "bg-white border-slate-200"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {ann.isPinned && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#0F2942] text-white">
                        <Pin className="w-3 h-3 mr-1" />
                        Ghim quan trọng
                      </span>
                    )}
                    {ann.category && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-blue-50 text-[#0F2942] border border-blue-200/70">
                        <Tag className="w-3 h-3 mr-1 text-[#2563EB]" />
                        {ann.category}
                      </span>
                    )}
                    {ann.course ? (
                      <Link
                        href={`/teaching/${encodeURIComponent(ann.course.code)}`}
                        className="text-xs font-semibold text-[#2563EB] hover:text-[#0F2942] hover:underline transition-colors"
                      >
                        {ann.course.code} — {ann.course.name}
                      </Link>
                    ) : (
                      <span className="text-xs font-medium text-slate-500">
                        Thông báo chung
                      </span>
                    )}
                  </div>

                  <div className="flex items-center text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                    <span>Đăng ngày: {formatDateVN(ann.createdAt)}</span>
                  </div>
                </div>

                <h2 className="font-serif text-2xl font-bold text-[#0F2942] mb-2.5">
                  {ann.title}
                </h2>

                <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-line max-w-4xl">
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
