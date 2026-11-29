import { createFileRoute, getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { Carte } from "../components";
import { BESOINS_CREATEURS, besoinsDe, PROFILS_CREATEURS, profilsDe } from "../createurs";
import type { Expert } from "../experts";
import { Hero } from "../hero";
import { slug } from "../sections";

type Recherche = { q?: string; profil?: string; besoin?: string; ville?: string };

const texte = (v: unknown) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): Recherche => ({
    q: texte(s.q),
    profil: texte(s.profil),
    besoin: texte(s.besoin),
    ville: texte(s.ville),
  }),
  head: () => ({ meta: [{ title: "Experts-comptables pour créateurs de contenu, HelloCompta" }] }),
  component: Annuaire,
});

const sansAccents = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function compter(experts: Expert[], cle: (e: Expert) => string[]) {
  const n = new Map<string, number>();
  for (const e of experts) for (const v of cle(e)) n.set(v, (n.get(v) ?? 0) + 1);
  return n;
}

function Annuaire() {
  const experts = getRouteApi("__root__").useLoaderData();
  const { q, profil, besoin, ville } = Route.useSearch();
  const naviguer = useNavigate({ from: "/" });
  const filtrer = (r: Recherche) =>
    naviguer({ search: (s) => ({ ...s, ...r }), replace: true, resetScroll: false });

  const parProfil = useMemo(() => compter(experts, (e) => profilsDe(e).map((p) => p.cle)), [experts]);
  const parBesoin = useMemo(() => compter(experts, (e) => besoinsDe(e).map((b) => b.cle)), [experts]);
  const villes = useMemo(
    () => [...compter(experts, (e) => (e.ville ? [e.ville] : [])).entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    [experts],
  );

  const resultats = useMemo(() => {
    const mots = sansAccents(q ?? "").split(/\s+/).filter(Boolean);
    return experts.filter((e) => {
      const profils = profilsDe(e);
      const besoins = besoinsDe(e);
      if (profil && !profils.some((p) => p.cle === profil)) return false;
      if (besoin && !besoins.some((b) => b.cle === besoin)) return false;
      if (ville && e.ville !== ville) return false;
      const texte = sansAccents(
        [
          e.prenom,
          e.nom,
          e.cabinet,
          e.ville,
          e.createur ? "createurs influenceurs youtube" : "",
          ...profils.map((p) => `${p.nom} ${p.aide}`),
          ...besoins.map((b) => `${b.nom} ${b.aide}`),
          ...e.expertises,
          ...e.clienteles,
        ].join(" "),
      );
      return mots.every((m) => texte.includes(m));
    });
  }, [experts, q, profil, besoin, ville]);

  return (
    <>
      <Hero experts={experts} filtrer={filtrer} />
      <Sujets />
      <main id="annuaire" className="mx-auto max-w-7xl scroll-mt-6 px-5 pb-20">
        <div className="rounded-lg bg-papier p-5 shadow-carte">
          <div>
            <label className="relative block">
              <span className="sr-only">Rechercher</span>
              <span aria-hidden className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2">
                <svg viewBox="0 0 24 24" className="size-4 text-encre-douce" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" strokeLinecap="round" /></svg>
              </span>
              <input
                type="search"
                value={q ?? ""}
                onChange={(ev) => filtrer({ q: ev.target.value || undefined })}
                placeholder="Nom, cabinet, sujet… (ex. : YouTube, sponsoring, artiste-auteur)"
                className="w-full rounded-sm border border-trait bg-creme py-3 pr-5 pl-12 outline-none focus:border-basilic"
              />
            </label>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Choix
              libelle="Profil de créateur"
              valeur={profil}
              tous="Tous les créateurs"
              options={PROFILS_CREATEURS.filter((p) => parProfil.get(p.cle)).map((p) => [p.cle, p.nom])}
              onChange={(v) => filtrer({ profil: v })}
            />
            <Choix
              libelle="Besoin"
              valeur={besoin}
              tous="Tous les besoins"
              options={BESOINS_CREATEURS.filter((b) => parBesoin.get(b.cle)).map((b) => [b.cle, b.nom])}
              onChange={(v) => filtrer({ besoin: v })}
            />
            <Choix
              libelle="Ville"
              valeur={ville}
              tous="Toutes les villes"
              options={villes.map(([v]) => [v, v])}
              onChange={(v) => filtrer({ ville: v })}
            />
          </div>

        </div>

        <p className="mt-8 mb-4 text-sm text-encre-douce" aria-live="polite">
          {resultats.length} {resultats.length > 1 ? "résultats" : "résultat"}
          {(q || profil || besoin || ville) && (
            <button
              type="button"
              onClick={() => filtrer({ q: undefined, profil: undefined, besoin: undefined, ville: undefined })}
              className="ml-3 font-bold text-basilic underline"
            >
              Tout effacer
            </button>
          )}
        </p>

        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {resultats.map((e) => (
            <li key={e.id} className="min-w-0">
              <Carte expert={e} />
            </li>
          ))}
        </ul>
        {resultats.length === 0 && (
          <p className="rounded-lg bg-papier p-10 text-center text-encre-douce">
            Aucun expert-comptable ne correspond. Essayez un autre mot ou retirez un filtre.
          </p>
        )}
      </main>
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
        className={`w-full appearance-none rounded-sm border py-3 pr-11 pl-5 font-medium ${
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

// Les sujets d'un créateur que l'expert-comptable doit maîtriser : chacun mène à sa page.
function Sujets() {
  return (
    <section aria-labelledby="sujets" className="mx-auto max-w-7xl px-5 pb-16">
      <p className="text-[11px] tracking-wider text-encre-douce uppercase">Économie des créateurs</p>
      <h2 id="sujets" className="mt-2 font-serif text-3xl leading-tight sm:text-4xl">
        Vos sujets de créateur, enfin compris
      </h2>
      <ul className="mt-6 grid gap-px overflow-hidden rounded-lg border border-trait bg-trait sm:grid-cols-2 lg:grid-cols-4">
        {BESOINS_CREATEURS.map((b) => (
          <li key={b.cle} className="bg-papier">
            <Link
              to="/$rubrique/$slug"
              params={{ rubrique: "besoins", slug: slug(b.nom) }}
              className="group flex h-full flex-col gap-2 p-5 transition hover:bg-creme"
            >
              <span className="font-serif text-xl leading-snug">{b.nom}</span>
              <span className="text-sm text-encre-douce">{b.aide}</span>
              <span aria-hidden className="mt-auto pt-2 text-sm text-basilic transition group-hover:translate-x-1">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
