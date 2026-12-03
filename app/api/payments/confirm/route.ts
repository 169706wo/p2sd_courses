import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { Course } from "@/types/course";

interface CartItemWithCourse {
  id: string;
  user_id: string;
  course_id: number;
  courses: Course | null;
}

export async function POST(request: NextRequest) {
  try {
    // 1. 로그인 사용자 확인
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const paymentKey = String(body.paymentKey || "").trim();
    const orderId = String(body.orderId || "").trim();
    const amount = Number(body.amount);

    if (!paymentKey || !orderId || !Number.isFinite(amount)) {
      return NextResponse.json(
        { success: false, message: "결제 승인 요청 파라미터가 올바르지 않습니다." },
        { status: 400 }
      );
    }

    // 2. 중복 승인 방지 (멱등성)
    const { data: existingOrder } = await supabase
      .from("orders")
      .select("id, order_number, total_courses, total_credits, total_amount")
      .eq("order_number", orderId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingOrder) {
      return NextResponse.json({
        success: true,
        orderNumber: existingOrder.order_number,
        alreadyProcessed: true,
      });
    }

    // 3. 결제 금액 서버 검증 (현재 사용자의 cart_items + courses 조회)
    const { data: cartData, error: cartError } = await supabase
      .from("cart_items")
      .select(`
        id,
        user_id,
        course_id,
        courses:courses(*)
      `)
      .eq("user_id", user.id);

    if (cartError) {
      console.error("Cart query error in payment confirm:", cartError);
      return NextResponse.json(
        { success: false, message: "장바구니 정보를 불러오지 못했습니다." },
        { status: 500 }
      );
    }

    const cartItems = (cartData as unknown as CartItemWithCourse[]) || [];
    if (cartItems.length === 0) {
      return NextResponse.json(
        { success: false, message: "장바구니가 비어 있어 결제를 진행할 수 없습니다." },
        { status: 400 }
      );
    }

    const serverTotalAmount = cartItems.reduce(
      (sum, item) => sum + (item.courses?.수강가격 || 0),
      0
    );
    const totalCredits = cartItems.reduce(
      (sum, item) => sum + (item.courses?.학점 || 0),
      0
    );

    if (serverTotalAmount !== amount) {
      return NextResponse.json(
        {
          success: false,
          message: `결제 금액이 일치하지 않습니다. (서버 계산: ${serverTotalAmount.toLocaleString()}원, 요청: ${amount.toLocaleString()}원)`,
        },
        { status: 400 }
      );
    }

    // 4. 토스페이먼츠 결제 승인 API 호출
    const secretKey = (process.env.TOSS_SECRET_KEY || "").trim();
    if (!secretKey) {
      console.error("TOSS_SECRET_KEY is not configured.");
      return NextResponse.json(
        { success: false, message: "서버에 토스페이먼츠 시크릿 키가 설정되지 않았습니다." },
        { status: 500 }
      );
    }

    const encryptedSecretKey = Buffer.from(`${secretKey}:`).toString("base64");
    const tossResponse = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
      method: "POST",
      headers: {
        Authorization: `Basic ${encryptedSecretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        paymentKey,
        orderId,
        amount: serverTotalAmount,
      }),
    });

    const tossData = await tossResponse.json();

    if (!tossResponse.ok) {
      console.error("Toss payment confirm failed:", tossData);
      return NextResponse.json(
        {
          success: false,
          code: tossData.code || "TOSS_CONFIRM_FAILED",
          message: tossData.message || "토스페이먼츠 결제 승인에 실패했습니다.",
        },
        { status: tossResponse.status }
      );
    }

    // 5. 토스 승인 성공 시 DB 반영: orders INSERT -> order_items INSERT -> cart_items DELETE
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        order_number: orderId,
        payment_key: paymentKey,
        total_courses: cartItems.length,
        total_credits: totalCredits,
        total_amount: serverTotalAmount,
        status: "completed",
      })
      .select()
      .single();

    if (orderError || !orderData) {
      console.error("Order master insert error:", orderError);
      return NextResponse.json(
        { success: false, message: "주문 저장 중 오류가 발생했습니다: " + (orderError?.message || "") },
        { status: 500 }
      );
    }

    const orderItemsToInsert = cartItems.map((item) => {
      const c = item.courses;
      const categorySnapshot =
        c?.이수구분 && c?.이수영역
          ? `${c.이수구분} / ${c.이수영역}`
          : c?.이수영역 || c?.이수구분 || null;

      return {
        order_id: orderData.id,
        course_id: item.course_id,
        course_name: c?.교과목명 || "교과목",
        category: categorySnapshot,
        professor: c?.담당교수 || null,
        schedule: c?.["시간표(교시)"] || null,
        credits: c?.학점 || 3,
        price: c?.수강가격 || 0,
      };
    });

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItemsToInsert);

    if (itemsError) {
      console.error("Order items insert error:", itemsError);
      return NextResponse.json(
        { success: false, message: "주문 상세 저장 중 오류가 발생했습니다: " + itemsError.message },
        { status: 500 }
      );
    }

    const { error: deleteCartError } = await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", user.id);

    if (deleteCartError) {
      console.error("Cart clear error after payment:", deleteCartError);
    }

    return NextResponse.json({
      success: true,
      orderNumber: orderId,
    });
  } catch (err) {
    console.error("Payment confirm exception:", err);
    return NextResponse.json(
      { success: false, message: "결제 승인 처리 중 예기치 않은 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
