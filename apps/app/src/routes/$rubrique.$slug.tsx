import { createFileRoute, getRouteApi, Link, notFound } from "@tanstack/react-router";
import { useMemo } from "react";
import { Carte, Etiquette } from "../components";
import { type Expert, roles, tailleCabinet } from "../experts";
import { aLaUne, rubrique as trouverRubrique, sectionDuSlug, sections } from "../sections";

const racine = getRouteApi("__root__");

export const Route = createFileRoute("/$rubrique/$slug")({
  loader: ({ params }) => {
    const r = trouverRubrique(params.rubrique);
    const nom = r && sectionDuSlug(r, params.slug);
    if (!r || !nom) throw notFound();
    return { cle: r.cle, nom };
  },
  head: ({ loaderData: d }) => ({
    meta: [{ title: d ? `${d.nom} : les experts-comptables, Ciao Comptable` : "Ciao Comptable" }],
  }),
  notFoundComponent: () => (
    <main className="mx-auto max-w-3xl px-5 pt-40 pb-20 text-center">
      <p className="font-serif text-2xl">Cette section n'existe pas.</p>
      <Link to="/" className="mt-4 inline-block font-bold text-basilic underline">
        Retour à l'annuaire
      </Link>
    </main>
  ),
  component: PageSection,
});

