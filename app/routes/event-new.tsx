import type { Route } from "./+types/event-new";
import { Form, redirect, data } from "react-router";
import { FormattedMessage } from "react-intl";
import { supabaseContext, userContext } from "../middleware/context";
import { requireUser } from "../middleware/auth";
import { PageShell } from "../components/PageShell";
import { useTranslation } from "../hooks/useTranslation";
import { EVENT_TYPES, EXPERIENCE_LEVELS } from "../types/event";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";

export function meta(_args: Route.MetaArgs) {
  return [{ title: "Nowe wydarzenie | Cyklon" }];
}

export const middleware: Route.MiddlewareFunction[] = [requireUser];

export async function loader({ context }: Route.LoaderArgs) {
  const supabase = context.get(supabaseContext);
  const user = context.get(userContext)!;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!profile) throw redirect("/profile?redirectTo=/event/new");

  const { data: venues } = await supabase
    .from("venues")
    .select("id, name, city, location")
    .order("city");

  return { venues: venues ?? [] };
}

export async function action({ request, context }: Route.ActionArgs) {
  const supabase = context.get(supabaseContext);
  const user = context.get(userContext)!;

  const formData = await request.formData();

  const venueId = formData.get("venue_id") ? String(formData.get("venue_id")) : null;
  const customLocation = formData.get("custom_location") ? String(formData.get("custom_location")) : null;
  const lng = Number(formData.get("lng"));
  const lat = Number(formData.get("lat"));

  const { data: event, error } = await supabase
    .from("events")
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
    return data({ error: error.message });
  }

  return redirect(`/event/${event.id}`);
}

export default function EventNew({ loaderData, actionData }: Route.ComponentProps) {
  const { t } = useTranslation();
  const { venues } = loaderData;

  return (
    <PageShell title={t("event.newTitle")}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 max-w-lg mx-auto">
        {actionData?.error && (
          <p className="text-sm text-red-600 mb-4">{actionData.error}</p>
        )}

        <Form method="post" className="space-y-4">
          <div>
            <Label htmlFor="title" className="mb-1">
              <FormattedMessage id="event.title" />
            </Label>
            <Input
              id="title"
              name="title"
              type="text"
              required
              placeholder={t("event.titlePlaceholder")}
            />
          </div>

          <div>
            <Label htmlFor="type" className="mb-1">
              <FormattedMessage id="event.type" />
            </Label>
            <select
              id="type"
              name="type"
              required
              className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
            >
              {EVENT_TYPES.map((et) => (
                <option key={et} value={et}>
                  {t(`event.type.${et}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="venue_id" className="mb-1">
              <FormattedMessage id="event.location" />
            </Label>
            <select
              id="venue_id"
              name="venue_id"
              className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
            >
              <option value="">{t("event.customLocation")}</option>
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
              <Label htmlFor="date" className="mb-1">
                <FormattedMessage id="event.date" />
              </Label>
              <Input
                id="date"
                name="date"
                type="date"
                required
              />
            </div>
            <div>
              <Label htmlFor="start_time" className="mb-1">
                <FormattedMessage id="event.startTime" />
              </Label>
              <Input
                id="start_time"
                name="start_time"
                type="time"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="min_players" className="mb-1">
                <FormattedMessage id="event.minPlayers" />
              </Label>
              <Input
                id="min_players"
                name="min_players"
                type="number"
                min={2}
                max={20}
                defaultValue={2}
                required
              />
            </div>
            <div>
              <Label htmlFor="max_players" className="mb-1">
                <FormattedMessage id="event.maxPlayers" />
              </Label>
              <Input
                id="max_players"
                name="max_players"
                type="number"
                min={2}
                max={20}
                defaultValue={6}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="experience" className="mb-1">
              <FormattedMessage id="event.experience" />
            </Label>
            <select
              id="experience"
              name="experience"
              className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
            >
              {EXPERIENCE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {t(`event.experience.${level}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="description" className="mb-1">
              <FormattedMessage id="event.description" />
            </Label>
            <Textarea
              id="description"
              name="description"
              rows={3}
              placeholder={t("event.descriptionPlaceholder")}
            />
          </div>

          <Button type="submit" className="w-full">
            <FormattedMessage id="event.create" />
          </Button>
        </Form>
      </div>
    </PageShell>
  );
}
