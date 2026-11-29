import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Portrait } from "./components";
import { PROFILS_CREATEURS } from "./createurs";
import type { Expert } from "./experts";

export type Filtre = { profil?: string; besoin?: string };

// Le mot qui tourne dans le titre : « L'expert-comptable qui comprend {vos revenus YouTube}. »
const MOTS = [
  "vos revenus YouTube",
  "vos contrats de marque",
  "votre statut d'artiste-auteur",
  "vos revenus Twitch",
  "votre studio de montage",
  "votre TVA sur TikTok",
  "votre agence",
];

// Pastilles flottantes : un profil de créateur chacune, qui filtre l'annuaire.
const PLACES = [
  "left-[3%] top-[7%]",
  "left-[8%] top-[58%]",
  "left-[1%] top-[84%]",
  "right-[3%] top-[7%]",
  "right-[7%] top-[55%]",
  "right-[1%] top-[82%]",
];
const PASTILLES = PROFILS_CREATEURS.map((p, n) => ({
  texte: p.court,
  filtre: { profil: p.cle } as Filtre,
  place: PLACES[n % PLACES.length],
  teinte: "bg-papier",
  delai: `${-n * 0.7}s`,
}));

function MotTournant() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % MOTS.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span key={i} className="mot-entre relative isolate inline-block text-encre italic">
        {MOTS[i]}
        <span aria-hidden className="surligneur absolute inset-x-[-0.06em] top-1/2 -z-10 h-[0.76em] -translate-y-[46%] bg-pistache" />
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
              className={`${p.teinte} block rounded-sm border border-encre/10 px-4 py-2 text-sm font-bold shadow-carte backdrop-blur transition hover:scale-110 hover:shadow-lg`}
            >
              {p.texte}
            </span>
          </button>
        ))}

        <a
          href="#annuaire"
          className="apparait inline-flex items-center gap-2 rounded-sm border border-encre/10 bg-papier/70 py-1.5 pr-4 pl-2 text-sm font-medium shadow-sm backdrop-blur transition hover:bg-papier"
        >
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-basilic/60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-basilic" />
          </span>
          <span>
            <strong>Experts-comptables</strong> pour les créateurs de contenu
          </span>
          <span aria-hidden className="text-encre-douce">→</span>
        </a>

        <h1
          className="apparait mx-auto mt-7 max-w-5xl font-serif text-5xl leading-[1.05] font-bold tracking-tight text-balance sm:text-7xl"
          style={{ animationDelay: "80ms" }}
        >
          L'expert-comptable qui comprend
          <span className="block">
            <MotTournant />
          </span>
        </h1>

        <p
          className="apparait mx-auto mt-6 max-w-2xl text-lg text-encre-douce sm:text-xl"
          style={{ animationDelay: "160ms" }}
        >
          Influenceurs, YouTubeurs, podcasteurs, monteurs, agences : nous vous mettons en relation avec l'expert-comptable qui maîtrise vos sujets, des revenus des plateformes aux contrats de marque.
        </p>

        <div
          className="apparait mt-9 flex flex-col items-center justify-center gap-5 sm:flex-row"
          style={{ animationDelay: "240ms" }}
        >
          <div className="flex flex-col items-center gap-2">
            <Link
              to="/trouver"
              className="group inline-flex items-center gap-2 rounded-sm bg-pistache px-7 py-3.5 font-semibold text-encre shadow-sm transition hover:-translate-y-0.5 hover:bg-jaune-survol border border-ligne-cta"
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
                déjà référencés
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
              className={`${p.teinte} rounded-sm border border-encre/10 px-3.5 py-1.5 text-sm font-bold transition active:scale-95`}
            >
              {p.texte}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
