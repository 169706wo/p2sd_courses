import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

interface RawOrderItem {
  id: string;
  course_name: string;
  professor: string | null;
  credits: number;
  price: number;
}

interface RawUserOrder {
  id: string;
  order_number: string;
  total_courses: number;
  total_credits: number;
  total_amount: number;
  status: "completed" | "cancelled";
  created_at: string;
  order_items: RawOrderItem[];
}

interface RawUserRow {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  orders: RawUserOrder[];
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient();
    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get("keyword")?.trim().toLowerCase() || "";

    const { data, error } = await supabase
      .from("users")
      .select(`
        id,
        email,
        full_name,
        avatar_url,
        created_at,
        orders:orders(
          id,
          order_number,
          total_courses,
          total_credits,
          total_amount,
          status,
          created_at,
          order_items:order_items(id, course_name, professor, credits, price)
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let users = ((data as unknown as RawUserRow[]) || []).map((u) => {
      const sortedOrders = [...(u.orders || [])].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      const orderCount = sortedOrders.length;
      const totalSpent = sortedOrders.reduce((sum, o) => {
        if (o.status === "cancelled") return sum;
        return sum + Number(o.total_amount || 0);
      }, 0);

      return {
        id: u.id,
        display_name: u.full_name || u.email?.split("@")[0] || "이름 없음",
        email: u.email || "",
        avatar_url: u.avatar_url || null,
        created_at: u.created_at,
        order_count: orderCount,
        total_spent: totalSpent,
        orders: sortedOrders,
      };
    });

    if (keyword) {
      users = users.filter(
        (u) =>
          u.display_name.toLowerCase().includes(keyword) ||
          u.email.toLowerCase().includes(keyword)
      );
    }

    return NextResponse.json({ data: users });
  } catch (err) {
    console.error("Admin users GET error:", err);
    return NextResponse.json(
      { error: "회원 목록 조회 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
