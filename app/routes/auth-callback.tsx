import type { Route } from "./+types/auth-callback";
import { redirect } from "react-router";
import { createSupabaseServerClient } from "../lib/supabase.server";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const redirectTo = url.searchParams.get("redirectTo") ?? "/";

  if (code) {
    const { supabase, headers } = createSupabaseServerClient(request);
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return redirect(redirectTo, { headers });
    }

    console.error("Auth callback error:", error.message);
  }

  return redirect("/login");
}

export default function AuthCallback() {
  return null;
}
