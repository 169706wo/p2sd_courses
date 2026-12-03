"use client";

import LoginModal from "@/components/LoginModal";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function AuthPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#09090b] flex flex-col items-center justify-center p-4">
      {/* 뒤로가기 버튼 */}
      <Link
        href="/"
        className="fixed top-6 left-6 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 shadow-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>메인 페이지로 돌아가기</span>
      </Link>

      {/* Auth 단독 페이지에서도 동일한 모달 팝업 형태로 디자인 렌더링 */}
      <LoginModal isOpen={true} onClose={() => router.push("/")} />
    </div>
  );
}
