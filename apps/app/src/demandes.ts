import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";

export type Demande = {
  prenom: string;
  nom: string;
  telephone: string;
  email: string;
  reponses: unknown;
  shortlist: number[];
};

const champ = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export const enregistrerDemande = createServerFn({ method: "POST" })
  .validator((d: Demande): Demande => {
    const propre = {
      prenom: champ(d.prenom),
      nom: champ(d.nom),
      telephone: champ(d.telephone, 40),
      email: champ(d.email),
      reponses: d.reponses,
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
    return { ok: true };
  });
