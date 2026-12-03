"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadTossPayments } from "@tosspayments/tosspayments-sdk";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Course } from "@/types/course";
import CourseDetailModal from "@/components/CourseDetailModal";
import LoginModal from "@/components/LoginModal";
import UserProfilePopover from "@/components/UserProfilePopover";
import {
  ShoppingCart,
  ArrowLeft,
  Trash2,
  Clock,
  ExternalLink,
  BookOpen,
  Award,
  CreditCard,
  Layers,
  LogIn,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  Loader2,
} from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const {
    cartItems,
    itemCount,
    isLoading: isCartLoading,
    removeFromCart,
    clearCart,
  } = useCart();

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  // 총 학점 및 총 수강가격 계산
  const totalCredits = cartItems.reduce((acc, item) => {
    return acc + (item.courses?.학점 || 0);
  }, 0);

  const totalPrice = cartItems.reduce((acc, item) => {
    return acc + (item.courses?.수강가격 || 0);
  }, 0);

  const handleOpenDetail = (course: Course) => {
    setSelectedCourse(course);
    setIsDetailModalOpen(true);
  };

  const handleClearAll = async () => {
    if (!confirm("장바구니의 모든 과목을 비우시겠습니까?")) return;
    setIsClearing(true);
    try {
      await clearCart();
    } finally {
      setIsClearing(false);
    }
  };

  // 토스페이먼츠 SDK v2 결제창 요청 핸들러
  const handlePayment = async () => {
    if (!user || cartItems.length === 0 || totalPrice <= 0 || isPaying) return;

    const clientKey = (process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || "").trim();
    if (!clientKey) {
      alert("토스페이먼츠 클라이언트 키가 설정되지 않았습니다. (.env.local 확인)");
      return;
    }

    setIsPaying(true);
    try {
      const tossPayments = await loadTossPayments(clientKey);
      const payment = tossPayments.payment({ customerKey: user.id });

      // 고유 주문번호 생성: INU-YYYYMMDD-랜덤6자리
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      const dd = String(now.getDate()).padStart(2, "0");
      const random6 = Math.floor(100000 + Math.random() * 900000).toString();
      const orderId = `INU-${yyyy}${mm}${dd}-${random6}`;

      const firstCourseName = cartItems[0]?.courses?.교과목명 || "교양 교과목";
      const orderName =
        cartItems.length === 1
          ? firstCourseName
          : `${firstCourseName} 외 ${cartItems.length - 1}건`;

      const customerName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split("@")[0] ||
        "학생";

      await payment.requestPayment({
        method: "CARD",
        amount: {
          currency: "KRW",
          value: totalPrice,
        },
        orderId,
        orderName,
        successUrl: `${window.location.origin}/payment/success`,
        failUrl: `${window.location.origin}/payment/fail`,
        customerEmail: user.email || undefined,
        customerName,
      });
    } catch (err: unknown) {
      // 사용자가 결제창을 직접 닫은 경우(USER_CANCEL)는 조용히 복구
      const errorObj = err as { code?: string; message?: string };
      if (errorObj?.code !== "USER_CANCEL") {
        console.error("Toss payment request error:", err);
        alert(errorObj?.message || "결제창을 여는 중 오류가 발생했습니다.");
      }
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 sm:gap-8">
        {/* 상단 헤더 네비게이션 */}
        <header className="flex items-center justify-between px-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-800 text-xs font-semibold shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>메인으로 돌아가기</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  setIsLoginModalOpen(true);
                } else {
                  router.push("/orders");
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-800 text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>주문내역</span>
            </button>
            {user ? (
              <UserProfilePopover />
            ) : (
              <button
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-800 text-xs font-semibold shadow-sm transition-all cursor-pointer active:scale-95"
              >
                <LogIn className="w-3.5 h-3.5 text-zinc-400" />
                <span>로그인</span>
              </button>
            )}
          </div>
        </header>

        {/* 1. 비로그인 상태 UI */}
        {!isAuthLoading && !user ? (
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-8 sm:p-12 text-center shadow-sm flex flex-col items-center justify-center max-w-lg mx-auto my-12">
            <div className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 mb-4 shadow-inner">
              <ShoppingCart className="w-8 h-8 text-zinc-400" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">
              로그인이 필요한 서비스입니다
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs leading-relaxed mb-6">
              수강 장바구니에 담긴 과목을 확인하고 결제하시려면 Google 계정으로 로그인해 주세요.
            </p>
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="py-3 px-6 rounded-2xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs sm:text-sm font-semibold shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Google 계정으로 로그인</span>
            </button>
          </div>
        ) : (
          <>
            {/* 페이지 타이틀 & 액션 바 */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shadow-sm">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <span>수강 장바구니</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold">
                      {itemCount}과목
                    </span>
                  </h1>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    예비 수강신청을 위해 담아둔 교과목 내역입니다.
                  </p>
                </div>
              </div>

              {itemCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={isClearing}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200/60 dark:border-rose-900/40 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>전체 비우기</span>
                </button>
              )}
            </div>

            {/* 2. 장바구니가 비어있는 경우 (Empty State) */}
            {!isCartLoading && cartItems.length === 0 ? (
              <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-12 text-center shadow-sm flex flex-col items-center justify-center my-6">
                <div className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mb-4">
                  <ShoppingCart className="w-8 h-8 opacity-40" />
                </div>
                <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200 mb-1">
                  장바구니가 비어 있습니다
                </h3>
                <p className="text-xs text-zinc-400 mb-6 max-w-sm">
                  교양 교과목 목록에서 관심 있는 과목의 &apos;장바구니 담기&apos; 버튼을 눌러 추가해 보세요.
                </p>
                <Link
                  href="/"
                  className="py-2.5 px-5 rounded-2xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold shadow-sm transition-all active:scale-95 inline-flex items-center gap-2"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>교과목 둘러보기</span>
                </Link>
              </div>
            ) : (
              /* 3. 과목 리스트 + 우측 요약 정보 레이아웃 */
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* 좌측: 과목 리스트 (2열 차지) */}
                <div className="lg:col-span-2 flex flex-col gap-3.5">
                  {cartItems.map((item) => {
                    const course = item.courses;
                    if (!course) return null;

                    const rawSchedule = course["시간표(교시)"] || "";
                    const displaySchedule = rawSchedule
                      ? rawSchedule.replace(/^\[[^:]*:/, "").replace(/\]$/, "").trim()
                      : "시간 미정";

                    return (
                      <div
                        key={item.id}
                        className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 p-5 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                              {course.이수구분}
                            </span>
                            {course.이수영역 && (
                              <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                                {course.이수영역}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleOpenDetail(course)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors ml-auto sm:ml-2 cursor-pointer"
                            >
                              <span>자세히</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </div>

                          <h3
                            onClick={() => handleOpenDetail(course)}
                            className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white truncate cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                            title={course.교과목명}
                          >
                            {course.교과목명}
                          </h3>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                            <span>
                              교수:{" "}
                              <strong className="text-zinc-700 dark:text-zinc-200">
                                {course.담당교수 || "미지정"}
                              </strong>
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-zinc-400 shrink-0" />
                              <span>{displaySchedule}</span>
                            </span>
                            <span>•</span>
                            <span>{course.학점 || 3}학점</span>
                            <span>•</span>
                            <span>{course.성적평가 || "상대평가"}</span>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800 shrink-0">
                          <span className="text-sm font-bold text-zinc-900 dark:text-white">
                            {course.수강가격 ? `${course.수강가격.toLocaleString()}원` : "무료"}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(course.순번)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>삭제</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 우측: 수강 신청 요약 영역 (Sticky Card) */}
                <div className="lg:col-span-1 sticky top-6">
                  <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 p-6 shadow-sm flex flex-col gap-5">
                    <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
                      <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-emerald-500" />
                        <span>수강 신청 요약</span>
                      </h2>
                      <span className="text-xs text-zinc-400">실시간 집계</span>
                    </div>

                    <div className="flex flex-col gap-3 text-xs">
                      <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                        <span className="flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-zinc-400" />
                          <span>총 담은 과목 수</span>
                        </span>
                        <span className="font-bold text-zinc-900 dark:text-white text-sm">
                          {itemCount}과목
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                        <span className="flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-zinc-400" />
                          <span>총 신청 학점</span>
                        </span>
                        <span className="font-bold text-zinc-900 dark:text-white text-sm">
                          {totalCredits}학점
                        </span>
                      </div>

                      <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                        <span className="font-bold text-zinc-900 dark:text-white text-sm">
                          총 결제금액
                        </span>
                        <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                          {totalPrice.toLocaleString()}원
                        </span>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 p-3.5 border border-zinc-100 dark:border-zinc-800 flex items-start gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>
                        토스페이먼츠 결제가 최종 승인되면 수강신청 주문내역에 자동 저장됩니다.
                      </span>
                    </div>

                    {/* 토스페이먼츠 결제하기 버튼 */}
                    <button
                      type="button"
                      disabled={cartItems.length === 0 || totalPrice <= 0 || isPaying}
                      onClick={handlePayment}
                      className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {isPaying ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>결제창 여는 중...</span>
                        </>
                      ) : (
                        <>
                          <span>결제하기</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <Link
                      href="/"
                      className="w-full py-2.5 px-4 rounded-2xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors text-center"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>과목 계속 둘러보기</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* 상세 보기 팝업 모달 */}
      <CourseDetailModal
        course={selectedCourse}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      />

      {/* 로그인 팝업 모달 */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
    </div>
  );
}
