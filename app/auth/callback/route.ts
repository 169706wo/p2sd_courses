import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {
              // Server component write ignore
            }
          },
        },
      }
    );

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data?.user) {
      // 트리거 외에도 앱 레벨에서 즉시 public.users에 안전하게 동기화 (Admin Client 활용)
      try {
        const adminSupabase = createAdminClient();
        const user = data.user;
        const meta = user.user_metadata || {};

        await adminSupabase.from("users").upsert(
          {
            id: user.id,
            email: user.email,
            full_name: meta.full_name || meta.name || user.email?.split("@")[0] || "",
            avatar_url: meta.avatar_url || meta.picture || "",
            provider: user.app_metadata?.provider || "google",
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );
      } catch (syncErr) {
        console.error("Failed to upsert user in callback:", syncErr);
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // 에러 발생 시 메인 페이지로 리다이렉트
  return NextResponse.redirect(`${origin}/?error=auth_failed`);
}
