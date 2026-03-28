import { createServerClient } from "@supabase/ssr";

export function createSupabaseServerClient(request: Request) {
  const cookies = Object.fromEntries(
    (request.headers.get("cookie") ?? "").split("; ").map((c) => {
      const [key, ...rest] = c.split("=");
      return [key, rest.join("=")];
    })
  );

  const headers = new Headers();

  const supabase = createServerClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return Object.entries(cookies).map(([name, value]) => ({
            name,
            value,
          }));
        },
        setAll(cookiesToSet) {
          for (const { name, value, options } of cookiesToSet) {
            const parts = [`${name}=${value}`];
            if (options?.path) parts.push(`Path=${options.path}`);
            if (options?.maxAge) parts.push(`Max-Age=${options.maxAge}`);
            if (options?.httpOnly) parts.push("HttpOnly");
            if (options?.secure) parts.push("Secure");
            if (options?.sameSite)
              parts.push(`SameSite=${options.sameSite}`);
            headers.append("Set-Cookie", parts.join("; "));
          }
        },
      },
    }
  );

  return { supabase, headers };
}
