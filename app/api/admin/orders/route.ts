import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// GET: 전체 주문 목록 조회 (users, order_items 조인 + 기간/상태/신청자명 필터 + 최신순 정렬)
export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all";
    const startDate = searchParams.get("startDate") || "";
    const endDate = searchParams.get("endDate") || "";
    const keyword = searchParams.get("keyword")?.trim().toLowerCase() || "";

    let query = supabase
      .from("orders")
      .select(`
        id,
        user_id,
        order_number,
        total_courses,
        total_credits,
        total_amount,
        status,
        created_at,
        users:users(id, full_name, email),
        order_items:order_items(id, course_name, professor, credits, price)
      `)
      .order("created_at", { ascending: false });

    if (status === "completed" || status === "cancelled") {
      query = query.eq("status", status);
    }

    if (startDate) {
      query = query.gte("created_at", `${startDate}T00:00:00+09:00`);
    }

    if (endDate) {
      query = query.lte("created_at", `${endDate}T23:59:59+09:00`);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    type RawOrder = {
      id: string;
      user_id: string;
      order_number: string;
      total_courses: number;
      total_credits: number;
      total_amount: number;
      status: "completed" | "cancelled";
      created_at: string;
      users: { id: string; full_name: string | null; email: string | null } | null;
      order_items: {
        id: string;
        course_name: string;
        professor: string | null;
        credits: number;
        price: number;
      }[];
    };

    let orders = ((data as unknown as RawOrder[]) || []).map((row) => ({
      ...row,
      applicant_name:
        row.users?.full_name || row.users?.email?.split("@")[0] || "알 수 없음",
      applicant_email: row.users?.email || "",
    }));

    if (keyword) {
      orders = orders.filter(
        (o) =>
          o.applicant_name.toLowerCase().includes(keyword) ||
          o.applicant_email.toLowerCase().includes(keyword)
      );
    }

    return NextResponse.json({ data: orders });
  } catch (err) {
    console.error("Admin orders GET error:", err);
    return NextResponse.json(
      { error: "주문 목록 조회 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

// PATCH: 주문 상태 변경 (completed <-> cancelled)
export async function PATCH(request: NextRequest) {
  try {
    const supabase = createAdminClient();
    const body = await request.json();
    const id = String(body.id || "").trim();
    const status = body.status;

    if (!id || (status !== "completed" && status !== "cancelled")) {
      return NextResponse.json(
        { error: "유효한 주문 ID와 상태값이 필요합니다." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id)
      .select("id, status")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error("Admin orders PATCH error:", err);
    return NextResponse.json(
      { error: "주문 상태 변경 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
