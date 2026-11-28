import { createFileRoute, redirect } from "@tanstack/react-router";

// Sans département : on ouvre sur la Loire-Atlantique, là où l'annuaire a commencé.
export const Route = createFileRoute("/cabinets/")({
  beforeLoad: () => {
    throw redirect({ to: "/cabinets/$dep", params: { dep: "44" } });
  },
});
