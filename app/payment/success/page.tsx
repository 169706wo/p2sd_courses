"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart } from "@/context/CartContext";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
  ShoppingCart,
} from "lucide-react";

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshCart } = useCart();

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [orderNumber, setOrderNumber] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const hasCalledRef = useRef(false);

  useEffect(() => {
    if (hasCalledRef.current) return;
    hasCalledRef.current = true;

    const paymentKey = searchParams.get("paymentKey");
    const orderId = searchParams.get("orderId");
    const amount = searchParams.get("amount");

    if (!paymentKey || !orderId || !amount) {
      setStatus("error");
      setErrorMessage("결제 승인에 필요한 정보가 누락되었습니다.");
      return;
    }

    const confirmPayment = async () => {
      try {
        const res = await fetch("/api/payments/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentKey,
            orderId,
            amount: Number(amount),
          }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          setStatus("error");
          setErrorMessage(data.message || "결제 승인 처리 중 오류가 발생했습니다.");
          return;
        }

        // 장바구니 상태 즉시 갱신 (상단 배지 0 반영)
        await refreshCart();
        setOrderNumber(data.orderNumber || orderId);
        setStatus("success");

        // 2초 후 자동으로 /orders 이동
        setTimeout(() => {
          router.replace("/orders");
        }, 2000);
      } catch (err) {
        console.error("Confirm payment request failed:", err);
        setStatus("error");
        setErrorMessage("서버와 통신하는 중 오류가 발생했습니다.");
      }
    };

    confirmPayment();
  }, [searchParams, refreshCart, router]);

  return (
    <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-8 text-center flex flex-col items-center gap-5">
        {status === "loading" && (
          <>
            <div className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-emerald-500">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-zinc-900 dark:text-white">
                결제 승인 중
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                결제를 확인하고 수강신청을 완료하는 중입니다...
              </p>
            </div>
          </>
        )}

        {status === "success" && (
          <>
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
                결제 및 수강신청이 완료되었습니다
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                주문번호:{" "}
                <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
                  {orderNumber}
                </span>
              </p>
              <p className="text-[11px] text-zinc-400 mt-1">
                잠시 후 주문내역 페이지로 자동 이동합니다...
              </p>
            </div>

            <Link
              href="/orders"
              className="w-full py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95"
            >
              <span>주문내역 확인하기</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div className="w-16 h-16 rounded-3xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <XCircle className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
                결제 승인에 실패했습니다
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                {errorMessage}
              </p>
            </div>

            <Link
              href="/cart"
              className="w-full py-3 px-4 rounded-2xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>장바구니로 돌아가기</span>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#09090b] flex items-center justify-center text-zinc-400">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
