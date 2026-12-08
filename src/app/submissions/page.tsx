"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  FileCheck,
  FileUp,
  Info,
  ListOrdered,
  Printer,
  Search,
  ShieldCheck,
  UploadCloud,
  X,
} from "lucide-react";
import { formatDateVN, formatDateTimeVN, formatBytes } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

interface Assignment {
  id: string;
  assignmentCode?: string | null;
  title: string;
  courseId: string;
  description: string;
  requirements: string | null;
  openAt?: string | null;
  deadline: string;
  acceptedFormats: string;
  maxFileSizeMb: number;
  status: string;
  course: {
    id: string;
    code: string;
    name: string;
  };
}

interface Course {
  id: string;
  code: string;
  name: string;
}

interface SubmissionReceipt {
  submissionId?: string;
  receiptCode: string;
  studentName: string;
  studentId: string;
  studentClass: string;
  attemptNumber?: number;
  assignmentTitle: string;
  courseName: string;
  fileName: string;
  fileSize: number;
  submittedAt: string;
  deadline: string;
  isLate: boolean;
}

function SubmissionsContent() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const urlTab = searchParams.get("tab");
  const preselectedAssignmentId = searchParams.get("assignmentId");
  const preselectedCourseId = searchParams.get("courseId");

  const [activeTab, setActiveTab] = useState<"list" | "submit" | "lookup">(
    urlTab === "submit" ? "submit" : urlTab === "lookup" ? "lookup" : "list"
  );

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // List tab filters & detail modal
  const [listCourseFilter, setListCourseFilter] = useState("all");
  const [listStatusFilter, setListStatusFilter] = useState("all");
  const [detailAssignment, setDetailAssignment] = useState<Assignment | null>(null);

  // Form states
  const [selectedCourseId, setSelectedCourseId] = useState<string>(preselectedCourseId || "");
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(preselectedAssignmentId || "");
  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Submission UI states
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [receiptModal, setReceiptModal] = useState<SubmissionReceipt | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Lookup states
  const [lookupStudentId, setLookupStudentId] = useState("");
  const [lookupKey, setLookupKey] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResults, setLookupResults] = useState<any[] | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/assignments").then((res) => res.json()),
      fetch("/api/courses").then((res) => res.json()),
    ])
      .then(([assignData, courseData]) => {
        if (assignData.assignments) setAssignments(assignData.assignments);
        if (courseData.courses) setCourses(courseData.courses);
      })
      .catch(() => showToast("Lỗi tải danh sách bài tập.", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  useEffect(() => {
    if (preselectedAssignmentId && assignments.length > 0) {
      const found = assignments.find((a) => a.id === preselectedAssignmentId);
      if (found) {
        setSelectedCourseId(found.courseId);
        setSelectedAssignmentId(found.id);
        setActiveTab("submit");
      }
    }
  }, [preselectedAssignmentId, assignments]);

  const activeAssignment = assignments.find((a) => a.id === selectedAssignmentId);

  const isNotYetOpen = (a: Assignment) => {
    if (!a.openAt) return false;
    return new Date() < new Date(a.openAt);
  };

  const filteredListAssignments = assignments.filter((a) => {
    if (listCourseFilter !== "all" && a.courseId !== listCourseFilter) return false;
    if (listStatusFilter !== "all" && a.status !== listStatusFilter) return false;
    return true;
  });

  const availableAssignmentsForCourse = selectedCourseId
    ? assignments.filter(
        (a) => a.courseId === selectedCourseId && a.status !== "CLOSED" && !isNotYetOpen(a)
      )
    : assignments.filter((a) => a.status !== "CLOSED" && !isNotYetOpen(a));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFormError(null);

      if (selected.size === 0) {
        setFormError("Tệp đã chọn bị rỗng (0 bytes). Vui lòng chọn lại tệp bài làm hợp lệ.");
        e.target.value = "";
        return;
      }

      const maxMb = activeAssignment ? activeAssignment.maxFileSizeMb : 50;
      if (selected.size > maxMb * 1024 * 1024) {
        setFormError(`Tệp đã chọn vượt quá giới hạn dung lượng ${maxMb}MB.`);
        e.target.value = "";
        return;
      }

      if (activeAssignment?.acceptedFormats) {
        const ext = selected.name.split(".").pop()?.toUpperCase() || "";
        const allowed = activeAssignment.acceptedFormats
          .split(",")
          .map((f) => f.trim().toUpperCase().replace(/^\./, ""));
        if (!allowed.includes(ext)) {
          setFormError(
            `Định dạng .${ext.toLowerCase()} không nằm trong danh sách cho phép (${activeAssignment.acceptedFormats}).`
          );
          e.target.value = "";
          return;
        }
      }

      setFile(selected);
    }
  };

  const handleSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!studentName.trim() || !studentId.trim() || !studentClass.trim() || !studentEmail.trim()) {
      setFormError("Vui lòng điền đầy đủ các thông tin cá nhân bắt buộc.");
      return;
    }

    if (!selectedAssignmentId) {
      setFormError("Vui lòng chọn bài tập cần nộp.");
      return;
    }

    if (!file) {
      setFormError("Vui lòng đính kèm tệp bài làm của bạn.");
      return;
    }

    setSubmitting(true);
    setUploadProgress(20);

    const formData = new FormData();
    formData.append("studentName", studentName);
    formData.append("studentId", studentId);
    formData.append("studentClass", studentClass);
    formData.append("studentEmail", studentEmail);
    formData.append("assignmentId", selectedAssignmentId);
    formData.append("notes", notes);
    formData.append("file", file);

    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => (prev < 90 ? prev + 15 : prev));
    }, 150);

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      const data = await res.json();

      if (!res.ok) {
        const msg = data.error || "Không thể nộp bài. Vui lòng kiểm tra lại thông tin.";
        setFormError(msg);
        showToast(msg, "error");
      } else {
        setReceiptModal(data.receipt);
        showToast(data.message || "Đã nộp bài tập thành công!", "success");
        setFile(null);
        setNotes("");
      }
    } catch {
      clearInterval(progressInterval);
      const msg = "Lỗi kết nối máy chủ khi tải bài lên. Vui lòng thử lại.";
      setFormError(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResults(null);

    if (!lookupStudentId.trim() || !lookupKey.trim()) {
      setLookupError("Vui lòng nhập đầy đủ Mã sinh viên (MSSV) và Mã biên nhận (hoặc Email).");
      return;
    }

    setLookupLoading(true);

    try {
      const res = await fetch("/api/submissions/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: lookupStudentId.trim(),
          queryKey: lookupKey.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setLookupError(data.error || "Không tìm thấy dữ liệu bài nộp.");
      } else {
        setLookupResults(data.submissions);
      }
    } catch {
      setLookupError("Lỗi hệ thống khi tra cứu bài nộp.");
    } finally {
      setLookupLoading(false);
    }
  };

  const copyReceiptToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Editorial Page Header */}
      <section className="bg-[#F8FAFC] bg-editorial-grid border-b border-slate-200 py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0F2942] mb-3">
              <UploadCloud className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Hệ Thống Thu Bài Tập Trực Tuyến</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F2942]">
              Cổng Nộp &amp; Tra cứu Bài tập
            </h1>
            <p className="text-base text-slate-600 mt-3 max-w-2xl leading-relaxed">
              Nộp bài tập trực tuyến an toàn, xác nhận đúng hạn theo thời gian máy chủ Việt Nam (GMT+7) và cấp mã biên nhận đối chiếu.
            </p>
          </div>

          {/* Segmented Tab Switcher */}
          <div
            role="tablist"
            aria-label="Chức năng cổng nộp bài"
            className="inline-flex flex-wrap p-1.5 rounded-xl bg-white border border-slate-200 shadow-xs shrink-0 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "list"}
              onClick={() => setActiveTab("list")}
              className={`inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors duration-200 ${
                activeTab === "list"
                  ? "bg-[#0F2942] text-white"
                  : "text-slate-600 hover:text-[#0F2942] hover:bg-slate-50"
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5 mr-1.5" />
              Danh sách bài tập
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "submit"}
              onClick={() => setActiveTab("submit")}
              className={`inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors duration-200 ${
                activeTab === "submit"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-600 hover:text-[#0F2942] hover:bg-slate-50"
              }`}
            >
              <FileUp className="w-3.5 h-3.5 mr-1.5" />
              Biểu mẫu nộp bài
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "lookup"}
              onClick={() => setActiveTab("lookup")}
              className={`inline-flex items-center px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors duration-200 ${
                activeTab === "lookup"
                  ? "bg-[#0F2942] text-white"
                  : "text-slate-600 hover:text-[#0F2942] hover:bg-slate-50"
              }`}
            >
              <Search className="w-3.5 h-3.5 mr-1.5" />
              Tra cứu biên nhận
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">
        {/* ============================================================== */}
        {/* TAB 1: DANH SÁCH BÀI TẬP */}
        {/* ============================================================== */}
        {activeTab === "list" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#0F2942]">
                  Tất cả bài tập các học phần ({filteredListAssignments.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Lưu ý: Hạn nộp được tính chính xác theo giờ máy chủ Việt Nam (GMT+7).
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <label htmlFor="filter-list-course" className="sr-only">
                  Lọc theo học phần
                </label>
                <select
                  id="filter-list-course"
                  value={listCourseFilter}
                  onChange={(e) => setListCourseFilter(e.target.value)}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-700 font-medium focus:border-[#2563EB]"
                >
                  <option value="all">Tất cả học phần</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>

                <label htmlFor="filter-list-status" className="sr-only">
                  Lọc theo trạng thái
                </label>
                <select
                  id="filter-list-status"
                  value={listStatusFilter}
                  onChange={(e) => setListStatusFilter(e.target.value)}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-700 font-medium focus:border-[#2563EB]"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="OPEN">Đang nhận bài</option>
                  <option value="CLOSING_SOON">Sắp hết hạn</option>
                  <option value="CLOSED">Đã đóng</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-16">
                <div className="w-8 h-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p className="text-sm text-slate-500">Đang tải danh sách bài tập...</p>
              </div>
            ) : filteredListAssignments.length === 0 ? (
              <div className="text-center py-16 bg-[#F8FAFC] rounded-2xl border border-dashed border-slate-300">
                <p className="text-sm font-semibold text-slate-600">
                  Không có bài tập nào phù hợp bộ lọc.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredListAssignments.map((assign) => {
                  const isClosed = assign.status === "CLOSED";
                  const isClosingSoon = assign.status === "CLOSING_SOON";
                  const notOpen = isNotYetOpen(assign);

                  return (
                    <article
                      key={assign.id}
                      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-editorial card-hover flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                          <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-[#0F2942]/5 text-[#0F2942] border border-[#0F2942]/10">
                            {assign.course.code}
                            {assign.assignmentCode ? ` • ${assign.assignmentCode}` : ""}
                          </span>

                          <span
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                              isClosed
                                ? "bg-slate-100 text-slate-600"
                                : notOpen
                                ? "bg-blue-50 text-blue-700"
                                : isClosingSoon
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {isClosed
                              ? "Đã đóng"
                              : notOpen
                              ? "Sắp mở"
                              : isClosingSoon
                              ? "Sắp hết hạn"
                              : "Đang nhận bài"}
                          </span>
                        </div>

                        <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0F2942] mb-2 leading-snug">
                          {assign.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 mb-5 leading-relaxed">
                          {assign.description}
                        </p>

                        <div className="space-y-2 text-xs text-slate-600 mb-6 bg-[#F8FAFC] p-3.5 rounded-xl border border-slate-200/80">
                          {assign.openAt && (
                            <div className="flex items-center gap-2">
                              <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>
                                Mở nhận bài:{" "}
                                <strong className="text-[#0F2942]">
                                  {formatDateTimeVN(assign.openAt)}
                                </strong>
                              </span>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                            <span>
                              Hạn nộp:{" "}
                              <strong className="text-[#0F2942]">
                                {formatDateTimeVN(assign.deadline)}
                              </strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Info className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                            <span>
                              Định dạng:{" "}
                              <strong className="font-mono text-[#0F2942]">
                                {assign.acceptedFormats}
                              </strong>{" "}
                              (Tối đa {assign.maxFileSizeMb}MB)
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setDetailAssignment(assign)}
                          className="flex-1 inline-flex items-center justify-center py-2.5 px-3 rounded-lg text-xs font-semibold text-[#0F2942] bg-slate-100 hover:bg-slate-200/80 transition-colors duration-200"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1.5" />
                          Xem chi tiết
                        </button>

                        {isClosed || notOpen ? (
                          <span className="flex-1 text-center text-xs text-slate-500 italic py-2">
                            {isClosed ? "Đã đóng nhận bài" : "Chưa mở nhận bài"}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCourseId(assign.courseId);
                              setSelectedAssignmentId(assign.id);
                              setActiveTab("submit");
                            }}
                            className="flex-1 inline-flex items-center justify-center py-2.5 px-4 rounded-lg text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors duration-200"
                          >
                            <UploadCloud className="w-4 h-4 mr-1.5" />
                            Nộp bài ngay
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: BIỂU MẪU NỘP BÀI TẬP */}
        {/* ============================================================== */}
        {activeTab === "submit" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Column */}
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-9 shadow-editorial">
              <div className="mb-6 pb-4 border-b border-slate-100">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942]">
                  Biểu mẫu Nộp bài tập Trực tuyến
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Vui lòng kiểm tra kỹ thông tin cá nhân và định dạng tệp trước khi gửi.
                </p>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmission} className="space-y-6">
                {/* Row 1: Course & Assignment Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="submit-course"
                      className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                    >
                      1. Học phần đào tạo <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="submit-course"
                      value={selectedCourseId}
                      onChange={(e) => {
                        setSelectedCourseId(e.target.value);
                        setSelectedAssignmentId("");
                      }}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 focus:border-[#2563EB]"
                      required
                    >
                      <option value="">-- Chọn học phần --</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} — {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="submit-assignment"
                      className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                    >
                      2. Bài tập cần nộp <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="submit-assignment"
                      value={selectedAssignmentId}
                      onChange={(e) => setSelectedAssignmentId(e.target.value)}
                      disabled={!selectedCourseId}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 focus:border-[#2563EB] disabled:bg-slate-100 disabled:text-slate-400"
                      required
                    >
                      <option value="">-- Chọn bài tập --</option>
                      {availableAssignmentsForCourse.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title} ({formatDateVN(a.deadline)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Row 2: Student Identity */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="submit-student-name"
                      className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                    >
                      Họ và tên sinh viên <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="submit-student-name"
                      type="text"
                      placeholder="VD: Nguyễn Văn An"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB]"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="submit-student-id"
                      className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                    >
                      Mã sinh viên (MSSV) <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="submit-student-id"
                      type="text"
                      placeholder="VD: 21020015"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 font-mono placeholder:text-slate-400 focus:border-[#2563EB]"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="submit-student-class"
                      className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                    >
                      Lớp sinh hoạt <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="submit-student-class"
                      type="text"
                      placeholder="VD: D21CNTT01"
                      value={studentClass}
                      onChange={(e) => setStudentClass(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB]"
                      required
                    />
                  </div>
                </div>

                {/* Row 3: Student Email */}
                <div>
                  <label
                    htmlFor="submit-student-email"
                    className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                  >
                    Địa chỉ Email sinh viên <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="submit-student-email"
                    type="email"
                    placeholder="VD: an.nv21020015@student.edu.vn"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 font-mono placeholder:text-slate-400 focus:border-[#2563EB]"
                    required
                  />
                  <span className="text-xs text-slate-500 mt-1.5 block">
                    Email này được dùng để gửi thông báo và tra cứu kết quả bảo mật.
                  </span>
                </div>

                {/* Row 4: File Upload Area */}
                <div>
                  <label
                    htmlFor="submission-file"
                    className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                  >
                    Tệp bài làm đính kèm <span className="text-rose-600">*</span>
                  </label>

                  <div className="border-2 border-dashed border-slate-300 hover:border-[#2563EB] rounded-xl p-6 bg-[#F8FAFC] text-center transition-colors duration-200">
                    <input
                      type="file"
                      id="submission-file"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="submission-file"
                      className="cursor-pointer flex flex-col items-center justify-center space-y-2.5"
                    >
                      <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 text-[#2563EB] flex items-center justify-center shadow-xs">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-[#0F2942] hover:text-[#2563EB] transition-colors">
                          Nhấn để chọn tệp từ thiết bị
                        </span>
                        <p className="text-xs text-slate-500 mt-1">
                          Hỗ trợ: {activeAssignment ? activeAssignment.acceptedFormats : "PDF, DOCX, ZIP,..."} (Tối đa{" "}
                          {activeAssignment ? activeAssignment.maxFileSizeMb : 50}MB)
                        </p>
                      </div>
                    </label>

                    {file && (
                      <div className="mt-4 p-3.5 bg-white rounded-xl border border-blue-200 flex items-center justify-between text-left">
                        <div className="flex items-center gap-2.5 truncate">
                          <FileCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                          <div className="truncate">
                            <p className="text-xs font-semibold text-[#0F2942] truncate">
                              {file.name}
                            </p>
                            <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFile(null)}
                          className="text-xs font-semibold text-rose-600 hover:text-rose-800 shrink-0 ml-3"
                        >
                          Xóa
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Row 5: Notes */}
                <div>
                  <label
                    htmlFor="submit-notes"
                    className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                  >
                    Ghi chú hoặc lời nhắn thêm đến Giảng viên (Không bắt buộc)
                  </label>
                  <textarea
                    id="submit-notes"
                    rows={3}
                    placeholder="VD: Em xin gửi link video demo trong README; Nhóm gồm 2 bạn..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB]"
                  />
                </div>

                {/* Progress bar if submitting */}
                {submitting && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-600 font-medium">
                      <span>Đang mã hóa &amp; tải lên máy chủ...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-[#2563EB] h-2 transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Submit CTA */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-lg text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>{submitting ? "Đang xử lý nộp bài..." : "Xác nhận & Nộp bài tập"}</span>
                </button>
              </form>
            </div>

            {/* Right Guide Column */}
            <div className="lg:col-span-4 space-y-6">
              {activeAssignment && (
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 space-y-3">
                  <span className="text-xs font-semibold text-[#2563EB] uppercase tracking-wider block">
                    Bài tập đang chọn
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#0F2942] leading-snug">
                    {activeAssignment.title}
                  </h3>
                  <div className="space-y-2 text-xs text-slate-600 pt-3 border-t border-slate-200">
                    <p>
                      <strong className="text-[#0F2942]">Hạn nộp:</strong>{" "}
                      <span className="text-rose-700 font-semibold">
                        {formatDateTimeVN(activeAssignment.deadline)}
                      </span>
                    </p>
                    <p>
                      <strong className="text-[#0F2942]">Định dạng cho phép:</strong>{" "}
                      <span className="font-mono">{activeAssignment.acceptedFormats}</span>
                    </p>
                    <p>
                      <strong className="text-[#0F2942]">Dung lượng tối đa:</strong>{" "}
                      {activeAssignment.maxFileSizeMb} MB
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-[#0F2942] text-white rounded-2xl p-6 sm:p-7 space-y-4 border border-slate-800">
                <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
                  <ShieldCheck className="w-5 h-5 text-blue-300 shrink-0" />
                  <h4 className="font-serif text-lg font-bold text-white">
                    Quy chế nộp bài trực tuyến
                  </h4>
                </div>
                <ul className="text-xs sm:text-sm text-slate-300 space-y-2.5 list-disc pl-4 leading-relaxed">
                  <li>Thời gian nộp bài được ghi nhận tự động theo đồng hồ máy chủ.</li>
                  <li>
                    Các bài nộp sau thời điểm hạn chót sẽ được đánh dấu{" "}
                    <strong className="text-white">Nộp muộn</strong>.
                  </li>
                  <li>
                    Sau khi nộp thành công, sinh viên nhận ngay{" "}
                    <strong className="text-white">Mã biên nhận (Receipt Code)</strong>.
                  </li>
                  <li>
                    Hãy lưu lại Mã biên nhận để tra cứu kết quả chấm điểm hoặc đối chiếu khi cần thiết.
                  </li>
                  <li>
                    Bài làm của sinh viên được lưu trữ bảo mật riêng tư, không công khai cho người khác.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: TRA CỨU BIÊN NHẬN & KẾT QUẢ NỘP BÀI */}
        {/* ============================================================== */}
        {activeTab === "lookup" && (
          <div className="space-y-8">
            <div className="max-w-2xl mx-auto bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-editorial text-center">
              <div className="w-12 h-12 rounded-xl bg-[#0F2942] text-white flex items-center justify-center mx-auto mb-4">
                <Search className="w-5 h-5 text-blue-300" />
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942]">
                Tra cứu Trạng thái Nộp bài &amp; Biên nhận
              </h2>
              <p className="text-sm text-slate-600 mt-2 mb-6 max-w-md mx-auto">
                Nhập Mã sinh viên và Mã biên nhận (hoặc Email sinh viên) để kiểm tra thời gian ghi nhận và điểm số.
              </p>

              {lookupError && (
                <div
                  role="alert"
                  className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2.5 text-left"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{lookupError}</span>
                </div>
              )}

              <form onSubmit={handleLookup} className="space-y-4 text-left">
                <div>
                  <label
                    htmlFor="lookup-student-id"
                    className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                  >
                    Mã sinh viên (MSSV) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="lookup-student-id"
                    type="text"
                    placeholder="VD: 21020015"
                    value={lookupStudentId}
                    onChange={(e) => setLookupStudentId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 font-mono placeholder:text-slate-400 focus:border-[#2563EB]"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="lookup-key"
                    className="block text-xs font-semibold text-[#0F2942] mb-1.5"
                  >
                    Mã biên nhận (VD: REC-202610-8472) HOẶC Email đã nộp{" "}
                    <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="lookup-key"
                    type="text"
                    placeholder="Nhập Mã biên nhận hoặc Email sinh viên"
                    value={lookupKey}
                    onChange={(e) => setLookupKey(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="w-full py-3.5 px-6 rounded-lg text-sm font-semibold text-white bg-[#0F2942] hover:bg-[#163A5F] disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>{lookupLoading ? "Đang tra cứu..." : "Tra cứu thông tin bài nộp"}</span>
                </button>
              </form>
            </div>

            {/* Lookup Results */}
            {lookupResults && (
              <div className="max-w-4xl mx-auto space-y-4">
                <h3 className="font-serif text-2xl font-bold text-[#0F2942]">
                  Kết quả bài nộp của bạn ({lookupResults.length})
                </h3>

                {lookupResults.map((sub) => (
                  <article
                    key={sub.id}
                    className="bg-white border border-slate-200 rounded-2xl p-6 shadow-editorial space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                      <div>
                        <span className="text-xs font-semibold text-[#2563EB]">
                          {sub.courseName}
                        </span>
                        <h4 className="font-serif text-xl font-bold text-[#0F2942]">
                          {sub.assignmentTitle}
                        </h4>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-[#0F2942] border border-slate-200">
                          Lần nộp #{sub.attemptNumber || 1}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                            sub.isLate
                              ? "bg-rose-100 text-rose-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {sub.isLate ? "Nộp muộn" : "Đúng hạn"}
                        </span>

                        <span
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                            sub.gradingStatus === "GRADED"
                              ? "bg-blue-100 text-blue-800"
                              : sub.gradingStatus === "NEEDS_REVISION"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {sub.gradingStatus === "GRADED"
                            ? "Đã chấm điểm"
                            : sub.gradingStatus === "NEEDS_REVISION"
                            ? "Yêu cầu chỉnh sửa"
                            : "Chờ giảng viên chấm"}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                      <div>
                        <p className="text-slate-500 mb-0.5">Mã Biên Nhận</p>
                        <p className="font-mono font-bold text-[#0F2942]">{sub.receiptCode}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 mb-0.5">Thời gian máy chủ ghi nhận</p>
                        <p className="font-semibold text-slate-700">
                          {formatDateTimeVN(sub.submittedAt)}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500 mb-0.5">Tệp đã nộp</p>
                        <a
                          href={`/api/submissions/${sub.id}/download?receiptCode=${encodeURIComponent(
                            sub.receiptCode
                          )}&studentId=${encodeURIComponent(sub.studentId)}`}
                          className="font-semibold text-[#2563EB] hover:text-[#0F2942] hover:underline flex items-center truncate transition-colors"
                          title="Tải lại tệp bạn đã nộp"
                        >
                          <Download className="w-3.5 h-3.5 mr-1 shrink-0" />
                          <span className="truncate">
                            {sub.fileOriginalName} ({formatBytes(sub.fileSize)})
                          </span>
                        </a>
                      </div>
                      <div>
                        <p className="text-slate-500 mb-0.5">Điểm số</p>
                        <p className="font-serif text-lg font-bold text-[#0F2942]">
                          {sub.score !== null ? `${sub.score} / 10` : "Chưa có điểm"}
                        </p>
                      </div>
                    </div>

                    {sub.feedback && (
                      <div className="p-4 bg-[#F8FAFC] rounded-xl border border-slate-200 text-xs sm:text-sm">
                        <p className="font-semibold text-[#0F2942] mb-1">
                          Nhận xét của Giảng viên:
                        </p>
                        <p className="text-slate-600 italic leading-relaxed">{sub.feedback}</p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL BIÊN NHẬN NỘP BÀI THÀNH CÔNG */}
        {/* ============================================================== */}
        {receiptModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="receipt-modal-title"
          >
            <div className="bg-white rounded-2xl max-w-lg w-full p-7 sm:p-8 shadow-2xl border border-slate-200 relative space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div className="text-center">
                <h3
                  id="receipt-modal-title"
                  className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2942]"
                >
                  Nộp Bài Tập Thành Công
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Biên nhận chính thức đã được ghi nhận trên máy chủ giảng viên.
                </p>
              </div>

              {/* Receipt Box */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 space-y-3 text-xs text-slate-700">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <span className="text-slate-500">Mã Biên Nhận (Receipt Code)</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-sm text-[#0F2942]">
                      {receiptModal.receiptCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyReceiptToClipboard(receiptModal.receiptCode)}
                      className="p-1.5 text-slate-500 hover:text-[#2563EB] hover:bg-white rounded-md transition-colors"
                      title="Sao chép mã"
                      aria-label="Sao chép mã biên nhận"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Sinh viên</span>
                    <strong className="text-[#0F2942]">{receiptModal.studentName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Mã số sinh viên</span>
                    <strong className="text-[#0F2942] font-mono">{receiptModal.studentId}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Lớp</span>
                    <strong className="text-[#0F2942]">{receiptModal.studentClass}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Trạng thái</span>
                    <strong className={receiptModal.isLate ? "text-rose-600" : "text-emerald-700"}>
                      {receiptModal.isLate ? "Nộp muộn" : "Đúng hạn"}
                    </strong>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200">
                  <span className="text-slate-500 block">Bài tập &amp; Môn học</span>
                  <span className="font-semibold text-[#0F2942] block mt-0.5">
                    {receiptModal.assignmentTitle}
                  </span>
                  <span className="text-slate-500 text-[11px]">{receiptModal.courseName}</span>
                </div>

                <div className="pt-3 border-t border-slate-200 text-xs text-slate-500 space-y-0.5">
                  <p>Lần nộp: #{receiptModal.attemptNumber || 1}</p>
                  <p>Thời gian máy chủ: {formatDateTimeVN(receiptModal.submittedAt)}</p>
                  <p>
                    Tệp: {receiptModal.fileName} ({formatBytes(receiptModal.fileSize)})
                  </p>
                </div>
              </div>

              {copiedCode && (
                <p className="text-xs text-center text-emerald-700 font-semibold">
                  Đã sao chép Mã Biên Nhận vào bộ nhớ đệm!
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-1/2 py-2.5 px-4 rounded-lg border border-slate-300 text-xs font-semibold text-[#0F2942] hover:bg-slate-50 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In biên nhận</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptModal(null)}
                  className="w-1/2 py-2.5 px-4 rounded-lg bg-[#0F2942] text-xs font-semibold text-white hover:bg-[#163A5F] transition-colors"
                >
                  Hoàn tất
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL CHI TIẾT BÀI TẬP */}
        {/* ============================================================== */}
        {detailAssignment && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="assignment-modal-title"
          >
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-xs font-semibold text-[#2563EB] block mb-1">
                    {detailAssignment.course.code} — {detailAssignment.course.name}
                    {detailAssignment.assignmentCode ? ` • ${detailAssignment.assignmentCode}` : ""}
                  </span>
                  <h3
                    id="assignment-modal-title"
                    className="font-serif text-2xl font-bold text-[#0F2942]"
                  >
                    {detailAssignment.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailAssignment(null)}
                  className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                  aria-label="Đóng chi tiết bài tập"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F8FAFC] p-4 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block mb-0.5">Hạn nộp bài</span>
                  <strong className="text-rose-700">
                    {formatDateTimeVN(detailAssignment.deadline)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Định dạng cho phép</span>
                  <strong className="font-mono text-[#0F2942]">
                    {detailAssignment.acceptedFormats}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Dung lượng tối đa</span>
                  <strong className="text-[#0F2942]">{detailAssignment.maxFileSizeMb} MB</strong>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Mô tả bài tập
                </h4>
                <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {detailAssignment.description}
                </p>
              </div>

              {detailAssignment.requirements && (
                <div className="bg-[#F8FAFC] rounded-xl p-4 border border-slate-200 space-y-1.5">
                  <h4 className="font-sans text-xs font-bold text-[#0F2942]">
                    Yêu cầu thực hiện chi tiết
                  </h4>
                  <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                    {detailAssignment.requirements}
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setDetailAssignment(null)}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Đóng
                </button>
                {detailAssignment.status !== "CLOSED" && !isNotYetOpen(detailAssignment) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCourseId(detailAssignment.courseId);
                      setSelectedAssignmentId(detailAssignment.id);
                      setDetailAssignment(null);
                      setActiveTab("submit");
                    }}
                    className="inline-flex items-center px-5 py-2.5 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors"
                  >
                    <UploadCloud className="w-4 h-4 mr-1.5" />
                    Chuyển sang Biểu mẫu nộp bài
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SubmissionsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen py-24 text-center">
          <div className="w-8 h-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Đang tải cổng nộp bài tập...</p>
        </div>
      }
    >
      <SubmissionsContent />
    </Suspense>
  );
}
