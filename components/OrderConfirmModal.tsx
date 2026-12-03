"use client";

import { useEffect } from "react";
import { X, CheckCircle2, AlertCircle, Loader2, ArrowRight } from "lucide-react";
import { CartItem } from "@/context/CartContext";

interface OrderConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  cartItems: CartItem[];
  totalCredits: number;
  totalPrice: number;
  isSubmitting: boolean;
}

export default function OrderConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  cartItems,
  totalCredits,
  totalPrice,
  isSubmitting,
}: OrderConfirmModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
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
  }, [isOpen, onClose, isSubmitting]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-7 z-10 animate-in zoom-in-95 duration-200 font-sans flex flex-col gap-5">
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute right-4 top-4 w-8 h-8 rounded-full flex items-center justify-center bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer disabled:opacity-40"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
              수강 신청 확인
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              장바구니에 담긴 교과목으로 수강 신청을 진행합니다.
            </p>
          </div>
        </div>

        {/* 요약 박스 */}
        <div className="rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 p-4 border border-zinc-100 dark:border-zinc-800 flex flex-col gap-2.5 text-xs">
          <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
            <span>신청 교과목 수</span>
            <span className="font-bold text-zinc-900 dark:text-white text-sm">
              {cartItems.length}과목
            </span>
          </div>
          <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
            <span>총 신청 학점</span>
            <span className="font-bold text-zinc-900 dark:text-white text-sm">
              {totalCredits}학점
            </span>
          </div>
          <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-700/80 flex items-center justify-between">
            <span className="font-bold text-zinc-900 dark:text-white text-sm">
              총 예상 수강가격
            </span>
            <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
              {totalPrice.toLocaleString()}원
            </span>
          </div>
        </div>

        {/* 대상 과목 목록 (간략 보기) */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            신청 과목 목록
          </span>
          <div className="max-h-40 overflow-y-auto rounded-2xl border border-zinc-100 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
            {cartItems.map((item) => (
              <div key={item.id} className="p-2.5 flex items-center justify-between">
                <span className="font-medium text-zinc-800 dark:text-zinc-200 truncate pr-2">
                  {item.courses?.교과목명}
                </span>
                <span className="text-zinc-400 shrink-0 font-mono text-[11px]">
                  {item.courses?.학점 || 3}학점 /{" "}
                  {item.courses?.수강가격
                    ? `${item.courses.수강가격.toLocaleString()}원`
                    : "무료"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 주의 안내 */}
        <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40 text-[11px] text-amber-800 dark:text-amber-300">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>
            주문 확정 시 장바구니의 과목들은 모두 비워지며, 주문 내역으로 영구 보관됩니다.
          </span>
        </div>

        {/* 하단 액션 버튼 */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-40"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60 active:scale-95"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>신청 처리 중...</span>
              </>
            ) : (
              <>
                <span>확정 (신청하기)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
