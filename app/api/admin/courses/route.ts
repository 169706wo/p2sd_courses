import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// GET: 교과목 목록 조회 (검색, 정렬, 20개 페이징, cart_items 기준 수강인원 포함)
export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient();
    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get("keyword")?.trim() || "";
    const sortBy = searchParams.get("sortBy") || "순번";
    const sortOrder = searchParams.get("sortOrder") === "desc" ? false : true;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const pageSize = Math.max(1, parseInt(searchParams.get("pageSize") || "20", 10));

    const allowedSortColumns = ["순번", "이수구분", "이수영역"];
    const orderColumn = allowedSortColumns.includes(sortBy) ? sortBy : "순번";

    let query = supabase.from("courses").select("*", { count: "exact" });

    if (keyword) {
      query = query.or(`교과목명.ilike.%${keyword}%,담당교수.ilike.%${keyword}%`);
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    query = query
      .order(orderColumn, { ascending: sortOrder })
      .order("순번", { ascending: true })
      .range(from, to);

    const { data: courses, count, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const courseList = courses || [];
    const courseIds = courseList.map((c) => c.순번);

    // 현재 페이지 과목들의 cart_items 기준 수강인원 집계
    const cartCountMap: Record<number, number> = {};
    if (courseIds.length > 0) {
      const { data: cartRows } = await supabase
        .from("cart_items")
        .select("course_id")
        .in("course_id", courseIds);

      for (const row of cartRows || []) {
        cartCountMap[row.course_id] = (cartCountMap[row.course_id] || 0) + 1;
      }
    }

    const enriched = courseList.map((c) => ({
      ...c,
      cart_count: cartCountMap[c.순번] || 0,
    }));

    return NextResponse.json({
      data: enriched,
      totalCount: count || 0,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil((count || 0) / pageSize)),
    });
  } catch (err) {
    console.error("Admin courses GET error:", err);
    return NextResponse.json({ error: "교과목 조회 중 오류가 발생했습니다." }, { status: 500 });
  }
}

// POST: 교과목 추가
export async function POST(request: NextRequest) {
  try {
    const supabase = createAdminClient();
    const body = await request.json();

    // 순번 자동 발급 (max(순번) + 1)
    let nextId = Number(body.순번);
    if (!Number.isFinite(nextId) || nextId <= 0) {
      const { data: maxRow } = await supabase
        .from("courses")
        .select("*")
        .order("순번", { ascending: false })
        .limit(1)
        .maybeSingle();
      nextId = Number((maxRow as { 순번?: number } | null)?.순번 || 0) + 1;
    }

    const payload = {
      순번: nextId,
      이수구분: body.이수구분 || "핵심교양",
      이수영역: body.이수영역 || null,
      학수번호: body.학수번호 || null,
      교과목명: body.교과목명 || "",
      "교과목명(영문)": body["교과목명(영문)"] || null,
      담당교수: body.담당교수 || null,
      강의실: body.강의실 || null,
      "시간표(교시)": body["시간표(교시)"] || null,
      "시간표(시간)": body["시간표(시간)"] || null,
      교시유형: body.교시유형 || null,
      수강가격: body.수강가격 !== "" && body.수강가격 != null ? Number(body.수강가격) : null,
      단가: body.단가 !== "" && body.단가 != null ? Number(body.단가) : null,
      학점: body.학점 !== "" && body.학점 != null ? Number(body.학점) : null,
      시수: body.시수 !== "" && body.시수 != null ? Number(body.시수) : null,
      이론: body.이론 !== "" && body.이론 != null ? Number(body.이론) : null,
      실습: body.실습 !== "" && body.실습 != null ? Number(body.실습) : null,
      정원: body.정원 !== "" && body.정원 != null ? Number(body.정원) : null,
      수업구분: body.수업구분 || null,
      수업유형: body.수업유형 || null,
      성적평가: body.성적평가 || null,
      원어강의: body.원어강의 || null,
    };

    const { data, error } = await supabase
      .from("courses")
      .insert(payload)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    console.error("Admin courses POST error:", err);
    return NextResponse.json({ error: "교과목 추가 중 오류가 발생했습니다." }, { status: 500 });
  }
}

// PATCH: 교과목 수정
export async function PATCH(request: NextRequest) {
  try {
    const supabase = createAdminClient();
    const body = await request.json();
    const courseId = Number(body.순번);

    if (!Number.isFinite(courseId)) {
      return NextResponse.json({ error: "유효한 순번이 필요합니다." }, { status: 400 });
    }

    const updatePayload = {
      이수구분: body.이수구분 || "핵심교양",
      이수영역: body.이수영역 || null,
      학수번호: body.학수번호 || null,
      교과목명: body.교과목명 || "",
      "교과목명(영문)": body["교과목명(영문)"] || null,
      담당교수: body.담당교수 || null,
      강의실: body.강의실 || null,
      "시간표(교시)": body["시간표(교시)"] || null,
      "시간표(시간)": body["시간표(시간)"] || null,
      교시유형: body.교시유형 || null,
      수강가격: body.수강가격 !== "" && body.수강가격 != null ? Number(body.수강가격) : null,
      단가: body.단가 !== "" && body.단가 != null ? Number(body.단가) : null,
      학점: body.학점 !== "" && body.학점 != null ? Number(body.학점) : null,
      시수: body.시수 !== "" && body.시수 != null ? Number(body.시수) : null,
      이론: body.이론 !== "" && body.이론 != null ? Number(body.이론) : null,
      실습: body.실습 !== "" && body.실습 != null ? Number(body.실습) : null,
      정원: body.정원 !== "" && body.정원 != null ? Number(body.정원) : null,
      수업구분: body.수업구분 || null,
      수업유형: body.수업유형 || null,
      성적평가: body.성적평가 || null,
      원어강의: body.원어강의 || null,
    };

    const { data, error } = await supabase
      .from("courses")
      .update(updatePayload)
      .eq("순번", courseId)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error("Admin courses PATCH error:", err);
    return NextResponse.json({ error: "교과목 수정 중 오류가 발생했습니다." }, { status: 500 });
  }
}

// DELETE: 참조 확인(?checkOnly=true) 및 교과목 삭제
export async function DELETE(request: NextRequest) {
  try {
    const supabase = createAdminClient();
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get("id");
    const checkOnly = searchParams.get("checkOnly") === "true";
    const courseId = Number(idParam);

    if (!Number.isFinite(courseId)) {
      return NextResponse.json({ error: "유효한 과목 ID가 필요합니다." }, { status: 400 });
    }

    if (checkOnly) {
      const [{ count: cartRefCount }, { count: orderRefCount }] = await Promise.all([
        supabase
          .from("cart_items")
          .select("*", { count: "exact", head: true })
          .eq("course_id", courseId),
        supabase
          .from("order_items")
          .select("*", { count: "exact", head: true })
          .eq("course_id", courseId),
      ]);

      return NextResponse.json({
        cartRefCount: cartRefCount || 0,
        orderRefCount: orderRefCount || 0,
      });
    }

    const { error } = await supabase.from("courses").delete().eq("순번", courseId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Admin courses DELETE error:", err);
    return NextResponse.json({ error: "교과목 삭제 중 오류가 발생했습니다." }, { status: 500 });
  }
}
