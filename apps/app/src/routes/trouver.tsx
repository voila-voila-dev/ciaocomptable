import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Portrait } from "../components";
import { enregistrerDemande } from "../demandes";
import { tailleCabinet } from "../experts";
import {
  BESOINS,
  CABINETS,
  type Option,
  PROFILS,
  type Reponses,
  type Resultat,
  SANS_BESOIN,
  SECTEURS_OPTIONS,
  shortlist,
  TAILLES,
  ZONES,
} from "../matching";

export const Route = createFileRoute("/trouver")({
  head: () => ({ meta: [{ title: "Trouver mon comptable, HelloCompta" }] }),
  component: Trouver,
});

type Cle = "profil" | "secteur" | "taille" | "besoins" | "cabinet" | "zone";
type Etape =
  | { id: Cle; question: string; aide?: string; options: Option[]; multi?: number; colonnes?: boolean }
  | { id: "contact" };

// Les questions s'adaptent : pas de secteur pour une asso ou un investisseur immo, pas de taille pour un freelance.
function etapes(r: Reponses): Etape[] {
  const liste: Etape[] = [
    { id: "profil", question: "Pour commencer, vous êtes plutôt…", options: PROFILS, colonnes: true },
  ];
  if (r.profil !== "asso" && r.profil !== "immo")
    liste.push({ id: "secteur", question: "Dans quel secteur travaillez-vous ?", aide: "Nous cherchons ceux qui ont déjà des clients comme vous.", options: SECTEURS_OPTIONS, colonnes: true });
  if (r.profil !== "freelance" && r.profil !== "immo" && r.profil !== "lance")
    liste.push({ id: "taille", question: "Vous êtes combien dans l'équipe ?", options: TAILLES });
  liste.push({
    id: "besoins",
    question: "Qu'attendez-vous de votre comptable ?",
    aide: "Jusqu'à 3 choix.",
    options: BESOINS.filter((b) => (r.profil === "immo" ? ["compta", "immo", "holding", "international"].includes(b.valeur) : b.valeur !== "subventions" || r.profil === "asso")),
    multi: 3,
    colonnes: true,
  });
  liste.push({ id: "cabinet", question: "À quoi ressemble votre cabinet idéal ?", options: CABINETS });
  liste.push({ id: "zone", question: "Où êtes-vous situé ?", aide: "Pour pouvoir passer au cabinet si vous le souhaitez.", options: ZONES });
  liste.push({ id: "contact" });
  return liste;
}

const LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// La shortlist est gardée pour l'onglet : en revenant d'un profil (bouton retour du navigateur ou lien
// « Retour à ma shortlist »), on retrouve la liste au lieu de repartir de la première question.
const MEMOIRE = "hellocompta:shortlist";
type Memoire = { r: Reponses; fini: { prenom: string; telephone: string } };

function lireMemoire(): Memoire | null {
  try {
    const m = JSON.parse(sessionStorage.getItem(MEMOIRE) ?? "null") as Memoire | null;
    return m && Array.isArray(m.r?.besoins) && m.fini?.prenom ? m : null;
  } catch {
    return null;
  }
}
function ecrireMemoire(m: Memoire | null) {
  try {
    if (m) sessionStorage.setItem(MEMOIRE, JSON.stringify(m));
    else sessionStorage.removeItem(MEMOIRE);
  } catch {
    // Stockage indisponible (navigation privée stricte…) : tant pis, on garde le comportement d'avant.
  }
}

