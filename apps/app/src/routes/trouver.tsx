import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { enregistrerDemande } from "../demandes";
import {
  BESOINS,
  CABINETS,
  ETAPES,
  type Option,
  PROFILS,
  type Reponses,
  type Resultat,
  REVENUS,
  SANS_BESOIN,
  shortlist,
  ZONES,
} from "../matching";

export const Route = createFileRoute("/trouver")({
  // ?profil=influence (depuis une pastille de l'accueil) : la première question est déjà répondue.
  validateSearch: (s: Record<string, unknown>): { profil?: string } =>
    typeof s.profil === "string" && PROFILS.some((p) => p.valeur === s.profil) ? { profil: s.profil } : {},
  head: () => ({ meta: [{ title: "Trouver mon comptable, HelloComptable" }] }),
  component: Trouver,
});

type Cle = "profil" | "etape" | "revenus" | "besoins" | "cabinet" | "zone";
type Etape =
  | { id: Cle; question: string; aide?: string; options: Option[]; multi?: number; colonnes?: boolean }
  | { id: "contact" };

const REPONSES_VIDES: Reponses = { revenus: [], besoins: [] };

// Les questions pour un créateur : qui, où il en est, d'où viennent ses revenus, ce qu'il attend.
function etapes(_r: Reponses): Etape[] {
  return [
    { id: "profil", question: "Pour commencer, vous êtes plutôt…", options: PROFILS, colonnes: true },
    { id: "etape", question: "Où en êtes-vous ?", options: ETAPES, colonnes: true },
    {
      id: "revenus",
      question: "D'où viennent vos revenus ?",
      aide: "Plusieurs choix possibles.",
      options: REVENUS,
      multi: REVENUS.length,
      colonnes: true,
    },
    {
      id: "besoins",
      question: "Qu'attendez-vous de votre comptable ?",
      aide: "Jusqu'à 3 choix.",
      options: BESOINS,
      multi: 3,
      colonnes: true,
    },
    { id: "cabinet", question: "À quoi ressemble votre cabinet idéal ?", options: CABINETS },
    { id: "zone", question: "Où êtes-vous situé ?", aide: "Pour pouvoir passer au cabinet si vous le souhaitez.", options: ZONES },
    { id: "contact" },
  ];
}

const LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// La shortlist est gardée pour l'onglet : en revenant d'un profil (bouton retour du navigateur ou lien
// « Retour à ma shortlist »), on retrouve la liste au lieu de repartir de la première question.
const MEMOIRE = "hellocompta:selection-createurs";
type Memoire = { r: Reponses; fini: { prenom: string; telephone: string } };

function lireMemoire(): Memoire | null {
  try {
    const m = JSON.parse(sessionStorage.getItem(MEMOIRE) ?? "null") as Memoire | null;
    return m && Array.isArray(m.r?.besoins) && Array.isArray(m.r?.revenus) && m.fini?.prenom ? m : null;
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
  const [r, setR] = useState<Reponses>(REPONSES_VIDES);
  const [i, setI] = useState(0);
  const [fini, setFini] = useState<{ prenom: string; telephone: string } | null>(null);
  // Rendu masqué tant qu'on n'a pas regardé s'il y a une shortlist en mémoire (évite d'afficher la question 1 une fraction de seconde).
  const [pret, setPret] = useState(false);

  const { profil: profilDemande } = Route.useSearch();
  useEffect(() => {
    const m = lireMemoire();
    if (m && !profilDemande) {
      setR(m.r);
      setFini(m.fini);
    } else if (profilDemande) {
      setR({ ...REPONSES_VIDES, profil: profilDemande });
      setI(1);
    }
    setPret(true);
  }, [profilDemande]);

  const terminer = (f: { prenom: string; telephone: string }) => {
    ecrireMemoire({ r, fini: f });
    setFini(f);
  };
  const recommencer = () => {
    ecrireMemoire(null);
    setFini(null);
    setR(REPONSES_VIDES);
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
          <Confirmation prenom={fini.prenom} telephone={fini.telephone} recommencer={recommencer} />
        ) : etape.id === "contact" ? (
          <Contact resultats={resultats} reponses={r} retour={precedent} onFini={terminer} />
        ) : (
          <Question
            key={etape.id}
            etape={etape}
            numero={i + 1}
            valeur={r[etape.id]}
            choisir={(v) => {
              if (etape.multi && (etape.id === "besoins" || etape.id === "revenus")) {
                const avant = r[etape.id];
                const apres =
                  v === SANS_BESOIN
                    ? [SANS_BESOIN]
                    : avant.includes(v)
                      ? avant.filter((b) => b !== v)
                      : [...avant.filter((b) => b !== SANS_BESOIN), v].slice(-etape.multi);
                setR({ ...r, [etape.id]: apres });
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
      <span className="inline-flex items-center rounded-sm border border-trait bg-pistache-clair px-2 py-1 font-mono text-[11px] font-medium tracking-wider text-encre-douce uppercase">
        Dernière étape
      </span>
      <h1 className="mt-5 font-serif text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
        Où pouvons-nous vous joindre ?
      </h1>
      <p className="mt-3 text-lg text-encre-douce">
        Nous étudions votre situation et vous appelons sous 24 h pour vous présenter les experts-comptables adaptés à votre activité, sans engagement.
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
            {envoi ? "Un instant…" : "Envoyer ma demande"}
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

// Écran final : la demande est prise en compte, l'équipe rappelle (pas de sélection affichée).
function Confirmation({ prenom, telephone, recommencer }: { prenom: string; telephone: string; recommencer: () => void }) {
  return (
    <section className="apparait my-auto">
      <span className="inline-flex items-center gap-1.5 rounded-sm bg-positif-doux px-2 py-1 font-mono text-[11px] font-medium tracking-wider text-positif uppercase">
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
        Demande bien reçue
      </span>
      <h1 className="mt-5 font-serif text-4xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
        Merci {prenom}, votre demande est prise en compte.
      </h1>
      <p className="mt-4 text-lg text-encre-douce">
        Nous étudions votre situation et vous appelons au <strong className="text-encre">{telephone}</strong> sous 24 h pour vous
        présenter les experts-comptables les plus adaptés à votre activité. Un email de confirmation vient de vous être envoyé.
      </p>
      <div className="mt-10 flex flex-wrap items-center gap-4">
        <Link
          to="/"
          className="rounded-sm border border-trait bg-creme px-5 py-3 font-medium text-encre shadow-sm transition hover:border-ligne-cta"
        >
          Retour à l'accueil
        </Link>
        <button type="button" onClick={recommencer} className="font-medium text-basilic underline">
          Faire une nouvelle demande
        </button>
      </div>
    </section>
  );
}
