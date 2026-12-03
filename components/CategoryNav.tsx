"use client";

import { COURSE_CATEGORIES } from "@/lib/constants/categories";
import {
  Menu as MenuIcon,
  ChevronDown,
  Layers,
  BookOpen,
  GraduationCap,
  Sparkles,
  Compass,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import AdminPasswordModal from "@/components/AdminPasswordModal";

interface CategoryNavProps {
  selectedParent?: string;
  selectedChild?: string;
  onSelectCategory?: (category: string, subcategory?: string) => void;
}

export default function CategoryNav({
  selectedParent = "전체",
  selectedChild = "",
  onSelectCategory,
}: CategoryNavProps) {
  // 열려있는 상위 메뉴 상태 (다중 열림 허용)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    core: true,
    basic: true,
    advanced: true,
  });
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSelect = (parent: string, child?: string) => {
    if (onSelectCategory) {
      onSelectCategory(parent, child);
    }
  };

  const handleReset = () => {
    if (onSelectCategory) {
      onSelectCategory("전체", "");
    }
  };

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case "basic":
        return <BookOpen className="w-3.5 h-3.5 text-zinc-400" />;
      case "core":
        return <Sparkles className="w-3.5 h-3.5 text-zinc-400" />;
      case "advanced":
        return <GraduationCap className="w-3.5 h-3.5 text-zinc-400" />;
      default:
        return <Layers className="w-3.5 h-3.5 text-zinc-400" />;
    }
  };

  return (
    <aside className="w-full lg:w-64 min-w-[256px] h-fit bg-[#18181b] text-zinc-200 rounded-3xl p-3 shadow-2xl border border-zinc-800/80 select-none flex flex-col gap-1.5 font-sans">
      {/* Top Header Card */}
      <div className="flex items-center justify-between px-3 py-2.5 rounded-2xl bg-zinc-900/60 border border-zinc-800/40">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold tracking-wide text-zinc-200 uppercase">
            Menu
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-zinc-400 hover:text-zinc-200 cursor-pointer transition-colors">
          <MenuIcon className="w-4 h-4" />
        </div>
      </div>

      {/* Selected Indicator Card */}
      <div className="px-3.5 py-2.5 rounded-2xl bg-zinc-900/40 border border-zinc-800/40 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-medium">
            선택된 구분
          </span>
          <span className="text-xs font-semibold text-zinc-100 mt-0.5 truncate max-w-[170px]">
            {selectedParent} {selectedChild ? `› ${selectedChild}` : ""}
          </span>
        </div>
        <div className="w-6 h-6 rounded-full border border-zinc-700/80 flex items-center justify-center bg-zinc-800/40">
          <div className="w-2 h-2 rounded-full bg-zinc-300" />
        </div>
      </div>

      {/* Categories Accordion Section */}
      <div className="flex flex-col gap-1 my-1">
        {/* 전체 보기 버튼 (메인 홈) */}
        <button
          onClick={handleReset}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
            selectedParent === "전체"
              ? "bg-zinc-800 text-white shadow-sm font-semibold"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Compass className="w-3.5 h-3.5 text-zinc-400" />
            <span>전체 교과목</span>
          </div>
          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-zinc-800 text-zinc-400 border border-zinc-700/40">
            ALL
          </span>
        </button>

        {/* 상위메뉴 (이수구분) & 하위메뉴 (이수영역) */}
        {COURSE_CATEGORIES.map((category) => {
          const isOpen = !!openSections[category.id];
          const isParentActive = selectedParent === category.name;

          return (
            <div
              key={category.id}
              className="rounded-2xl border border-zinc-800/40 bg-zinc-900/30 overflow-hidden transition-colors"
            >
              {/* 상위 메뉴 헤더 */}
              <div
                onClick={() => toggleSection(category.id)}
                className="w-full flex items-center justify-between px-3 py-2.5 cursor-pointer hover:bg-zinc-800/40 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  {getCategoryIcon(category.id)}
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-semibold text-zinc-200">
                      {category.name}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-zinc-400 font-mono">
                    {category.subcategories.length}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-zinc-200" : ""
                    }`}
                  />
                </div>
              </div>

              {/* 하위 메뉴 리스트 (이수영역) */}
              {isOpen && (
                <div className="px-2 pb-2 pt-0.5 flex flex-col gap-0.5 border-t border-zinc-800/40">
                  {/* 상위 메뉴 전체 선택 옵션 */}
                  <button
                    onClick={() => handleSelect(category.name, "")}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                      isParentActive && !selectedChild
                        ? "bg-zinc-800 text-white font-medium"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
                    }`}
                  >
                    <span>{category.name} 전체</span>
                    {isParentActive && !selectedChild && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </button>

                  {/* 세부 하위 메뉴 (이수영역 클릭 지원) */}
                  {category.subcategories.map((sub) => {
                    const isChildActive =
                      selectedParent === category.name && selectedChild === sub;

                    return (
                      <button
                        key={sub}
                        onClick={() => handleSelect(category.name, sub)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                          isChildActive
                            ? "bg-zinc-800 text-white font-medium shadow-sm"
                            : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
                        }`}
                      >
                        <span className="truncate">{sub}</span>
                        {isChildActive && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 하단 유틸리티 버튼 */}
      <div className="pt-2 border-t border-zinc-800/50 flex flex-col gap-1.5">
        <button
          onClick={handleReset}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium text-zinc-300 bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800/60 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
          <span>선택 초기화</span>
        </button>

        {/* 관리자 버튼 (작고 흐릿하게) */}
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setIsAdminModalOpen(true)}
            className="px-2 py-1 text-[11px] font-normal text-zinc-400 opacity-40 hover:opacity-80 transition-opacity cursor-pointer"
          >
            관리자
          </button>
        </div>
      </div>

      {/* 관리자 비밀번호 입력 모달 */}
      <AdminPasswordModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
      />
    </aside>
  );
}
