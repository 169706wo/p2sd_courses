"use client";

import { Fragment, useEffect, useState, useCallback } from "react";
import {
  ShoppingBag,
  Search,
  Download,
  ChevronDown,
  ChevronUp,
  Loader2,
  RotateCcw,
} from "lucide-react";

interface AdminOrderItem {
  id: string;
  course_name: string;
  professor: string | null;
  credits: number;
  price: number;
}

interface AdminOrderRow {
  id: string;
  order_number: string;
  applicant_name: string;
  applicant_email: string;
  total_courses: number;
  total_credits: number;
  total_amount: number;
  status: "completed" | "cancelled";
  created_at: string;
  order_items: AdminOrderItem[];
}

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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    order: AdminOrderRow;
    newStatus: "completed" | "cancelled";
  } | null>(null);

  // 필터 상태
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "cancelled">("all");
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      if (keyword) params.set("keyword", keyword);

      const res = await fetch(`/api/admin/orders?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok) {
        setOrders(data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch admin orders:", err);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, startDate, endDate, keyword]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setKeyword(keywordInput.trim());
  };

  const handleResetFilters = () => {
    setStartDate("");
    setEndDate("");
    setStatusFilter("all");
    setKeywordInput("");
    setKeyword("");
  };

  const handleStatusChange = async (
    orderId: string,
    newStatus: "completed" | "cancelled"
  ) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status: newStatus }),
      });
      if (!res.ok) {
        const data = await res.json();
        alert("상태 변경 중 오류가 발생했습니다: " + (data.error || ""));
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (err) {
      console.error("Status update error:", err);
      alert("상태 변경 중 오류가 발생했습니다.");
    } finally {
      setUpdatingId(null);
    }
  };

  // CSV(엑셀) 다운로드
  const handleDownloadCsv = () => {
    if (orders.length === 0) {
      alert("다운로드할 주문 내역이 없습니다.");
      return;
    }

    const headers = [
      "주문번호",
      "신청자명",
      "이메일",
      "신청일시",
      "총 과목수",
      "총 학점",
      "총 금액",
      "상태",
    ];

    const escapeCsv = (val: string | number) => {
      const str = String(val ?? "");
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = orders.map((o) => [
      escapeCsv(o.order_number),
      escapeCsv(o.applicant_name),
      escapeCsv(o.applicant_email),
      escapeCsv(formatKstDateTime(o.created_at)),
      escapeCsv(o.total_courses),
      escapeCsv(o.total_credits),
      escapeCsv(o.total_amount),
      escapeCsv(o.status === "completed" ? "완료" : "취소"),
    ]);

    const csvContent =
      "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    link.href = url;
    link.setAttribute("download", `inu_orders_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 상단 타이틀 & 엑셀 다운로드 */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <span>전체 수강신청 내역</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-semibold">
                  {orders.length}건
                </span>
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                전체 회원의 수강신청 주문 내역을 조회하고 상태를 관리합니다.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>엑셀 다운로드</span>
          </button>
        </div>

        {/* 필터 바: 기간(시작일~종료일), 상태, 신청자명 검색 */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100 text-xs px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700/80 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
            />
            <span className="text-zinc-400">~</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100 text-xs px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700/80 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "completed" | "cancelled")
            }
            className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100 text-xs font-medium px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700/80 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400 cursor-pointer"
          >
            <option value="all">상태 전체</option>
            <option value="completed">완료 (completed)</option>
            <option value="cancelled">취소 (cancelled)</option>
          </select>

          <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              placeholder="신청자명 검색 (Enter)"
              className="w-full bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100 text-xs pl-8 pr-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700/80 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
            />
          </form>

          {(startDate || endDate || statusFilter !== "all" || keyword) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>초기화</span>
            </button>
          )}
        </div>
      </div>

      {/* 전체 주문 목록 테이블 */}
      <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 text-zinc-500 dark:text-zinc-400 font-semibold">
                <th className="py-3.5 px-4 w-8" />
                <th className="py-3.5 px-3">주문번호</th>
                <th className="py-3.5 px-3">신청자명</th>
                <th className="py-3.5 px-3">신청일시</th>
                <th className="py-3.5 px-3 text-center">총 학점</th>
                <th className="py-3.5 px-3 text-right">총 금액</th>
                <th className="py-3.5 px-4 text-right">상태 변경</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-20 text-center text-zinc-400">
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>주문 내역을 불러오는 중입니다...</span>
                    </div>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-20 text-center text-zinc-400">
                    조회된 수강신청 내역이 없습니다.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const isExpanded = expandedOrderId === order.id;
                  return (
                    <Fragment key={order.id}>
                      <tr
                        onClick={() =>
                          setExpandedOrderId((prev) => (prev === order.id ? null : order.id))
                        }
                        className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 pl-4 pr-1 text-zinc-400">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </td>
                        <td
                          className="py-3.5 px-3 font-mono font-bold text-zinc-900 dark:text-zinc-100"
                          title={order.order_number}
                        >
                          {order.order_number.slice(0, 8)}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {order.applicant_name}
                          </div>
                          {order.applicant_email && (
                            <div className="text-[10px] text-zinc-400">
                              {order.applicant_email}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-zinc-600 dark:text-zinc-300 font-mono">
                          {formatKstDateTime(order.created_at)}
                        </td>
                        <td className="py-3.5 px-3 text-center font-semibold text-zinc-800 dark:text-zinc-200">
                          {order.total_credits}학점
                        </td>
                        <td className="py-3.5 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                          {order.total_amount.toLocaleString()}원
                        </td>
                        <td
                          className="py-3.5 px-4 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) => {
                              const nextStatus = e.target.value as "completed" | "cancelled";
                              if (nextStatus !== order.status) {
                                setPendingStatusChange({ order, newStatus: nextStatus });
                              }
                            }}
                            className={`text-[11px] font-bold px-2.5 py-1.5 rounded-xl border focus:outline-none cursor-pointer disabled:opacity-50 ${
                              order.status === "completed"
                                ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                                : "bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400"
                            }`}
                          >
                            <option value="completed">완료 (completed)</option>
                            <option value="cancelled">취소 (cancelled)</option>
                          </select>
                        </td>
                      </tr>

                      {/* 펼쳐진 주문 상세 과목 목록 */}
                      {isExpanded && (
                        <tr className="bg-zinc-50/70 dark:bg-zinc-950/50">
                          <td colSpan={7} className="px-6 py-4">
                            <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-2">
                              신청 과목 상세 ({order.order_items?.length || 0}과목 · 전체 주문번호:{" "}
                              <span className="font-mono text-zinc-700 dark:text-zinc-300">
                                {order.order_number}
                              </span>
                              )
                            </div>
                            <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-zinc-100 dark:divide-zinc-800">
                              {order.order_items?.map((item) => (
                                <div
                                  key={item.id}
                                  className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                                      {item.course_name}
                                    </span>
                                    <span className="text-zinc-400 text-[11px] shrink-0">
                                      교수: {item.professor || "미지정"}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-4 shrink-0 text-[11px]">
                                    <span className="text-zinc-500 dark:text-zinc-400">
                                      {item.credits}학점
                                    </span>
                                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                                      {item.price.toLocaleString()}원
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 주문 상태 변경 확인 모달 */}
      {pendingStatusChange && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="absolute inset-0"
            onClick={() => !updatingId && setPendingStatusChange(null)}
          />
          <div className="relative w-full max-w-sm bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-6 z-10 animate-in zoom-in-95 duration-200 text-center flex flex-col gap-4">
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                주문 상태를 변경하시겠습니까?
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                주문번호:{" "}
                <strong className="font-mono text-zinc-800 dark:text-zinc-200">
                  {pendingStatusChange.order.order_number}
                </strong>
                <br />
                상태를{" "}
                <strong className="text-indigo-600 dark:text-indigo-400">
                  {pendingStatusChange.newStatus === "completed" ? "완료(completed)" : "취소(cancelled)"}
                </strong>
                (으)로 변경합니다.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                disabled={Boolean(updatingId)}
                onClick={() => setPendingStatusChange(null)}
                className="flex-1 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                disabled={Boolean(updatingId)}
                onClick={async () => {
                  await handleStatusChange(
                    pendingStatusChange.order.id,
                    pendingStatusChange.newStatus
                  );
                  setPendingStatusChange(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {updatingId ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>변경 중...</span>
                  </>
                ) : (
                  <span>변경 확정</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
