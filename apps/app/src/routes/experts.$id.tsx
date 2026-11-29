import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BadgeCreateur, Portrait } from "../components";
import { BESOINS_CREATEURS, couvre, profilsDe } from "../createurs";
import { lireExpert, tailleCabinet } from "../experts";

export const Route = createFileRoute("/experts/$id")({
  // ?depuis=shortlist : on arrive de la shortlist du questionnaire, le lien retour y ramène.
  validateSearch: (s: Record<string, unknown>): { depuis?: "shortlist" } =>
    s.depuis === "shortlist" ? { depuis: "shortlist" } : {},
  loader: async ({ params }) => {
    const expert = await lireExpert({ data: Number(params.id) });
    if (!expert) throw notFound();
    return expert;
  },
  head: ({ loaderData: e }) => ({
    meta: [{ title: e ? `${e.prenom} ${e.nom}, expert-comptable, HelloComptable` : "HelloComptable" }],
  }),
  notFoundComponent: () => (
    <>
      <main className="mx-auto max-w-3xl px-5 pt-40 pb-20 text-center">
        <p className="font-serif text-2xl">Cette fiche n'existe pas.</p>
        <Link to="/" className="mt-4 inline-block font-bold text-basilic underline">
          Retour à l'annuaire
        </Link>
      </main>
    </>
  ),
  component: Fiche,
});

function Fiche() {
  const e = Route.useLoaderData();
  const { depuis } = Route.useSearch();
  const taille = tailleCabinet(e.effectif);
  const profils = profilsDe(e);
  const sujets = BESOINS_CREATEURS.map((b) => ({ b, via: couvre(e, b) })).filter((x): x is { b: typeof x.b; via: string } => !!x.via);
  return (
    <>
      <main className="mx-auto max-w-3xl px-5 pt-26 pb-20">
        {depuis === "shortlist" ? (
          <Link to="/trouver" className="text-sm font-bold text-basilic">
            ← Retour à ma sélection
          </Link>
        ) : (
          <Link to="/" className="text-sm font-bold text-basilic">
            ← Tous les experts-comptables
          </Link>
        )}

        <article className="mt-6 rounded-xl bg-papier p-6 shadow-carte sm:p-10">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <Portrait expert={e} taille="l" />
            <div>
              <h1 className="font-serif text-4xl font-bold leading-tight">
                {e.prenom} {e.nom}
              </h1>
              {e.titre && <p className="mt-1 text-encre-douce">{e.titre}</p>}
              {e.createur && (
                <p className="mt-2">
                  <BadgeCreateur />
                </p>
              )}
              <p className="mt-2 font-bold">
                {e.cabinet}
                {e.ville && <span className="font-normal text-encre-douce"> · {e.ville}</span>}
              </p>
            </div>
          </div>

          {profils.length > 0 && (
            <Bloc titre="Créateurs accompagnés">
              <div className="flex flex-wrap gap-2">
                {profils.map((p) => (
                  <Link
                    key={p.cle}
                    to="/"
                    search={{ profil: p.cle }}
                    className="rounded-sm border border-trait bg-pistache-clair px-3 py-1 text-sm font-medium hover:border-ligne-cta"
                  >
                    {p.nom}
                  </Link>
                ))}
              </div>
            </Bloc>
          )}

          <Bloc titre="Vos sujets qu'il maîtrise">
            {sujets.length > 0 ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {sujets.map(({ b, via }) => (
                  <li key={b.cle}>
                    <Link
                      to="/"
                      search={{ besoin: b.cle }}
                      className="flex h-full flex-col rounded-lg border border-trait bg-creme px-4 py-2.5 hover:border-ligne-cta"
                    >
                      <span className="font-medium">{b.nom}</span>
                      <span className="text-sm text-encre-douce">Grâce à : {via}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-encre-douce">Généraliste : pas de compétence repérée sur les sujets propres aux créateurs.</p>
            )}
          </Bloc>

          <Bloc titre="Ses clients">
            <div className="flex flex-wrap gap-2">
              {e.clienteles.map((c) => (
                <span key={c} className="rounded-sm border border-trait px-3 py-1 text-sm font-medium">
                  {c}
                </span>
              ))}
            </div>
          </Bloc>

          {e.expertises.length > 0 && (
            <Bloc titre="Toutes ses compétences">
              <p className="text-encre-douce">{e.expertises.join(" · ")}</p>
            </Bloc>
          )}

          <Bloc titre="Le cabinet">
            <p>
                            <span className="font-bold">{e.cabinet}</span>
              {taille && <span className="text-encre-douce"> · {taille.libelle}</span>}
            </p>
          </Bloc>

          <div className="mt-8 flex flex-wrap gap-3">
            {e.linkedin && (
              <a
                href={e.linkedin}
                target="_blank"
                rel="noreferrer"
                className="rounded-sm px-5 py-3 bg-pistache font-medium text-encre border border-ligne-cta transition hover:bg-jaune-survol"
              >
                Voir son LinkedIn
              </a>
            )}
            {e.site_web && (
              <a
                href={e.site_web}
                target="_blank"
                rel="noreferrer"
                className="rounded-sm border border-encre/20 px-5 py-3 font-bold"
              >
                Site du cabinet
              </a>
            )}
          </div>
        </article>
      </main>
    </>
  );
}

function Bloc({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-xs font-extrabold tracking-widest text-encre-douce uppercase">{titre}</h2>
      {children}
    </section>
  );
}
