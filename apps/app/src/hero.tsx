import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Portrait } from "./components";
import type { Expert } from "./experts";

export type Filtre = { specialite?: string; clientele?: string; expertise?: string };

// Le mot qui tourne dans le titre.
const MOTS = ["ton métier", "ta startup", "ton resto", "ton chantier", "ta levée de fonds", "ton expatriation", "ton LMNP"];

// Pastilles flottantes : chacune applique un vrai filtre de l'annuaire.
const PASTILLES: { texte: string; filtre: Filtre; place: string; teinte: string; delai: string }[] = [
  { texte: "🚀 Startups & tech", filtre: { specialite: "Startups & tech" }, place: "left-[3%] top-[22%] -rotate-6", teinte: "bg-lavande", delai: "0s" },
  { texte: "🍽️ Restaurants", filtre: { specialite: "Hôtellerie-restauration (CHR)" }, place: "left-[8%] top-[58%] rotate-3", teinte: "bg-abricot-clair", delai: "-1.5s" },
  { texte: "🧑‍💻 Freelances", filtre: { clientele: "Freelances & indépendants" }, place: "left-[1%] top-[84%] -rotate-2", teinte: "bg-citron-clair", delai: "-3s" },
  { texte: "🌍 Expatriation", filtre: { expertise: "Fiscalité internationale & expatriation" }, place: "right-[3%] top-[20%] rotate-6", teinte: "bg-ciel/60", delai: "-0.8s" },
  { texte: "💸 Levée de fonds", filtre: { expertise: "Levée de fonds & financement" }, place: "right-[7%] top-[55%] -rotate-3", teinte: "bg-pistache-clair", delai: "-2.2s" },
  { texte: "🏠 LMNP & SCI", filtre: { expertise: "Patrimoine & immobilier (LMNP, SCI)" }, place: "right-[1%] top-[82%] rotate-2", teinte: "bg-framboise-clair", delai: "-3.6s" },
];

function MotTournant() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % MOTS.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span key={i} className="mot-entre relative isolate inline-block text-basilic italic">
        {MOTS[i]}
        <span aria-hidden className="surligneur absolute inset-x-[-0.08em] bottom-[0.08em] -z-10 h-[0.32em] rounded-full bg-pistache" />
      </span>
      .
    </span>
  );
}

export function Hero({ experts, filtrer }: { experts: Expert[]; filtrer: (f: Filtre) => void }) {
  const visages = experts.filter((e) => e.photo).slice(0, 5);
  const choisir = (f: Filtre) => {
    filtrer(f);
    document.getElementById("annuaire")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="relative isolate overflow-hidden pt-18">
      {/* Fond : grille fine qui s'efface + taches de couleur qui dérivent */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="grille absolute inset-0" />
        <div className="tache absolute -top-32 left-[10%] size-[32rem] rounded-full bg-pistache/60 blur-3xl" />
        <div className="tache absolute top-10 right-[5%] size-[28rem] rounded-full bg-lavande/70 blur-3xl [animation-delay:-6s]" />
        <div className="tache absolute top-64 left-[40%] size-[24rem] rounded-full bg-citron/40 blur-3xl [animation-delay:-12s]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-creme" />
      </div>

      <section className="relative mx-auto max-w-7xl px-5 pt-14 pb-20 text-center sm:pt-20 sm:pb-28">
        {PASTILLES.map((p) => (
          <button
            key={p.texte}
            type="button"
            onClick={() => choisir(p.filtre)}
            style={{ animationDelay: p.delai }}
            className={`flotte absolute hidden xl:block ${p.place}`}
          >
            <span
              className={`${p.teinte} block rounded-full border border-encre/10 px-4 py-2 text-sm font-bold shadow-carte backdrop-blur transition hover:scale-110 hover:shadow-lg`}
            >
              {p.texte}
            </span>
          </button>
        ))}

        <a
          href="#annuaire"
          className="apparait inline-flex items-center gap-2 rounded-full border border-encre/10 bg-papier/70 py-1.5 pr-4 pl-2 text-sm font-medium shadow-sm backdrop-blur transition hover:bg-papier"
        >
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-basilic/60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-basilic" />
          </span>
          <span>
            <strong>{experts.length} experts-comptables</strong> en Loire-Atlantique
          </span>
          <span aria-hidden className="text-encre-douce">→</span>
        </a>

        <h1
          className="apparait mx-auto mt-7 max-w-5xl font-serif text-5xl leading-[1.05] font-bold tracking-tight text-balance sm:text-7xl"
          style={{ animationDelay: "80ms" }}
        >
          Trouve le conseiller qui connaît
          <span className="block">
            <MotTournant />
          </span>
        </h1>

        <p
          className="apparait mx-auto mt-6 max-w-2xl text-lg text-encre-douce sm:text-xl"
          style={{ animationDelay: "160ms" }}
        >
          Pas un expert-comptable au hasard : celui qui a déjà des clients comme toi. Filtre par secteur, type de clients et expertise.
        </p>

        <div
          className="apparait mt-9 flex flex-col items-center justify-center gap-5 sm:flex-row"
          style={{ animationDelay: "240ms" }}
        >
          <div className="flex flex-col items-center gap-2">
            <Link
              to="/trouver"
              className="group inline-flex items-center gap-2 rounded-full bg-encre px-7 py-3.5 font-bold text-creme shadow-carte transition hover:-translate-y-0.5 hover:bg-basilic"
            >
              Trouver mon comptable
              <span aria-hidden className="transition group-hover:translate-x-1">→</span>
            </Link>
            <span className="text-xs text-encre-douce">
              6 questions · 1 minute ·{" "}
              <a href="#annuaire" className="font-bold underline hover:text-encre">
                ou explorer l'annuaire
              </a>
            </span>
          </div>
          {visages.length > 0 && (
            <div className="flex items-center gap-3">
              <div className="flex -space-x-3">
                {visages.map((e) => (
                  <div key={e.id} className="rounded-full ring-3 ring-creme">
                    <Portrait expert={e} taille="xs" />
                  </div>
                ))}
              </div>
              <span className="text-left text-sm leading-tight text-encre-douce">
                <strong className="text-encre">+{experts.length - visages.length}</strong> experts
                <br />
                à Nantes et autour
              </span>
            </div>
          )}
        </div>

        {/* Mobile et tablette : les pastilles en ligne */}
        <div className="apparait mt-10 flex flex-wrap justify-center gap-2 xl:hidden" style={{ animationDelay: "320ms" }}>
          {PASTILLES.map((p) => (
            <button
              key={p.texte}
              type="button"
              onClick={() => choisir(p.filtre)}
              className={`${p.teinte} rounded-full border border-encre/10 px-3.5 py-1.5 text-sm font-bold transition active:scale-95`}
            >
              {p.texte}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