function PageSection() {
  const { cle, nom } = Route.useLoaderData();
  const experts = racine.useLoaderData();
  const r = trouverRubrique(cle)!;
  const toutes = useMemo(() => sections(r, experts), [r, experts]);
  const s = toutes.find((x) => x.nom === nom);
  const liste = s?.experts ?? [];
  const une = aLaUne(nom, liste, 3);
  const autres = liste.filter((e) => !une.includes(e));
  const villes = new Set(liste.map((e) => e.ville).filter(Boolean)).size;
  const voisines = toutes.filter((x) => x.nom !== nom).slice(0, 10);

  return (
    <>
      {/* Bandeau de la section, à la couleur de la section */}
      <div className="relative isolate overflow-hidden pt-18">
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className={`${s?.teinte ?? "bg-pistache-clair"} absolute inset-0 opacity-70`} />
          <div className="grille absolute inset-0" />
          <div className="tache absolute -top-24 right-[8%] size-[26rem] rounded-full bg-white/60 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-b from-transparent to-creme" />
        </div>
        <section className="mx-auto max-w-7xl px-5 pt-10 pb-16 sm:pt-16">
          <nav className="apparait flex items-center gap-2 text-sm font-medium text-encre/70">
            <Link to="/" className="hover:text-basilic">
              Annuaire
            </Link>
            <span aria-hidden>/</span>
            <span>{r.libelle}</span>
          </nav>
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="apparait max-w-3xl" style={{ animationDelay: "80ms" }}>
              <span className="flotte inline-flex size-20 items-center justify-center rounded-[24px] bg-papier text-5xl shadow-carte">
                {r.sections[nom]}
              </span>
              <h1 className="mt-6 font-serif text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl">
                {nom}
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-encre-douce">{r.intro(nom)}</p>
            </div>
            <dl className="apparait flex gap-3" style={{ animationDelay: "160ms" }}>
              <Chiffre valeur={liste.length} libelle={liste.length > 1 ? "experts" : "expert"} />
              <Chiffre valeur={villes} libelle={villes > 1 ? "villes" : "ville"} />
            </dl>
          </div>
        </section>
      </div>

      <main className="mx-auto max-w-7xl px-5 pb-20">
        {une.length > 0 && (
          <section aria-labelledby="une">
            <h2 id="une" className="flex items-center gap-2 font-serif text-2xl font-bold">
              <span className="text-abricot">★</span> À la une
              <span className="ml-1 font-sans text-sm font-medium text-encre-douce">Les experts recommandés pour {nom.toLowerCase()}</span>
            </h2>
            <ul className="mt-5 grid gap-5 lg:grid-cols-3">
              {une.map((e, i) => (
                <li key={e.id} className="apparait min-w-0" style={{ animationDelay: `${200 + i * 90}ms` }}>
                  <CarteUne expert={e} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {autres.length > 0 && (
          <section aria-labelledby="tous" className="mt-14">
            <h2 id="tous" className="font-serif text-2xl font-bold">
              {une.length > 0 ? "Les autres experts" : "Les experts"}
              <span className="ml-2 font-sans text-sm font-medium text-encre-douce">{autres.length}</span>
            </h2>
            <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {autres.map((e) => (
                <li key={e.id} className="min-w-0">
                  <Carte expert={e} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {voisines.length > 0 && (
          <section className="mt-16 rounded-[28px] bg-papier p-6 shadow-carte sm:p-8">
            <h2 className="text-xs font-extrabold tracking-widest text-encre-douce uppercase">Autres {r.libelle.toLowerCase()}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {voisines.map((v) => (
                <Link
                  key={v.slug}
                  to="/$rubrique/$slug"
                  params={{ rubrique: r.cle, slug: v.slug }}
                  className={`${v.teinte} rounded-full px-4 py-2 text-sm font-bold transition hover:-translate-y-0.5 hover:shadow-carte`}
                >
                  {v.emoji} {v.nom} <span className="ml-1 font-medium text-encre/60">{v.experts.length}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

function Chiffre({ valeur, libelle }: { valeur: number; libelle: string }) {
  return (
    <div className="rounded-[20px] bg-papier/80 px-5 py-3 text-center shadow-sm backdrop-blur">
      <dt className="sr-only">{libelle}</dt>
      <dd>
        <span className="block font-serif text-3xl font-bold">{valeur}</span>
        <span className="text-xs font-bold text-encre-douce uppercase">{libelle}</span>
      </dd>
    </div>
  );
}

// La carte des experts mis en avant : bordure dégradée qui tourne, grande photo, badge « À la une ».
function CarteUne({ expert: e }: { expert: Expert }) {
  const taille = tailleCabinet(e.effectif);
  const badges = roles(e.titre);
  return (
    <article className="bordure-une group relative h-full rounded-[30px] p-[2px] shadow-[0_24px_48px_-20px_rgba(238,106,140,0.45)] transition duration-300 hover:-translate-y-1">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[28px] bg-papier p-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[22px]">
          {e.photo && (
            <img src={e.photo} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-encre/70 via-encre/0 to-encre/20" />
          <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-citron px-3 py-1.5 text-xs font-extrabold text-encre shadow-sm">
            ★ À la une
          </span>
          <div className="absolute inset-x-4 bottom-4 text-creme">
            <h3 className="font-serif text-2xl leading-tight font-bold">
              <Link
                to="/experts/$id"
                params={{ id: String(e.id) }}
                className="outline-none after:absolute after:inset-0 after:rounded-[28px] focus-visible:after:ring-2 focus-visible:after:ring-basilic"
              >
                {e.prenom} {e.nom}
              </Link>
            </h3>
            <p className="text-sm text-creme/85">
              Expert-comptable{badges.length > 0 && <> · {badges.join(" · ")}</>}
            </p>
          </div>
        </div>
        <div className="flex flex-1 flex-col px-3 pt-4 pb-2">
          <p className="truncate text-sm font-bold">
            {[e.cabinet, e.ville].filter(Boolean).join(" · ")}
          </p>
          {taille && (
            <p className="mt-0.5 text-sm text-encre-douce">
              {taille.emoji} {taille.libelle}
            </p>
          )}
          {e.typologie_clients && <p className="mt-3 line-clamp-2 text-sm text-encre-douce">« {e.typologie_clients} »</p>}
          <div className="mt-3 flex gap-1.5 overflow-hidden [mask-image:linear-gradient(to_right,black_85%,transparent)]">
            {e.specialites.map((x) => (
              <Etiquette key={x}>{x}</Etiquette>
            ))}
          </div>
          <div className="mt-auto pt-4">
            <span className="flex items-center justify-center gap-1.5 rounded-full bg-encre py-3 text-sm font-bold text-creme transition group-hover:bg-basilic">
              Voir le profil <span aria-hidden className="transition group-hover:translate-x-1">→</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
