// Email « Ta shortlist » envoyé après le questionnaire.
// Utilisé uniquement côté serveur (depuis le handler de enregistrerDemande).
//
// Deux façons d'envoyer (secrets Cloudflare, ou .dev.vars en local, jamais dans le dépôt) :
//   1. Gmail (pour tester, sans nom de domaine) : GMAIL_ADRESSE + GMAIL_MOT_DE_PASSE_APP
//      (mot de passe d'application Google, pas le mot de passe du compte). Limite Gmail : ~500 emails/jour.
//   2. Twilio SendGrid (production, avec un domaine authentifié) : SENDGRID_API_KEY + EMAIL_EXPEDITEUR.
// Si Gmail est configuré, il est utilisé ; sinon SendGrid ; sinon l'email n'est pas envoyé
// et le questionnaire continue de fonctionner.

import { tailleCabinet } from "./experts";
import type { Resultat } from "./matching";

export type ConfigEmail = {
  GMAIL_ADRESSE?: string;
  GMAIL_MOT_DE_PASSE_APP?: string;
  SENDGRID_API_KEY?: string;
  EMAIL_EXPEDITEUR?: string;
  EMAIL_NOM_EXPEDITEUR?: string;
  SITE_URL?: string;
};

const SITE = "https://hellocomptable.hellocompta1.workers.dev";

// Couleurs du design system HelloCompta (src/styles.css).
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
};
// Les polices web passent mal dans les messageries : Inter/Geist Mono quand elles sont installées, sinon les équivalents système.
const SERIF = "Newsreader, Georgia, 'Times New Roman', serif";
const SANS = "Inter, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO = "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const absolu = (site: string, chemin: string) => (/^https?:\/\//.test(chemin) ? chemin : `${site}${chemin.startsWith("/") ? "" : "/"}${chemin}`);

function portrait(r: Resultat, site: string, taille: number) {
  const e = r.expert;
  if (e.photo)
    return `<img src="${esc(absolu(site, e.photo))}" width="${taille}" height="${taille}" alt="" style="display:block;width:${taille}px;height:${taille}px;border-radius:50%;object-fit:cover;border:0;">`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="${taille}" height="${taille}" align="center" valign="middle" style="width:${taille}px;height:${taille}px;border-radius:50%;background:${C.beige};color:${C.encre};font-family:${SERIF};font-style:italic;font-weight:700;font-size:${Math.round(taille / 2.6)}px;">${esc((e.prenom[0] ?? "") + (e.nom[0] ?? ""))}</td></tr></table>`;
}

function raisons(r: Resultat) {
  return r.raisons
    .map(
      (t) =>
        `<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 10px;border-radius:2px;border:1px solid ${C.trait};background:${C.beige};color:${C.encre};font-family:${SANS};font-size:12px;font-weight:500;">✓ ${esc(t)}</span>`,
    )
    .join("");
}

const lieu = (r: Resultat) => [r.expert.cabinet, r.expert.ville].filter(Boolean).join(" · ");

function carteMeilleur(r: Resultat, site: string) {
  const e = r.expert;
  const taille = tailleCabinet(e.effectif);
  const url = `${site}/experts/${e.id}`;
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-radius:4px;overflow:hidden;background:${C.papier};border:1px solid ${C.trait};">
  <tr><td height="4" style="height:4px;line-height:4px;font-size:0;background:${C.jaune};border-bottom:1px solid ${C.ligneCta};">&nbsp;</td></tr>
  <tr><td style="padding:24px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td valign="middle" style="padding-right:18px;">${portrait(r, site, 88)}</td>
      <td valign="middle">
        <div style="font-family:${SERIF};font-size:28px;line-height:1.15;font-weight:500;letter-spacing:-0.3px;color:${C.encre};">${esc(`${e.prenom} ${e.nom}`)}</div>
        <div style="margin-top:4px;font-family:${SANS};font-size:14px;color:${C.encreDouce};">${esc(lieu(r))}${taille ? esc(` · ${taille.emoji} ${taille.libelle}`) : ""}</div>
      </td>
    </tr></table>
    <div style="margin-top:16px;">${raisons(r)}</div>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;"><tr>
      <td style="border-radius:2px;background:${C.jaune};border:1px solid ${C.ligneCta};">
        <a href="${esc(url)}" style="display:inline-block;padding:10px 18px;font-family:${SANS};font-size:14px;font-weight:500;color:${C.encre};text-decoration:none;border-radius:2px;">Voir le profil →</a>
      </td>
    </tr></table>
  </td></tr>
</table>`;
}

function ligneAutre(r: Resultat, rang: number, site: string) {
  const e = r.expert;
  const url = `${site}/experts/${e.id}`;
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;border-radius:4px;background:${C.papier};border:1px solid ${C.trait};">
  <tr>
    <td valign="middle" width="64" style="padding:14px 0 14px 14px;">${portrait(r, site, 52)}</td>
    <td valign="middle" style="padding:14px;">
      <a href="${esc(url)}" style="text-decoration:none;color:${C.encre};">
        <span style="font-family:${MONO};font-size:12px;color:${C.encreDouce};">#${rang}</span>
        <span style="font-family:${SERIF};font-size:20px;font-weight:500;color:${C.encre};"> ${esc(`${e.prenom} ${e.nom}`)}</span>
      </a>
      <div style="margin-top:2px;font-family:${SANS};font-size:13px;color:${C.encreDouce};">${esc(lieu(r))}</div>
      ${r.raisons.length ? `<div style="margin-top:8px;">${raisons({ ...r, raisons: r.raisons.slice(0, 2) })}</div>` : ""}
    </td>
    <td valign="middle" width="36" style="padding-right:16px;font-family:${SANS};font-size:18px;font-weight:700;"><a href="${esc(url)}" style="color:${C.violet};text-decoration:none;">→</a></td>
  </tr>
</table>`;
}

