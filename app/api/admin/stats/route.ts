import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createAdminClient();

    // 한국 시간(KST, UTC+9) 기준 오늘 시작 / 이번 달 시작 계산
    const now = new Date();
    const kstNow = new Date(now.getTime() + 9 * 60 * 60 * 1000);
    const yyyy = kstNow.getUTCFullYear();
    const mm = String(kstNow.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(kstNow.getUTCDate()).padStart(2, "0");

    const startOfTodayKst = `${yyyy}-${mm}-${dd}T00:00:00+09:00`;
    const startOfMonthKst = `${yyyy}-${mm}-01T00:00:00+09:00`;

    // 1. 전체 교과목 수
    const { count: totalCourses, error: coursesError } = await supabase
      .from("courses")
      .select("*", { count: "exact", head: true });

    if (coursesError) throw coursesError;

    // 2. 전체 회원 수
    const { count: totalUsers, error: usersError } = await supabase
      .from("users")
      .select("*", { count: "exact", head: true });

    if (usersError) throw usersError;

    // 3. 오늘 수강신청 건수 (오늘 날짜 기준 orders count)
    const { count: todayOrders, error: todayOrdersError } = await supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .gte("created_at", startOfTodayKst);

    if (todayOrdersError) throw todayOrdersError;

    // 4. 이번 달 총 매출 (이번 달 orders의 total_amount 합계, 취소 제외)
    const { data: monthOrders, error: monthOrdersError } = await supabase
      .from("orders")
      .select("total_amount, status")
      .gte("created_at", startOfMonthKst);

    if (monthOrdersError) throw monthOrdersError;

    const monthlyRevenue = (monthOrders || []).reduce((sum, row) => {
      if (row.status === "cancelled") return sum;
      return sum + Number(row.total_amount || 0);
    }, 0);

    return NextResponse.json({
      totalCourses: totalCourses ?? 0,
      totalUsers: totalUsers ?? 0,
      todayOrders: todayOrders ?? 0,
      monthlyRevenue,
    });
  } catch (err) {
    console.error("Admin stats API error:", err);
    return NextResponse.json(
      { error: "통계 데이터를 불러오는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
