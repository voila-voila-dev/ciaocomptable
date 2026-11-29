import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { Hero } from "../hero";

// Page d'accueil : uniquement l'accroche et l'accès au questionnaire (pas de liste d'experts).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Experts-comptables pour créateurs de contenu, HelloComptable" }] }),
  component: Accueil,
});

function Accueil() {
  const experts = getRouteApi("__root__").useLoaderData();
  return <Hero experts={experts} />;
}
