// Six pistes de carte pour l'annuaire, à comparer via ?carte=1…6.
// Fil rouge : un entrepreneur doit voir d'un coup d'œil « celui-là, il fait ça », sans ouvrir la fiche.
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Etiquette, Portrait } from "./components";
import { emoji, type Expert, roles, tailleCabinet, teinte } from "./experts";
import { CLIENTELES, type Clientele, EXPERTISES, type Expertise } from "./taxonomie";

export type Actif = (valeur: string) => boolean;
type Props = { expert: Expert; actif: Actif };

export const PISTES = [
  { n: 1, nom: "Fiche express" },
  { n: 2, nom: "Spécialité en titre" },
  { n: 3, nom: "Vue liste" },
  { n: 4, nom: "Carte des compétences" },
  { n: 5, nom: "En une phrase" },
  { n: 6, nom: "Portrait + CV" },
] as const;

// --- Outils communs -------------------------------------------------------

const court = (c: string) => (c === "TPE, artisans & commerçants" ? "TPE & artisans" : c);
const icone = (x: string) => EXPERTISES[x as Expertise] ?? CLIENTELES[x as Clientele] ?? "✨";

// Expertises déclarées puis déduites, celles qui collent à la recherche en premier.
function expertisesDe(e: Expert, actif: Actif) {
  const toutes = [...new Set([...e.expertises, ...e.expertises_deduites])];
  return [...toutes.filter(actif), ...toutes.filter((x) => !actif(x))];
}

function Nom({ e, className = "" }: { e: Expert; className?: string }) {
  return (
    <Link
      to="/experts/$id"
      params={{ id: String(e.id) }}
      className={`outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:ring-2 focus-visible:after:ring-basilic ${className}`}
    >
      {e.prenom} {e.nom}
    </Link>
  );
}

const lieu = (e: Expert) => [e.cabinet, e.ville].filter(Boolean).join(" · ");
const titre = (e: Expert) => ["Expert-comptable", ...roles(e.titre)].join(" · ");

