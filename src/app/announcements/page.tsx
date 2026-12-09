"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Calendar, Pin, Search } from "lucide-react";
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
    <div className="bg-[#F9FAF8] min-h-screen pb-24">
      {/* Direct Editorial Page Header */}
      <section className="bg-white border-b border-[#D6DFE3] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h1 className="font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium text-[#0B1F2E] leading-[1.08] tracking-[-0.03em]">
            Thông báo giảng dạy
          </h1>
          <p className="type-body text-[#4A5D6A] mt-4 max-w-[62ch]">
            Cập nhật lịch học, lịch thi, hướng dẫn làm bài tập lớn và các thông tin quan trọng dành cho sinh viên.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 space-y-10">
        {/* Clean Filter Strip */}
        <div className="bg-white border border-[#D6DFE3] rounded-2xl p-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-5 relative">
              <label htmlFor="announcement-search" className="sr-only">
                Tìm kiếm thông báo
              </label>
              <Search className="w-4 h-4 text-[#4A5D6A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="announcement-search"
                type="text"
                placeholder="Tìm kiếm thông báo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D6DFE3] type-sm text-[#0D1B24] placeholder:text-[#6B7E8A] focus:border-[#0F6E56] bg-[#F9FAF8]"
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
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6DFE3] type-sm bg-[#F9FAF8] text-[#0D1B24] focus:border-[#0F6E56]"
              >
                <option value="all">Tất cả học phần</option>
                <option value="general">Thông báo chung</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}: {c.name}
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
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6DFE3] type-sm bg-[#F9FAF8] text-[#0D1B24] focus:border-[#0F6E56]"
              >
                <option value="all">Tất cả phân loại</option>
                <option value="Chung">Thông báo chung</option>
                <option value="Bài tập">Bài tập và đồ án</option>
                <option value="Lịch thi">Lịch thi và kiểm tra</option>
                <option value="Học liệu">Học liệu mới</option>
              </select>
            </div>
          </div>
        </div>

        {/* Announcements Editorial Feed */}
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-2 border-[#0F6E56] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="type-sm text-[#4A5D6A]">Đang tải thông báo...</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#D6DFE3]">
            <Bell className="w-8 h-8 text-[#4A5D6A] mx-auto mb-3" />
            <p className="type-heading font-medium text-[#0B1F2E]">
              Không có thông báo phù hợp
            </p>
            <p className="type-body text-[#4A5D6A] mt-2">
              Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc học phần.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#D6DFE3] border-t border-b border-[#D6DFE3]">
            {announcements.map((ann) => (
              <article
                key={ann.id}
                className={`py-8 ${
                  ann.isPinned ? "pl-5 border-l-2 border-l-[#0F6E56]" : ""
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5 type-sm text-[#4A5D6A]">
                  <div className="flex flex-wrap items-center gap-3">
                    {ann.isPinned && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                        <Pin className="w-3.5 h-3.5" />
                        <span>Ghim</span>
                      </span>
                    )}
                    {ann.course ? (
                      <Link
                        href={`/teaching/${encodeURIComponent(ann.course.code)}`}
                        className="font-semibold text-[#0F6E56] hover:text-[#0B1F2E] transition-colors duration-200"
                      >
                        {ann.course.code}: {ann.course.name}
                      </Link>
                    ) : (
                      <span className="font-semibold text-[#0B1F2E]">
                        Thông báo chung
                      </span>
                    )}
                    {ann.category && <span>· {ann.category}</span>}
                  </div>

                  <div className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDateVN(ann.createdAt)}</span>
                  </div>
                </div>

                <h2 className="font-serif text-[1.5rem] font-medium text-[#0B1F2E] mb-2.5 leading-snug">
                  {ann.title}
                </h2>

                <div className="type-body text-[#4A5D6A] whitespace-pre-line max-w-[65ch]">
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
