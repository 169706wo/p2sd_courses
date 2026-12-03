"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { ShieldCheck, LogOut, Home, Loader2, LayoutDashboard, BookOpen, ShoppingBag, Users, BarChart3 } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const auth = sessionStorage.getItem("adminAuth");
    if (auth === "true") {
      setIsAuthorized(true);
    } else {
      router.replace("/");
    }
    setIsChecking(false);
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem("adminAuth");
    router.replace("/");
  };

  if (isChecking) {
    return (
      <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#09090b] flex flex-col items-center justify-center gap-3 text-zinc-400">
        <Loader2 className="w-7 h-7 animate-spin text-zinc-500" />
        <span className="text-xs">관리자 권한을 확인하는 중입니다...</span>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        {/* 관리자 상단 헤더 (인디고 포인트 적용) */}
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-3xl bg-[#18181b] text-zinc-100 border border-indigo-500/30 shadow-lg">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight flex items-center gap-1.5">
                <span>INU 관리자</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 font-semibold">
                  ADMIN
                </span>
              </span>
              <span className="text-[10px] text-zinc-400">Admin Console</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                pathname === "/admin"
                  ? "bg-indigo-600 text-white font-semibold shadow-sm"
                  : "bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200"
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>대시보드</span>
            </Link>
            <Link
              href="/admin/courses"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                pathname === "/admin/courses"
                  ? "bg-indigo-600 text-white font-semibold shadow-sm"
                  : "bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>교과목 관리</span>
            </Link>
            <Link
              href="/admin/orders"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                pathname === "/admin/orders"
                  ? "bg-indigo-600 text-white font-semibold shadow-sm"
                  : "bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>주문 관리</span>
            </Link>
            <Link
              href="/admin/users"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                pathname === "/admin/users"
                  ? "bg-indigo-600 text-white font-semibold shadow-sm"
                  : "bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>회원 관리</span>
            </Link>
            <Link
              href="/admin/stats"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                pathname === "/admin/stats"
                  ? "bg-indigo-600 text-white font-semibold shadow-sm"
                  : "bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>정산/매출</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>메인</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>로그아웃</span>
            </button>
          </div>
        </header>

        {/* 관리자 하위 페이지 컨텐츠 */}
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
