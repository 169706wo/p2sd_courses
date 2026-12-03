"use client";

import { useEffect, useState } from "react";
import { Course } from "@/types/course";
import { X, BookOpen, Clock, MapPin, User, DollarSign, Award, Users, Globe, Layers, Check, ShoppingCart, Loader2 } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface CourseDetailModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  onRequireAuth?: () => void;
  hideCartAction?: boolean;
}

export default function CourseDetailModal({
  course,
  isOpen,
  onClose,
  onRequireAuth,
  hideCartAction = false,
}: CourseDetailModalProps) {
  const { isInCart, addToCart, removeFromCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !course) return null;

  const inCart = isInCart(course.순번);

  const handleCartClick = async () => {
    if (isProcessing) return;
    setIsProcessing(true);

    try {
      if (inCart) {
        const success = await removeFromCart(course.순번);
        if (!success && onRequireAuth) onRequireAuth();
      } else {
        const success = await addToCart(course);
        if (!success && onRequireAuth) onRequireAuth();
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const detailFields = [
    { label: "이수구분", value: course["이수구분"], icon: Layers },
    { label: "이수영역", value: course["이수영역"], icon: BookOpen },
    { label: "학수번호", value: course["학수번호"] },
    { label: "교과목명", value: course["교과목명"] },
    { label: "교과목명(영문)", value: course["교과목명(영문)"] },
    { label: "담당교수", value: course["담당교수"], icon: User },
    { label: "강의실", value: course["강의실"], icon: MapPin },
    { label: "시간표(교시)", value: course["시간표(교시)"], icon: Clock },
    { label: "시간표(시간)", value: course["시간표(시간)"], icon: Clock },
    { label: "교시유형", value: course["교시유형"] },
    {
      label: "수강가격",
      value: course["수강가격"] ? `${course["수강가격"].toLocaleString()}원` : "-",
      icon: DollarSign,
      highlight: true,
    },
    {
      label: "단가",
      value: course["단가"] ? `${course["단가"].toLocaleString()}원` : "-",
    },
    { label: "학점", value: course["학점"] ? `${course["학점"]}학점` : "-", icon: Award },
    { label: "시수", value: course["시수"] ? `${course["시수"]}시간` : "-" },
    { label: "이론", value: course["이론"] ? `${course["이론"]}시간` : "-" },
    { label: "실습", value: course["실습"] ? `${course["실습"]}시간` : "-" },
    { label: "정원", value: course["정원"] ? `${course["정원"]}명` : "-", icon: Users },
    { label: "수업구분", value: course["수업구분"] },
    { label: "수업유형", value: course["수업유형"] },
    { label: "성적평가", value: course["성적평가"] },
    { label: "원어강의", value: course["원어강의"] === "Y" ? "원어강의(영어)" : "한국어", icon: Globe },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Content Box */}
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-start justify-between bg-zinc-50/50 dark:bg-zinc-900/50">
          <div className="flex flex-col gap-1 pr-6">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                {course["이수구분"]}
              </span>
              {course["이수영역"] && (
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {course["이수영역"]}
                </span>
              )}
              {inCart && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Check className="w-3 h-3" />
                  장바구니 담김
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white mt-1">
              {course["교과목명"]}
            </h2>
            {course["교과목명(영문)"] && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                {course["교과목명(영문)"]}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800 flex flex-col">
              <span className="text-[11px] text-zinc-400">학점 / 시수</span>
              <span className="text-sm font-bold text-zinc-800 dark:text-zinc-100 mt-0.5">
                {course["학점"] || 0}학점 ({course["시수"] || 0}h)
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800 flex flex-col">
              <span className="text-[11px] text-zinc-400">수강정원</span>
              <span className="text-sm font-bold text-zinc-800 dark:text-zinc-100 mt-0.5">
                {course["정원"] ? `${course["정원"]}명` : "-"}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800 flex flex-col">
              <span className="text-[11px] text-zinc-400">성적평가</span>
              <span className="text-sm font-bold text-zinc-800 dark:text-zinc-100 mt-0.5">
                {course["성적평가"] || "상대평가"}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40 flex flex-col">
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                수강가격
              </span>
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                {course["수강가격"] ? `${course["수강가격"].toLocaleString()}원` : "무료"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
            {detailFields.map((field) => (
              <div
                key={field.label}
                className="flex flex-col sm:flex-row sm:items-center px-4 py-3 hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30 transition-colors"
              >
                <div className="w-36 text-zinc-500 dark:text-zinc-400 font-medium shrink-0 flex items-center gap-2">
                  {field.icon && <field.icon className="w-3.5 h-3.5 text-zinc-400" />}
                  <span>{field.label}</span>
                </div>
                <div
                  className={`flex-1 font-semibold break-all mt-0.5 sm:mt-0 ${
                    field.highlight
                      ? "text-emerald-600 dark:text-emerald-400 font-bold"
                      : "text-zinc-900 dark:text-zinc-100"
                  }`}
                >
                  {field.value || "-"}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            닫기
          </button>
          {!hideCartAction && (
            <button
              type="button"
              onClick={handleCartClick}
              disabled={isProcessing}
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60 ${
                inCart
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-500 dark:hover:bg-emerald-600"
                  : "bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900"
              }`}
            >
              {isProcessing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : inCart ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>담기 완료 (클릭 시 해제)</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>장바구니 담기</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
