import type { Route } from "./+types/home";
import { GameMap } from "../components/map/GameMap";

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

export default function Home() {
  return <GameMap />;
}