export function emailShortlist(d: { prenom: string; telephone: string; resultats: Resultat[]; site?: string }) {
  const site = (d.site || SITE).replace(/\/$/, "");
  const [premier, ...autres] = d.resultats;
  const sujet = `${d.prenom}, ta shortlist de comptables est prête ✨`;

  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(sujet)}</title>
</head>
<body style="margin:0;padding:0;background:${C.creme};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Ton meilleur match${premier ? ` : ${esc(`${premier.expert.prenom} ${premier.expert.nom}`)}` : ""}. On t'appelle sous 24 h.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.creme};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
      <tr><td style="padding:0 4px 24px;">
        <a href="${site}" style="text-decoration:none;color:${C.encre};"><span style="display:inline-block;width:30px;height:30px;line-height:30px;border-radius:4px;background:${C.encre};color:${C.jaune};text-align:center;font-family:${SERIF};font-size:20px;font-weight:700;vertical-align:middle;">H</span><span style="font-family:${SERIF};font-size:22px;font-weight:700;color:${C.encre};vertical-align:middle;padding-left:8px;">Hello<span style="font-style:italic;font-weight:400;">Compta</span></span></a>
      </td></tr>

      <tr><td>
        <span style="display:inline-block;padding:5px 12px;border-radius:2px;border:1px solid ${C.ligneCta};background:${C.jaune};font-family:${SANS};font-size:13px;font-weight:500;color:${C.encre};">✓ C'est noté, ${esc(d.prenom)} !</span>
        <h1 style="margin:16px 0 0;font-family:${SERIF};font-size:42px;line-height:1.05;font-weight:500;letter-spacing:-0.8px;color:${C.encre};">Ta shortlist</h1>
        <p style="margin:12px 0 0;font-family:${SANS};font-size:17px;line-height:1.5;color:${C.encreDouce};">On t'appelle au <strong style="color:${C.encre};">${esc(d.telephone)}</strong> sous 24 h pour caler tes premiers rendez-vous avec eux.</p>
      </td></tr>

      ${
        premier
          ? `<tr><td style="padding-top:32px;">
        <div style="margin-bottom:10px;font-family:${MONO};font-size:11px;font-weight:500;letter-spacing:1.2px;text-transform:uppercase;color:${C.encreDouce};"><span style="background:${C.jaune};padding:2px 6px;border-radius:2px;color:${C.encre};">🥇 Ton meilleur match</span></div>
        ${carteMeilleur(premier, site)}
      </td></tr>`
          : ""
      }

      ${
        autres.length
          ? `<tr><td style="padding-top:32px;">
        <div style="font-family:${MONO};font-size:11px;font-weight:500;letter-spacing:1.2px;text-transform:uppercase;color:${C.encreDouce};">Aussi dans ta shortlist</div>
        ${autres.map((r, n) => ligneAutre(r, n + 2, site)).join("")}
      </td></tr>`
          : ""
      }

      <tr><td align="center" style="padding:32px 0;font-family:${SANS};font-size:14px;color:${C.encreDouce};">
        Envie de fouiller toi-même ? <a href="${site}/#annuaire" style="font-weight:600;color:${C.violet};">Explorer tout l'annuaire</a>
      </td></tr>

      <tr><td style="padding-top:32px;border-top:1px solid ${C.trait};font-family:${SANS};font-size:12px;line-height:1.5;color:${C.encreDouce};">
        <br>Tu reçois cet email parce que tu as rempli le questionnaire « Trouver mon comptable » sur <a href="${site}" style="color:${C.encreDouce};">HelloCompta</a>.
        Tes coordonnées servent uniquement à te recontacter au sujet de ta recherche. Jamais revendues, pas de spam.
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;

  // Version texte : pour les messageries sans HTML, et elle aide la délivrabilité.
  const texte = [
    `C'est noté, ${d.prenom} !`,
    "",
    `Ta shortlist : on t'appelle au ${d.telephone} sous 24 h pour caler tes premiers rendez-vous.`,
    "",
    ...d.resultats.map(
      (r, n) =>
        `${n === 0 ? "🥇 Ton meilleur match" : `#${n + 1}`} : ${r.expert.prenom} ${r.expert.nom}${lieu(r) ? ` (${lieu(r)})` : ""}\n${r.raisons.map((t) => `  ✓ ${t}`).join("\n")}\n  ${site}/experts/${r.expert.id}`,
    ),
    "",
    `Explorer tout l'annuaire : ${site}/#annuaire`,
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
        from: { email: config.GMAIL_ADRESSE!, name: config.EMAIL_NOM_EXPEDITEUR || "HelloCompta" },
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
        from: { email: config.EMAIL_EXPEDITEUR, name: config.EMAIL_NOM_EXPEDITEUR || "HelloCompta" },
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
