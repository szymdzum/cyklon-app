import { useState } from "react";
import type { Route } from "./+types/login";
import { Form, redirect, data } from "react-router";
import { FormattedMessage } from "react-intl";
import { createSupabaseServerClient } from "../lib/supabase.server";
import { env } from "../lib/env.server";
import { PageShell } from "../components/PageShell";
import { useTranslation } from "../hooks/useTranslation";

export function meta(_args: Route.MetaArgs) {
  return [{ title: "Logowanie | Cyklon" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { supabase } = createSupabaseServerClient(request);
  const { data: { user } } = await supabase.auth.getUser();

  if (user) throw redirect("/");

  const url = new URL(request.url);
  const redirectTo = url.searchParams.get("redirectTo") ?? "/";

  return { redirectTo };
}

export async function action({ request }: Route.ActionArgs) {
  const { supabase, headers } = createSupabaseServerClient(request);
  const formData = await request.formData();
  const email = String(formData.get("email"));
  const redirectTo = String(formData.get("redirectTo") ?? "/");

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${env.SITE_URL}/auth/callback?redirectTo=${encodeURIComponent(redirectTo)}`,
    },
  });

  if (error) {
    return data({ error: error.message, email }, { headers });
  }

  return data({ sent: true, email }, { headers });
}

export default function Login({ loaderData, actionData }: Route.ComponentProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState(actionData?.email ?? "");

  if (actionData && "sent" in actionData) {
    return (
      <PageShell title={t("auth.loginTitle")}>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <p className="text-sm text-gray-700">
            <FormattedMessage
              id="auth.magicLinkSent"
              values={{ email: actionData.email }}
            />
          </p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={t("auth.loginTitle")}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 max-w-sm mx-auto">
        <Form method="post" className="space-y-4">
          <input type="hidden" name="redirectTo" value={loaderData.redirectTo} />

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              <FormattedMessage id="auth.emailLabel" />
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("auth.emailPlaceholder")}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {actionData && "error" in actionData && (
            <p className="text-sm text-red-600">{actionData.error}</p>
          )}

          <button
            type="submit"
            className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <FormattedMessage id="auth.sendMagicLink" />
          </button>
        </Form>
      </div>
    </PageShell>
  );
}
