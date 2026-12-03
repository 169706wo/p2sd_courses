"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Users,
  Search,
  Loader2,
  X,
  Calendar,
  CheckCircle2,
  XCircle,
  ShoppingBag,
} from "lucide-react";

interface UserOrderItem {
  id: string;
  course_name: string;
  professor: string | null;
  credits: number;
  price: number;
}

interface UserOrder {
  id: string;
  order_number: string;
  total_courses: number;
  total_credits: number;
  total_amount: number;
  status: "completed" | "cancelled";
  created_at: string;
  order_items: UserOrderItem[];
}

interface AdminUserRow {
  id: string;
  display_name: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
  order_count: number;
  total_spent: number;
  orders: UserOrder[];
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

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUserRow | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (keyword) params.set("keyword", keyword);

      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch admin users:", err);
    } finally {
      setIsLoading(false);
    }
  }, [keyword]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setKeyword(keywordInput.trim());
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 상단 타이틀 & 검색 바 */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shadow-sm">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <span>회원 관리</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-semibold">
                총 {users.length}명
              </span>
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              가입 회원의 수강신청 통계 및 상세 내역을 확인합니다.
            </p>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            placeholder="이름 또는 이메일 검색"
            className="w-full sm:w-64 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100 text-xs pl-9 pr-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700/80 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
          />
        </form>
      </div>

      {/* 전체 회원 목록 테이블 */}
      <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 text-zinc-500 dark:text-zinc-400 font-semibold">
                <th className="py-3.5 px-5">이름</th>
                <th className="py-3.5 px-4">이메일</th>
                <th className="py-3.5 px-4">가입일시</th>
                <th className="py-3.5 px-4 text-center">수강신청 횟수</th>
                <th className="py-3.5 px-5 text-right">총 결제금액</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-20 text-center text-zinc-400">
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>회원 목록을 불러오는 중입니다...</span>
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-20 text-center text-zinc-400">
                    조회된 회원이 없습니다.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => setSelectedUser(u)}
                    className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5 font-semibold text-zinc-900 dark:text-zinc-100">
                      {u.display_name}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-300">
                      {u.email || "-"}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-500 dark:text-zinc-400 font-mono">
                      {formatKstDateTime(u.created_at)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold text-[11px]">
                        {u.order_count}회
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      {u.total_spent.toLocaleString()}원
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 회원 상세 수강신청 내역 모달 */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="absolute inset-0"
            onClick={() => setSelectedUser(null)}
          />
          <div className="relative w-full max-w-2xl max-h-[85vh] bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden z-10 animate-in zoom-in-95 duration-200 font-sans">
            {/* 모달 헤더 */}
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/50">
              <div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                  {selectedUser.display_name} 님의 수강신청 내역
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {selectedUser.email} · 총 {selectedUser.order_count}회 신청 · 총{" "}
                  {selectedUser.total_spent.toLocaleString()}원
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-500 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 모달 본문 */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {selectedUser.orders.length === 0 ? (
                <div className="py-16 text-center flex flex-col items-center gap-2 text-zinc-400">
                  <ShoppingBag className="w-8 h-8 opacity-40" />
                  <span className="text-xs">수강신청 내역이 없습니다.</span>
                </div>
              ) : (
                selectedUser.orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-zinc-50/40 dark:bg-zinc-950/40"
                  >
                    <div className="px-4 py-3 border-b border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-zinc-900 dark:text-white">
                          {order.order_number}
                        </span>
                        <span className="text-zinc-400 flex items-center gap-1 text-[11px]">
                          <Calendar className="w-3 h-3" />
                          {formatKstDateTime(order.created_at)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {order.status === "completed" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            완료
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 text-[10px] font-bold">
                            <XCircle className="w-3 h-3" />
                            취소
                          </span>
                        )}
                        <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                          {order.total_amount.toLocaleString()}원
                        </span>
                      </div>
                    </div>

                    <div className="divide-y divide-zinc-200/60 dark:divide-zinc-800/80 bg-white dark:bg-zinc-900">
                      {order.order_items?.map((item) => (
                        <div
                          key={item.id}
                          className="px-4 py-2.5 flex items-center justify-between text-xs"
                        >
                          <div className="min-w-0 pr-3">
                            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                              {item.course_name}
                            </span>
                            <span className="text-zinc-400 text-[11px] ml-2">
                              ({item.professor || "미지정"} · {item.credits}학점)
                            </span>
                          </div>
                          <span className="font-semibold text-zinc-700 dark:text-zinc-300 shrink-0">
                            {item.price.toLocaleString()}원
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* 모달 푸터 */}
            <div className="px-6 py-3.5 border-t border-zinc-200 dark:border-zinc-800 flex justify-end bg-zinc-50/50 dark:bg-zinc-900/50">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
