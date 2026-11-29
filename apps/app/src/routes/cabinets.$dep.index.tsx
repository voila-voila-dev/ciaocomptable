import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { type Cabinet, chargerDepartement, DEPARTEMENTS } from "../cabinets";
import { Etiquette } from "../components";
import { CLIENTELES, type Clientele, EXPERTISES, type Expertise } from "../taxonomie";

type Recherche = { q?: string; secteur?: string; clientele?: string; expertise?: string; ville?: string };
const texte = (v: unknown) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/cabinets/$dep/")({
  beforeLoad: ({ params }) => {
    if (!DEPARTEMENTS[params.dep]) throw notFound();
  },
  validateSearch: (s: Record<string, unknown>): Recherche => ({
    q: texte(s.q),
    secteur: texte(s.secteur),
    clientele: texte(s.clientele),
    expertise: texte(s.expertise),
    ville: texte(s.ville),
  }),
  head: () => ({ meta: [{ title: "Tous les cabinets d'expertise comptable de France, HelloComptable" }] }),
  component: Cabinets,
});

const sansAccents = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const valeurs = (l: Cabinet[], cle: (c: Cabinet) => string[]) => {
  const n = new Map<string, number>();
  for (const c of l) for (const v of cle(c)) n.set(v, (n.get(v) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v]) => v);
};
// Les fiches les plus renseignées d'abord.
const richesse = (c: Cabinet) =>
  (c.photo ? 2 : 0) + (c.logo ? 1 : 0) + (c.site_web ? 1 : 0) + c.expertises.length + c.secteurs.length + (c.clients ? 2 : 0);

const PAR_PAGE = 48;

export function useDepartement(dep: string) {
  const [cabinets, setCabinets] = useState<Cabinet[] | null>(null);
  useEffect(() => {
    setCabinets(null);
    chargerDepartement(dep).then(setCabinets);
  }, [dep]);
  return cabinets;
}

function Cabinets() {
  const { dep } = Route.useParams();
  const { q, secteur, clientele, expertise, ville } = Route.useSearch();
  const naviguer = useNavigate({ from: "/cabinets/$dep/" });
  const filtrer = (r: Partial<Recherche>) =>
    naviguer({ search: (s) => ({ ...s, ...r }), replace: true, resetScroll: false });
  const cabinets = useDepartement(dep);
  const [nb, setNb] = useState(PAR_PAGE);
  useEffect(() => setNb(PAR_PAGE), [dep, q, secteur, clientele, expertise, ville]);

  const liste = cabinets ?? [];
  const secteurs = useMemo(() => valeurs(liste, (c) => c.secteurs), [liste]);
  const clienteles = useMemo(() => valeurs(liste, (c) => c.clienteles), [liste]);
  const expertises = useMemo(() => valeurs(liste, (c) => [...c.expertises, ...c.expertises_deduites]), [liste]);
  const villes = useMemo(() => valeurs(liste, (c) => [c.ville]).sort((a, b) => a.localeCompare(b)), [liste]);

  const resultats = useMemo(() => {
    const mots = sansAccents(q ?? "").split(/\s+/).filter(Boolean);
    return liste
      .filter((c) => {
        if (secteur && !c.secteurs.includes(secteur)) return false;
        if (clientele && !c.clienteles.includes(clientele)) return false;
        if (expertise && !c.expertises.includes(expertise) && !c.expertises_deduites.includes(expertise)) return false;
        if (ville && c.ville !== ville) return false;
        if (!mots.length) return true;
        const t = sansAccents(
          [c.nom, c.ville, c.cp, c.accroche, c.description, c.clients, ...c.experts.flatMap((e) => [e.prenom, e.nom]), ...c.secteurs, ...c.expertises, ...c.clienteles].join(" "),
        );
        return mots.every((m) => t.includes(m));
      })
      .sort((a, b) => richesse(b) - richesse(a) || a.nom.localeCompare(b.nom));
  }, [liste, q, secteur, clientele, expertise, ville]);

  const filtre = q || secteur || clientele || expertise || ville;

  return (
    <main className="mx-auto max-w-7xl px-5 pt-26 pb-20">
      <section className="py-8">
        <h1 className="max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-5xl">
          Tous les cabinets de <em className="text-basilic">France</em>.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-encre-douce">
          Les cabinets inscrits à l'Ordre des experts-comptables, avec ce que leur site dit de leurs clients et de leurs
          expertises.
        </p>
      </section>

      <div className="rounded-lg bg-papier p-5 shadow-carte">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <Choix
            libelle="Département"
            valeur={dep}
            options={Object.entries(DEPARTEMENTS).map(([code, nom]) => [code, `${code} · ${nom}`])}
            onChange={(v) => naviguer({ to: "/cabinets/$dep", params: { dep: v ?? "44" }, search: (s) => ({ ...s, ville: undefined }), resetScroll: false })}
          />
          <label className="relative block">
            <span className="sr-only">Rechercher</span>
            <span aria-hidden className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2">
              <svg viewBox="0 0 24 24" className="size-4 text-encre-douce" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" strokeLinecap="round" /></svg>
            </span>
            <input
              type="search"
              value={q ?? ""}
              onChange={(ev) => filtrer({ q: ev.target.value || undefined })}
              placeholder="Cabinet, expert, ville, métier… (ex. : restaurant, LMNP, médecin)"
              className="w-full rounded-sm border border-trait bg-creme py-3 pr-5 pl-12 outline-none focus:border-basilic"
            />
          </label>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Choix libelle="Secteur" valeur={secteur} tous="Tous les secteurs" options={secteurs.map((v) => [v, `${v}`])} onChange={(v) => filtrer({ secteur: v })} />
          <Choix
            libelle="Type de clients"
            valeur={clientele}
            tous="Tous les clients"
            options={clienteles.map((v) => [v, v])}
            onChange={(v) => filtrer({ clientele: v })}
          />
          <Choix
            libelle="Expertise"
            valeur={expertise}
            tous="Toutes les expertises"
            options={expertises.map((v) => [v, v])}
            onChange={(v) => filtrer({ expertise: v })}
          />
          <Choix libelle="Ville" valeur={ville} tous="Toutes les villes" options={villes.map((v) => [v, v])} onChange={(v) => filtrer({ ville: v })} />
        </div>
      </div>

      <p className="mt-8 mb-4 text-sm text-encre-douce" aria-live="polite">
        {cabinets === null
          ? "Chargement…"
          : `${resultats.length} ${resultats.length > 1 ? "cabinets" : "cabinet"} · ${DEPARTEMENTS[dep]}`}
        {filtre && (
          <button
            type="button"
            onClick={() => filtrer({ q: undefined, secteur: undefined, clientele: undefined, expertise: undefined, ville: undefined })}
            className="ml-3 font-bold text-basilic underline"
          >
            Tout effacer
          </button>
        )}
      </p>

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {resultats.slice(0, nb).map((c) => (
          <li key={c.id} className="min-w-0">
            <CarteCabinet cabinet={c} dep={dep} />
          </li>
        ))}
      </ul>
      {resultats.length > nb && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setNb(nb + PAR_PAGE * 2)}
            className="rounded-sm px-6 py-3 bg-pistache font-medium text-encre border border-ligne-cta transition hover:bg-jaune-survol"
          >
            Voir plus ({resultats.length - nb} restants)
          </button>
        </div>
      )}
      {cabinets !== null && resultats.length === 0 && (
        <p className="rounded-lg bg-papier p-10 text-center text-encre-douce">
          Aucun cabinet ne correspond. Essayez un autre mot ou retirez un filtre.
        </p>
      )}
    </main>
  );
}

