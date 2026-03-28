import type { Route } from "./+types/session-detail";
import { data } from "react-router";
import { FormattedMessage } from "react-intl";
import { Map, Marker } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { z } from "zod/v4";
import { createSupabaseServerClient } from "../lib/supabase.server";
import { SessionSchema } from "../types/session";
import { MAP_STYLE } from "../lib/constants";
import { MapPin } from "../components/map/MapPin";
import { PageShell } from "../components/PageShell";
import { useTranslation } from "../hooks/useTranslation";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function meta({ data }: Route.MetaArgs) {
  if (!data) return [{ title: "Nie znaleziono" }];
  return [{ title: `${data.session.title} | Cyklon` }];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  if (!UUID_RE.test(params.id)) throw data(null, { status: 404 });

  const { supabase, headers } = createSupabaseServerClient(request);

  const { data: rows, error } = await supabase.rpc("get_upcoming_sessions");

  if (error) throw new Response("Failed to load session", { status: 500 });

  const result = z.array(SessionSchema).safeParse(rows);

  if (!result.success) {
    console.error("Session validation failed", result.error.issues);
    throw new Response("Invalid session data", { status: 500 });
  }

  const session = result.data.find((s) => s.id === params.id);
  if (!session) throw data(null, { status: 404 });

  const { data: { user } } = await supabase.auth.getUser();

  return data({ session, userId: user?.id ?? null }, { headers });
}

export default function SessionDetailPage({
  loaderData,
}: Route.ComponentProps) {
  const { session, userId } = loaderData;
  const { t } = useTranslation();

  const locationLabel = session.venue_name ?? session.custom_location ?? "";

  return (
    <PageShell title={session.title}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="h-48 w-full">
          <Map
            initialViewState={{
              longitude: session.lng,
              latitude: session.lat,
              zoom: 14,
            }}
            style={{ width: "100%", height: "100%" }}
            mapStyle={MAP_STYLE}
            interactive={false}
          >
            <Marker
              longitude={session.lng}
              latitude={session.lat}
              anchor="bottom"
            >
              <MapPin color="#16a34a" />
            </Marker>
          </Map>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-800">
              <FormattedMessage id={`session.type.${session.type}`} />
            </span>
            <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
              <FormattedMessage id={`session.experience.${session.experience ?? "any"}`} />
            </span>
          </div>

          <dl className="space-y-2 text-sm">
            <div className="flex gap-2">
              <dt className="text-gray-400 w-24 shrink-0">
                <FormattedMessage id="session.date" />
              </dt>
              <dd>{session.date} {session.start_time.slice(0, 5)}{session.end_time ? ` - ${session.end_time.slice(0, 5)}` : ""}</dd>
            </div>

            <div className="flex gap-2">
              <dt className="text-gray-400 w-24 shrink-0">
                <FormattedMessage id="session.location" />
              </dt>
              <dd>{locationLabel}</dd>
            </div>

            <div className="flex gap-2">
              <dt className="text-gray-400 w-24 shrink-0">
                <FormattedMessage id="session.minPlayers" />
              </dt>
              <dd>
                <FormattedMessage
                  id="session.players"
                  values={{
                    confirmed: session.confirmed_count,
                    max: session.max_players,
                  }}
                />
              </dd>
            </div>
          </dl>

          {session.description && (
            <p className="text-sm text-gray-600 border-t border-gray-100 pt-4">
              {session.description}
            </p>
          )}

          <p className="text-xs text-gray-400">
            <FormattedMessage
              id="session.hostedBy"
              values={{ host: session.host_username }}
            />
          </p>
        </div>
      </div>
    </PageShell>
  );
}
