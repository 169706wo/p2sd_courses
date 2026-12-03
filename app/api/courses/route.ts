import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category"); // 이수구분
  const subcategory = searchParams.get("subcategory"); // 이수영역
  const searchType = searchParams.get("searchType") || "courseName"; // 'courseName' | 'professor'
  const keyword = searchParams.get("keyword")?.trim(); // 검색 키워드
  const page = parseInt(searchParams.get("page") || "1", 10);
  const pageSize = parseInt(searchParams.get("pageSize") || "24", 10); // 4개씩 6줄 = 24개

  const supabase = createAdminClient();
  let query = supabase.from("courses").select("*", { count: "exact" });

  // 1. 이수구분 필터
  if (category && category !== "all" && category !== "전체") {
    query = query.eq("이수구분", category);
  }

  // 2. 이수영역 필터
  if (subcategory && subcategory !== "all" && subcategory !== "전체") {
    query = query.eq("이수영역", subcategory);
  }

  // 3. 키워드 검색 필터 (교과목명 또는 담당교수 일부 일치 ilike)
  if (keyword) {
    if (searchType === "professor") {
      query = query.ilike("담당교수", `%${keyword}%`);
    } else {
      query = query.ilike("교과목명", `%${keyword}%`);
    }
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  query = query.order("순번", { ascending: true }).range(from, to);

  const { data, count, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    data: data || [],
    totalCount: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  });
}