export function Vignette({ cabinet: c, taille = "size-16" }: { cabinet: Cabinet; taille?: string }) {
  const [rate, setRate] = useState(false);
  const src = !rate && (c.logo ?? c.photo);
  if (src)
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => setRate(true)}
        className={`${taille} shrink-0 rounded-lg border border-trait bg-papier object-contain p-1`}
      />
    );
  return (
    <div aria-hidden className={`${taille} flex shrink-0 items-center justify-center rounded-lg bg-pistache-clair font-serif text-xl font-bold italic`}>
      {c.nom.replace(/^(cabinet|sarl|sas|scp|selarl|soci[ée]t[ée])\s+/i, "")[0]}
    </div>
  );
}

function CarteCabinet({ cabinet: c, dep }: { cabinet: Cabinet; dep: string }) {
  const experts = c.experts.map((e) => `${e.prenom} ${e.nom}`);
  return (
    <article className="group relative flex h-full flex-col rounded-xl bg-papier p-4 shadow-carte transition hover:-translate-y-0.5 hover:shadow-carte">
      <div className="flex items-start gap-3">
        <Vignette cabinet={c} />
        <div className="min-w-0">
          <h2 className="font-serif text-lg leading-tight font-semibold">
            <Link
              to="/cabinets/$dep/$id"
              params={{ dep, id: String(c.id) }}
              className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-basilic"
            >
              {c.nom}
            </Link>
          </h2>
          <p className="mt-0.5 truncate text-sm text-encre-douce">{c.ville}</p>
          {experts.length > 0 && (
            <p className="mt-0.5 truncate text-sm text-encre">
              {experts.slice(0, 2).join(", ")}
              {experts.length > 2 && ` +${experts.length - 2}`}
            </p>
          )}
        </div>
      </div>
      {(c.clients ?? c.description ?? c.accroche) && (
        <p className="mt-3 line-clamp-2 text-sm text-encre-douce">{c.clients ?? c.description ?? c.accroche}</p>
      )}
      <div className="mt-auto flex gap-1.5 overflow-hidden pt-3 [mask-image:linear-gradient(to_right,black_85%,transparent)]">
        {c.secteurs.map((s) => (
          <Etiquette key={s}>{s}</Etiquette>
        ))}
        {c.expertises.slice(0, 3).map((x) => (
          <span key={x} className="shrink-0 rounded-sm bg-creme px-3 py-1 text-xs font-medium whitespace-nowrap">
            {x}
          </span>
        ))}
        {c.reseau && (
          <span className="shrink-0 rounded-sm border border-trait px-3 py-1 text-xs font-bold whitespace-nowrap text-encre-douce">
            Réseau
          </span>
        )}
      </div>
    </article>
  );
}

function Choix(props: {
  libelle: string;
  valeur?: string;
  tous?: string;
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
          props.valeur && props.tous ? "border-basilic bg-pistache-clair" : "border-trait bg-creme"
        }`}
      >
        {props.tous && <option value="">{props.tous}</option>}
        {props.options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
      <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}
