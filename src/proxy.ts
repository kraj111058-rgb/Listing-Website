import { AUTH_COOKIE_TIMEOUTS, COMMON_COOKIES } from "@/lib/common-constants";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 1. Protected Routes — Requires active user session (redirects to /login if unauthenticated)
const PROTECTED_ROUTES = [
  "/dashboard",
];

// 2. Auth Routes — Public authentication pages
const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Check if current route is protected or auth route before touching Supabase session cookies
  const isProtectedRoute = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (!isProtectedRoute && !isAuthRoute) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Automatically refresh auth session token & get authenticated user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const redirectWithCookies = (url: URL) => {
    const response = NextResponse.redirect(url);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      response.cookies.set(cookie);
    });
    return response;
  };

  const clearPasswordRecoveryCookies = () => {
    supabaseResponse.cookies.set(COMMON_COOKIES.PASSWORD_RECOVERY, "", {
      path: "/",
      maxAge: 0,
    });
    supabaseResponse.cookies.set(COMMON_COOKIES.IS_PASSWORD_RECOVERY_PENDING, "", {
      path: "/",
      maxAge: 0,
    });
  };

  const recoveryCookieValue = request.cookies.get(COMMON_COOKIES.PASSWORD_RECOVERY)?.value;
  const recoveryStartedAt = Number(recoveryCookieValue);
  const hasRecoveryCookie = Boolean(recoveryCookieValue);
  const isRecoveryValid =
    Number.isFinite(recoveryStartedAt) &&
    recoveryStartedAt > 0 &&
    Date.now() - recoveryStartedAt < AUTH_COOKIE_TIMEOUTS.PASSWORD_RECOVERY_MS;

  // Rule 1: Incomplete or expired recovery flow -> sign out cleanly so user cannot bypass reset
  if (user && hasRecoveryCookie && (pathname !== "/reset-password" || !isRecoveryValid)) {
    await supabase.auth.signOut();
    clearPasswordRecoveryCookies();

    if (isProtectedRoute || pathname === "/reset-password") {
      return redirectWithCookies(new URL("/login", request.url));
    }
    return supabaseResponse;
  }

  // Rule 2: Protected route access without session -> redirect to /login
  if (isProtectedRoute && !user) {
    const redirectUrl = new URL("/login", request.url);
    redirectUrl.searchParams.set("redirectTo", `${pathname}${request.nextUrl.search}`);
    return redirectWithCookies(redirectUrl);
  }

  // Rule 3: Block direct /reset-password access without valid recovery flow
  if (pathname === "/reset-password" && !(user && hasRecoveryCookie && isRecoveryValid)) {
    return redirectWithCookies(
      new URL(user ? "/dashboard" : "/login", request.url)
    );
  }

  // Rule 4: Already logged-in user accessing other auth routes -> redirect to /dashboard
  if (isAuthRoute && user && pathname !== "/reset-password") {
    return redirectWithCookies(new URL("/dashboard", request.url));
  }

  // Clear leftover recovery cookies once user is signed out (e.g. after global signOut on reset)
  if (!user && (hasRecoveryCookie || request.cookies.get(COMMON_COOKIES.IS_PASSWORD_RECOVERY_PENDING))) {
    clearPasswordRecoveryCookies();
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ],
};
