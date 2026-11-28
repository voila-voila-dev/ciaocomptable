import { createFileRoute, Link } from "@tanstack/react-router";
import { DEPARTEMENTS } from "../cabinets";
import { Etiquette } from "../components";
import { CLIENTELES, type Clientele, EXPERTISES, type Expertise } from "../taxonomie";
import { useDepartement, Vignette } from "./cabinets.$dep.index";

export const Route = createFileRoute("/cabinets/$dep/$id")({
  head: () => ({ meta: [{ title: "Cabinet d'expertise comptable, Ciao Comptable" }] }),
  component: Fiche,
});

function Fiche() {
  const { dep, id } = Route.useParams();
  const cabinets = useDepartement(dep);
  const c = cabinets?.find((x) => String(x.id) === id);
  const retour = (
    <Link to="/cabinets/$dep" params={{ dep }} className="text-sm font-bold text-basilic">
      ← Cabinets · {DEPARTEMENTS[dep] ?? dep}
    </Link>
  );
  if (!c)
    return (
      <main className="mx-auto max-w-3xl px-5 pt-26 pb-20">
        {retour}
        <p className="mt-10 text-center font-serif text-2xl">{cabinets === null ? "Chargement…" : "Cette fiche n'existe pas."}</p>
      </main>
    );

  const toutes = [...c.expertises, ...c.expertises_deduites];
  return (
    <main className="mx-auto max-w-3xl px-5 pt-26 pb-20">
      <title>{`${c.nom}, expert-comptable à ${c.ville}, Ciao Comptable`}</title>
      {retour}
      <article className="mt-6 rounded-[36px] bg-papier p-6 shadow-carte sm:p-10">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <Vignette cabinet={c} taille="size-28" />
          <div>
            <h1 className="font-serif text-4xl font-bold leading-tight">{c.nom}</h1>
            {c.accroche && <p className="mt-1 text-encre-douce">« {c.accroche} »</p>}
            <p className="mt-2">
              {c.adresse && <span>{c.adresse}, </span>}
              <span className="font-bold">
                {c.cp} {c.ville}
              </span>
            </p>
            {c.reseau && <p className="mt-1 text-sm text-encre-douce">🏙️ Bureau d'un réseau national</p>}
          </div>
        </div>

        {c.experts.length > 0 && (
          <Bloc titre={c.experts.length > 1 ? "Les experts-comptables du cabinet" : "L'expert-comptable du cabinet"}>
            <ul className="grid gap-3 sm:grid-cols-2">
              {c.experts.map((e) => (
                <li key={`${e.nom}-${e.prenom}`} className="flex items-center gap-3">
                  {e.photo ? (
                    <img src={e.photo} alt="" loading="lazy" className="size-14 shrink-0 rounded-full object-cover" />
                  ) : (
                    <div aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-full bg-pistache-clair font-serif font-bold italic">
                      {e.prenom[0]}
                      {e.nom[0]}
                    </div>
                  )}
                  <span className="font-bold">
                    {e.prenom} {e.nom}
                  </span>
                </li>
              ))}
            </ul>
          </Bloc>
        )}

        {(c.description || c.clients) && (
          <Bloc titre="Ce que dit le cabinet">
            {c.description && <p>{c.description}</p>}
            {c.clients && c.clients !== c.description && <p className="mt-3 text-encre-douce">« {c.clients} »</p>}
          </Bloc>
        )}

        {c.secteurs.length > 0 && (
          <Bloc titre="Secteurs accompagnés">
            <div className="flex flex-wrap gap-2">
              {c.secteurs.map((s) => (
                <Link key={s} to="/cabinets/$dep" params={{ dep }} search={{ secteur: s }}>
                  <Etiquette>{s}</Etiquette>
                </Link>
              ))}
            </div>
          </Bloc>
        )}

        {c.clienteles.length > 0 && (
          <Bloc titre="Ses clients">
            <div className="flex flex-wrap gap-2">
              {c.clienteles.map((x) => (
                <Link key={x} to="/cabinets/$dep" params={{ dep }} search={{ clientele: x }} className="rounded-full border border-trait px-3 py-1 text-sm font-medium hover:border-encre/40">
                  {CLIENTELES[x as Clientele]} {x}
                </Link>
              ))}
            </div>
          </Bloc>
        )}

        {toutes.length > 0 && (
          <Bloc titre="Expertises">
            <ul className="grid gap-2 sm:grid-cols-2">
              {toutes.map((x) => {
                const deduite = c.expertises_deduites.includes(x);
                return (
                  <li key={x}>
                    <Link
                      to="/cabinets/$dep"
                      params={{ dep }}
                      search={{ expertise: x }}
                      className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 ${deduite ? "border border-dashed border-trait" : "bg-creme"}`}
                    >
                      <span>{EXPERTISES[x as Expertise]}</span>
                      <span className="font-medium">{x}</span>
                      {deduite && <span className="ml-auto text-xs text-encre-douce">probable</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Bloc>
        )}

        {c.langues.length > 0 && (
          <Bloc titre="Langues parlées">
            <p>Français, {c.langues.join(", ")}</p>
          </Bloc>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {c.site_web && (
            <a href={c.site_web} target="_blank" rel="noreferrer" className="rounded-full bg-basilic px-5 py-3 font-bold text-creme">
              Site du cabinet
            </a>
          )}
          {c.telephone && (
            <a href={`tel:${c.telephone.replace(/\s/g, "")}`} className="rounded-full border border-encre/20 px-5 py-3 font-bold">
              📞 {c.telephone}
            </a>
          )}
          {c.linkedin && (
            <a href={c.linkedin} target="_blank" rel="noreferrer" className="rounded-full border border-encre/20 px-5 py-3 font-bold">
              LinkedIn
            </a>
          )}
        </div>
        <p className="mt-6 text-xs text-encre-douce">
          Source : <a href={c.fiche_ordre} target="_blank" rel="noreferrer" className="underline">fiche de l'Ordre des experts-comptables</a>
          {c.site_web && " et site du cabinet"}. Secteurs et expertises repérés automatiquement.
        </p>
      </article>
    </main>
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
