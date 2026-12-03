"use client";

import { useEffect, useState } from "react";
import { Course } from "@/types/course";
import { X, Loader2, Save } from "lucide-react";

interface AdminCourseModalProps {
  isOpen: boolean;
  course: Course | null; // null이면 추가, 객체면 수정
  onClose: () => void;
  onSaved: () => void;
}

type CourseFormState = {
  이수구분: string;
  이수영역: string;
  학수번호: string;
  교과목명: string;
  "교과목명(영문)": string;
  담당교수: string;
  강의실: string;
  "시간표(교시)": string;
  "시간표(시간)": string;
  교시유형: string;
  수강가격: string;
  단가: string;
  학점: string;
  시수: string;
  이론: string;
  실습: string;
  정원: string;
  수업구분: string;
  수업유형: string;
  성적평가: string;
  원어강의: string;
};

const EMPTY_FORM: CourseFormState = {
  이수구분: "핵심교양",
  이수영역: "",
  학수번호: "",
  교과목명: "",
  "교과목명(영문)": "",
  담당교수: "",
  강의실: "",
  "시간표(교시)": "",
  "시간표(시간)": "",
  교시유형: "50분(표준)",
  수강가격: "150000",
  단가: "50000",
  학점: "3",
  시수: "3",
  이론: "3",
  실습: "0",
  정원: "40",
  수업구분: "일반과목",
  수업유형: "강의(이론)",
  성적평가: "상대평가",
  원어강의: "N",
};

export default function AdminCourseModal({
  isOpen,
  course,
  onClose,
  onSaved,
}: AdminCourseModalProps) {
  const [form, setForm] = useState<CourseFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setError(null);
      if (course) {
        setForm({
          이수구분: course.이수구분 || "",
          이수영역: course.이수영역 || "",
          학수번호: course.학수번호 || "",
          교과목명: course.교과목명 || "",
          "교과목명(영문)": course["교과목명(영문)"] || "",
          담당교수: course.담당교수 || "",
          강의실: course.강의실 || "",
          "시간표(교시)": course["시간표(교시)"] || "",
          "시간표(시간)": course["시간표(시간)"] || "",
          교시유형: course.교시유형 || "",
          수강가격: course.수강가격 != null ? String(course.수강가격) : "",
          단가: course.단가 != null ? String(course.단가) : "",
          학점: course.학점 != null ? String(course.학점) : "",
          시수: course.시수 != null ? String(course.시수) : "",
          이론: course.이론 != null ? String(course.이론) : "",
          실습: course.실습 != null ? String(course.실습) : "",
          정원: course.정원 != null ? String(course.정원) : "",
          수업구분: course.수업구분 || "",
          수업유형: course.수업유형 || "",
          성적평가: course.성적평가 || "",
          원어강의: course.원어강의 || "N",
        });
      } else {
        setForm(EMPTY_FORM);
      }
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, course]);

  if (!isOpen) return null;

  const handleChange = (key: keyof CourseFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.교과목명.trim() || !form.이수구분.trim()) {
      setError("교과목명과 이수구분은 필수 입력 항목입니다.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const method = course ? "PATCH" : "POST";
      const payload = course ? { 순번: course.순번, ...form } : form;

      const res = await fetch("/api/admin/courses", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "저장 중 오류가 발생했습니다.");
        return;
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error("Save course error:", err);
      setError("서버와 통신하는 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const fields: { key: keyof CourseFormState; label: string; type?: string; required?: boolean }[] = [
    { key: "이수구분", label: "이수구분", required: true },
    { key: "이수영역", label: "이수영역" },
    { key: "학수번호", label: "학수번호" },
    { key: "교과목명", label: "교과목명", required: true },
    { key: "교과목명(영문)", label: "교과목명(영문)" },
    { key: "담당교수", label: "담당교수" },
    { key: "강의실", label: "강의실" },
    { key: "시간표(교시)", label: "시간표(교시)" },
    { key: "시간표(시간)", label: "시간표(시간)" },
    { key: "교시유형", label: "교시유형" },
    { key: "수강가격", label: "수강가격", type: "number" },
    { key: "단가", label: "단가", type: "number" },
    { key: "학점", label: "학점", type: "number" },
    { key: "시수", label: "시수", type: "number" },
    { key: "이론", label: "이론", type: "number" },
    { key: "실습", label: "실습", type: "number" },
    { key: "정원", label: "정원", type: "number" },
    { key: "수업구분", label: "수업구분" },
    { key: "수업유형", label: "수업유형" },
    { key: "성적평가", label: "성적평가" },
    { key: "원어강의", label: "원어강의 (Y/N)" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={() => !isSaving && onClose()} />

      <div className="relative w-full max-w-3xl max-h-[90vh] bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden z-10 animate-in zoom-in-95 duration-200 font-sans">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/50">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
              {course ? `교과목 수정 (#${course.순번})` : "새 교과목 추가"}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              courses 테이블의 모든 필드를 입력하거나 수정할 수 있습니다.
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-500 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6">
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400 font-medium">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {fields.map((f) => (
                <div key={f.key} className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                    {f.label} {f.required && <span className="text-rose-500">*</span>}
                  </label>
                  <input
                    type={f.type || "text"}
                    required={f.required}
                    value={form[f.key]}
                    onChange={(e) => handleChange(f.key, e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100 text-xs px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700/80 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400 transition-colors"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>저장 중...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>저장</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