function Puce({ children, on, className = "" }: { children: ReactNode; on?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
        on ? "bg-basilic text-papier" : "bg-creme text-encre"
      } ${className}`}
    >
      {children}
    </span>
  );
}

const enveloppe =
  "group relative flex h-full flex-col rounded-[24px] bg-papier shadow-[0_1px_2px_rgba(26,38,32,0.06),0_0_0_1px_rgba(26,38,32,0.06)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-16px_rgba(26,38,32,0.25),0_0_0_1px_rgba(26,38,32,0.1)]";

function Reste({ n }: { n: number }) {
  return n > 0 ? <span className="text-xs font-bold text-encre-douce">+{n}</span> : null;
}

// --- 1. Fiche express : petite photo, puis la liste « Fort en » --------------

export function Carte1({ expert: e, actif }: Props) {
  const ex = expertisesDe(e, actif);
  const taille = tailleCabinet(e.effectif);
  return (
    <article className={`${enveloppe} p-5`}>
      <div className="flex items-center gap-3">
        <Portrait expert={e} taille="s" />
        <div className="min-w-0">
          <h2 className="truncate font-serif text-lg leading-tight font-semibold">
            <Nom e={e} />
          </h2>
          <p className="truncate text-sm text-encre-douce">{lieu(e)}</p>
          {taille && (
            <p className="truncate text-xs text-encre-douce">
              {taille.emoji} {taille.libelle}
            </p>
          )}
        </div>
      </div>

      <p className="mt-4 text-[11px] font-bold tracking-wider text-encre-douce uppercase">Fort en</p>
      <ul className="mt-1.5 space-y-1">
        {ex.slice(0, 4).map((x) => (
          <li
            key={x}
            className={`flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-bold ${actif(x) ? "bg-pistache-clair" : ""}`}
          >
            <span className="w-5 text-center">{icone(x)}</span>
            <span className="truncate">{x}</span>
          </li>
        ))}
        {ex.length === 0 && <li className="px-2 text-sm text-encre-douce">🧮 Comptabilité générale</li>}
        {ex.length > 4 && <li className="px-2 text-xs font-bold text-encre-douce">+ {ex.length - 4} autres</li>}
      </ul>

      <div className="mt-auto flex flex-wrap gap-1.5 border-t border-trait pt-3">
        {e.specialites.slice(0, 2).map((s) => (
          <Etiquette key={s}>{s}</Etiquette>
        ))}
        {e.clienteles.slice(0, 3).map((c) => (
          <Puce key={c} on={actif(c)}>
            {icone(c)} {court(c)}
          </Puce>
        ))}
      </div>
    </article>
  );
}

// --- 2. Spécialité en titre : le secteur est la première chose lue ----------

export function Carte2({ expert: e, actif }: Props) {
  const ex = expertisesDe(e, actif);
  const [principale, ...autres] = e.specialites;
  const taille = tailleCabinet(e.effectif);
  return (
    <article className={`${enveloppe} overflow-hidden`}>
      <div className={`${principale ? teinte(principale) : "bg-creme"} px-5 pt-5 pb-4`}>
        <p className="text-3xl">{principale ? emoji(principale) : "🧮"}</p>
        <p className="mt-2 font-serif text-xl leading-tight font-semibold">{principale ?? "Généraliste"}</p>
        {autres.length > 0 && (
          <p className="mt-1 truncate text-xs font-bold text-encre/70">
            aussi : {autres.map((s) => `${emoji(s)} ${s}`).join(", ")}
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-1.5">
          {ex.slice(0, 5).map((x) => (
            <Puce key={x} on={actif(x)}>
              {icone(x)} {x}
            </Puce>
          ))}
          <Reste n={ex.length - 5} />
        </div>
        <p className="mt-3 text-xs text-encre-douce">
          Pour {e.clienteles.map((c) => `${icone(c)} ${court(c)}`).join(" · ") || "tous profils"}
        </p>

        <div className="mt-auto flex items-center gap-3 pt-4">
          <Portrait expert={e} taille="xs" />
          <div className="min-w-0 text-sm">
            <p className="truncate font-bold">
              <Nom e={e} />
            </p>
            <p className="truncate text-xs text-encre-douce">
              {lieu(e)}
              {taille && ` · ${taille.emoji} ${e.effectif} pers.`}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

// --- 3. Vue liste : une ligne par expert, colonnes alignées pour comparer ---

export function Carte3({ expert: e, actif }: Props) {
  const ex = expertisesDe(e, actif);
  const taille = tailleCabinet(e.effectif);
  return (
    <article
      className={`${enveloppe} grid items-center gap-4 rounded-[20px] p-4 md:grid-cols-[15rem_1fr_11rem] lg:grid-cols-[16rem_12rem_1fr_11rem]`}
    >
      <div className="flex items-center gap-3">
        <Portrait expert={e} taille="s" />
        <div className="min-w-0">
          <h2 className="truncate font-serif text-base leading-tight font-semibold">
            <Nom e={e} />
          </h2>
          <p className="truncate text-xs text-encre-douce">{lieu(e)}</p>
          {taille && (
            <p className="truncate text-xs text-encre-douce">
              {taille.emoji} {e.effectif} pers.
            </p>
          )}
        </div>
      </div>
      <div className="hidden flex-col items-start gap-1 lg:flex">
        {e.specialites.length > 0 ? (
          e.specialites.slice(0, 2).map((s) => (
            <span key={s} className={`${teinte(s)} max-w-full truncate rounded-full px-2.5 py-0.5 text-xs font-bold ${actif(s) ? "ring-2 ring-basilic" : ""}`}>
              {emoji(s)} {s}
            </span>
          ))
        ) : (
          <span className="text-xs text-encre-douce">🧮 Généraliste</span>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ex.slice(0, 6).map((x) => (
          <Puce key={x} on={actif(x)}>
            {icone(x)} {x}
          </Puce>
        ))}
        <Reste n={ex.length - 6} />
      </div>
      <div className="flex flex-wrap gap-1 text-lg" aria-label="Clients">
        {e.clienteles.map((c) => (
          <span
            key={c}
            title={c}
            className={`rounded-lg px-1 ${actif(c) ? "bg-pistache-clair ring-1 ring-basilic" : ""}`}
          >
            {icone(c)}
          </span>
        ))}
      </div>
    </article>
  );
}

// --- 4. Carte des compétences : les 20 expertises, allumées ou éteintes ----

const toutesExpertises = Object.keys(EXPERTISES) as Expertise[];
const toutesClienteles = Object.keys(CLIENTELES) as Clientele[];

export function Carte4({ expert: e, actif }: Props) {
  const siennes = new Set([...e.expertises, ...e.expertises_deduites]);
  const ex = expertisesDe(e, actif);
  return (
    <article className={`${enveloppe} p-5`}>
      <div className="flex items-center gap-3">
        <Portrait expert={e} taille="xs" />
        <div className="min-w-0">
          <h2 className="truncate font-serif text-base leading-tight font-semibold">
            <Nom e={e} />
          </h2>
          <p className="truncate text-xs text-encre-douce">{lieu(e)}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-10 gap-1" aria-label="Expertises">
        {toutesExpertises.map((x) => (
          <span
            key={x}
            title={x}
            className={`flex aspect-square items-center justify-center rounded-md text-sm ${
              siennes.has(x)
                ? actif(x)
                  ? "bg-basilic ring-2 ring-basilic"
                  : "bg-pistache-clair"
                : "bg-creme opacity-40 grayscale"
            }`}
          >
            {EXPERTISES[x]}
          </span>
        ))}
      </div>
      <p className="mt-2 line-clamp-2 text-xs font-bold text-encre">
        {ex.length ? ex.join(" · ") : "Comptabilité générale"}
      </p>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-trait pt-3">
        <div className="flex gap-0.5" aria-label="Clients">
          {toutesClienteles.map((c) => (
            <span
              key={c}
              title={c}
              className={`text-base ${e.clienteles.includes(c) ? (actif(c) ? "rounded bg-pistache-clair" : "") : "opacity-25 grayscale"}`}
            >
              {CLIENTELES[c]}
            </span>
          ))}
        </div>
        <span className="truncate text-xs font-bold text-encre-douce">{e.specialites.map(emoji).join(" ")}</span>
      </div>
    </article>
  );
}

// --- 5. En une phrase : on lit le profil comme on le dirait à voix haute ----

function Surligne({ children, on }: { children: ReactNode; on?: boolean }) {
  return (
    <span className={`rounded px-1 font-sans font-bold box-decoration-clone ${on ? "bg-pistache" : "bg-citron-clair"}`}>
      {children}
    </span>
  );
}

function liste(items: ReactNode[]) {
  return items.flatMap((x, i) => (i === 0 ? [x] : [i === items.length - 1 ? " et " : ", ", x]));
}

export function Carte5({ expert: e, actif }: Props) {
  const ex = expertisesDe(e, actif).slice(0, 2);
  const taille = tailleCabinet(e.effectif);
  return (
    <article className={`${enveloppe} p-5`}>
      <div className="flex items-center gap-3">
        <Portrait expert={e} taille="s" />
        <div className="min-w-0">
          <h2 className="truncate font-serif text-lg leading-tight font-semibold">
            <Nom e={e} />
          </h2>
          <p className="truncate text-xs text-encre-douce">{titre(e)}</p>
        </div>
      </div>

      <p className="mt-4 font-serif text-[17px] leading-relaxed">
        Accompagne les{" "}
        {e.clienteles.length
          ? liste(e.clienteles.slice(0, 2).map((c) => <Surligne key={c} on={actif(c)}>{icone(c)} {court(c)}</Surligne>))
          : "tous les profils"}
        {e.specialites.length > 0 && (
          <>
            {" "}
            dans {liste(e.specialites.slice(0, 1).map((s) => <Surligne key={s} on={actif(s)}>{emoji(s)} {s}</Surligne>))}
          </>
        )}
        {ex.length > 0 && (
          <>
            , surtout sur {liste(ex.map((x) => <Surligne key={x} on={actif(x)}>{icone(x)} {x}</Surligne>))}
          </>
        )}
        .
      </p>

      <p className="mt-auto truncate border-t border-trait pt-3 text-xs text-encre-douce">
        📍 {lieu(e)}
        {taille && ` · ${taille.emoji} ${e.effectif} pers.`}
      </p>
    </article>
  );
}

// --- 6. Portrait + CV : photo en colonne, infos en face, format paysage ----

export function Carte6({ expert: e, actif }: Props) {
  const ex = expertisesDe(e, actif);
  const taille = tailleCabinet(e.effectif);
  return (
    <article className={`${enveloppe} flex-row overflow-hidden`}>
      <div className="relative w-2/5 shrink-0 overflow-hidden">
        {e.photo ? (
          <img src={e.photo} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-pistache-clair font-serif text-5xl font-semibold text-basilic italic">
            {e.prenom[0]}
            {e.nom[0]}
          </div>
        )}
        {taille && (
          <span className="absolute inset-x-2 bottom-2 truncate rounded-full bg-papier/90 px-2.5 py-1 text-center text-[11px] font-bold backdrop-blur">
            {taille.emoji} {e.effectif} pers.
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4">
        <h2 className="font-serif text-lg leading-tight font-semibold">
          <Nom e={e} />
        </h2>
        <p className="truncate text-xs text-encre-douce">{lieu(e)}</p>

        <div className="mt-3 flex flex-wrap gap-1">
          {e.specialites.slice(0, 2).map((s) => (
            <span key={s} className={`${teinte(s)} max-w-full truncate rounded-md px-2 py-0.5 text-xs font-bold ${actif(s) ? "ring-2 ring-basilic" : ""}`}>
              {emoji(s)} {s}
            </span>
          ))}
        </div>

        <ul className="mt-3 space-y-0.5 text-[13px]">
          {ex.slice(0, 4).map((x) => (
            <li key={x} className={`flex gap-1.5 ${actif(x) ? "font-bold text-basilic" : ""}`}>
              <span className="text-basilic">✓</span>
              <span className="truncate">{x}</span>
            </li>
          ))}
          {ex.length > 4 && <li className="pl-4 text-xs text-encre-douce">+ {ex.length - 4} autres</li>}
        </ul>

        <p className="mt-auto pt-3 text-base tracking-widest" aria-label="Clients">
          {e.clienteles.map((c) => (
            <span key={c} title={c} className={actif(c) ? "rounded bg-pistache-clair" : ""}>
              {icone(c)}
            </span>
          ))}
        </p>
      </div>
    </article>
  );
}

export const CARTES = { 1: Carte1, 2: Carte2, 3: Carte3, 4: Carte4, 5: Carte5, 6: Carte6 } as const;
