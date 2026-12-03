import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv, isEmailAllowed } from "../env";

const PUBLIC_PATHS = new Set(["/login", "/unauthorized"]);

export async function updateSession(request: NextRequest) {
  const env = getSupabaseEnv();
  const path = request.nextUrl.pathname;

  // Without configuration the application cannot authenticate anyone. The
  // login page renders a configuration notice; every other page is sent there
  // rather than being exposed without authentication.
  if (!env) {
    if (PUBLIC_PATHS.has(path)) {
      return NextResponse.next({ request });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthPage = PUBLIC_PATHS.has(path);

  if (!user && !isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    if (path !== "/") url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  if (user && path === "/login") {
    if (!isEmailAllowed(user.email)) {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (user && path === "/unauthorized" && isEmailAllowed(user.email)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (user && !isEmailAllowed(user.email) && path !== "/unauthorized") {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return response;
}
