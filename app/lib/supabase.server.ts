import { createServerClient } from "@supabase/ssr";
import { env } from "./env.server";

export function createSupabaseServerClient(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const headers = new Headers();

  const supabase = createServerClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieHeader.split("; ").filter(Boolean).map((c) => {
          const [name, ...rest] = c.split("=");
          return { name, value: rest.join("=") };
        });
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          const parts = [`${name}=${value}`];
          if (options?.path) parts.push(`Path=${options.path}`);
          if (options?.domain) parts.push(`Domain=${options.domain}`);
          if (options?.maxAge) parts.push(`Max-Age=${options.maxAge}`);
          if (options?.expires) parts.push(`Expires=${options.expires.toUTCString()}`);
          if (options?.httpOnly) parts.push("HttpOnly");
          if (options?.secure) parts.push("Secure");
          if (options?.sameSite) parts.push(`SameSite=${options.sameSite}`);
          headers.append("Set-Cookie", parts.join("; "));
        }
      },
    },
  });

  return { supabase, headers };
}
