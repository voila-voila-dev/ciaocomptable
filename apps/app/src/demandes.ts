import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";
import { emailShortlist, envoyerEmail } from "./email";
import { type Ligne, SQL_EXPERTS, versExpert } from "./experts";
import { type Reponses, shortlist } from "./matching";

export type Demande = {
  prenom: string;
  nom: string;
  telephone: string;
  email: string;
  reponses: Reponses;
  shortlist: number[];
};

const champ = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Les réponses viennent du navigateur : on ne garde que des chaînes courtes, au format attendu par shortlist().
function reponsesPropres(v: unknown): Reponses {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const opt = (x: unknown) => champ(x, 60) || undefined;
  const liste = (x: unknown) => (Array.isArray(x) ? x.map((b) => champ(b, 60)).filter(Boolean).slice(0, 8) : []);
  return {
    profil: opt(o.profil),
    etape: opt(o.etape),
    revenus: liste(o.revenus),
    besoins: liste(o.besoins),
    cabinet: opt(o.cabinet),
    zone: opt(o.zone),
  };
}

export const enregistrerDemande = createServerFn({ method: "POST" })
  .validator((d: Demande): Demande => {
    const propre = {
      prenom: champ(d.prenom),
      nom: champ(d.nom),
      telephone: champ(d.telephone, 40),
      email: champ(d.email),
      reponses: reponsesPropres(d.reponses),
      shortlist: Array.isArray(d.shortlist) ? d.shortlist.filter(Number.isInteger).slice(0, 10) : [],
    };
    if (!propre.prenom || !propre.nom) throw new Error("Prénom et nom requis");
    if (!/^\S+@\S+\.\S+$/.test(propre.email)) throw new Error("Email invalide");
    if (propre.telephone.replace(/\D/g, "").length < 9) throw new Error("Téléphone invalide");
    return propre;
  })
  .handler(async ({ data: d }) => {
    await env.DB.prepare(
      "INSERT INTO demandes (prenom, nom, telephone, email, reponses, shortlist) VALUES (?, ?, ?, ?, ?, ?)",
    )
      .bind(d.prenom, d.nom, d.telephone, d.email, JSON.stringify(d.reponses ?? {}).slice(0, 5000), JSON.stringify(d.shortlist))
      .run();

    // Email « Ta shortlist » : recalculée ici à partir des réponses, pour n'envoyer que des données de la base.
    const { results } = await env.DB.prepare(SQL_EXPERTS).all<Ligne>();
    const resultats = shortlist(results.map(versExpert), d.reponses);
    const email = await envoyerEmail(
      env,
      { email: d.email, nom: `${d.prenom} ${d.nom}` },
      emailShortlist({ prenom: d.prenom, telephone: d.telephone, resultats, site: env.SITE_URL }),
    );
    return { ok: true, email };
  });
