"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Plus, Save, Trash2 } from "lucide-react";
import { safeJsonParse } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

interface EduItem {
  degree: string;
  institution: string;
  period: string;
  description: string;
}

interface ExpItem {
  role: string;
  organization: string;
  period: string;
  description: string;
}

interface ResearchItem {
  topic: string;
  description: string;
}

interface ActivityItem {
  title: string;
  year: string;
  description: string;
}

interface SocialItem {
  platform: string;
  url: string;
}

export default function AdminProfilePage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [workplace, setWorkplace] = useState("");
  const [officeLocation, setOfficeLocation] = useState("");
  const [address, setAddress] = useState("");
  const [bio, setBio] = useState("");

  const [education, setEducation] = useState<EduItem[]>([]);
  const [teachingExp, setTeachingExp] = useState<ExpItem[]>([]);
  const [research, setResearch] = useState<ResearchItem[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialItem[]>([]);

  useEffect(() => {
    fetch("/api/admin/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.profile) {
          const p = data.profile;
          setFullName(p.fullName || "");
          setTitle(p.title || "");
          setTagline(p.tagline || "");
          setEmail(p.email || "");
          setPhone(p.phone || "");
          setWorkplace(p.workplace || "");
          setOfficeLocation(p.officeLocation || "");
          setAddress(p.address || "Phường Phan Đình Phùng, Thái Nguyên");
          setBio(p.bio || "");
          setEducation(safeJsonParse<EduItem[]>(p.educationJson, []));
          setTeachingExp(safeJsonParse<ExpItem[]>(p.teachingExpJson, []));
          setResearch(safeJsonParse<ResearchItem[]>(p.researchJson, []));
          setActivities(safeJsonParse<ActivityItem[]>(p.activitiesJson, []));
          setSocialLinks(safeJsonParse<SocialItem[]>(p.socialLinksJson, []));
        }
      })
      .catch(() => showToast("Lỗi tải hồ sơ giảng viên.", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(null);

    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          title,
          tagline,
          email,
          phone,
          workplace,
          officeLocation,
          address,
          bio,
          educationJson: education,
          teachingExpJson: teachingExp,
          researchJson: research,
          activitiesJson: activities,
          socialLinksJson: socialLinks,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("Đã cập nhật toàn bộ thông tin hồ sơ giảng viên thành công!");
        showToast("Đã lưu hồ sơ giảng viên!", "success");
      } else {
        showToast(data.error || "Lỗi lưu hồ sơ giảng viên.", "error");
      }
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-8 h-8 border-2 border-[#0F6E56] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs text-slate-500">Đang nạp dữ liệu hồ sơ...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="pb-5 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#0F6E56]">
          Lý lịch học thuật
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#0B1F2E] mt-1">
          Quản lý Hồ sơ Giảng viên
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Chỉnh sửa thông tin cá nhân, liên hệ, học vấn, quá trình công tác và nghiên cứu hiển thị công khai trên toàn website.
        </p>
      </div>

      {success && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Basic Info */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-editorial space-y-5">
          <h2 className="font-serif text-xl font-bold text-[#0B1F2E] border-b border-slate-100 pb-3">
            1. Thông tin cơ bản &amp; Liên hệ
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                Họ và tên hiển thị <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                Chức danh / Vị trí <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
              Dòng khẩu hiệu học thuật (Tagline)
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                Email công tác <span className="text-rose-600">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums text-slate-900 focus:border-[#0F6E56]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                Số điện thoại
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                Đơn vị công tác (Khoa / Trường)
              </label>
              <input
                type="text"
                value={workplace}
                onChange={(e) => setWorkplace(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                Văn phòng làm việc
              </label>
              <input
                type="text"
                value={officeLocation}
                onChange={(e) => setOfficeLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
                Địa chỉ cơ quan
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1F2E] mb-1.5">
              Tiểu sử &amp; Định hướng giáo dục (Bio)
            </label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#0F6E56] leading-relaxed"
            />
          </div>
        </div>

        {/* 2. Education */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-editorial space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-serif text-xl font-bold text-[#0B1F2E]">2. Học vấn &amp; Bằng cấp</h2>
            <button
              type="button"
              onClick={() =>
                setEducation([
                  ...education,
                  { degree: "", institution: "", period: "", description: "" },
                ])
              }
              className="inline-flex items-center px-3 py-1.5 rounded-lg bg-blue-50 text-[#0F6E56] text-xs font-semibold hover:bg-blue-100 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Thêm mục
            </button>
          </div>

          {education.map((edu, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-[#F9FAF8] border border-slate-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Bằng cấp / Chuyên ngành"
                  value={edu.degree}
                  onChange={(e) => {
                    const next = [...education];
                    next[idx].degree = e.target.value;
                    setEducation(next);
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
                <input
                  type="text"
                  placeholder="Cơ sở đào tạo"
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...education];
                    next[idx].institution = e.target.value;
                    setEducation(next);
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Thời gian (VD: 2012 - 2015)"
                    value={edu.period}
                    onChange={(e) => {
                      const next = [...education];
                      next[idx].period = e.target.value;
                      setEducation(next);
                    }}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setEducation(education.filter((_, i) => i !== idx))}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Xóa"
                    aria-label="Xóa mục học vấn"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                placeholder="Mô tả chi tiết..."
                value={edu.description}
                onChange={(e) => {
                  const next = [...education];
                  next[idx].description = e.target.value;
                  setEducation(next);
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
            </div>
          ))}
        </div>

        {/* 3. Teaching Experience */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-editorial space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-serif text-xl font-bold text-[#0B1F2E]">
              3. Quá trình công tác &amp; Giảng dạy
            </h2>
            <button
              type="button"
              onClick={() =>
                setTeachingExp([
                  ...teachingExp,
                  { role: "", organization: "", period: "", description: "" },
                ])
              }
              className="inline-flex items-center px-3 py-1.5 rounded-lg bg-blue-50 text-[#0F6E56] text-xs font-semibold hover:bg-blue-100 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Thêm mục
            </button>
          </div>

          {teachingExp.map((exp, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-[#F9FAF8] border border-slate-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Chức danh / Vai trò"
                  value={exp.role}
                  onChange={(e) => {
                    const next = [...teachingExp];
                    next[idx].role = e.target.value;
                    setTeachingExp(next);
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
                <input
                  type="text"
                  placeholder="Đơn vị công tác"
                  value={exp.organization}
                  onChange={(e) => {
                    const next = [...teachingExp];
                    next[idx].organization = e.target.value;
                    setTeachingExp(next);
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Thời gian"
                    value={exp.period}
                    onChange={(e) => {
                      const next = [...teachingExp];
                      next[idx].period = e.target.value;
                      setTeachingExp(next);
                    }}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setTeachingExp(teachingExp.filter((_, i) => i !== idx))}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Xóa"
                    aria-label="Xóa mục công tác"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                placeholder="Mô tả công việc..."
                value={exp.description}
                onChange={(e) => {
                  const next = [...teachingExp];
                  next[idx].description = e.target.value;
                  setTeachingExp(next);
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
            </div>
          ))}
        </div>

        {/* 4. Research Areas & Activities & Social Links */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-editorial space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-serif text-xl font-bold text-[#0B1F2E]">
                4. Chuyên môn &amp; Lĩnh vực nghiên cứu
              </h2>
              <button
                type="button"
                onClick={() => setResearch([...research, { topic: "", description: "" }])}
                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-blue-50 text-[#0F6E56] text-xs font-semibold hover:bg-blue-100 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Thêm lĩnh vực
              </button>
            </div>
            {research.map((r, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-[#F9FAF8] border border-slate-200 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Tên lĩnh vực nghiên cứu"
                    value={r.topic}
                    onChange={(e) => {
                      const next = [...research];
                      next[idx].topic = e.target.value;
                      setResearch(next);
                    }}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setResearch(research.filter((_, i) => i !== idx))}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    aria-label="Xóa lĩnh vực nghiên cứu"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Mô tả..."
                  value={r.description}
                  onChange={(e) => {
                    const next = [...research];
                    next[idx].description = e.target.value;
                    setResearch(next);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-serif text-xl font-bold text-[#0B1F2E]">
                5. Thành tích, Chứng chỉ &amp; Hoạt động chuyên môn
              </h2>
              <button
                type="button"
                onClick={() =>
                  setActivities([...activities, { title: "", year: "", description: "" }])
                }
                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-blue-50 text-[#0F6E56] text-xs font-semibold hover:bg-blue-100 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Thêm hoạt động
              </button>
            </div>
            {activities.map((a, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-[#F9FAF8] border border-slate-200 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Tiêu đề thành tích / chứng chỉ"
                    value={a.title}
                    onChange={(e) => {
                      const next = [...activities];
                      next[idx].title = e.target.value;
                      setActivities(next);
                    }}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                  />
                  <input
                    type="text"
                    placeholder="Năm"
                    value={a.year}
                    onChange={(e) => {
                      const next = [...activities];
                      next[idx].year = e.target.value;
                      setActivities(next);
                    }}
                    className="w-28 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setActivities(activities.filter((_, i) => i !== idx))}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    aria-label="Xóa hoạt động"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Mô tả..."
                  value={a.description}
                  onChange={(e) => {
                    const next = [...activities];
                    next[idx].description = e.target.value;
                    setActivities(next);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-serif text-xl font-bold text-[#0B1F2E]">
                6. Liên kết nền tảng học thuật
              </h2>
              <button
                type="button"
                onClick={() => setSocialLinks([...socialLinks, { platform: "", url: "" }])}
                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-blue-50 text-[#0F6E56] text-xs font-semibold hover:bg-blue-100 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Thêm liên kết
              </button>
            </div>
            {socialLinks.map((s, idx) => (
              <div key={idx} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Tên nền tảng (VD: Google Scholar)"
                  value={s.platform}
                  onChange={(e) => {
                    const next = [...socialLinks];
                    next[idx].platform = e.target.value;
                    setSocialLinks(next);
                  }}
                  className="sm:w-1/3 px-3 py-2 rounded-lg border border-slate-300 bg-[#F9FAF8] text-xs text-slate-900"
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={s.url}
                  onChange={(e) => {
                    const next = [...socialLinks];
                    next[idx].url = e.target.value;
                    setSocialLinks(next);
                  }}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-[#F9FAF8] text-xs tabular-nums text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setSocialLinks(socialLinks.filter((_, i) => i !== idx))}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg self-start transition-colors"
                  aria-label="Xóa liên kết"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center px-7 py-3 rounded-lg text-sm font-semibold bg-[#0F6E56] text-white hover:bg-[#0B5643] disabled:bg-slate-400 transition-colors"
          >
            <Save className="w-4 h-4 mr-2" />
            <span>{saving ? "Đang lưu..." : "Lưu Toàn Bộ Hồ Sơ"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
