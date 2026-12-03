import { createClient as createSupabaseClient } from '@supabase/supabase-js';

// 서버 사이드에서 RLS 제한 없이 안전하게 공용 조회 가능한 Admin 클라이언트
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  return createSupabaseClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
