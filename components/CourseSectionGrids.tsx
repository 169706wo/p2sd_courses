"use client";

import { useState } from "react";
import { Course } from "@/types/course";
import CourseCard from "@/components/CourseCard";
import CourseDetailModal from "@/components/CourseDetailModal";
import { BookOpen, Sparkles, GraduationCap, Plus } from "lucide-react";

interface CourseSectionGridsProps {
  basicCourses: Course[];
  coreCourses: Course[];
  advCourses: Course[];
  onSelectCategoryView: (category: string, subcategory?: string) => void;
  onRequireAuth: () => void;
}

export default function CourseSectionGrids({
  basicCourses,
  coreCourses,
  advCourses,
  onSelectCategoryView,
  onRequireAuth,
}: CourseSectionGridsProps) {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenDetail = (course: Course) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      {/* 1. 학문의 기초 (기초교양) 섹션 */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shadow-sm">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
                  학문의 기초 (기초교양)
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectCategoryView("기초교양")}
                  className="w-5 h-5 rounded-full bg-zinc-200/80 hover:bg-zinc-900 hover:text-white dark:bg-zinc-800 dark:hover:bg-white dark:hover:text-zinc-900 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-colors cursor-pointer"
                  title="기초교양 전체 목록 보기"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                대학 수학 및 전공 학습을 위한 기본 필수 교과목
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectCategoryView("기초교양")}
            className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-200/70 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>전체보기</span>
            <Plus className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {basicCourses.map((course) => (
            <CourseCard
              key={course.순번}
              course={course}
              onDetailClick={handleOpenDetail}
              onRequireAuth={onRequireAuth}
            />
          ))}
        </div>
      </section>

      {/* 2. 핵심교양 섹션 */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
                  핵심교양
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectCategoryView("핵심교양")}
                  className="w-5 h-5 rounded-full bg-zinc-200/80 hover:bg-zinc-900 hover:text-white dark:bg-zinc-800 dark:hover:bg-white dark:hover:text-zinc-900 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-colors cursor-pointer"
                  title="핵심교양 전체 목록 보기"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                융합적 사고와 소양을 기르는 핵심 교과목 (INU세미나, 인문, 사회 등)
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectCategoryView("핵심교양")}
            className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-200/70 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>전체보기</span>
            <Plus className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {coreCourses.map((course) => (
            <CourseCard
              key={course.순번}
              course={course}
              onDetailClick={handleOpenDetail}
              onRequireAuth={onRequireAuth}
            />
          ))}
        </div>
      </section>

      {/* 3. 심화교양 섹션 */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shadow-sm">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
                  심화교양
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectCategoryView("심화교양")}
                  className="w-5 h-5 rounded-full bg-zinc-200/80 hover:bg-zinc-900 hover:text-white dark:bg-zinc-800 dark:hover:bg-white dark:hover:text-zinc-900 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-colors cursor-pointer"
                  title="심화교양 전체 목록 보기"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                전공 외 영역의 폭넓은 지식 함양을 위한 심화 교과목
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectCategoryView("심화교양")}
            className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-200/70 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>전체보기</span>
            <Plus className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {advCourses.map((course) => (
            <CourseCard
              key={course.순번}
              course={course}
              onDetailClick={handleOpenDetail}
              onRequireAuth={onRequireAuth}
            />
          ))}
        </div>
      </section>

      {/* 상세 보기 팝업 모달 */}
      <CourseDetailModal
        course={selectedCourse}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onRequireAuth={onRequireAuth}
      />
    </>
  );
}
