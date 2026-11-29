import { getRouteApi, Link } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Portrait } from "./components";
import { type CleRubrique, aLaUne, RUBRIQUES, type Section, sections } from "./sections";

const racine = getRouteApi("__root__");

// Barre de navigation fixe. Au survol d'une rubrique, un grand panneau s'ouvre : la liste des sections à gauche,
// et à droite un aperçu qui change avec la section survolée (nombre d'experts, ceux à la une, lien vers sa page).
export function Navigation() {
  const experts = racine.useLoaderData();
  const parRubrique = useMemo(
    () => Object.fromEntries(RUBRIQUES.map((r) => [r.cle, sections(r, experts)])) as Record<CleRubrique, Section[]>,
    [experts],
  );

  const [ouvert, setOuvert] = useState<CleRubrique | null>(null);
  const [survol, setSurvol] = useState<string | null>(null);
  const [defile, setDefile] = useState(false);
  const [mobile, setMobile] = useState(false);
  const fermeture = useRef<ReturnType<typeof setTimeout>>(undefined);

  // La pastille qui glisse sous l'onglet survolé.
  const onglets = useRef<Partial<Record<CleRubrique, HTMLButtonElement | null>>>({});
  const [pastille, setPastille] = useState<{ x: number; l: number } | null>(null);
  useLayoutEffect(() => {
    const b = ouvert && onglets.current[ouvert];
    if (b) setPastille({ x: b.offsetLeft, l: b.offsetWidth });
  }, [ouvert]);

  useEffect(() => {
    const f = () => setDefile(window.scrollY > 8);
    f();
    window.addEventListener("scroll", f, { passive: true });
    const echap = (ev: KeyboardEvent) => ev.key === "Escape" && (setOuvert(null), setMobile(false));
    window.addEventListener("keydown", echap);
    return () => {
      window.removeEventListener("scroll", f);
      window.removeEventListener("keydown", echap);
    };
  }, []);

  const ouvrir = (cle: CleRubrique) => {
    clearTimeout(fermeture.current);
    if (cle !== ouvert) setSurvol(parRubrique[cle][0]?.slug ?? null);
    setOuvert(cle);
  };
  const fermerBientot = () => {
    clearTimeout(fermeture.current);
    fermeture.current = setTimeout(() => setOuvert(null), 160);
  };
  const fermer = () => {
    setOuvert(null);
    setMobile(false);
  };

  const rubrique = RUBRIQUES.find((r) => r.cle === ouvert);
  const liste = ouvert ? parRubrique[ouvert] : [];
  const apercu = liste.find((s) => s.slug === survol) ?? liste[0];
  const plein = defile || ouvert || mobile;

  return (
    <header className="fixed inset-x-0 top-0 z-50" onMouseLeave={fermerBientot} onMouseEnter={() => clearTimeout(fermeture.current)}>
      <div
        className={`border-b border-trait transition-colors duration-300 ${plein ? "bg-pistache-clair/95 backdrop-blur-xl" : "bg-pistache-clair"}`}
      >
        <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5">
          <Link to="/" aria-label="HelloComptable, accueil" onClick={fermer} className="shrink-0">
            <span className="flex items-center gap-2">
              <img src="/logo.svg" alt="" className="size-8" />
              <span className="font-serif text-[22px] leading-none font-medium tracking-tight">HelloComptable</span>
            </span>
          </Link>

          {/* Onglets (ordinateur) */}
          <div className="relative hidden items-center gap-0.5 p-1 md:flex">
            <span
              aria-hidden
              className="absolute top-1 bottom-1 rounded-sm border border-trait bg-papier shadow-sm transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
              style={{ left: pastille?.x ?? 0, width: pastille?.l ?? 0, opacity: ouvert ? 1 : 0 }}
            />
            {RUBRIQUES.map((r) => (
              <button
                key={r.cle}
                ref={(b) => {
                  onglets.current[r.cle] = b;
                }}
                type="button"
                aria-expanded={ouvert === r.cle}
                aria-controls="mega-menu"
                onMouseEnter={() => ouvrir(r.cle)}
                onFocus={() => ouvrir(r.cle)}
                onClick={() => (ouvert === r.cle ? setOuvert(null) : ouvrir(r.cle))}
                className={`relative flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-[13px] font-medium transition-colors duration-300 ${
                  ouvert === r.cle ? "text-encre" : "text-encre-douce hover:text-encre"
                }`}
              >
                {r.libelle}
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className={`size-3.5 transition-transform duration-300 ${ouvert === r.cle ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ))}
          </div>


          {/* Pendant du logo, pour garder les onglets au centre */}
          <span aria-hidden className="invisible hidden items-center gap-2 md:flex">
            <span className="size-8" />
            <span className="font-serif text-[22px] leading-none font-medium tracking-tight">HelloComptable</span>
          </span>

          <button
            type="button"
            aria-expanded={mobile}
            aria-label="Menu"
            onClick={() => setMobile((m) => !m)}
            className="flex size-11 items-center justify-center rounded-sm border border-trait bg-papier md:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              {mobile ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
            </svg>
          </button>
        </nav>
      </div>

      {/* Méga-menu (ordinateur) */}
      <div
        id="mega-menu"
        className={`absolute inset-x-0 top-full hidden px-5 pt-2 md:block ${ouvert ? "" : "pointer-events-none"}`}
      >
        <div
          className={`mx-auto max-w-7xl origin-top overflow-hidden rounded-xl border border-encre/5 bg-papier shadow-[0_16px_40px_-20px_rgba(34,34,32,0.25)] transition duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
            ouvert ? "translate-y-0 scale-100 opacity-100" : "-translate-y-2 scale-[0.98] opacity-0"
          }`}
        >
          {rubrique && apercu && (
            <div className="grid grid-cols-[1fr_360px] lg:grid-cols-[1fr_400px]">
              <div className="p-6 lg:p-8">
                <p className="text-xs font-extrabold tracking-widest text-encre-douce uppercase">{rubrique.accroche}</p>
                <ul key={rubrique.cle} className="mt-4 grid grid-cols-2 gap-1 lg:grid-cols-3">
                  {liste.map((s, i) => (
                    <li key={s.slug} className="cascade" style={{ animationDelay: `${i * 18}ms` }}>
                      <Link
                        to="/$rubrique/$slug"
                        params={{ rubrique: rubrique.cle, slug: s.slug }}
                        onMouseEnter={() => setSurvol(s.slug)}
                        onFocus={() => setSurvol(s.slug)}
                        onClick={fermer}
                        className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 transition ${
                          apercu.slug === s.slug ? "bg-creme" : "hover:bg-creme"
                        }`}
                      >
                        <span
                          className={`${s.teinte} flex size-10 shrink-0 items-center justify-center rounded-sm border border-trait font-mono text-xs font-medium transition duration-300 ${
                            apercu.slug === s.slug ? "border-ligne-cta" : ""
                          }`}
                        >
                          {s.emoji}
                        </span>
                        <span className="min-w-0">
                          <span className="line-clamp-2 block text-sm leading-tight font-bold">{s.nom}</span>
                          <span className="block text-xs text-encre-douce">
                            {s.experts.length} expert{s.experts.length > 1 ? "s" : ""}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <Apercu rubrique={rubrique.cle} section={apercu} fermer={fermer} />
            </div>
          )}
        </div>
      </div>

      {/* Menu mobile */}
      {mobile && (
        <div className="fixed inset-x-0 top-18 bottom-0 overflow-y-auto bg-creme px-5 pb-10 md:hidden">
          {RUBRIQUES.map((r) => (
            <details key={r.cle} className="group border-b border-trait py-2" open={r.cle === "createurs"}>
              <summary className="flex cursor-pointer list-none items-center justify-between py-3 font-serif text-2xl font-bold">
                {r.libelle}
                <svg aria-hidden viewBox="0 0 24 24" className="size-4 transition group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m6 9 6 6 6-6" /></svg>
              </summary>
              <ul className="grid gap-1 pb-3">
                {parRubrique[r.cle].map((s) => (
                  <li key={s.slug}>
                    <Link
                      to="/$rubrique/$slug"
                      params={{ rubrique: r.cle, slug: s.slug }}
                      onClick={fermer}
                      className="flex items-center gap-3 rounded-lg px-2 py-2 active:bg-papier"
                    >
                      <span className={`${s.teinte} flex size-9 shrink-0 items-center justify-center rounded-sm border border-trait font-mono text-xs font-medium`}>{s.emoji}</span>
                      <span className="flex-1 font-bold">{s.nom}</span>
                      <span className="text-sm text-encre-douce">{s.experts.length}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      )}
    </header>
  );
}

// L'aperçu à droite du méga-menu : il se redessine pour chaque section survolée.
function Apercu({ rubrique, section: s, fermer }: { rubrique: CleRubrique; section: Section; fermer: () => void }) {
  const une = aLaUne(s.nom, s.experts, 3);
  const autres = s.experts.filter((e) => !une.includes(e));
  return (
    <div className={`${s.teinte} relative overflow-hidden p-6 lg:p-8`}>
            <div key={s.slug} className="fondu relative flex h-full flex-col">
        <div className="flex items-center gap-3">
          <span className="flex size-14 items-center justify-center rounded-sm border border-trait bg-papier font-mono text-base font-medium">{s.emoji}</span>
          <div className="min-w-0">
            <p className="font-serif text-2xl leading-tight font-bold text-balance">{s.nom}</p>
            <p className="text-sm text-encre/70">
              {s.experts.length} expert{s.experts.length > 1 ? "s" : ""}-comptable{s.experts.length > 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {une.length > 0 && (
          <>
            <p className="mt-6 flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-encre/60 uppercase">
              À la une
            </p>
            <ul className="mt-2 grid gap-2">
              {une.map((e) => (
                <li key={e.id}>
                  <Link
                    to="/experts/$id"
                    params={{ id: String(e.id) }}
                    onClick={fermer}
                    className="flex items-center gap-3 rounded-lg bg-papier/80 p-2 pr-3 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:bg-papier hover:shadow-carte"
                  >
                    <Portrait expert={e} taille="xs" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">
                        {e.prenom} {e.nom}
                      </span>
                      <span className="block truncate text-xs text-encre-douce">
                        {[e.cabinet, e.ville].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          {autres.length > 0 ? (
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {autres.slice(0, 4).map((e) => (
                  <div key={e.id} className="rounded-full ring-2 ring-papier">
                    <Portrait expert={e} taille="xs" />
                  </div>
                ))}
              </div>
              <span className="text-xs font-bold text-encre/70">+{autres.length}</span>
            </div>
          ) : (
            <span />
          )}
          <Link
            to="/$rubrique/$slug"
            params={{ rubrique, slug: s.slug }}
            onClick={fermer}
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-pistache px-4 py-2.5 text-sm font-semibold text-encre transition hover:bg-jaune-survol border border-ligne-cta"
          >
            Voir la page
            <span aria-hidden className="transition group-hover:translate-x-0.5">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
