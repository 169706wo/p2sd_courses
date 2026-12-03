"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { Course } from "@/types/course";

export interface CartItem {
  id: string;
  user_id: string;
  course_id: number;
  created_at: string;
  courses?: Course;
}

interface CartContextType {
  cartItems: CartItem[];
  cartCourseIds: Set<number>;
  itemCount: number;
  isLoading: boolean;
  addToCart: (course: Course) => Promise<boolean>;
  removeFromCart: (courseId: number) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
  isInCart: (courseId: number) => boolean;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType>({
  cartItems: [],
  cartCourseIds: new Set(),
  itemCount: 0,
  isLoading: false,
  addToCart: async () => false,
  removeFromCart: async () => false,
  clearCart: async () => false,
  isInCart: () => false,
  refreshCart: async () => {},
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartCourseIds, setCartCourseIds] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();

  // 장바구니 데이터 조회
  const fetchCartItems = useCallback(async () => {
    if (!user) {
      setCartItems([]);
      setCartCourseIds(new Set());
      return;
    }

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("cart_items")
        .select(`
          id,
          user_id,
          course_id,
          created_at,
          courses:courses(*)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching cart items:", error);
        return;
      }

      const items = (data as unknown as CartItem[]) || [];
      setCartItems(items);
      setCartCourseIds(new Set(items.map((i) => i.course_id)));
    } catch (err) {
      console.error("Fetch cart error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase]);

  // user 상태 변경 시 장바구니 동기화
  useEffect(() => {
    if (user) {
      fetchCartItems();
    } else {
      setCartItems([]);
      setCartCourseIds(new Set());
    }
  }, [user, fetchCartItems]);

  // 특정 과목이 장바구니에 담겨 있는지 확인
  const isInCart = useCallback(
    (courseId: number) => {
      return cartCourseIds.has(courseId);
    },
    [cartCourseIds]
  );

  // 장바구니 담기
  const addToCart = async (course: Course): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data, error } = await supabase
        .from("cart_items")
        .insert({
          user_id: user.id,
          course_id: course.순번,
        })
        .select()
        .single();

      if (error) {
        // 이미 담긴 과목 (Unique 위반 등)
        if (error.code === "23505") {
          return false;
        }
        console.error("Add to cart error:", error);
        return false;
      }

      if (data) {
        setCartCourseIds((prev) => new Set(prev).add(course.순번));
        await fetchCartItems();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Add to cart exception:", err);
      return false;
    }
  };

  // 장바구니에서 삭제 / 해제
  const removeFromCart = async (courseId: number): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id)
        .eq("course_id", courseId);

      if (error) {
        console.error("Remove from cart error:", error);
        return false;
      }

      setCartCourseIds((prev) => {
        const next = new Set(prev);
        next.delete(courseId);
        return next;
      });
      await fetchCartItems();
      return true;
    } catch (err) {
      console.error("Remove from cart exception:", err);
      return false;
    }
  };

  // 장바구니 전체 비우기
  const clearCart = async (): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id);

      if (error) {
        console.error("Clear cart error:", error);
        return false;
      }

      setCartItems([]);
      setCartCourseIds(new Set());
      return true;
    } catch (err) {
      console.error("Clear cart exception:", err);
      return false;
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCourseIds,
        itemCount: cartItems.length,
        isLoading,
        addToCart,
        removeFromCart,
        clearCart,
        isInCart,
        refreshCart: fetchCartItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
