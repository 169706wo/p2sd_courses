export interface OrderItem {
  id: string;
  order_id: string;
  course_id: number | null;
  course_name: string;
  category: string | null;
  professor: string | null;
  schedule: string | null;
  credits: number;
  price: number;
  created_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  order_number: string;
  total_courses: number;
  total_credits: number;
  total_amount: number;
  status: 'completed' | 'cancelled';
  created_at: string;
  order_items?: OrderItem[];
}
