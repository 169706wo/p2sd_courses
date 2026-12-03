"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle, ShoppingCart, Home, Loader2 } from "lucide-react";

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code") || "PAYMENT_FAILED";
  const message =
    searchParams.get("message") || "결제가 취소되었거나 진행 중 오류가 발생했습니다.";

  return (
    <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-8 text-center flex flex-col items-center gap-5">
        <div className="w-16 h-16 rounded-3xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
          <XCircle className="w-8 h-8" />
        </div>

        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
            결제가 완료되지 않았습니다
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
            {message}
          </p>
          <p className="text-[11px] font-mono text-zinc-400 mt-1">
            오류 코드: {code}
          </p>
        </div>

        <div className="w-full rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 p-3.5 text-xs text-zinc-500 dark:text-zinc-400">
          장바구니에 담아두신 교과목은 삭제되지 않고 그대로 유지됩니다.
        </div>

        <div className="flex items-center gap-2.5 w-full pt-1">
          <Link
            href="/cart"
            className="flex-1 py-3 px-4 rounded-2xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>장바구니로 돌아가기</span>
          </Link>
          <Link
            href="/"
            className="flex-1 py-3 px-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>메인으로 가기</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentFailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#09090b] flex items-center justify-center text-zinc-400">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      }
    >
      <PaymentFailContent />
    </Suspense>
  );
}
