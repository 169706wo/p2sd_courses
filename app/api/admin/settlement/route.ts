import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

interface RawOrderItem {
  id: string;
  order_id: string;
  course_id: number | null;
  course_name: string;
  category: string | null;
  professor: string | null;
  credits: number;
  price: number;
}

interface RawOrder {
  id: string;
  order_number: string;
  total_courses: number;
  total_credits: number;
  total_amount: number;
  status: "completed" | "cancelled";
  created_at: string;
  users: { full_name: string | null; email: string | null } | null;
  order_items: RawOrderItem[];
}

function toKstDate(iso: string): Date {
  return new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000);
}

function classifyCategory(raw: string | null): "학문의 기초" | "핵심교양" | "심화교양" {
  const s = raw || "";
  if (s.includes("기초") || s.includes("학문의기초")) return "학문의 기초";
  if (s.includes("핵심")) return "핵심교양";
  return "심화교양";
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient();
    const { searchParams } = new URL(request.url);
    const isDownload = searchParams.get("download") === "true";
    const startDate = searchParams.get("startDate") || "";
    const endDate = searchParams.get("endDate") || "";

    let query = supabase
      .from("orders")
      .select(`
        id,
        order_number,
        total_courses,
        total_credits,
        total_amount,
        status,
        created_at,
        users:users(full_name, email),
        order_items:order_items(id, order_id, course_id, course_name, category, professor, credits, price)
      `)
      .order("created_at", { ascending: false });

    if (isDownload) {
      if (startDate) query = query.gte("created_at", `${startDate}T00:00:00+09:00`);
      if (endDate) query = query.lte("created_at", `${endDate}T23:59:59+09:00`);

      const { data, error } = await query;
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const orders = (data as unknown as RawOrder[]) || [];
      return NextResponse.json({ data: orders });
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const allOrders = (data as unknown as RawOrder[]) || [];
    const completedOrders = allOrders.filter((o) => o.status !== "cancelled");

    // KST 기준 오늘, 이번 주(월요일 시작), 이번 달 계산
    const nowKst = toKstDate(new Date().toISOString());
    const yyyy = nowKst.getUTCFullYear();
    const mm = nowKst.getUTCMonth(); // 0-indexed
    const dd = nowKst.getUTCDate();
    const dayOfWeek = nowKst.getUTCDay(); // 0=Sun
    const diffToMon = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    const todayKey = `${yyyy}-${String(mm + 1).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
    const startOfWeekUtc = Date.UTC(yyyy, mm, dd - diffToMon);
    const monthKey = `${yyyy}-${String(mm + 1).padStart(2, "0")}`;

    let todayRevenue = 0;
    let weekRevenue = 0;
    let monthRevenue = 0;
    let totalRevenue = 0;

    // 최근 12개월 버킷 초기화
    const monthlyMap: Record<string, number> = {};
    const monthKeys12: string[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(Date.UTC(yyyy, mm - i, 1));
      const key = `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      monthKeys12.push(key);
      monthlyMap[key] = 0;
    }

    // 이수구분별 집계
    const categoryMap: Record<
      "학문의 기초" | "핵심교양" | "심화교양",
      { count: number; revenue: number }
    > = {
      "학문의 기초": { count: 0, revenue: 0 },
      핵심교양: { count: 0, revenue: 0 },
      심화교양: { count: 0, revenue: 0 },
    };

    // 인기 교과목 TOP 10 집계
    const courseMap: Record<
      string,
      { course_name: string; professor: string; count: number; total_price: number }
    > = {};

    for (const order of completedOrders) {
      const amount = Number(order.total_amount || 0);
      totalRevenue += amount;

      const kst = toKstDate(order.created_at);
      const oy = kst.getUTCFullYear();
      const om = kst.getUTCMonth();
      const od = kst.getUTCDate();

      const oDateKey = `${oy}-${String(om + 1).padStart(2, "0")}-${String(od).padStart(2, "0")}`;
      const oMonthKey = `${oy}-${String(om + 1).padStart(2, "0")}`;
      const oBucketKey = `${oy}.${String(om + 1).padStart(2, "0")}`;

      if (oDateKey === todayKey) todayRevenue += amount;
      if (Date.UTC(oy, om, od) >= startOfWeekUtc) weekRevenue += amount;
      if (oMonthKey === monthKey) monthRevenue += amount;
      if (oBucketKey in monthlyMap) {
        monthlyMap[oBucketKey] += amount;
      }

      for (const item of order.order_items || []) {
        const cat = classifyCategory(item.category);
        categoryMap[cat].count += 1;
        categoryMap[cat].revenue += Number(item.price || 0);

        const cKey = `${item.course_name}__${item.professor || "미지정"}`;
        if (!courseMap[cKey]) {
          courseMap[cKey] = {
            course_name: item.course_name,
            professor: item.professor || "미지정",
            count: 0,
            total_price: 0,
          };
        }
        courseMap[cKey].count += 1;
        courseMap[cKey].total_price += Number(item.price || 0);
      }
    }

    const monthly12 = monthKeys12.map((m) => ({
      month: m,
      revenue: monthlyMap[m],
    }));

    const categoryStats = (
      ["학문의 기초", "핵심교양", "심화교양"] as const
    ).map((name) => ({
      name,
      count: categoryMap[name].count,
      revenue: categoryMap[name].revenue,
    }));

    const topCourses = Object.values(courseMap)
      .sort((a, b) => b.count - a.count || b.total_price - a.total_price)
      .slice(0, 10)
      .map((item, idx) => ({
        rank: idx + 1,
        ...item,
      }));

    return NextResponse.json({
      summary: {
        today: todayRevenue,
        thisWeek: weekRevenue,
        thisMonth: monthRevenue,
        allTime: totalRevenue,
      },
      monthly12,
      categoryStats,
      topCourses,
    });
  } catch (err) {
    console.error("Admin settlement GET error:", err);
    return NextResponse.json(
      { error: "정산 및 매출 현황을 불러오는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
