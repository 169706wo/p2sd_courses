"use client";

import { useState } from "react";
import { COURSE_CATEGORIES } from "@/lib/constants/categories";
import { Search, ChevronDown, Filter, RotateCcw } from "lucide-react";

export interface SearchParams {
  category: string;
  subcategory: string;
  searchType: "courseName" | "professor";
  keyword: string;
}

interface CourseSearchBarProps {
  onSearch?: (params: SearchParams) => void;
  onReset?: () => void;
  initialValues?: Partial<SearchParams>;
}

export default function CourseSearchBar({
  onSearch,
  onReset,
  initialValues,
}: CourseSearchBarProps) {
  const [selectedParent, setSelectedParent] = useState<string>(initialValues?.category || "all");
  const [selectedChild, setSelectedChild] = useState<string>(initialValues?.subcategory || "all");
  const [searchType, setSearchType] = useState<"courseName" | "professor">(
    initialValues?.searchType || "courseName"
  );
  const [keyword, setKeyword] = useState<string>(initialValues?.keyword || "");

  const currentCategory = COURSE_CATEGORIES.find((c) => c.name === selectedParent);
  const subcategories = currentCategory ? currentCategory.subcategories : [];

  const handleTriggerSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (onSearch) {
      onSearch({
        category: selectedParent,
        subcategory: selectedChild,
        searchType,
        keyword: keyword.trim(),
      });
    }
  };

  const handleResetSearch = () => {
    setSelectedParent("all");
    setSelectedChild("all");
    setSearchType("courseName");
    setKeyword("");
    if (onReset) onReset();
  };

  return (
    <form
      onSubmit={handleTriggerSearch}
      className="w-full bg-white dark:bg-zinc-900 rounded-3xl p-4 sm:p-5 border border-zinc-200/80 dark:border-zinc-800 shadow-sm transition-all"
    >
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5 sm:gap-3">
        {/* 1. 이수구분 선택 셀렉트 */}
        <div className="relative min-w-[130px]">
          <select
            value={selectedParent}
            onChange={(e) => {
              setSelectedParent(e.target.value);
              setSelectedChild("all");
            }}
            className="w-full appearance-none bg-zinc-50 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 text-xs font-semibold px-3 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400 cursor-pointer pr-8 transition-colors"
          >
            <option value="all">이수구분 전체</option>
            {COURSE_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* 2. 이수영역 선택 셀렉트 */}
        <div className="relative min-w-[145px]">
          <select
            value={selectedChild}
            onChange={(e) => setSelectedChild(e.target.value)}
            disabled={selectedParent === "all"}
            className="w-full appearance-none bg-zinc-50 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 text-xs font-semibold px-3 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed pr-8 transition-colors"
          >
            <option value="all">이수영역 전체</option>
            {subcategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* 3. 검색 조건 옵션: 교과목명 vs 담당교수 */}
        <div className="relative min-w-[110px]">
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value as "courseName" | "professor")}
            className="w-full appearance-none bg-zinc-50 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 text-xs font-semibold px-3 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400 cursor-pointer pr-8 transition-colors"
          >
            <option value="courseName">교과목명</option>
            <option value="professor">담당교수</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* 4. 검색어 입력창 */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={
              searchType === "professor"
                ? "담당교수명을 입력하세요 (예: 윤영규, 김...)"
                : "교과목명을 입력하세요 (예: 미학의이해, 파이썬...)"
            }
            className="w-full bg-zinc-50 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-100 text-xs sm:text-sm pl-11 pr-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400 transition-colors"
          />
        </div>

        {/* 5. 버튼 그룹: 검색 & 초기화 */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="submit"
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>검색</span>
          </button>

          {(keyword || selectedParent !== "all" || selectedChild !== "all") && (
            <button
              type="button"
              onClick={handleResetSearch}
              className="p-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="검색 조건 초기화"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
