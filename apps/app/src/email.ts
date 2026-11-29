// Email de confirmation envoyé après le questionnaire : la demande est prise en compte, on rappelle sous 24 h.
// Pas de recommandation d'expert dans l'email : l'équipe s'en charge au téléphone.
// Utilisé uniquement côté serveur (depuis le handler de enregistrerDemande).
//
// Deux façons d'envoyer (secrets Cloudflare, ou .dev.vars en local, jamais dans le dépôt) :
//   1. Gmail (pour tester, sans nom de domaine) : GMAIL_ADRESSE + GMAIL_MOT_DE_PASSE_APP
//      (mot de passe d'application Google, pas le mot de passe du compte). Limite Gmail : ~500 emails/jour.
//   2. Twilio SendGrid (production, avec un domaine authentifié) : SENDGRID_API_KEY + EMAIL_EXPEDITEUR.
// Si Gmail est configuré, il est utilisé ; sinon SendGrid ; sinon l'email n'est pas envoyé
// et le questionnaire continue de fonctionner.

import { besoin, profilCreateur } from "./createurs";
import { ETAPES, type Reponses, REVENUS } from "./matching";

export type ConfigEmail = {
  GMAIL_ADRESSE?: string;
  GMAIL_MOT_DE_PASSE_APP?: string;
  SENDGRID_API_KEY?: string;
  EMAIL_EXPEDITEUR?: string;
  EMAIL_NOM_EXPEDITEUR?: string;
  SITE_URL?: string;
};

const SITE = "https://hellocomptable.hellocompta1.workers.dev";

// Couleurs du design system HelloComptable (src/styles.css).
const C = {
  creme: "#f6f6f3",
  papier: "#fcfcfa",
  trait: "#cfcfc9",
  encre: "#222220",
  encreDouce: "#63635e",
  jaune: "#fbff81",
  ligneCta: "#b8b6a0",
  beige: "#edede8",
  violet: "#4f39f6",
  positif: "#3f6b12",
  positifDoux: "#e4efd3",
};
// Les polices web passent mal dans les messageries : Inter/Geist Mono quand elles sont installées, sinon les équivalents système.
const SERIF = "Newsreader, Georgia, 'Times New Roman', serif";
const SANS = "Inter, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO = "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// Récapitulatif lisible des réponses au questionnaire.
function recap(r: Reponses) {
  const lignes: [string, string][] = [];
  const profil = r.profil ? profilCreateur(r.profil)?.nom : undefined;
  if (profil) lignes.push(["Vous êtes", profil]);
  const etape = ETAPES.find((x) => x.valeur === r.etape)?.texte;
  if (etape) lignes.push(["Où vous en êtes", etape]);
  const revenus = r.revenus.map((v) => REVENUS.find((x) => x.valeur === v)?.texte).filter(Boolean);
  if (revenus.length) lignes.push(["Vos revenus", revenus.join(", ")]);
  const besoins = r.besoins.map((c) => (c === "compta" ? "Une compta propre, sans prise de tête" : besoin(c)?.nom)).filter(Boolean);
  if (besoins.length) lignes.push(["Vos besoins", besoins.join(", ")]);
  return lignes;
}

export function emailConfirmation(d: { prenom: string; telephone: string; reponses: Reponses; site?: string }) {
  const site = (d.site || SITE).replace(/\/$/, "");
  const sujet = `${d.prenom}, votre demande est bien prise en compte`;
  const lignes = recap(d.reponses);

  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(sujet)}</title>
