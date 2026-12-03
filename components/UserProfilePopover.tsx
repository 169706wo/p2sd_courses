"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { LogOut, User as UserIcon, CheckCircle2, ShoppingBag } from "lucide-react";

export default function UserProfilePopover() {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // 외부 클릭 시 팝오버 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) return null;

  const metadata = user.user_metadata || {};
  const avatarUrl = metadata.avatar_url || metadata.picture;
  const fullName = metadata.full_name || metadata.name || user.email?.split("@")[0] || "사용자";
  const email = user.email || "";

  return (
    <div
      ref={popoverRef}
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      {/* 사용자 아바타 프로필 트리거 버튼 */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 p-1 pl-2 pr-3 rounded-full bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-800 shadow-sm transition-all cursor-pointer group"
      >
        <div className="relative w-7 h-7 rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center shrink-0 border border-zinc-300 dark:border-zinc-600">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={fullName}
              fill
              className="object-cover"
              sizes="28px"
            />
          ) : (
            <UserIcon className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
          )}
        </div>
        <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate max-w-[100px]">
          {fullName}
        </span>
      </button>

      {/* 호버 / 클릭 시 노출되는 팝오버 메뉴 */}
      {isOpen && (
        <div className="absolute right-0 top-full pt-2 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="w-64 p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col gap-2">
            {/* 유저 요약 정보 */}
            <div className="px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-700 shrink-0 border border-zinc-300 dark:border-zinc-600">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={fullName}
                    fill
                    className="object-cover"
                    sizes="40px"
                  />
                ) : (
                  <UserIcon className="w-5 h-5 text-zinc-600 dark:text-zinc-300 m-auto mt-2.5" />
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                  {fullName}
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                  {email}
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium mt-0.5">
                  <CheckCircle2 className="w-3 h-3" />
                  Google 인증됨
                </span>
              </div>
            </div>

            {/* 구분선 */}
            <div className="h-px bg-zinc-100 dark:bg-zinc-800 my-0.5" />

            {/* 주문내역 바로가기 링크 */}
            <Link
              href="/orders"
              onClick={() => setIsOpen(false)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-zinc-400" />
              <span>주문내역</span>
            </Link>

            {/* Signout 버튼 */}
            <button
              type="button"
              onClick={signOut}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <LogOut className="w-4 h-4" />
                <span>Sign out (로그아웃)</span>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
