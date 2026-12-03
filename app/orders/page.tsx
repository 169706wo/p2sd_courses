"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/lib/supabase/client";
import { Order, OrderItem } from "@/types/order";
import { Course } from "@/types/course";
import CourseDetailModal from "@/components/CourseDetailModal";
import UserProfilePopover from "@/components/UserProfilePopover";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Calendar,
  Clock,
  ExternalLink,
  BookOpen,
  ShoppingBag,
  ShoppingCart,
  AlertTriangle,
  Loader2,
  Trash2,
} from "lucide-react";

type FilterTab = "all" | "completed" | "cancelled";

function formatKstDateTime(isoString: string): string {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(isoString));

  const get = (type: string) => parts.find((p) => p.type === type)?.value || "00";
  return `${get("year")}.${get("month")}.${get("day")} ${get("hour")}:${get("minute")}`;
}

export default function OrdersPage() {
  const router = useRouter();
  const pathname = usePathname();
  const isOrdersPage = pathname === "/orders";
  const { user, isLoading: isAuthLoading } = useAuth();
  const { itemCount } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  // 상세 모달 상태
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // 취소 확인 모달 상태
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  // 삭제 확인 모달 상태
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // 토스트 알림 상태
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const supabase = createClient();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  // 비로그인 직접 접근 시 메인 페이지로 리다이렉트
  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.replace("/");
    }
  }, [isAuthLoading, user, router]);

  // 주문 목록 조회
  useEffect(() => {
    if (isAuthLoading || !user) return;

    const fetchOrders = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from("orders")
          .select(`
            *,
            order_items:order_items(*)
          `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Fetch orders error:", error);
          return;
        }

        setOrders((data as unknown as Order[]) || []);
      } catch (err) {
        console.error("Orders exception:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, [isAuthLoading, user, supabase]);

  // 인증 확인 중 로딩 표시 (새로고침 시 튕김 방지)
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#09090b] flex flex-col items-center justify-center gap-3 text-zinc-400">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
        <span className="text-xs">로그인 상태를 확인하는 중입니다...</span>
      </div>
    );
  }

  // 비로그인 상태면 리다이렉트 처리 중이므로 빈 화면 반환
  if (!user) {
    return null;
  }

  // 탭 필터링
  const filteredOrders = orders.filter((order) => {
    if (activeTab === "all") return true;
    return order.status === activeTab;
  });

  // 과목 상세 보기 (course_id로 public.courses 조회)
  const handleOpenCourseDetail = async (item: OrderItem) => {
    if (!item.course_id) {
      alert("해당 교과목의 상세 식별 정보가 없습니다.");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("순번", item.course_id)
        .single();

      if (error || !data) {
        setSelectedCourse({
          순번: item.course_id,
          교과목명: item.course_name,
          이수구분: item.category || "교양",
          담당교수: item.professor || undefined,
          "시간표(교시)": item.schedule || undefined,
          학점: item.credits,
          수강가격: item.price,
        } as Course);
      } else {
        setSelectedCourse(data as Course);
      }
      setIsDetailModalOpen(true);
    } catch (err) {
      console.error("Course detail error:", err);
    }
  };

  // 주문 취소 확정 핸들러
  const handleConfirmCancel = async () => {
    if (!orderToCancel || !user || isCancelling) return;
    setIsCancelling(true);

    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: "cancelled" })
        .eq("id", orderToCancel.id)
        .eq("user_id", user.id);

      if (error) {
        console.error("Cancel order error:", error);
        alert("주문 취소 처리 중 오류가 발생했습니다: " + error.message);
        return;
      }

      const cancelledNumber = orderToCancel.order_number;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderToCancel.id ? { ...o, status: "cancelled" } : o))
      );
      setOrderToCancel(null);
      showToast(`주문(${cancelledNumber})이 취소되었습니다.`);
    } catch (err) {
      console.error("Cancel exception:", err);
      alert("주문 취소 중 예외가 발생했습니다.");
    } finally {
      setIsCancelling(false);
    }
  };

  // 주문내역 영구 삭제 핸들러 (orders 삭제 시 ON DELETE CASCADE로 order_items도 함께 삭제)
  const handleConfirmDelete = async () => {
    if (!orderToDelete || !user || isDeleting) return;
    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from("orders")
        .delete()
        .eq("id", orderToDelete.id)
        .eq("user_id", user.id);

      if (error) {
        console.error("Delete order error:", error);
        alert("주문내역 삭제 중 오류가 발생했습니다: " + error.message);
        return;
      }

      const deletedNumber = orderToDelete.order_number;
      setOrders((prev) => prev.filter((o) => o.id !== orderToDelete.id));
      setOrderToDelete(null);
      showToast(`주문내역(${deletedNumber})이 삭제되었습니다.`);
    } catch (err) {
      console.error("Delete exception:", err);
      alert("주문내역 삭제 중 예외가 발생했습니다.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-5xl mx-auto flex flex-col gap-6 sm:gap-8">
        {/* 상단 네비게이션 헤더 (/cart와 동일한 구성) */}
        <header className="flex items-center justify-between px-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-800 text-xs font-semibold shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>메인으로 돌아가기</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/orders"
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold shadow-sm transition-all ${
                isOrdersPage
                  ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100"
                  : "bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200/80 dark:border-zinc-800"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>주문내역</span>
            </Link>
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-800 text-xs font-semibold shadow-sm transition-all"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>장바구니</span>
              {itemCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-emerald-600 rounded-full shadow-sm">
                  {itemCount}
                </span>
              )}
            </Link>
            <UserProfilePopover />
          </div>
        </header>

        {/* 타이틀 및 상태별 탭 필터 영역 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <span>주문내역</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold">
                  {filteredOrders.length}건
                </span>
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                확정된 교양 교과목 수강신청 주문 내역 및 상세 스냅샷입니다.
              </p>
            </div>
          </div>

          {/* 상태별 탭 필터 */}
          <div className="flex items-center p-1 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/60 self-start sm:self-auto text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === "all"
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm font-bold"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              전체 ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("completed")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === "completed"
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm font-bold"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              신청완료 ({orders.filter((o) => o.status === "completed").length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("cancelled")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === "cancelled"
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm font-bold"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              취소됨 ({orders.filter((o) => o.status === "cancelled").length})
            </button>
          </div>
        </div>

        {/* 주문 내역 목록 */}
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-zinc-400">
            <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
            <span className="text-xs">주문 내역을 불러오는 중입니다...</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-12 text-center shadow-sm flex flex-col items-center justify-center my-6">
            <div className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mb-4">
              <ShoppingBag className="w-8 h-8 opacity-40" />
            </div>
            <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200 mb-1">
              {activeTab === "all"
                ? "완료된 수강신청 주문이 없습니다"
                : `${activeTab === "completed" ? "신청완료" : "취소된"} 주문 내역이 없습니다`}
            </h3>
            <p className="text-xs text-zinc-400 mb-6 max-w-sm">
              장바구니에 교과목을 담고 수강 신청을 진행하시면 주문 내역이 여기에 보관됩니다.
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
          <div className="flex flex-col gap-5">
            {filteredOrders.map((order) => {
              const dateStr = formatKstDateTime(order.created_at);
              const isCompleted = order.status === "completed";

              return (
                <div
                  key={order.id}
                  onClick={() => {
                    const firstItem = order.order_items?.[0];
                    if (firstItem) handleOpenCourseDetail(firstItem);
                  }}
                  className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col cursor-pointer"
                >
                  {/* 1) 상단 영역: 주문번호, 주문일시(KST), 상태 배지 */}
                  <div className="p-5 sm:p-6 border-b border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-50/50 dark:bg-zinc-900/50">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-400 font-medium">주문번호</span>
                        <span className="text-sm font-mono font-bold text-zinc-900 dark:text-white">
                          {order.order_number}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{dateStr}</span>
                      </div>
                    </div>

                    {/* 상태 배지 */}
                    <div>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>신청완료</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-400">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>취소됨</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 2) 중간 영역: 과목 리스트 */}
                  <div className="p-4 sm:p-6 divide-y divide-zinc-100 dark:divide-zinc-800 flex flex-col">
                    {order.order_items?.map((item) => (
                      <div
                        key={item.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenCourseDetail(item);
                        }}
                        className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs group cursor-pointer hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 rounded-xl px-2 -mx-2 transition-colors"
                      >
                        <div className="flex flex-col gap-1.5 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            {item.category && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                                {item.category}
                              </span>
                            )}
                            <h4
                              onClick={() => handleOpenCourseDetail(item)}
                              className="text-sm font-bold text-zinc-900 dark:text-white truncate cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                              title="클릭하여 교과목 상세 정보 보기"
                            >
                              {item.course_name}
                            </h4>
                            <button
                              type="button"
                              onClick={() => handleOpenCourseDetail(item)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                            >
                              <span>자세히</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-zinc-500 dark:text-zinc-400 text-[11px]">
                            <span>
                              교수:{" "}
                              <strong className="text-zinc-700 dark:text-zinc-200">
                                {item.professor || "미지정"}
                              </strong>
                            </span>
                            {item.schedule && (
                              <>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-zinc-400" />
                                  <span>
                                    {item.schedule.replace(/^\[[^:]*:/, "").replace(/\]$/, "").trim()}
                                  </span>
                                </span>
                              </>
                            )}
                            <span>•</span>
                            <span>{item.credits}학점</span>
                          </div>
                        </div>

                        <div className="font-bold text-zinc-900 dark:text-white shrink-0 self-end sm:self-auto text-sm">
                          {item.price ? `${item.price.toLocaleString()}원` : "무료"}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 3) 하단 영역: 요약 정보 및 주문 취소 버튼 */}
                  <div className="p-4 sm:p-5 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <div>
                        <span className="text-zinc-400 text-[11px]">총 과목 / 학점:</span>{" "}
                        <strong className="text-zinc-800 dark:text-zinc-200 font-bold">
                          {order.total_courses}과목 ({order.total_credits}학점)
                        </strong>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[11px]">총 수강가격:</span>{" "}
                        <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
                          {order.total_amount.toLocaleString()}원
                        </strong>
                      </div>
                    </div>

                    {/* 하단 우측 액션 버튼: 주문 취소(신청완료 시) + 주문내역 삭제 */}
                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      {isCompleted && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOrderToCancel(order);
                          }}
                          className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/50 transition-colors cursor-pointer active:scale-95"
                        >
                          주문 취소
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOrderToDelete(order);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700/60 transition-colors cursor-pointer active:scale-95"
                        title="주문내역 삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>삭제</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 취소 완료 토스트 알림 */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 주문 취소 확인 모달 */}
      {orderToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="absolute inset-0"
            onClick={() => {
              if (!isCancelling) setOrderToCancel(null);
            }}
          />
          <div className="relative w-full max-w-sm bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-6 z-10 animate-in zoom-in-95 duration-200 flex flex-col gap-4 text-center items-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-inner">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                수강신청 주문을 취소하시겠습니까?
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                주문번호:{" "}
                <strong className="font-mono text-zinc-700 dark:text-zinc-300">
                  {orderToCancel.order_number}
                </strong>
                <br />
                취소된 주문은 다시 복구할 수 없습니다.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 w-full pt-2">
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => setOrderToCancel(null)}
                className="flex-1 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-40"
              >
                닫기
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleConfirmCancel}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isCancelling ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>취소 처리 중...</span>
                  </>
                ) : (
                  <span>주문 취소 확정</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 주문내역 삭제 확인 모달 */}
      {orderToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="absolute inset-0"
            onClick={() => {
              if (!isDeleting) setOrderToDelete(null);
            }}
          />
          <div className="relative w-full max-w-sm bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-6 z-10 animate-in zoom-in-95 duration-200 flex flex-col gap-4 text-center items-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-inner">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                주문내역을 삭제하시겠습니까?
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                주문번호:{" "}
                <strong className="font-mono text-zinc-700 dark:text-zinc-300">
                  {orderToDelete.order_number}
                </strong>
                <br />
                삭제된 주문내역과 상세 과목 기록은 복구할 수 없습니다.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 w-full pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setOrderToDelete(null)}
                className="flex-1 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-40"
              >
                닫기
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>삭제 중...</span>
                  </>
                ) : (
                  <span>삭제 확정</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 과목 상세 팝업 모달 (장바구니 담기 버튼 숨김) */}
      <CourseDetailModal
        course={selectedCourse}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        hideCartAction={true}
      />
    </div>
  );
}
