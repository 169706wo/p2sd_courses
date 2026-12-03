"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { X, Lock, ArrowRight } from "lucide-react";

const ADMIN_PASSWORD = "rhkrgothf";

interface AdminPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminPasswordModal({
  isOpen,
  onClose,
}: AdminPasswordModalProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
      setPassword("");
      setError(null);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setError(null);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("adminAuth", "true");
      }
      onClose();
      router.push("/admin");
    } else {
      setError("비밀번호가 올바르지 않습니다.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-xs bg-[#18181b] text-zinc-100 rounded-3xl shadow-2xl border border-zinc-800 p-6 z-10 animate-in zoom-in-95 duration-200 font-sans">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 w-7 h-7 rounded-full flex items-center justify-center bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <div className="flex flex-col items-center text-center mb-5">
          <div className="w-10 h-10 rounded-2xl bg-zinc-800 border border-zinc-700/80 flex items-center justify-center mb-3 text-zinc-300">
            <Lock className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold tracking-tight text-zinc-100">
            관리자 인증
          </h2>
          <p className="text-[11px] text-zinc-400 mt-1">
            관리자 비밀번호를 입력하세요.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="비밀번호 입력"
              autoFocus
              className={`w-full bg-zinc-900 text-zinc-100 text-xs px-3.5 py-2.5 rounded-xl border placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-colors ${
                error
                  ? "border-rose-500/80 focus:ring-rose-500/50"
                  : "border-zinc-700/80 focus:ring-zinc-500"
              }`}
            />
            {error && (
              <p className="text-[11px] text-rose-400 font-medium px-1">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-zinc-800 text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 transition-colors cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>확인</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
