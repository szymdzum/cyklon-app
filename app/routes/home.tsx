import type { Route } from "./+types/home";
import { GameMap } from "../components/map/GameMap";
import { createSupabaseServerClient } from "../lib/supabase.server";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Cyklon - Znajdź graczy w swojej okolicy" },
    {
      name: "description",
      content:
        "Mapa graczy i wydarzeń planszówkowych w Polsce. Znajdź ludzi do gry blisko siebie.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { supabase } = createSupabaseServerClient(request);

  const { data: venues } = await supabase.rpc("get_venues");

  return { venues: venues ?? [] };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return <GameMap venues={loaderData.venues} />;
}
