import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Entete, Etiquette, Portrait } from "../components";
import { lireExpert, tailleCabinet } from "../experts";
import { CLIENTELES, type Clientele, EXPERTISES, type Expertise } from "../taxonomie";

export const Route = createFileRoute("/experts/$id")({
  loader: async ({ params }) => {
    const expert = await lireExpert({ data: Number(params.id) });
    if (!expert) throw notFound();
    return expert;
  },
  head: ({ loaderData: e }) => ({
    meta: [{ title: e ? `${e.prenom} ${e.nom}, expert-comptable, Ciao Comptable` : "Ciao Comptable" }],
  }),
  notFoundComponent: () => (
    <>
      <Entete />
      <main className="mx-auto max-w-3xl px-5 py-20 text-center">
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
  const taille = tailleCabinet(e.effectif);
  return (
    <>
      <Entete />
      <main className="mx-auto max-w-3xl px-5 pb-20">
        <Link to="/" className="text-sm font-bold text-basilic">
          ← Tous les experts-comptables
        </Link>

        <article className="mt-6 rounded-[36px] bg-papier p-6 shadow-carte sm:p-10">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <Portrait expert={e} taille="l" />
            <div>
              <h1 className="font-serif text-4xl font-bold leading-tight">
                {e.prenom} {e.nom}
              </h1>
              {e.titre && <p className="mt-1 text-encre-douce">{e.titre}</p>}
              <p className="mt-2 font-bold">
                {e.cabinet}
                {e.ville && <span className="font-normal text-encre-douce"> · {e.ville}</span>}
              </p>
            </div>
          </div>

          <Bloc titre="Secteurs accompagnés">
            {e.specialites.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {e.specialites.map((s) => (
                  <Link key={s} to="/" search={{ specialite: s }}>
                    <Etiquette>{s}</Etiquette>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-encre-douce">Généraliste : pas de secteur dominant repéré.</p>
            )}
          </Bloc>

          <Bloc titre="Ses clients">
            <div className="flex flex-wrap gap-2">
              {e.clienteles.map((c) => (
                <Link
                  key={c}
                  to="/"
                  search={{ clientele: c }}
                  className="rounded-full border border-trait px-3 py-1 text-sm font-medium hover:border-encre/40"
                >
                  {CLIENTELES[c as Clientele]} {c}
                </Link>
              ))}
            </div>
            {e.typologie_clients && <p className="mt-3 text-encre-douce">{e.typologie_clients}</p>}
          </Bloc>

          {(e.expertises.length > 0 || e.expertises_deduites.length > 0) && (
            <Bloc titre="Expertises">
              <ul className="grid gap-2 sm:grid-cols-2">
                {[...e.expertises, ...e.expertises_deduites].map((x) => {
                  const deduite = e.expertises_deduites.includes(x);
                  return (
                    <li key={x}>
                      <Link
                        to="/"
                        search={{ expertise: x }}
                        className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 ${
                          deduite ? "border border-dashed border-trait" : "bg-creme"
                        }`}
                      >
                        <span>{EXPERTISES[x as Expertise]}</span>
                        <span className="font-medium">{x}</span>
                        {deduite && <span className="ml-auto text-xs text-encre-douce">probable</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {e.expertises_deduites.length > 0 && (
                <p className="mt-3 text-xs text-encre-douce">
                  « Probable » : expertise courante chez les conseillers de ses secteurs, pas encore confirmée par le
                  cabinet.
                </p>
              )}
            </Bloc>
          )}

          <Bloc titre="Le cabinet">
            <p>
              {taille && <span className="mr-2">{taille.emoji}</span>}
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
                className="rounded-full bg-basilic px-5 py-3 font-bold text-creme"
              >
                Voir son LinkedIn
              </a>
            )}
            {e.site_web && (
              <a
                href={e.site_web}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-encre/20 px-5 py-3 font-bold"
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
