import { createFileRoute, getRouteApi, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { Carte } from "../components";
import { CARTES, PISTES } from "../cartes";
import { Hero } from "../hero";
import { emoji, type Expert } from "../experts";
import { CLIENTELES, type Clientele, EXPERTISES, type Expertise } from "../taxonomie";

type Recherche = { q?: string; specialite?: string; clientele?: string; expertise?: string; ville?: string; carte?: number };

const texte = (v: unknown) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): Recherche => ({
    q: texte(s.q),
    specialite: texte(s.specialite),
    clientele: texte(s.clientele),
    expertise: texte(s.expertise),
    ville: texte(s.ville),
    carte: [1, 2, 3, 4, 5, 6].includes(Number(s.carte)) ? Number(s.carte) : undefined,
  }),
  head: () => ({ meta: [{ title: "Annuaire des experts-comptables, Ciao Comptable" }] }),
  component: Annuaire,
});

const sansAccents = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function compter(experts: Expert[], cle: (e: Expert) => string[]) {
  const n = new Map<string, number>();
  for (const e of experts) for (const v of cle(e)) n.set(v, (n.get(v) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function Annuaire() {
  const experts = getRouteApi("__root__").useLoaderData();
  const { q, specialite, clientele, expertise, ville, carte } = Route.useSearch();
  const naviguer = useNavigate({ from: "/" });
  const filtrer = (r: Recherche) =>
    naviguer({ search: (s) => ({ ...s, ...r }), replace: true, resetScroll: false });

  const specialites = useMemo(() => compter(experts, (e) => e.specialites), [experts]);
  const clienteles = useMemo(() => compter(experts, (e) => e.clienteles), [experts]);
  const expertises = useMemo(
    () => compter(experts, (e) => [...e.expertises, ...e.expertises_deduites]),
    [experts],
  );
  const villes = useMemo(() => compter(experts, (e) => (e.ville ? [e.ville] : [])), [experts]);

  const resultats = useMemo(() => {
    const mots = sansAccents(q ?? "").split(/\s+/).filter(Boolean);
    return experts.filter((e) => {
      if (specialite && !e.specialites.includes(specialite)) return false;
      if (clientele && !e.clienteles.includes(clientele)) return false;
      if (expertise && !e.expertises.includes(expertise) && !e.expertises_deduites.includes(expertise)) return false;
      if (ville && e.ville !== ville) return false;
      const texte = sansAccents(
        [
          e.prenom,
          e.nom,
          e.cabinet,
          e.ville,
          ...e.specialites,
          ...e.expertises,
          ...e.expertises_deduites,
          ...e.clienteles,
          e.typologie_clients,
        ].join(" "),
      );
      return mots.every((m) => texte.includes(m));
    });
  }, [experts, q, specialite, clientele, expertise, ville]);

  // Ce qui colle à la recherche ressort sur les cartes.
  const actif = (v: string) => {
    if (v === specialite || v === clientele || v === expertise) return true;
    const t = sansAccents(v);
    return sansAccents(q ?? "").split(/\s+/).some((m) => m.length >= 3 && t.includes(m));
  };
  const Piste = carte ? CARTES[carte as keyof typeof CARTES] : null;
  const grille =
    carte === 3
      ? "grid grid-cols-1 gap-3"
      : carte === 6
        ? "grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
        : "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  return (
    <>
      <Hero experts={experts} filtrer={filtrer} />
      <main id="annuaire" className="mx-auto max-w-7xl scroll-mt-6 px-5 pb-20">
        <div className="rounded-[20px] bg-papier p-5 shadow-carte">
          <div>
            <label className="relative block">
              <span className="sr-only">Rechercher</span>
              <span aria-hidden className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2">
                🔎
              </span>
              <input
                type="search"
                value={q ?? ""}
                onChange={(ev) => filtrer({ q: ev.target.value || undefined })}
                placeholder="Nom, cabinet, expertise… (ex. : expatriation, LMNP, restaurant)"
                className="w-full rounded-full border border-trait bg-creme py-3 pr-5 pl-12 outline-none focus:border-basilic"
              />
            </label>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Choix
              libelle="Secteur"
              valeur={specialite}
              tous="🧭 Tous les secteurs"
              options={specialites.map(([v]) => [v, `${emoji(v)} ${v}`])}
              onChange={(v) => filtrer({ specialite: v })}
            />
            <Choix
              libelle="Type de clients"
              valeur={clientele}
              tous="👥 Tous les clients"
              options={clienteles.map(([v]) => [v, `${CLIENTELES[v as Clientele] ?? ""} ${v}`])}
              onChange={(v) => filtrer({ clientele: v })}
            />
            <Choix
              libelle="Expertise"
              valeur={expertise}
              tous="✨ Toutes les expertises"
              options={expertises.map(([v]) => [v, `${EXPERTISES[v as Expertise] ?? ""} ${v}`])}
              onChange={(v) => filtrer({ expertise: v })}
            />
            <Choix
              libelle="Ville"
              valeur={ville}
              tous="📍 Toutes les villes"
              options={villes.map(([v]) => [v, v])}
              onChange={(v) => filtrer({ ville: v })}
            />
          </div>

        </div>

        <p className="mt-8 mb-4 text-sm text-encre-douce" aria-live="polite">
          {resultats.length} {resultats.length > 1 ? "résultats" : "résultat"}
          {(q || specialite || clientele || expertise || ville) && (
            <button
              type="button"
              onClick={() => filtrer({ q: undefined, specialite: undefined, clientele: undefined, expertise: undefined, ville: undefined })}
              className="ml-3 font-bold text-basilic underline"
            >
              Tout effacer
            </button>
          )}
        </p>

        <ul className={grille}>
          {resultats.map((e) => (
            <li key={e.id} className="min-w-0">
              {Piste ? <Piste expert={e} actif={actif} /> : <Carte expert={e} />}
            </li>
          ))}
        </ul>
        {resultats.length === 0 && (
          <p className="rounded-[20px] bg-papier p-10 text-center text-encre-douce">
            Aucun expert-comptable ne correspond. Essaie un autre mot ou enlève un filtre.
          </p>
        )}
      </main>

      {/* Comparateur de pistes de carte (temporaire) */}
      <nav className="fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 gap-1 overflow-x-auto rounded-full bg-encre p-1.5 text-sm text-papier shadow-carte">
        {[{ n: undefined, nom: "Actuelle" }, ...PISTES].map((p) => (
          <button
            key={p.nom}
            type="button"
            onClick={() => filtrer({ carte: p.n })}
            className={`shrink-0 rounded-full px-3 py-1.5 font-bold whitespace-nowrap ${carte === p.n ? "bg-pistache text-encre" : "hover:bg-papier/15"}`}
          >
            {p.n ? `${p.n}. ` : ""}
            {p.nom}
          </button>
        ))}
      </nav>
    </>
  );
}

function Choix(props: {
  libelle: string;
  valeur?: string;
  tous: string;
  options: [string, string][];
  onChange: (v: string | undefined) => void;
}) {
  return (
    <label className="relative">
      <span className="sr-only">{props.libelle}</span>
      <select
        value={props.valeur ?? ""}
        onChange={(ev) => props.onChange(ev.target.value || undefined)}
        className={`w-full appearance-none rounded-full border py-3 pr-11 pl-5 font-medium ${
          props.valeur ? "border-basilic bg-pistache-clair" : "border-trait bg-creme"
        }`}
      >
        <option value="">{props.tous}</option>
        {props.options.map(([v, texte]) => (
          <option key={v} value={v}>
            {texte}
          </option>
        ))}
      </select>
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}
