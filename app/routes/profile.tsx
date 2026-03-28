import type { Route } from "./+types/profile";
import { Form, redirect, data } from "react-router";
import { FormattedMessage } from "react-intl";
import { supabaseContext, userContext } from "../middleware/context";
import { requireUser } from "../middleware/auth";
import { PageShell } from "../components/PageShell";
import { useTranslation } from "../hooks/useTranslation";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

export function meta(_args: Route.MetaArgs) {
  return [{ title: "Profil | Cyklon" }];
}

export const middleware: Route.MiddlewareFunction[] = [requireUser];

export async function loader({ context }: Route.LoaderArgs) {
  const supabase = context.get(supabaseContext);
  const user = context.get(userContext)!;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return { user, profile };
}

export async function action({ request, context }: Route.ActionArgs) {
  const supabase = context.get(supabaseContext);
  const user = context.get(userContext)!;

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
    return data({ error: error.message });
  }

  const redirectTo = new URL(request.url).searchParams.get("redirectTo");
  if (redirectTo) return redirect(redirectTo);

  return data({ saved: true });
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
            <Label htmlFor="username" className="mb-1">
              <FormattedMessage id="profile.username" />
            </Label>
            <Input
              id="username"
              name="username"
              type="text"
              required
              defaultValue={profile?.username ?? ""}
            />
          </div>

          <div>
            <Label htmlFor="city" className="mb-1">
              <FormattedMessage id="profile.city" />
            </Label>
            <Input
              id="city"
              name="city"
              type="text"
              required
              defaultValue={profile?.city ?? ""}
            />
          </div>

          <div>
            <Label htmlFor="bgg_username" className="mb-1">
              <FormattedMessage id="profile.bggUsername" />
            </Label>
            <Input
              id="bgg_username"
              name="bgg_username"
              type="text"
              defaultValue={profile?.bgg_username ?? ""}
            />
          </div>

          <Button type="submit" className="w-full">
            <FormattedMessage id="profile.save" />
          </Button>
        </Form>
      </div>
    </PageShell>
  );
}
