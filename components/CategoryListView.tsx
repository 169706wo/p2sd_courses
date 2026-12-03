"use client";

import { useEffect, useState, useTransition } from "react";
import { Course } from "@/types/course";
import CourseCard from "@/components/CourseCard";
import CourseDetailModal from "@/components/CourseDetailModal";
import {
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  BookOpen,
  Sparkles,
  GraduationCap,
  Layers,
  Loader2,
  Search,
} from "lucide-react";

interface CategoryListViewProps {
  category?: string; // 이수구분
  subcategory?: string; // 이수영역
  searchType?: "courseName" | "professor";
  keyword?: string;
  onBackToHome: () => void;
  onRequireAuth: () => void;
}

const PAGE_SIZE = 24; // 4개씩 6줄

export default function CategoryListView({
  category,
  subcategory,
  searchType = "courseName",
  keyword = "",
  onBackToHome,
  onRequireAuth,
}: CategoryListViewProps) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    setCurrentPage(1);
  }, [category, subcategory, searchType, keyword]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);

    const params = new URLSearchParams();
    if (category && category !== "all") params.set("category", category);
    if (subcategory && subcategory !== "all") params.set("subcategory", subcategory);
    if (searchType) params.set("searchType", searchType);
    if (keyword) params.set("keyword", keyword);
    params.set("page", currentPage.toString());
    params.set("pageSize", PAGE_SIZE.toString());

    fetch(`/api/courses?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!ignore) {
          setCourses(data.data || []);
          setTotalCount(data.totalCount || 0);
          setTotalPages(data.totalPages || 1);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load courses:", err);
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [category, subcategory, searchType, keyword, currentPage]);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    startTransition(() => {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const handleOpenDetail = (course: Course) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  const getCategoryIcon = (cat?: string) => {
    switch (cat) {
      case "기초교양":
        return <BookOpen className="w-5 h-5" />;
      case "핵심교양":
        return <Sparkles className="w-5 h-5" />;
      case "심화교양":
        return <GraduationCap className="w-5 h-5" />;
      default:
        return keyword ? <Search className="w-5 h-5" /> : <Layers className="w-5 h-5" />;
    }
  };

  const renderPaginationButtons = () => {
    const buttons = [];
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`w-9 h-9 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            currentPage === i
              ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm"
              : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          }`}
        >
          {i}
        </button>
      );
    }
    return buttons;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm">
        <div className="flex items-center gap-3.5">
          <button
            onClick={onBackToHome}
            className="w-10 h-10 rounded-2xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 flex items-center justify-center text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
            title="메인으로 돌아가기"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center text-xs">
                {getCategoryIcon(category)}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white">
                {keyword ? (
                  <>
                    검색 결과: &ldquo;<span className="text-emerald-600 dark:text-emerald-400">{keyword}</span>&rdquo;
                    <span className="text-xs font-normal text-zinc-400 ml-2">
                      ({searchType === "professor" ? "담당교수" : "교과목명"})
                    </span>
                  </>
                ) : (
                  <>
                    {category || "전체"}
                    {subcategory && subcategory !== "all" ? ` › ${subcategory}` : " 전체 목록"}
                  </>
                )}
              </h2>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              총 <span className="font-bold text-zinc-800 dark:text-zinc-200">{totalCount}</span>개의 교과목이 개설되어 있습니다.
            </p>
          </div>
        </div>

        <button
          onClick={onBackToHome}
          className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
        >
          메인 추천목록 보기
        </button>
      </div>

      {/* Grid: 4개씩 6줄 (총 24개) */}
      {loading ? (
        <div className="w-full py-32 flex flex-col items-center justify-center gap-3 text-zinc-400">
          <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
          <span className="text-xs">교과목 목록을 불러오는 중입니다...</span>
        </div>
      ) : courses.length === 0 ? (
        <div className="w-full py-24 flex flex-col items-center justify-center gap-2 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-center p-8">
          <p className="text-base font-semibold text-zinc-800 dark:text-zinc-200">
            일치하는 교과목이 없습니다.
          </p>
          <p className="text-xs text-zinc-400">
            검색어의 철자나 선택한 이수구분/이수영역 조건을 다시 확인해 주세요.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {courses.map((course) => (
              <CourseCard
                key={course.순번}
                course={course}
                onDetailClick={handleOpenDetail}
                onRequireAuth={onRequireAuth}
              />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 py-6">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="w-9 h-9 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                title="이전 페이지"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5">{renderPaginationButtons()}</div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="w-9 h-9 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                title="다음 페이지"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Detail Modal */}
      <CourseDetailModal
        course={selectedCourse}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onRequireAuth={onRequireAuth}
      />
    </div>
  );
}
