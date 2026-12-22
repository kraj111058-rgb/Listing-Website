import { COMMON_COOKIES } from "@/lib/common-constants";
import { getSafeRedirectPath } from "@/lib/utils";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // Default to /dashboard if 'next' is missing or points outside the app
  const next = getSafeRedirectPath(searchParams.get("next"));

  if (code) {
    const pendingCookies: Array<{
      name: string;
      value: string;
      options: CookieOptions;
    }> = [];

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach((cookie) => {
              pendingCookies.push(cookie);
            });
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocalEnv = process.env.NODE_ENV === "development";
      const redirectUrl = isLocalEnv
        ? `${origin}${next}`
        : forwardedHost
          ? `https://${forwardedHost}${next}`
          : `${origin}${next}`;

      const response = NextResponse.redirect(redirectUrl);
      pendingCookies.forEach(({ name, value, options }) => {
        response.cookies.set(name, value, options);
      });
      if (next === "/reset-password") {
        response.cookies.set(
          COMMON_COOKIES.PASSWORD_RECOVERY,
          String(Date.now()),
          {
            httpOnly: true,
            secure: !isLocalEnv,
            sameSite: "lax",
            path: "/",
          }
        );
        response.cookies.set(
          COMMON_COOKIES.IS_PASSWORD_RECOVERY_PENDING,
          "1",
          {
            httpOnly: false,
            secure: !isLocalEnv,
            sameSite: "lax",
            path: "/",
          }
        );
      }
      return response;
    }
  }

  // If exchange fails or code is missing, redirect to login with error
  return NextResponse.redirect(`${origin}/login?error=auth-code-error`);
}
