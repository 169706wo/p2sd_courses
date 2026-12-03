import { createAdminClient } from "@/lib/supabase/admin";
import CourseHomeClient from "@/components/CourseHomeClient";
import { Course } from "@/types/course";

// 배열을 무작위로 섞는 헬퍼 함수
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default async function Home() {
  const supabase = createAdminClient();

  // 1. 기초교양 가져오기
  const { data: basicData } = await supabase
    .from("courses")
    .select("*")
    .eq("이수구분", "기초교양");

  // 2. 핵심교양 가져오기
  const { data: coreData } = await supabase
    .from("courses")
    .select("*")
    .eq("이수구분", "핵심교양");

  // 3. 심화교양 가져오기
  const { data: advData } = await supabase
    .from("courses")
    .select("*")
    .eq("이수구분", "심화교양");

  // 무작위로 섞은 후 메인 화면용 각각 8개(4개씩 2줄) 추출
  const basicCourses: Course[] = shuffleArray((basicData as Course[]) || []).slice(0, 8);
  const coreCourses: Course[] = shuffleArray((coreData as Course[]) || []).slice(0, 8);
  const advCourses: Course[] = shuffleArray((advData as Course[]) || []).slice(0, 8);

  return (
    <CourseHomeClient
      basicCourses={basicCourses}
      coreCourses={coreCourses}
      advCourses={advCourses}
    />
  );
}
