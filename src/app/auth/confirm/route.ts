import type { EmailOtpType } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin, host } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const requestedType = searchParams.get("type");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const requestedNext = searchParams.get("next") ?? "/dashboard";
  const nextUrl = new URL(requestedNext, origin);
  const next = nextUrl.host === host && nextUrl.pathname.startsWith("/") && !nextUrl.pathname.startsWith("//")
    ? `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`
    : "/dashboard";

  if (!tokenHash || (requestedType !== "email" && requestedType !== "recovery") || !url || !key) {
    return NextResponse.redirect(new URL("/auth?mode=login&error=confirmation", request.url));
  }

  const response = NextResponse.redirect(new URL(next, request.url));
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookies) => cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options)),
    },
  });
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: requestedType as EmailOtpType });

  if (error) {
    return NextResponse.redirect(new URL("/auth?mode=login&error=confirmation", request.url));
  }

  return response;
}
