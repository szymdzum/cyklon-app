import type { Route } from "./+types/home";
import { GameMap } from "../components/map/GameMap";
import { supabaseContext, userContext } from "../middleware/context";
import { VenueSchema } from "../types/venue";
import { z } from "zod/v4";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "Cyklon - Znajdz graczy w swojej okolicy" },
    {
      name: "description",
      content:
        "Mapa graczy i wydarzen planszowkowych w Polsce. Znajdz ludzi do gry blisko siebie.",
    },
  ];
}

export async function loader({ context }: Route.LoaderArgs) {
  const supabase = context.get(supabaseContext);
  const user = context.get(userContext);

  const { data: rows, error } = await supabase.rpc("get_venues");

  if (error) {
    throw new Response("Failed to load venues", { status: 500 });
  }

  const result = z.array(VenueSchema).safeParse(rows);

  if (!result.success) {
    console.error("Venue validation failed", result.error.issues);
    throw new Response("Invalid venue data", { status: 500 });
  }

  return { venues: result.data, isLoggedIn: !!user };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <GameMap venues={loaderData.venues} isLoggedIn={loaderData.isLoggedIn} />
  );
}
