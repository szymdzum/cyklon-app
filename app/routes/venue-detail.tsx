import type { Route } from "./+types/venue-detail";
import { data } from "react-router";
import { FormattedMessage } from "react-intl";
import { Map, Marker } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { z } from "zod/v4";
import { createSupabaseServerClient } from "../lib/supabase.server";
import { VenueDetailSchema } from "../types/venue";
import { MAP_STYLE, VENUE_COLORS } from "../lib/constants";
import { MapPin } from "../components/map/MapPin";
import { PageShell } from "../components/PageShell";
import { safeHostname } from "../lib/url";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function meta({ data: venue }: Route.MetaArgs) {
  if (!venue) return [{ title: "Nie znaleziono" }];
  return [
    { title: `${venue.name} - ${venue.city} | Cyklon` },
    {
      name: "description",
      content: venue.description ?? `${venue.name} - ${venue.city}`,
    },
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  if (!UUID_RE.test(params.id)) throw data(null, { status: 404 });

  const { supabase, headers } = createSupabaseServerClient(request);

  const { data: rows, error } = await supabase.rpc("get_venue_by_id", {
    venue_id: params.id,
  });

  if (error) throw new Response("Failed to load venue", { status: 500 });

  const result = z.array(VenueDetailSchema).safeParse(rows);

  if (!result.success) {
    console.error("Venue detail validation failed", result.error.issues);
    throw new Response("Invalid venue data", { status: 500 });
  }

  const venue = result.data[0];
  if (!venue) throw data(null, { status: 404 });

  return data(venue, { headers });
}

export default function VenueDetailPage({
  loaderData: venue,
}: Route.ComponentProps) {
  return (
    <PageShell title={venue.name}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="h-48 w-full">
          <Map
            initialViewState={{
              longitude: venue.lng,
              latitude: venue.lat,
              zoom: 15,
            }}
            style={{ width: "100%", height: "100%" }}
            mapStyle={MAP_STYLE}
            interactive={false}
          >
            <Marker
              longitude={venue.lng}
              latitude={venue.lat}
              anchor="bottom"
            >
              <MapPin color={VENUE_COLORS[venue.type]} />
            </Marker>
          </Map>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-amber-100 text-amber-800">
              <FormattedMessage id={`venue.type.${venue.type}`} />
            </span>
            <span className="text-sm text-gray-500">{venue.city}</span>
          </div>

          <p className="text-sm text-gray-700">{venue.address}</p>

          {venue.description && (
            <p className="text-sm text-gray-600">{venue.description}</p>
          )}

          <dl className="grid grid-cols-2 gap-3 text-sm pt-2">
            {venue.phone && (
              <div>
                <dt className="text-gray-400 text-xs">
                  <FormattedMessage id="venue.phone" />
                </dt>
                <dd>
                  <a
                    href={`tel:${venue.phone}`}
                    className="text-blue-600 hover:underline"
                  >
                    {venue.phone}
                  </a>
                </dd>
              </div>
            )}
            {venue.opening_hours && (
              <div>
                <dt className="text-gray-400 text-xs">
                  <FormattedMessage id="venue.openingHours" />
                </dt>
                <dd>{venue.opening_hours}</dd>
              </div>
            )}
            {venue.game_library_size != null &&
              venue.game_library_size > 0 && (
                <div>
                  <dt className="text-gray-400 text-xs">
                    <FormattedMessage id="venue.gameLibrary" />
                  </dt>
                  <dd>
                    <FormattedMessage
                      id="venue.gameCount"
                      values={{ count: venue.game_library_size }}
                    />
                  </dd>
                </div>
              )}
            {venue.website && (
              <div>
                <dt className="text-gray-400 text-xs">
                  <FormattedMessage id="venue.website" />
                </dt>
                <dd>
                  <a
                    href={venue.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {safeHostname(venue.website)}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </PageShell>
  );
}
