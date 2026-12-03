"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Users,
  ShoppingBag,
  CreditCard,
  Clock,
  RefreshCw,
  Loader2,
} from "lucide-react";

interface AdminStats {
  totalCourses: number;
  totalUsers: number;
  todayOrders: number;
  monthlyRevenue: number;
}

const LAST_ACCESS_KEY = "adminLastAccess";

function formatKstDateTime(isoString: string): string {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(new Date(isoString));

  const get = (type: string) => parts.find((p) => p.type === type)?.value || "00";
  return `${get("year")}.${get("month")}.${get("day")} ${get("hour")}:${get("minute")}:${get("second")}`;
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastAccess, setLastAccess] = useState<string | null>(null);
  const hasRecordedAccessRef = useRef(false);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch admin stats");
      const data: AdminStats = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Failed to load admin stats:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // 이전 접속 시간 불러오기 + 현재 접속 시간 저장 (StrictMode 중복 덮어쓰기 방지)
  useEffect(() => {
    if (!hasRecordedAccessRef.current) {
      hasRecordedAccessRef.current = true;
      const previous = localStorage.getItem(LAST_ACCESS_KEY);
      setLastAccess(previous ? formatKstDateTime(previous) : "최초 접속");
      localStorage.setItem(LAST_ACCESS_KEY, new Date().toISOString());
    }
    fetchStats();
  }, []);

  const summaryCards = [
    {
      label: "전체 교과목 수",
      value: stats ? `${stats.totalCourses.toLocaleString()}과목` : "-",
      icon: BookOpen,
      accent: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    },
    {
      label: "전체 회원 수",
      value: stats ? `${stats.totalUsers.toLocaleString()}명` : "-",
      icon: Users,
      accent: "text-violet-400 bg-violet-500/10 border-violet-500/20",
    },
    {
      label: "오늘 수강신청 건수",
      value: stats ? `${stats.todayOrders.toLocaleString()}건` : "-",
      icon: ShoppingBag,
      accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
    {
      label: "이번 달 총 매출",
      value: stats ? `${stats.monthlyRevenue.toLocaleString()}원` : "-",
      icon: CreditCard,
      accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* 대시보드 헤더 & 마지막 접속 시간 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            관리자 대시보드
          </h1>
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
            <span>마지막 접속 시간:</span>
            <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-200">
              {lastAccess ?? "확인 중..."}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchStats}
          disabled={isLoading}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>새로고침</span>
        </button>
      </div>

      {/* 주요 현황 요약 카드 4개 */}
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
                {isLoading && !stats ? (
                  <Loader2 className="w-5 h-5 animate-spin text-zinc-400" />
                ) : (
                  card.value
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