function Trouver() {
  const experts = getRouteApi("__root__").useLoaderData();
  const [r, setR] = useState<Reponses>({ besoins: [] });
  const [i, setI] = useState(0);
  const [fini, setFini] = useState<{ prenom: string; telephone: string } | null>(null);
  // Rendu masqué tant qu'on n'a pas regardé s'il y a une shortlist en mémoire (évite d'afficher la question 1 une fraction de seconde).
  const [pret, setPret] = useState(false);

  useEffect(() => {
    const m = lireMemoire();
    if (m) {
      setR(m.r);
      setFini(m.fini);
    }
    setPret(true);
  }, []);

  const terminer = (f: { prenom: string; telephone: string }) => {
    ecrireMemoire({ r, fini: f });
    setFini(f);
  };
  const recommencer = () => {
    ecrireMemoire(null);
    setFini(null);
    setR({ besoins: [] });
    setI(0);
    window.scrollTo({ top: 0 });
  };

  const liste = etapes(r);
  const etape = liste[Math.min(i, liste.length - 1)];
  const resultats = useMemo(() => shortlist(experts, r), [experts, r]);
  const progres = fini ? 1 : i / liste.length;

  const suivant = () => setI((n) => Math.min(n + 1, liste.length - 1));
  const precedent = () => setI((n) => Math.max(n - 1, 0));

  return (
    <div className="relative isolate min-h-svh overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="grille absolute inset-0" />
        <div className="tache absolute -top-32 left-[5%] size-[32rem] rounded-full bg-pistache/50 blur-3xl" />
        <div className="tache absolute top-40 right-[0%] size-[28rem] rounded-full bg-lavande/60 blur-3xl [animation-delay:-6s]" />
        <div className="tache absolute bottom-0 left-[35%] size-[24rem] rounded-full bg-citron/30 blur-3xl [animation-delay:-12s]" />
      </div>

      <div className="fixed inset-x-0 top-18 z-40 h-1.5 bg-encre/5">
        <div className="h-full rounded-r-full bg-basilic transition-[width] duration-500 ease-out" style={{ width: `${Math.max(progres, 0.03) * 100}%` }} />
      </div>

      <main className={`mx-auto flex min-h-svh max-w-3xl flex-col px-5 pt-30 pb-16 ${pret ? "" : "invisible"}`}>
        {fini ? (
          <Shortlist resultats={resultats} prenom={fini.prenom} telephone={fini.telephone} recommencer={recommencer} />
        ) : etape.id === "contact" ? (
          <Contact resultats={resultats} reponses={r} retour={precedent} onFini={terminer} />
        ) : (
          <Question
            key={etape.id}
            etape={etape}
            numero={i + 1}
            valeur={r[etape.id]}
            choisir={(v) => {
              if (etape.multi) {
                const avant = r.besoins;
                const apres =
                  v === SANS_BESOIN
                    ? [SANS_BESOIN]
                    : avant.includes(v)
                      ? avant.filter((b) => b !== v)
                      : [...avant.filter((b) => b !== SANS_BESOIN), v].slice(-etape.multi);
                setR({ ...r, besoins: apres });
              } else {
                setR({ ...r, [etape.id]: v });
                setTimeout(suivant, 280);
              }
            }}
            suivant={suivant}
            retour={i > 0 ? precedent : undefined}
          />
        )}
      </main>
    </div>
  );
}

