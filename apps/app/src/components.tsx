import { Link } from "@tanstack/react-router";
import { couverture, emoji, type Expert, roles, tailleCabinet, teinte } from "./experts";
import { CLIENTELES, type Clientele } from "./taxonomie";

export function Entete() {
  return (
    <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
      <Link to="/" aria-label="Ciao Comptable, accueil">
        <img src="/logo.svg" alt="Ciao Comptable" className="h-9 w-auto" />
      </Link>
      <span className="text-sm text-encre-douce">Loire-Atlantique</span>
    </header>
  );
}

export function Portrait({ expert, taille }: { expert: Expert; taille: "xs" | "s" | "l" }) {
  const dims = { xs: "size-10 text-sm", s: "size-16 text-xl", l: "size-32 text-4xl" }[taille];
  if (expert.photo)
    return <img src={expert.photo} alt="" className={`${dims} shrink-0 rounded-full object-cover`} />;
  return (
    <div
      aria-hidden
      className={`${dims} ${couverture(expert.nom)} flex shrink-0 items-center justify-center rounded-full bg-linear-135 font-serif font-bold italic`}
    >
      {expert.prenom[0]}
      {expert.nom[0]}
    </div>
  );
}

export function Etiquette({ children }: { children: string }) {
  return (
    <span className={`${teinte(children)} shrink-0 rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap text-encre`}>
      <span className="mr-1">{emoji(children)}</span>
      {children}
    </span>
  );
}

const Icone = {
  lieu: (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  fleche: (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
      <path d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3A1.96 1.96 0 1 0 5.25 6.92 1.96 1.96 0 0 0 5.25 3ZM20.44 13.4c0-3.07-1.64-4.5-3.83-4.5a3.3 3.3 0 0 0-2.99 1.65V8.5h-3.38V20h3.38v-6.06c0-1.6.3-3.14 2.28-3.14 1.95 0 1.98 1.83 1.98 3.24V20h3.38l-.82-6.6Z" />
    </svg>
  ),
};

export function Carte({ expert: e }: { expert: Expert }) {
  const badges = roles(e.titre);
  const taille = tailleCabinet(e.effectif);
  const nbExpertises = e.expertises.length + e.expertises_deduites.length;

  return (
    <article className="group relative flex h-full flex-col rounded-[28px] bg-papier p-2 shadow-[0_1px_2px_rgba(26,38,32,0.06),0_0_0_1px_rgba(26,38,32,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-16px_rgba(26,38,32,0.25),0_0_0_1px_rgba(26,38,32,0.08)]">
      {/* Couverture : photo, ou initiales sur un dégradé de la marque */}
      <div className="relative aspect-square overflow-hidden rounded-[22px]">
        {e.photo ? (
          <img
            src={e.photo}
            alt=""
            loading="lazy"
            className="size-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            aria-hidden
            className={`${couverture(e.specialites[0] ?? e.nom)} relative flex size-full items-center justify-center bg-linear-135 transition duration-500 group-hover:scale-105`}
          >
            <div className="absolute inset-0 bg-[radial-gradient(currentColor_1px,transparent_1px)] bg-size-[16px_16px] opacity-15" />
            <div className="absolute -right-10 -bottom-10 size-40 rounded-full bg-white/25" />
            <span className="relative font-serif text-7xl font-semibold tracking-tight italic">
              {e.prenom[0]}
              {e.nom[0]}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-encre/25 to-transparent" />
        {/* Taille de la structure : dans quoi je m'embarque */}
        {taille && (
          <span className="absolute top-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-papier/90 px-3 py-1.5 text-xs font-bold text-encre shadow-sm backdrop-blur">
            <span className="mr-1.5">{taille.emoji}</span>
            {taille.libelle}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-3 pt-4 pb-2">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-serif text-xl leading-tight font-semibold">
            {/* Lien étiré : toute la carte est cliquable */}
            <Link
              to="/experts/$id"
              params={{ id: String(e.id) }}
              className="outline-none after:absolute after:inset-0 after:rounded-[28px] focus-visible:after:ring-2 focus-visible:after:ring-basilic"
            >
              {e.prenom} {e.nom}
            </Link>
          </h2>
          {e.linkedin && (
            <a
              href={e.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label={`LinkedIn de ${e.prenom} ${e.nom}`}
              className="relative z-10 -mt-1 -mr-1 rounded-full p-2 text-encre-douce transition hover:bg-creme hover:text-[#0a66c2]"
            >
              {Icone.linkedin}
            </a>
          )}
        </div>

        <p className="mt-0.5 truncate text-sm font-medium text-encre-douce">
          Expert-comptable{badges.length > 0 && <> · {badges.join(" · ")}</>}
        </p>

        {(e.cabinet || e.ville) && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-encre">
            <span className="text-encre-douce">{Icone.lieu}</span>
            <span className="truncate">{[e.cabinet, e.ville].filter(Boolean).join(" · ")}</span>
          </p>
        )}

        <div className="mt-3 flex gap-1.5 overflow-hidden [mask-image:linear-gradient(to_right,black_85%,transparent)]">
          {e.specialites.length > 0 ? (
            e.specialites.map((s) => <Etiquette key={s}>{s}</Etiquette>)
          ) : (
            <span className="shrink-0 rounded-full border border-trait px-3 py-1 text-xs font-bold text-encre-douce">
              🧮 Généraliste
            </span>
          )}
        </div>

        <p className="mt-4 text-[11px] font-bold tracking-wider text-encre-douce uppercase">Ses clients</p>
        <div className="mt-1.5 flex gap-1.5 overflow-hidden [mask-image:linear-gradient(to_right,black_85%,transparent)]">
          {e.clienteles.map((c) => (
            <span
              key={c}
              className="flex shrink-0 items-center gap-1 rounded-full border border-trait px-2.5 py-1 text-xs font-medium whitespace-nowrap text-encre"
            >
              <span>{CLIENTELES[c as Clientele]}</span>
              {c === "TPE, artisans & commerçants" ? "TPE & artisans" : c}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-trait pt-3">
            <span className="truncate text-xs font-bold text-encre-douce">
              {nbExpertises > 0 ? `✨ ${nbExpertises} expertises` : ""}
            </span>
            <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-basilic">
              Voir le profil
              <span className="transition-transform duration-300 group-hover:translate-x-1">{Icone.fleche}</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