</head>
<body style="margin:0;padding:0;background:${C.creme};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Nous vous appelons sous 24 h pour vous présenter les experts-comptables adaptés.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.creme};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
      <tr><td style="padding:0 4px 24px;">
        <a href="${site}" style="text-decoration:none;color:${C.encre};"><span style="display:inline-block;vertical-align:middle;width:24px;height:24px;background:${C.jaune};border:1.5px solid ${C.encre};border-radius:2px;"><span style="display:block;margin:7px 5px 0;height:2px;background:${C.encre};font-size:0;line-height:0;">&nbsp;</span><span style="display:block;margin:4px 5px 0;height:2px;background:${C.encre};font-size:0;line-height:0;">&nbsp;</span></span><span style="font-family:${SERIF};font-size:22px;font-weight:500;color:${C.encre};vertical-align:middle;padding-left:8px;">HelloComptable</span></a>
      </td></tr>

      <tr><td>
        <span style="display:inline-block;padding:4px 8px;border-radius:2px;background:${C.positifDoux};font-family:${MONO};font-size:11px;font-weight:500;letter-spacing:0.8px;text-transform:uppercase;color:${C.positif};">● Demande bien reçue</span>
        <h1 style="margin:16px 0 0;font-family:${SERIF};font-size:40px;line-height:1.08;font-weight:500;letter-spacing:-0.8px;color:${C.encre};">Merci ${esc(d.prenom)}, votre demande est prise en compte.</h1>
        <p style="margin:16px 0 0;font-family:${SANS};font-size:17px;line-height:1.55;color:${C.encreDouce};">Nous étudions votre situation et vous appelons au <strong style="color:${C.encre};">${esc(d.telephone)}</strong> sous 24 h pour vous présenter les experts-comptables les plus adaptés à votre activité de créateur.</p>
      </td></tr>

      ${
        lignes.length
          ? `<tr><td style="padding-top:28px;">
        <div style="margin-bottom:10px;font-family:${MONO};font-size:11px;font-weight:500;letter-spacing:1.2px;text-transform:uppercase;color:${C.encreDouce};">Votre demande</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-radius:4px;background:${C.papier};border:1px solid ${C.trait};">
          ${lignes
            .map(
              ([titre, valeur], n) => `<tr>
            <td valign="top" width="150" style="padding:12px 16px;${n ? `border-top:1px dashed ${C.trait};` : ""}font-family:${MONO};font-size:11px;letter-spacing:0.6px;text-transform:uppercase;color:${C.encreDouce};">${esc(titre)}</td>
            <td valign="top" style="padding:12px 16px 12px 0;${n ? `border-top:1px dashed ${C.trait};` : ""}font-family:${SANS};font-size:15px;line-height:1.45;color:${C.encre};">${esc(valeur)}</td>
          </tr>`,
            )
            .join("")}
        </table>
      </td></tr>`
          : ""
      }

      <tr><td style="padding:28px 0 32px;font-family:${SANS};font-size:15px;line-height:1.55;color:${C.encreDouce};">
        Une question d'ici là ? Répondez simplement à cet email.
      </td></tr>

      <tr><td style="padding-top:24px;border-top:1px solid ${C.trait};font-family:${SANS};font-size:12px;line-height:1.5;color:${C.encreDouce};">
        Vous recevez cet email parce que vous avez rempli le questionnaire « Trouver mon comptable » sur <a href="${site}" style="color:${C.encreDouce};">HelloComptable</a>.
        Vos coordonnées servent uniquement à vous recontacter au sujet de votre recherche. Jamais revendues, pas de spam.
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;

  const texte = [
    `Merci ${d.prenom}, votre demande est prise en compte.`,
    "",
    `Nous étudions votre situation et vous appelons au ${d.telephone} sous 24 h pour vous présenter les experts-comptables les plus adaptés à votre activité de créateur.`,
    "",
    ...(lignes.length ? ["Votre demande :", ...lignes.map(([t, v]) => `  ${t} : ${v}`), ""] : []),
    "Une question d'ici là ? Répondez simplement à cet email.",
    "",
    `HelloComptable · ${site}`,
  ].join("\n");

  return { sujet, html, texte };
}

type Destinataire = { email: string; nom: string };
type Contenu = { sujet: string; html: string; texte: string };

// Envoie l'email (Gmail si configuré, sinon SendGrid). Renvoie false (sans lever d'erreur) si rien n'est
// configuré ou en cas d'échec : la demande est déjà enregistrée, un email raté ne doit pas faire échouer le questionnaire.
export async function envoyerEmail(config: ConfigEmail, a: Destinataire, contenu: Contenu) {
  if (config.GMAIL_ADRESSE && config.GMAIL_MOT_DE_PASSE_APP) return envoyerGmail(config, a, contenu);
  if (config.SENDGRID_API_KEY && config.EMAIL_EXPEDITEUR) return envoyerSendGrid(config, a, contenu);
  console.warn("Email non envoyé : ni Gmail (GMAIL_ADRESSE, GMAIL_MOT_DE_PASSE_APP) ni SendGrid (SENDGRID_API_KEY, EMAIL_EXPEDITEUR) configuré.");
  return false;
}

// Gmail en SMTP (smtp.gmail.com:465, TLS) via les sockets TCP de Cloudflare Workers.
async function envoyerGmail(config: ConfigEmail, a: Destinataire, contenu: Contenu) {
  try {
    const { WorkerMailer } = await import("worker-mailer");
    await WorkerMailer.send(
      {
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        authType: ["plain", "login"],
        // Google affiche le mot de passe d'application par groupes de 4 : les espaces sont retirés.
        credentials: { username: config.GMAIL_ADRESSE!, password: config.GMAIL_MOT_DE_PASSE_APP!.replace(/\s/g, "") },
      },
      {
        from: { email: config.GMAIL_ADRESSE!, name: config.EMAIL_NOM_EXPEDITEUR || "HelloComptable" },
        to: { email: a.email, name: a.nom },
        subject: contenu.sujet,
        text: contenu.texte,
        html: contenu.html,
      },
    );
    return true;
  } catch (err) {
    console.error("Échec de l'envoi par Gmail :", err);
    return false;
  }
}

async function envoyerSendGrid(config: ConfigEmail, a: Destinataire, contenu: Contenu) {
  try {
    const rep = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${config.SENDGRID_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: a.email, name: a.nom }] }],
        from: { email: config.EMAIL_EXPEDITEUR, name: config.EMAIL_NOM_EXPEDITEUR || "HelloComptable" },
        subject: contenu.sujet,
        content: [
          { type: "text/plain", value: contenu.texte },
          { type: "text/html", value: contenu.html },
        ],
        // Pas de réécriture des liens par SendGrid : les liens restent sur le site.
        tracking_settings: { click_tracking: { enable: false, enable_text: false } },
      }),
    });
    if (!rep.ok) {
      console.error(`SendGrid a refusé l'email (${rep.status}) : ${(await rep.text()).slice(0, 500)}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Échec de l'appel à SendGrid :", err);
    return false;
  }
}
