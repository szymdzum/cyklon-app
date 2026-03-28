import type { Route } from "./+types/profile";
import { Form, redirect, data } from "react-router";
import { FormattedMessage } from "react-intl";
import { createSupabaseServerClient } from "../lib/supabase.server";
import { PageShell } from "../components/PageShell";
import { useTranslation } from "../hooks/useTranslation";

export function meta(_args: Route.MetaArgs) {
  return [{ title: "Profil | Cyklon" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { supabase, headers } = createSupabaseServerClient(request);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw redirect("/login?redirectTo=/profile");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return data({ user, profile }, { headers });
}

export async function action({ request }: Route.ActionArgs) {
  const { supabase, headers } = createSupabaseServerClient(request);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw redirect("/login");

  const formData = await request.formData();
  const username = String(formData.get("username"));
  const city = String(formData.get("city"));
  const bgg_username = formData.get("bgg_username")
    ? String(formData.get("bgg_username"))
    : null;

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    username,
    city,
    bgg_username,
  });

  if (error) {
    return data({ error: error.message }, { headers });
  }

  const redirectTo = new URL(request.url).searchParams.get("redirectTo");
  if (redirectTo) return redirect(redirectTo, { headers });

  return data({ saved: true }, { headers });
}

export default function Profile({ loaderData, actionData }: Route.ComponentProps) {
  const { t } = useTranslation();
  const { profile } = loaderData;
  const isNew = !profile;

  return (
    <PageShell title={t(isNew ? "profile.createTitle" : "profile.title")}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 max-w-sm mx-auto">
        {"saved" in (actionData ?? {}) && (
          <p className="text-sm text-green-600 mb-4">
            <FormattedMessage id="profile.saved" />
          </p>
        )}
        {"error" in (actionData ?? {}) && (
          <p className="text-sm text-red-600 mb-4">{(actionData as { error: string }).error}</p>
        )}

        <Form method="post" className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
              <FormattedMessage id="profile.username" />
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              defaultValue={profile?.username ?? ""}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
              <FormattedMessage id="profile.city" />
            </label>
            <input
              id="city"
              name="city"
              type="text"
              required
              defaultValue={profile?.city ?? ""}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="bgg_username" className="block text-sm font-medium text-gray-700 mb-1">
              <FormattedMessage id="profile.bggUsername" />
            </label>
            <input
              id="bgg_username"
              name="bgg_username"
              type="text"
              defaultValue={profile?.bgg_username ?? ""}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <FormattedMessage id="profile.save" />
          </button>
        </Form>
      </div>
    </PageShell>
  );
}
