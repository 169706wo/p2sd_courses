"use client";

import { useState } from "react";
import { Course } from "@/types/course";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CategoryNav from "@/components/CategoryNav";
import CourseSearchBar, { SearchParams } from "@/components/CourseSearchBar";
import CourseSectionGrids from "@/components/CourseSectionGrids";
import CategoryListView from "@/components/CategoryListView";
import LoginModal from "@/components/LoginModal";
import UserProfilePopover from "@/components/UserProfilePopover";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { LogIn, UserCircle2, ShoppingCart, ShoppingBag } from "lucide-react";

interface CourseHomeClientProps {
  basicCourses: Course[];
  coreCourses: Course[];
  advCourses: Course[];
}

export default function CourseHomeClient({
  basicCourses,
  coreCourses,
  advCourses,
}: CourseHomeClientProps) {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { itemCount } = useCart();

  // 현재 뷰 상태: null이면 추천 메인 화면, 설정되면 목록/검색 뷰
  const [activeView, setActiveView] = useState<{
    category?: string;
    subcategory?: string;
    searchType?: "courseName" | "professor";
    keyword?: string;
  } | null>(null);

  // 로그인 모달 상태
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // 비로그인 사용자용 로그인 유도 핸들러
  const handleRequireAuth = () => {
    setIsLoginModalOpen(true);
  };

  // 검색창 검색 실행 핸들러
  const handleSearch = (params: SearchParams) => {
    if (params.keyword || params.category !== "all" || params.subcategory !== "all") {
      setActiveView({
        category: params.category !== "all" ? params.category : undefined,
        subcategory: params.subcategory !== "all" ? params.subcategory : undefined,
        searchType: params.searchType,
        keyword: params.keyword,
      });
    } else {
      setActiveView(null);
    }
  };

  // 좌측 사이드바 카테고리 클릭 핸들러
  const handleSelectCategory = (category: string, subcategory?: string) => {
    if (category === "전체") {
      setActiveView(null);
    } else {
      setActiveView({
        category,
        subcategory: subcategory || undefined,
        keyword: "",
      });
    }
  };

  const handleBackToHome = () => {
    setActiveView(null);
  };

  return (
    <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 flex flex-col lg:flex-row p-4 sm:p-6 gap-6 font-sans">
      {/* 좌측 플로팅 다크 사이드바 메뉴 (design_ref1.jpg) */}
      <div className="shrink-0 w-full lg:w-64">
        <CategoryNav
          selectedParent={activeView?.category || "전체"}
          selectedChild={activeView?.subcategory || ""}
          onSelectCategory={handleSelectCategory}
        />
      </div>

      {/* 우측 메인 영역 */}
      <main className="flex-1 flex flex-col gap-5 sm:gap-6 min-w-0">
        {/* 상단 헤더 유틸리티 바: 우측 상단 장바구니 링크(배지 포함) & 로그인 / 프로필 팝오버 */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>2026학년도 교양 교과목 수강편람</span>
          </div>

          {/* 오른쪽 상단 액션 그룹 (주문내역 & 장바구니 링크 & 로그인/프로필) */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* 주문내역 링크 버튼 (로그인 시 /orders 이동, 비로그인 시 로그인 모달) */}
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  setIsLoginModalOpen(true);
                } else {
                  router.push("/orders");
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-800 text-xs font-semibold shadow-sm transition-all cursor-pointer active:scale-95 group"
              title="수강신청 주문내역 보기"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white transition-colors" />
              <span>주문내역</span>
            </button>

            {/* 장바구니 링크 버튼 & 실시간 개수 배지 (/cart 이동) */}
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-800 text-xs font-semibold shadow-sm transition-all cursor-pointer active:scale-95 group relative"
              title="내 수강 장바구니 보기"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white transition-colors" />
              <span>장바구니</span>

              {/* 실시간 담긴 과목 수 배지 */}
              {user && itemCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-emerald-600 rounded-full shadow-sm animate-in zoom-in-75 duration-150">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* 로그인 상태에 따른 렌더링 */}
            <div>
              {!isLoading && user ? (
                <UserProfilePopover />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-800 text-xs font-semibold shadow-sm transition-all cursor-pointer active:scale-95"
                >
                  <UserCircle2 className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                  <span>로그인</span>
                  <LogIn className="w-3.5 h-3.5 text-zinc-400" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 상단 검색창 컴포넌트 */}
        <CourseSearchBar
          onSearch={handleSearch}
          onReset={handleBackToHome}
          initialValues={{
            category: activeView?.category || "all",
            subcategory: activeView?.subcategory || "all",
            searchType: activeView?.searchType || "courseName",
            keyword: activeView?.keyword || "",
          }}
        />

        {/* 조건부 렌더링: 검색/전체 목록 뷰 vs 추천 메인 화면 */}
        {activeView ? (
          <CategoryListView
            category={activeView.category}
            subcategory={activeView.subcategory}
            searchType={activeView.searchType}
            keyword={activeView.keyword}
            onBackToHome={handleBackToHome}
            onRequireAuth={handleRequireAuth}
          />
        ) : (
          <CourseSectionGrids
            basicCourses={basicCourses}
            coreCourses={coreCourses}
            advCourses={advCourses}
            onSelectCategoryView={(cat, sub) => handleSelectCategory(cat, sub)}
            onRequireAuth={handleRequireAuth}
          />
        )}
      </main>

      {/* 로그인 팝업 모달 */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
    </div>
  );
}
