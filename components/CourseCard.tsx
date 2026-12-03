"use client";

import { Course } from "@/types/course";
import { ShoppingCart, ExternalLink, Clock, Check, Loader2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useState } from "react";

interface CourseCardProps {
  course: Course;
  onDetailClick?: (course: Course) => void;
  onRequireAuth?: () => void;
}

export default function CourseCard({
  course,
  onDetailClick,
  onRequireAuth,
}: CourseCardProps) {
  const { isInCart, addToCart, removeFromCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);

  const inCart = isInCart(course.순번);

  // 시간표 포맷 정리
  const rawSchedule = course["시간표(교시)"] || "";
  const displaySchedule = rawSchedule
    ? rawSchedule.replace(/^\[[^:]*:/, "").replace(/\]$/, "").trim()
    : "시간 미정";

  const handleCartClick = async () => {
    // 담기/해제 인터랙션
    if (isProcessing) return;
    setIsProcessing(true);

    try {
      if (inCart) {
        // 이미 담긴 과목을 다시 누르면 장바구니에서 해제
        const success = await removeFromCart(course.순번);
        if (success) {
          // alert or toast
        } else {
          // 비로그인 상태일 가능성 등
          if (onRequireAuth) onRequireAuth();
        }
      } else {
        // 새 과목 담기
        const success = await addToCart(course);
        if (!success) {
          // 비로그인 상태이거나 실패한 경우 로그인 모달 유도
          if (onRequireAuth) onRequireAuth();
        }
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className={`bg-white dark:bg-zinc-900 rounded-3xl border p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-200 group ${
        inCart
          ? "border-emerald-500/80 dark:border-emerald-500/60 ring-1 ring-emerald-500/30"
          : "border-zinc-200/90 dark:border-zinc-800"
      }`}
    >
      {/* Upper Section */}
      <div>
        {/* Header: Area label & '자세히' Button */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
            {course.이수영역 || course.이수구분}
          </span>
          <button
            type="button"
            onClick={() => onDetailClick && onDetailClick(course)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors px-2 py-0.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <span>자세히</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>

        {/* Big Bold Title */}
        <h3
          className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white line-clamp-1 mb-2 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 transition-colors"
          title={course.교과목명}
        >
          {course.교과목명}
        </h3>

        {/* Badge: 성적평가 & 담김 배지 */}
        <div className="flex items-center gap-2 mb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700/80 bg-zinc-50 dark:bg-zinc-800/60 text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
            <span
              className={`w-2 h-2 rounded-full ${
                course.성적평가 === "절대평가"
                  ? "bg-blue-500"
                  : course.성적평가 === "P/F" || course.성적평가 === "Pass/Fail"
                  ? "bg-emerald-500"
                  : "bg-amber-500"
              }`}
            />
            <span>{course.성적평가 || "상대평가"}</span>
            <span className="text-zinc-300 dark:text-zinc-600">|</span>
            <span>{course.학점 || 3}학점</span>
          </div>

          {inCart && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              <Check className="w-3 h-3" />
              담김
            </span>
          )}
        </div>

        {/* Inner Gray Details Box */}
        <div className="rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 p-3 flex flex-col gap-2 text-xs border border-zinc-100 dark:border-zinc-800/60 mb-4">
          <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
            <span className="text-zinc-400 dark:text-zinc-500">담당교수</span>
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {course.담당교수 || "미지정"}
            </span>
          </div>

          <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
            <span className="text-zinc-400 dark:text-zinc-500">시간표</span>
            <span
              className="font-medium text-zinc-800 dark:text-zinc-200 truncate max-w-[140px] flex items-center gap-1"
              title={course["시간표(교시)"] || ""}
            >
              <Clock className="w-3 h-3 text-zinc-400 shrink-0" />
              <span className="truncate">{displaySchedule}</span>
            </span>
          </div>

          <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
            <span className="text-zinc-400 dark:text-zinc-500">수강정원</span>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              {course.정원 ? `${course.정원}명` : "정원 미정"}
            </span>
          </div>

          <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-700/60 flex items-center justify-between">
            <span className="text-zinc-500 dark:text-zinc-400 font-medium">수강가격</span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100">
              {course.수강가격 ? `${course.수강가격.toLocaleString()}원` : "무료"}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Action: '장바구니 담기' / '담기 완료' 토글 버튼 */}
      <button
        type="button"
        onClick={handleCartClick}
        disabled={isProcessing}
        className={`w-full py-2.5 px-4 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.98] cursor-pointer disabled:opacity-60 ${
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
    </div>
  );
}
