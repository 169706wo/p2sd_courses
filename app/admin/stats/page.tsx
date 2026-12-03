"use client";

import { useEffect, useState, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  TrendingUp,
  Calendar,
  CreditCard,
  Download,
  Award,
  Loader2,
  X,
  BarChart3,
} from "lucide-react";

interface SettlementData {
  summary: {
    today: number;
    thisWeek: number;
    thisMonth: number;
    allTime: number;
  };
  monthly12: { month: string; revenue: number }[];
  categoryStats: { name: string; count: number; revenue: number }[];
  topCourses: {
    rank: number;
    course_name: string;
    professor: string;
    count: number;
    total_price: number;
  }[];
}

const PIE_COLORS = ["#10b981", "#3b82f6", "#f59e0b"];

export default function AdminStatsPage() {
  const [data, setData] = useState<SettlementData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [monthRange, setMonthRange] = useState<6 | 12>(6);

  // 정산 데이터 다운로드 모달 상태
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [dlStartDate, setDlStartDate] = useState("");
  const [dlEndDate, setDlEndDate] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

  const fetchSettlement = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/admin/settlement", { cache: "no-store" });
      if (res.ok) {
        const json: SettlementData = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Failed to fetch settlement stats:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettlement();
  }, [fetchSettlement]);

  // 선택 기간 orders + order_items CSV 다운로드
  const handleDownloadSettlementCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsDownloading(true);
    try {
      const params = new URLSearchParams({ download: "true" });
      if (dlStartDate) params.set("startDate", dlStartDate);
      if (dlEndDate) params.set("endDate", dlEndDate);

      const res = await fetch(`/api/admin/settlement?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      const orders = json.data || [];

      if (orders.length === 0) {
        alert("선택한 기간에 해당하는 정산 데이터가 없습니다.");
        return;
      }

      const headers = [
        "주문번호",
        "신청자명",
        "이메일",
        "신청일시",
        "주문상태",
        "교과목명",
        "이수구분/영역",
        "담당교수",
        "학점",
        "수강가격",
      ];

      const escapeCsv = (val: string | number | null | undefined) => {
        const str = String(val ?? "");
        if (str.includes(",") || str.includes('"') || str.includes("\n")) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const rows: string[][] = [];
      for (const order of orders) {
        const applicant =
          order.users?.full_name || order.users?.email?.split("@")[0] || "알 수 없음";
        const email = order.users?.email || "";
        const dateStr = new Date(order.created_at).toLocaleString("ko-KR", {
          timeZone: "Asia/Seoul",
        });
        const statusStr = order.status === "completed" ? "완료" : "취소";

        const items = order.order_items || [];
        if (items.length === 0) {
          rows.push([
            escapeCsv(order.order_number),
            escapeCsv(applicant),
            escapeCsv(email),
            escapeCsv(dateStr),
            escapeCsv(statusStr),
            "",
            "",
            "",
            "0",
            escapeCsv(order.total_amount),
          ]);
        } else {
          for (const item of items) {
            rows.push([
              escapeCsv(order.order_number),
              escapeCsv(applicant),
              escapeCsv(email),
              escapeCsv(dateStr),
              escapeCsv(statusStr),
              escapeCsv(item.course_name),
              escapeCsv(item.category),
              escapeCsv(item.professor),
              escapeCsv(item.credits),
              escapeCsv(item.price),
            ]);
          }
        }
      }

      const csvContent =
        "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const suffix =
        dlStartDate || dlEndDate
          ? `${dlStartDate || "start"}_${dlEndDate || "end"}`
          : "all";
      link.href = url;
      link.setAttribute("download", `inu_settlement_${suffix}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setIsDownloadModalOpen(false);
    } catch (err) {
      console.error("Settlement CSV download error:", err);
      alert("정산 데이터 다운로드 중 오류가 발생했습니다.");
    } finally {
      setIsDownloading(false);
    }
  };

  const chartData = data
    ? monthRange === 6
      ? data.monthly12.slice(-6)
      : data.monthly12
    : [];

  const summaryCards = [
    {
      label: "오늘 매출",
      value: data ? `${data.summary.today.toLocaleString()}원` : "-",
      icon: Calendar,
      accent: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    },
    {
      label: "이번 주 매출",
      value: data ? `${data.summary.thisWeek.toLocaleString()}원` : "-",
      icon: TrendingUp,
      accent: "text-violet-400 bg-violet-500/10 border-violet-500/20",
    },
    {
      label: "이번 달 매출",
      value: data ? `${data.summary.thisMonth.toLocaleString()}원` : "-",
      icon: CreditCard,
      accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
    {
      label: "전체 매출 합계",
      value: data ? `${data.summary.allTime.toLocaleString()}원` : "-",
      icon: BarChart3,
      accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
  ];

  const totalCategoryRevenue = (data?.categoryStats || []).reduce(
    (s, c) => s + c.revenue,
    0
  );

  return (
    <div className="flex flex-col gap-6">
      {/* 상단 타이틀 & 정산 데이터 다운로드 버튼 */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shadow-sm">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-zinc-900 dark:text-white">
              정산 및 매출 현황
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              기간별 매출 요약, 월별 추이, 이수구분별 비율 및 인기 교과목 TOP 10을 확인합니다.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsDownloadModalOpen(true)}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer active:scale-95"
        >
          <Download className="w-3.5 h-3.5" />
          <span>정산 데이터 다운로드</span>
        </button>
      </div>

      {/* 1. 기간별 매출 요약 카드 4개 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  {card.label}
                </span>
                <div
                  className={`w-9 h-9 rounded-2xl border flex items-center justify-center ${card.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                {isLoading && !data ? (
                  <Loader2 className="w-5 h-5 animate-spin text-zinc-400" />
                ) : (
                  card.value
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. 월별 매출 막대 차트 + 3. 이수구분별 파이 차트 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 월별 매출 막대 차트 (2열) */}
        <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                월별 매출 추이
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                최근 {monthRange}개월 기준 월별 총 매출 합계 (원)
              </p>
            </div>
            <div className="flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMonthRange(6)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  monthRange === 6
                    ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                    : "text-zinc-500"
                }`}
              >
                6개월
              </button>
              <button
                type="button"
                onClick={() => setMonthRange(12)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  monthRange === 12
                    ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                    : "text-zinc-500"
                }`}
              >
                12개월
              </button>
            </div>
          </div>

          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.25} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#a1a1aa" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#a1a1aa" }}
                  tickFormatter={(v) => `${(Number(v) / 10000).toFixed(0)}만`}
                />
                <Tooltip
                  formatter={(value) => [`${Number(value).toLocaleString()}원`, "매출"]}
                  contentStyle={{
                    backgroundColor: "#18181b",
                    borderColor: "#27272a",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#f4f4f5",
                  }}
                />
                <Bar dataKey="revenue" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 이수구분별 파이 차트 (1열) */}
        <div className="lg:col-span-1 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-6 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              이수구분별 현황
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              신청 건수 및 매출 비율
            </p>
          </div>

          <div className="w-full h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.categoryStats || []}
                  dataKey="revenue"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  {(data?.categoryStats || []).map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${Number(value).toLocaleString()}원`, "매출"]}
                  contentStyle={{
                    backgroundColor: "#18181b",
                    borderColor: "#27272a",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#f4f4f5",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col gap-2 text-xs pt-2 border-t border-zinc-100 dark:border-zinc-800">
            {(data?.categoryStats || []).map((c, idx) => {
              const pct =
                totalCategoryRevenue > 0
                  ? Math.round((c.revenue / totalCategoryRevenue) * 100)
                  : 0;
              return (
                <div key={c.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                      {c.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-zinc-900 dark:text-white">
                      {c.count}건
                    </span>
                    <span className="text-zinc-400 ml-1.5">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. 인기 교과목 TOP 10 테이블 */}
      <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-2.5">
          <Award className="w-5 h-5 text-amber-500" />
          <div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              인기 교과목 TOP 10
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              order_items 기준 신청 횟수가 가장 많은 상위 10개 교과목
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 text-zinc-500 dark:text-zinc-400 font-semibold">
                <th className="py-3.5 px-5 w-16 text-center">순위</th>
                <th className="py-3.5 px-4">교과목명</th>
                <th className="py-3.5 px-4">담당교수</th>
                <th className="py-3.5 px-4 text-center">신청 횟수</th>
                <th className="py-3.5 px-5 text-right">총 수강가격 합계</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-zinc-400">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                  </td>
                </tr>
              ) : !data || data.topCourses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-zinc-400">
                    집계된 신청 교과목 데이터가 없습니다.
                  </td>
                </tr>
              ) : (
                data.topCourses.map((c) => (
                  <tr
                    key={`${c.rank}-${c.course_name}`}
                    className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                  >
                    <td className="py-3.5 px-5 text-center font-extrabold text-zinc-900 dark:text-white">
                      {c.rank}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-zinc-900 dark:text-zinc-100">
                      {c.course_name}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-300">
                      {c.professor}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold text-[11px]">
                        {c.count}회
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      {c.total_price.toLocaleString()}원
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. 정산 데이터 다운로드 기간 선택 모달 */}
      {isDownloadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="absolute inset-0"
            onClick={() => !isDownloading && setIsDownloadModalOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-6 z-10 animate-in zoom-in-95 duration-200 font-sans">
            <button
              type="button"
              onClick={() => setIsDownloadModalOpen(false)}
              className="absolute right-4 top-4 w-7 h-7 rounded-full flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              정산 데이터 다운로드
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 mb-5">
              기간을 선택하면 해당 기간의 주문 및 과목 상세 내역을 CSV로 내려받습니다. (비워두면 전체 기간)
            </p>

            <form onSubmit={handleDownloadSettlementCsv} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                  시작일
                </label>
                <input
                  type="date"
                  value={dlStartDate}
                  onChange={(e) => setDlStartDate(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-xs px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                  종료일
                </label>
                <input
                  type="date"
                  value={dlEndDate}
                  onChange={(e) => setDlEndDate(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-xs px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={() => setIsDownloadModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isDownloading}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>생성 중...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>CSV 다운로드</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