function Question(props: {
  etape: Extract<Etape, { options: Option[] }>;
  numero: number;
  valeur: string | string[] | undefined;
  choisir: (v: string) => void;
  suivant: () => void;
  retour?: () => void;
}) {
  const { etape, valeur } = props;
  const choisi = (v: string) => (Array.isArray(valeur) ? valeur.includes(v) : valeur === v);
  const peutContinuer = Array.isArray(valeur) ? valeur.length > 0 : !!valeur;

  // Raccourcis clavier à la Typeform : une lettre pour choisir, Entrée pour continuer.
  useEffect(() => {
    const touche = (ev: KeyboardEvent) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const n = LETTRES.indexOf(ev.key.toUpperCase());
      if (ev.key.length === 1 && n >= 0 && n < etape.options.length) props.choisir(etape.options[n].valeur);
      else if (ev.key === "Enter" && peutContinuer) props.suivant();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  });

  return (
    <section className="apparait my-auto">
      <p className="flex items-center gap-2 text-sm font-bold text-basilic">
        <span className="flex size-6 items-center justify-center rounded-full bg-basilic text-xs text-creme">{props.numero}</span>
        →
      </p>
      <h1 className="mt-3 font-serif text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">{etape.question}</h1>
      {etape.aide && <p className="mt-3 text-lg text-encre-douce">{etape.aide}</p>}

      <div className={`mt-8 grid gap-2.5 ${etape.colonnes ? "sm:grid-cols-2" : "max-w-md"}`}>
        {etape.options.map((o, n) => {
          const actif = choisi(o.valeur);
          return (
            <button
              key={o.valeur}
              type="button"
              onClick={() => props.choisir(o.valeur)}
              style={{ animationDelay: `${Math.min(n, 10) * 35}ms` }}
              className={`cascade group flex items-center gap-3 rounded-lg border-2 px-3 py-3 text-left font-medium backdrop-blur transition active:scale-[0.98] ${
                actif ? "border-basilic bg-pistache-clair shadow-carte" : "border-encre/10 bg-papier/80 hover:border-basilic/50 hover:bg-papier"
              }`}
            >
              <span
                className={`hidden size-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold sm:flex ${
                  actif ? "border-basilic bg-basilic text-creme" : "border-encre/20 text-encre-douce"
                }`}
              >
                {LETTRES[n]}
              </span>
                            <span className="min-w-0 flex-1">
                <span className="block leading-tight">{o.texte}</span>
                {o.aide && <span className="block text-sm text-encre-douce">{o.aide}</span>}
              </span>
              {actif && <span className="font-bold text-basilic">✓</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex items-center gap-4">
        {props.retour && (
          <button type="button" onClick={props.retour} className="rounded-sm px-4 py-3 font-bold text-encre-douce hover:text-encre">
            ← Retour
          </button>
        )}
        {(etape.multi || peutContinuer) && (
          <button
            type="button"
            disabled={!peutContinuer}
            onClick={props.suivant}
            className="rounded-sm bg-pistache px-7 py-3.5 font-semibold text-encre shadow-sm transition hover:bg-jaune-survol disabled:opacity-30 border border-ligne-cta"
          >
            Continuer
          </button>
        )}
        {peutContinuer && <span className="hidden text-sm text-encre-douce sm:inline">ou appuyez sur <strong>Entrée ↵</strong></span>}
      </div>
    </section>
  );
}

function Contact(props: {
  resultats: Resultat[];
  reponses: Reponses;
  retour: () => void;
  onFini: (f: { prenom: string; telephone: string }) => void;
}) {
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const top = props.resultats.slice(0, 3);

  const envoyer = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.currentTarget)) as Record<string, string>;
    setEnvoi(true);
    setErreur(null);
    try {
      await enregistrerDemande({
        data: {
          prenom: f.prenom,
          nom: f.nom,
          telephone: f.telephone,
          email: f.email,
          reponses: props.reponses,
          shortlist: props.resultats.map((x) => x.expert.id),
        },
      });
      props.onFini({ prenom: f.prenom.trim(), telephone: f.telephone.trim() });
      window.scrollTo({ top: 0 });
    } catch {
      setErreur("L'envoi n'a pas abouti. Vérifiez votre email et votre téléphone, puis réessayez.");
    } finally {
      setEnvoi(false);
    }
  };

  const champ =
    "w-full rounded-lg border-2 border-encre/10 bg-papier/90 px-4 py-3.5 text-lg outline-none transition placeholder:text-encre-douce/60 focus:border-basilic";

  return (
    <section className="apparait my-auto">
      {/* L'aperçu flouté de la shortlist : la récompense est juste là. */}
      <div className="flex items-center gap-4">
        <div className="flex -space-x-4">
          {top.map((x, n) => (
            <div key={x.expert.id} className="rounded-full ring-4 ring-creme blur-[3px]" style={{ zIndex: 3 - n }}>
              <Portrait expert={x.expert} taille="s" />
            </div>
          ))}
        </div>
        <span className="inline-flex items-center rounded-sm border border-trait bg-pistache-clair px-2 py-1 font-mono text-[11px] font-medium tracking-wider text-encre-douce uppercase">Sélection prête</span>
      </div>
      <h1 className="mt-5 font-serif text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
        Nous avons trouvé {top.length} comptables faits pour vous.
      </h1>
      <p className="mt-3 text-lg text-encre-douce">
        Indiquez vos coordonnées pour voir votre sélection. Nous vous rappelons ensuite pour organiser les premiers échanges, sans engagement.
      </p>

      <form onSubmit={envoyer} className="mt-8 grid gap-3 sm:grid-cols-2">
        <input name="prenom" required autoComplete="given-name" placeholder="Prénom" className={champ} autoFocus />
        <input name="nom" required autoComplete="family-name" placeholder="Nom" className={champ} />
        <input name="telephone" type="tel" required autoComplete="tel" placeholder="Téléphone" pattern="[0-9 +\(\)\-.]{9,}" className={champ} />
        <input name="email" type="email" required autoComplete="email" placeholder="Email" className={champ} />
        {erreur && <p className="text-sm font-bold text-framboise sm:col-span-2">{erreur}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-4 sm:col-span-2">
          <button type="button" onClick={props.retour} className="rounded-sm px-4 py-3 font-bold text-encre-douce hover:text-encre">
            ← Retour
          </button>
          <button
            type="submit"
            disabled={envoi}
            className="group inline-flex items-center gap-2 rounded-sm bg-pistache px-7 py-3.5 font-semibold text-encre shadow-sm transition hover:-translate-y-0.5 hover:bg-jaune-survol disabled:opacity-50 border border-ligne-cta"
          >
            {envoi ? "Un instant…" : "Voir ma sélection"}
            <span aria-hidden className="transition group-hover:translate-x-1">→</span>
          </button>
        </div>
        <p className="text-xs text-encre-douce sm:col-span-2">
          Vos coordonnées servent uniquement à vous recontacter au sujet de votre recherche. Jamais revendues, pas de spam.
        </p>
      </form>
    </section>
  );
}

function Shortlist({
  resultats,
  prenom,
  telephone,
  recommencer,
}: {
  resultats: Resultat[];
  prenom: string;
  telephone: string;
  recommencer: () => void;
}) {
  const [premier, ...autres] = resultats;
  if (!premier) return null;
  return (
    <section className="apparait">
      <span className="inline-flex items-center gap-1.5 rounded-sm bg-positif-doux px-2 py-1 font-mono text-[11px] font-medium tracking-wider text-positif uppercase"><span aria-hidden className="size-1.5 rounded-full bg-current" />C'est noté, {prenom}.</span>
      <h1 className="mt-4 font-serif text-4xl leading-tight font-bold tracking-tight sm:text-5xl">Votre sélection</h1>
      <p className="mt-3 text-lg text-encre-douce">
        Nous vous appelons au <strong className="text-encre">{telephone}</strong> sous 24 h pour fixer vos premiers rendez-vous avec eux.
      </p>

      <p className="mt-10 mb-3 text-[11px] font-bold tracking-wider text-encre-douce uppercase">Votre meilleur match</p>
      <div className="bordure-une rounded-xl p-[3px] shadow-carte">
        <Fiche resultat={premier} grande />
      </div>

      {autres.length > 0 && (
        <>
          <p className="mt-10 mb-3 text-[11px] font-bold tracking-wider text-encre-douce uppercase">Aussi dans votre sélection</p>
          <div className="grid gap-3">
            {autres.map((x, n) => (
              <div key={x.expert.id} className="cascade rounded-xl shadow-[0_0_0_1px_rgba(34,34,32,0.08)]" style={{ animationDelay: `${n * 80}ms` }}>
                <Fiche resultat={x} rang={n + 2} />
              </div>
            ))}
          </div>
        </>
      )}

      <p className="mt-10 text-center text-sm text-encre-douce">
        Envie de chercher vous-même ?{" "}
        <Link to="/" hash="annuaire" className="font-bold text-basilic underline">
          Explorer tout l'annuaire
        </Link>
        <span className="mx-2" aria-hidden>·</span>
        <button type="button" onClick={recommencer} className="font-bold text-basilic underline">
          Refaire le questionnaire
        </button>
      </p>
    </section>
  );
}

function Fiche({ resultat: { expert: e, raisons }, grande, rang }: { resultat: Resultat; grande?: boolean; rang?: number }) {
  const taille = tailleCabinet(e.effectif);
  return (
    <Link
      to="/experts/$id"
      params={{ id: String(e.id) }}
      search={{ depuis: "shortlist" }}
      className={`group flex gap-4 rounded-xl bg-papier transition hover:bg-creme/40 ${grande ? "flex-col p-6 sm:flex-row sm:items-center sm:p-7" : "items-center p-4"}`}
    >
      <div className="relative shrink-0">
        <Portrait expert={e} taille={grande ? "l" : "s"} />
        {rang && (
          <span className="absolute -top-1 -left-1 flex size-6 items-center justify-center rounded-full bg-encre text-xs font-bold text-creme ring-2 ring-papier">
            {rang}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className={`font-serif font-semibold leading-tight ${grande ? "text-3xl" : "text-xl"}`}>
          {e.prenom} {e.nom}
        </p>
        <p className="mt-0.5 truncate text-sm text-encre-douce">
          {[e.cabinet, e.ville].filter(Boolean).join(" · ")}
          {taille && grande && <> · {taille.libelle}</>}
        </p>
        <ul className={`mt-3 flex flex-wrap gap-1.5 ${grande ? "" : "max-sm:hidden"}`}>
          {raisons.map((t) => (
            <li key={t} className="rounded-sm border border-trait bg-pistache-clair px-2.5 py-1 text-xs font-medium text-encre">
              ✓ {t}
            </li>
          ))}
        </ul>
      </div>
      <span className={`shrink-0 font-bold text-basilic transition group-hover:translate-x-1 ${grande ? "self-start sm:self-center" : ""}`}>
        {grande ? "Voir le profil →" : "→"}
      </span>
    </Link>
  );
}
