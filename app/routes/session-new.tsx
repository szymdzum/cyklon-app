import type { Route } from "./+types/session-new";
import { Form, redirect, data } from "react-router";
import { FormattedMessage } from "react-intl";
import { createSupabaseServerClient } from "../lib/supabase.server";
import { PageShell } from "../components/PageShell";
import { useTranslation } from "../hooks/useTranslation";
import { SESSION_TYPES, EXPERIENCE_LEVELS } from "../types/session";

export function meta(_args: Route.MetaArgs) {
  return [{ title: "Nowa sesja | Cyklon" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { supabase, headers } = createSupabaseServerClient(request);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw redirect("/login?redirectTo=/session/new");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!profile) throw redirect("/profile?redirectTo=/session/new");

  const { data: venues } = await supabase
    .from("venues")
    .select("id, name, city, location")
    .order("city");

  return data({ venues: venues ?? [] }, { headers });
}

export async function action({ request }: Route.ActionArgs) {
  const { supabase, headers } = createSupabaseServerClient(request);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw redirect("/login");

  const formData = await request.formData();

  const venueId = formData.get("venue_id") ? String(formData.get("venue_id")) : null;
  const customLocation = formData.get("custom_location") ? String(formData.get("custom_location")) : null;
  const lng = Number(formData.get("lng"));
  const lat = Number(formData.get("lat"));

  const { data: session, error } = await supabase
    .from("sessions")
    .insert({
      type: String(formData.get("type")),
      title: String(formData.get("title")),
      host_id: user.id,
      venue_id: venueId,
      custom_location: customLocation,
      location: `SRID=4326;POINT(${lng} ${lat})`,
      date: String(formData.get("date")),
      start_time: String(formData.get("start_time")),
      end_time: formData.get("end_time") ? String(formData.get("end_time")) : null,
      min_players: Number(formData.get("min_players")),
      max_players: Number(formData.get("max_players")),
      experience: String(formData.get("experience")),
      description: formData.get("description") ? String(formData.get("description")) : null,
      games: [],
    })
    .select("id")
    .single();

  if (error) {
    return data({ error: error.message }, { headers });
  }

  return redirect(`/session/${session.id}`, { headers });
}

export default function SessionNew({ loaderData, actionData }: Route.ComponentProps) {
  const { t } = useTranslation();
  const { venues } = loaderData;

  return (
    <PageShell title={t("session.newTitle")}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 max-w-lg mx-auto">
        {actionData?.error && (
          <p className="text-sm text-red-600 mb-4">{actionData.error}</p>
        )}

        <Form method="post" className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              <FormattedMessage id="session.title" />
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              placeholder={t("session.titlePlaceholder")}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
              <FormattedMessage id="session.type" />
            </label>
            <select
              id="type"
              name="type"
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {SESSION_TYPES.map((st) => (
                <option key={st} value={st}>
                  {t(`session.type.${st}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="venue_id" className="block text-sm font-medium text-gray-700 mb-1">
              <FormattedMessage id="session.location" />
            </label>
            <select
              id="venue_id"
              name="venue_id"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">{t("session.customLocation")}</option>
              {venues.map((v: { id: string; name: string; city: string }) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.city})
                </option>
              ))}
            </select>
          </div>

          <input type="hidden" name="lng" value="19.02" />
          <input type="hidden" name="lat" value="50.26" />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                <FormattedMessage id="session.date" />
              </label>
              <input
                id="date"
                name="date"
                type="date"
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="start_time" className="block text-sm font-medium text-gray-700 mb-1">
                <FormattedMessage id="session.startTime" />
              </label>
              <input
                id="start_time"
                name="start_time"
                type="time"
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="min_players" className="block text-sm font-medium text-gray-700 mb-1">
                <FormattedMessage id="session.minPlayers" />
              </label>
              <input
                id="min_players"
                name="min_players"
                type="number"
                min="2"
                max="20"
                defaultValue="2"
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="max_players" className="block text-sm font-medium text-gray-700 mb-1">
                <FormattedMessage id="session.maxPlayers" />
              </label>
              <input
                id="max_players"
                name="max_players"
                type="number"
                min="2"
                max="20"
                defaultValue="6"
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-1">
              <FormattedMessage id="session.experience" />
            </label>
            <select
              id="experience"
              name="experience"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {EXPERIENCE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {t(`session.experience.${level}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              <FormattedMessage id="session.description" />
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              placeholder={t("session.descriptionPlaceholder")}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <FormattedMessage id="session.create" />
          </button>
        </Form>
      </div>
    </PageShell>
  );
}
