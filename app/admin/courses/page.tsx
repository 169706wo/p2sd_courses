"use client";

import { useEffect, useState, useCallback } from "react";
import { Course } from "@/types/course";
import AdminCourseModal from "@/components/AdminCourseModal";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertTriangle,
  BookOpen,
} from "lucide-react";

interface AdminCourseRow extends Course {
  cart_count: number;
}

const PAGE_SIZE = 20;

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<AdminCourseRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // 검색 및 정렬 상태
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [sortBy, setSortBy] = useState<"순번" | "이수구분" | "이수영역">("순번");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // 추가/수정 모달 상태
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // 삭제 확인 모달 상태
  const [deletingCourse, setDeletingCourse] = useState<AdminCourseRow | null>(null);
  const [deleteRefs, setDeleteRefs] = useState<{ cartRefCount: number; orderRefCount: number } | null>(null);
  const [isCheckingRefs, setIsCheckingRefs] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCourses = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(PAGE_SIZE),
        sortBy,
        sortOrder,
      });
      if (keyword) params.set("keyword", keyword);

      const res = await fetch(`/api/admin/courses?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok) {
        setCourses(data.data || []);
        setTotalCount(data.totalCount || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error("Failed to fetch admin courses:", err);
    } finally {
      setIsLoading(false);
    }
  }, [page, sortBy, sortOrder, keyword]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setKeyword(keywordInput.trim());
  };

  const handleSort = (col: "이수구분" | "이수영역") => {
    setPage(1);
    if (sortBy === col) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortOrder("asc");
    }
  };

  const handleOpenAdd = () => {
    setEditingCourse(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (course: AdminCourseRow) => {
    setEditingCourse(course);
    setIsFormOpen(true);
  };

  const handleOpenDelete = async (course: AdminCourseRow) => {
    setDeletingCourse(course);
    setDeleteRefs(null);
    setIsCheckingRefs(true);
    try {
      const res = await fetch(`/api/admin/courses?id=${course.순번}&checkOnly=true`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        setDeleteRefs({
          cartRefCount: data.cartRefCount || 0,
          orderRefCount: data.orderRefCount || 0,
        });
      }
    } catch (err) {
      console.error("Failed to check course refs:", err);
    } finally {
      setIsCheckingRefs(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCourse || isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/courses?id=${deletingCourse.순번}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        alert("삭제 중 오류가 발생했습니다: " + (data.error || ""));
        return;
      }
      setDeletingCourse(null);
      setDeleteRefs(null);
      await fetchCourses();
    } catch (err) {
      console.error("Delete course exception:", err);
      alert("교과목 삭제 중 오류가 발생했습니다.");
    } finally {
      setIsDeleting(false);
    }
  };

  // 페이지 번호 계산 (최대 5개 표시)
  const renderPageButtons = () => {
    const buttons = [];
    const maxVisible = 5;
    let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
    const endPage = Math.min(totalPages, startPage + maxVisible - 1);
    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <button
          key={i}
          type="button"
          onClick={() => setPage(i)}
          className={`w-8 h-8 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            page === i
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
    <div className="flex flex-col gap-5">
      {/* 상단 컨트롤 바: 타이틀, 검색, 교과목 추가 */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shadow-sm">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <span>교과목 관리</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-semibold">
                총 {totalCount.toLocaleString()}개
              </span>
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              교과목 조회, 추가, 수정 및 삭제를 관리합니다.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              placeholder="교과목명 또는 교수명 검색"
              className="w-full sm:w-60 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100 text-xs pl-9 pr-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700/80 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
            />
          </form>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer active:scale-95 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>교과목 추가</span>
          </button>
        </div>
      </div>

      {/* 교과목 테이블 */}
      <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 text-zinc-500 dark:text-zinc-400 font-semibold">
                <th className="py-3.5 px-4">교과목명</th>
                <th className="py-3.5 px-3">담당교수</th>
                <th className="py-3.5 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort("이수구분")}
                    className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>이수구분</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort("이수영역")}
                    className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>이수영역</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-3 text-center">학점</th>
                <th className="py-3.5 px-3 text-right">수강가격</th>
                <th className="py-3.5 px-3 text-center">정원</th>
                <th className="py-3.5 px-3 text-center">수강인원</th>
                <th className="py-3.5 px-4 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-20 text-center text-zinc-400">
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>교과목 목록을 불러오는 중입니다...</span>
                    </div>
                  </td>
                </tr>
              ) : courses.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-20 text-center text-zinc-400">
                    표시할 교과목이 없습니다.
                  </td>
                </tr>
              ) : (
                courses.map((course) => (
                  <tr
                    key={course.순번}
                    className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100 max-w-[220px] truncate" title={course.교과목명}>
                      {course.교과목명}
                    </td>
                    <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300">
                      {course.담당교수 || "-"}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium">
                        {course.이수구분}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400">
                      {course.이수영역 || "-"}
                    </td>
                    <td className="py-3 px-3 text-center font-medium text-zinc-700 dark:text-zinc-300">
                      {course.학점 ?? "-"}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-zinc-800 dark:text-zinc-200">
                      {course.수강가격 != null ? `${course.수강가격.toLocaleString()}원` : "-"}
                    </td>
                    <td className="py-3 px-3 text-center text-zinc-600 dark:text-zinc-300">
                      {course.정원 ?? "-"}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          course.cart_count > 0
                            ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                            : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500"
                        }`}
                      >
                        {course.cart_count}명
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(course)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>수정</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenDelete(course)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200/80 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>삭제</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* 하단 페이지네이션 (20개씩 탐색) */}
        {totalPages > 1 && (
          <div className="px-5 py-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-4">
            <span className="text-[11px] text-zinc-400">
              페이지 {page} / {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="w-8 h-8 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 disabled:opacity-40 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {renderPageButtons()}
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="w-8 h-8 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 disabled:opacity-40 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 교과목 추가/수정 모달 */}
      <AdminCourseModal
        isOpen={isFormOpen}
        course={editingCourse}
        onClose={() => setIsFormOpen(false)}
        onSaved={fetchCourses}
      />

      {/* 교과목 삭제 확인 모달 */}
      {deletingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="absolute inset-0"
            onClick={() => !isDeleting && setDeletingCourse(null)}
          />
          <div className="relative w-full max-w-sm bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-6 z-10 animate-in zoom-in-95 duration-200 flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                교과목을 삭제하시겠습니까?
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                <strong className="text-zinc-800 dark:text-zinc-200">
                  {deletingCourse.교과목명}
                </strong>{" "}
                (#{deletingCourse.순번})
              </p>
            </div>

            {isCheckingRefs ? (
              <div className="w-full py-2 flex items-center justify-center gap-2 text-xs text-zinc-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>참조 데이터 확인 중...</span>
              </div>
            ) : (
              deleteRefs &&
              (deleteRefs.cartRefCount > 0 || deleteRefs.orderRefCount > 0) && (
                <div className="w-full p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-left text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                  <strong className="block mb-0.5">주의: 참조 중인 데이터가 있습니다</strong>
                  {deleteRefs.cartRefCount > 0 && (
                    <div>• 장바구니(cart_items): {deleteRefs.cartRefCount}건 (삭제 시 함께 제거됨)</div>
                  )}
                  {deleteRefs.orderRefCount > 0 && (
                    <div>• 주문내역(order_items): {deleteRefs.orderRefCount}건 (참조 ID가 비워짐)</div>
                  )}
                </div>
              )
            )}

            <div className="flex items-center gap-2 w-full pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingCourse(null)}
                className="flex-1 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                disabled={isDeleting || isCheckingRefs}
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>삭제 중...</span>
                  </>
                ) : (
                  <span>삭제 확정</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
