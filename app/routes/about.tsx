import type { Route } from "./+types/about";
import { PageShell } from "../components/PageShell";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "O projekcie | Cyklon" },
    {
      name: "description",
      content:
        "Cyklon - platforma do znajdowania graczy planszowkowych w Polsce.",
    },
  ];
}

export default function About() {
  return (
    <PageShell title="O projekcie" maxWidth="2xl">
      <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
        <h2 className="text-xl font-bold">Czym jest Cyklon?</h2>
        <p className="text-sm text-gray-700 leading-relaxed">
          Cyklon to platforma do znajdowania graczy i wydarzen planszowkowych w
          Polsce. Mapa pokazuje kawiarnie planszowkowe, sklepy z grami, kluby i
          inne miejsca gdzie mozna zagrac w gry planszowe.
        </p>
        <p className="text-sm text-gray-700 leading-relaxed">
          Projekt powstal z prostej obserwacji: znalezienie ludzi do gry w
          planszowki to nadal najwiekszy problem hobbystow. Grupy na Facebooku
          pomagaja, ale brakuje jednego miejsca gdzie widac co sie dzieje w
          Twoim miescie.
        </p>
      </section>

      <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
        <h2 className="text-xl font-bold">Co planujemy?</h2>
        <ul className="text-sm text-gray-700 space-y-2 list-disc list-inside">
          <li>Tworzenie sesji planszowkowych widocznych na mapie</li>
          <li>Integracja z BoardGameGeek (synchronizacja kolekcji)</li>
          <li>Grupowy dobieracz gier (co zagrac z tymi ludzmi?)</li>
          <li>Komentarze i kontakt z organizatorem</li>
        </ul>
      </section>

      <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
        <h2 className="text-xl font-bold">Kontakt</h2>
        <p className="text-sm text-gray-700">
          Masz pytania, sugestie lub chcesz dodac swoje miejsce? Napisz na{" "}
          <a
            href="mailto:szymon@kumak.dev"
            className="text-blue-600 hover:underline"
          >
            szymon@kumak.dev
          </a>
        </p>
      </section>
    </PageShell>
  );
}
