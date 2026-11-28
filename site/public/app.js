const app = document.getElementById("app");
const data = await fetch("/content.json", { cache: "no-store" }).then((r) => r.json());

// ---------- Utilitaires ----------

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const deux = (n) => String(n).padStart(2, "0");
const mmss = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}:${deux(Math.floor((s % 3600) / 60))}` : Math.floor(s / 60)) + ":" + deux(Math.floor(s % 60));
const jour = (iso) => new Date(iso).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const heure = (iso) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

function ilYa(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 60) return "à l'instant";
  if (s < 3600) return `il y a ${Math.round(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.round(s / 3600)} h`;
  return `il y a ${Math.round(s / 86400)} j`;
}

const interviews = data.interviews;
const minutes = Math.round(interviews.reduce((t, i) => t + (i.duree || 0), 0) / 60);
const dernierPush = data.journal[0]?.date ?? data.genere;
const STATUTS = { "a-tester": "À tester", confirme: "Ça se confirme", faiblit: "Ça vacille" };

// ---------- Accueil ----------

// Lettre de mission type d'une TPE en cabinet (fourchettes publiques, total ≈ 3 000 € HT/an).
const LIGNES = [
  ["Tenue comptable", "1 320 €"],
  ["Déclarations de TVA", "420 €"],
  ["Bilan et liasse fiscale", "960 €"],
  ["Approbation des comptes", "300 €"],
  ["Conseil", "inclus ?"],
];

function accueil() {
  const n = interviews.length;
  const etapes = [
    { titre: "Cadrer", quand: "Samedi matin", fait: data.docs.length > 0, detail: "Le problème, les hypothèses, la méthode." },
    { titre: "Écouter", quand: "Samedi", fait: n >= 8, encours: n > 0 && n < 8, detail: `${n} / 8 interviews minimum.`, progres: Math.min(n / 8, 1) },
    { titre: "Trier", quand: "Samedi soir", fait: !data.signauxVides, detail: "Ce qui revient. Ce qui surprend." },
    { titre: "Pitcher", quand: "Dimanche", fait: false, detail: "Un problème prouvé. Pas une app." },
  ];
  const enCours = etapes.findIndex((e) => !e.fait);

  app.innerHTML = `
  <section class="ecran hero">
    <div class="hero-texte">
      <p class="surtitre"><span class="pastille-live"></span>Startup Weekend Nantes · en direct</p>
      <h1>3&nbsp;000 € par an.<br><span class="serif">Pour quoi, au juste&nbsp;?</span></h1>
      <p class="chapeau">On enquête sur la dépense que tout le monde paie et que personne ne comprend&nbsp;: son&nbsp;comptable.</p>
      <div class="actions">
        <a class="bouton primaire" href="/interviews" data-lien>Écouter les interviews</a>
      </div>
      <p class="compteur">Ce que paie en moyenne une petite SARL ou SAS à son cabinet : de 2&nbsp;000 à 5&nbsp;000&nbsp;€&nbsp;HT par an. <a href="https://www.legalplace.fr/guides/tarif-expert-comptable/">Source</a></p>
    </div>
    <div class="ticket-scene" aria-hidden="true">
      <div class="ticket">
        <p class="t-titre">Lettre de mission</p>
        <p class="t-sous">Honoraires annuels · votre TPE</p>
        <hr>
        ${LIGNES.map(([l, v], k) => `<p class="t-ligne" style="--k:${k}"><span>${l}</span><b>${v}</b></p>`).join("")}
        <hr>
        <p class="t-ligne t-total" style="--k:${LIGNES.length}"><span>Total HT</span><b>3 000 €</b></p>
        <p class="t-pied" style="--k:${LIGNES.length + 1}">Soit 250 € par mois, prélevés.<br>Le détail ? Personne ne le lit.</p>
      </div>
    </div>
    <div class="defile" aria-hidden="true"><div>${"On ne parle pas de notre idée ✦ On demande la dernière fois ✦ On creuse chaque émotion ✦ On cherche ce qu'ils ont déjà tenté ✦ On finit par un engagement ✦ ".repeat(3)}</div></div>
  </section>

  <section class="ecran probleme">
    <p class="surtitre">Le problème</p>
    <h2>Tout le monde paie.<br><span class="serif">Personne ne sait pour quoi.</span></h2>
    <div class="trois">
      <div><span class="num">01</span><p>On ne sait pas ce que fait le comptable.</p></div>
      <div><span class="num">02</span><p>On a peur de s'en passer.</p></div>
      <div><span class="num">03</span><p>On n'arrive pas à juger si le prix est juste.</p></div>
    </div>
    <p class="gros-chiffre">Sur dix ans : <b>30 000 €</b>. Pour une boîte noire.</p>
  </section>

  <section class="ecran chiffres">
    <p class="surtitre"><span class="pastille-live"></span>Mis à jour à chaque push · ${ilYa(dernierPush)}</p>
    <div class="grille-chiffres">
      <a href="/interviews" data-lien><b data-compte="${n}">0</b><span>interviews</span></a>
      <a href="/interviews" data-lien><b data-compte="${minutes}">0</b><span>minutes d'écoute</span></a>
      <a href="/carnet/analyses/hypotheses" data-lien><b data-compte="${data.hypotheses.length}">0</b><span>hypothèses sur la table</span></a>
      <a href="/journal" data-lien><b data-compte="${data.journal.length}">0</b><span>commits</span></a>
    </div>
    ${citationsAccueil()}
  </section>

  <section class="ecran hypotheses">
    <p class="surtitre">Ce qu'on croit. Pour l'instant.</p>
    <h2>Six hypothèses.<br><span class="serif">On va essayer de les casser.</span></h2>
    <div class="grille-hyp">
      ${data.hypotheses
        .map((h) => `<article class="hyp ${h.statut}"><header><span>${esc(h.id)}</span><i>${STATUTS[h.statut]}</i></header><p>${esc(h.texte)}</p></article>`)
        .join("")}
    </div>
  </section>

  <section class="ecran route">
    <p class="surtitre">Où on va</p>
    <h2>Dimanche soir,<br><span class="serif">on pitche un problème prouvé.</span></h2>
    <ol class="frise">
      ${etapes
        .map(
          (e, i) => `<li class="${e.fait ? "fait" : i === enCours ? "encours" : ""}">
            <span class="quand">${e.quand}</span>
            <b>${e.titre}</b>
            <p>${e.detail}</p>
            ${e.progres !== undefined ? `<div class="barre"><i style="--p:${e.progres}"></i></div>` : ""}
          </li>`,
        )
        .join("")}
    </ol>
    <blockquote class="phrase-pitch">« On a parlé à <b>${n || "▮▮"}</b> <u>indépendant${n > 1 ? "s" : ""}</u>. <span class="trou">▮▮</span> sur ${n || "▮▮"} paient environ <span class="trou">▮▮▮ €</span> sans savoir ce que fait leur comptable. Ils restent parce que <span class="trou">▮▮▮▮▮▮▮▮</span>. »</blockquote>
  </section>

  <section class="ecran mentor">
    <img src="/florian.jpg" alt="Florian Hervéou" width="220" height="220" loading="lazy">
    <div>
      <p class="surtitre">Notre mentor</p>
      <h2>Florian Hervéou.<span class="serif">Cofondateur de Startup&nbsp;Palace.</span></h2>
      <p class="mentor-bio">Onze ans à accélérer des startups. 72 promos. Et ce week-end, nous.</p>
      <a class="bouton" href="https://www.linkedin.com/in/florianherveou/">LinkedIn ↗</a>
    </div>
  </section>

  <section class="ecran fin">
    <h2>Tout est public.<br><span class="serif">Même nos erreurs.</span></h2>
    <div class="cartes-fin">
      <a href="/interviews" data-lien><b>Interviews</b><span>Les audios, les transcriptions, les synthèses.</span><i>→</i></a>
      <a href="/carnet" data-lien><b>Carnet</b><span>Notes, analyses, méthode.</span><i>→</i></a>
      <a href="/journal" data-lien><b>Journal</b><span>Chaque avancée, commit par commit.</span><i>→</i></a>
    </div>
    <footer class="pied">
      <span>Fait à Nantes avec du café et un peu de mauvaise foi.</span>
      <a href="https://github.com/voila-voila-dev/tchao-comptable">GitHub ↗</a>
    </footer>
  </section>`;

    // Les chiffres comptent quand ils arrivent à l'écran.
  const obs = new IntersectionObserver((entrees) => {
    for (const e of entrees) {
      if (!e.isIntersecting) continue;
      obs.unobserve(e.target);
      const cible = Number(e.target.dataset.compte);
      const t0 = performance.now();
      const pas = (t) => {
        const k = Math.min((t - t0) / 900, 1);
        e.target.textContent = Math.round(cible * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    }
  });
  app.querySelectorAll("[data-compte]").forEach((b) => obs.observe(b));
}

function citationsAccueil() {
  const toutes = interviews.flatMap((i) => (i.citations || []).map((c) => ({ c, i })));
  if (!toutes.length) return `<p class="vide-chiffres">Les premières citations arrivent avec les premières interviews.</p>`;
  return `<div class="citations">${toutes
    .slice(0, 3)
    .map(({ c, i }) => `<a href="${i.route}" data-lien><q>${esc(c)}</q><span>Interview #${deux(i.numero)}</span></a>`)
    .join("")}</div>`;
}

// ---------- Interviews ----------

function listeInterviews() {
  app.innerHTML = `
  <section class="page">
    <header class="entete">
      <p class="surtitre">${interviews.length} interview${interviews.length > 1 ? "s" : ""} · ${minutes} min</p>
      <h1>Interviews</h1>
      <p class="chapeau">Les vraies voix, sans filtre. Clique sur une phrase pour l'écouter.</p>
      <a class="lien-guide" href="/guide" data-lien>Les questions qu'on pose →</a>
    </header>
    ${
      interviews.length
        ? `<ul class="liste-itw">${interviews
            .map(
              (i) => `<li><a href="${i.route}" data-lien>
                <span class="itw-num">#${deux(i.numero)}</span>
                <span class="itw-corps"><b>${esc(i.profil || (i.date ? jour(i.date) : i.id))}</b>
                <small>${[i.date && jour(i.date), i.duree && `${Math.round(i.duree / 60)} min`].filter(Boolean).join(" · ")}</small></span>
                <span class="itw-badges">${i.audio ? "<i>Audio</i>" : ""}${i.segments?.length ? "<i>Transcription</i>" : ""}${i.synthese ? "<i>Synthèse</i>" : ""}</span>
                <span class="fleche">→</span></a></li>`,
            )
            .join("")}</ul>`
        : `<div class="vide"><img src="/logo.svg" alt="" width="64" height="64"><p><b>Aucune interview pour l'instant.</b><br>On est dehors, en train d'en faire.</p></div>`
    }
  </section>`;
}

function detailInterview(id) {
  const i = interviews.find((x) => x.id === id);
  if (!i) return introuvable();
  const onglets = [i.segments?.length && "transcription", i.synthese && "synthese"].filter(Boolean);

  app.innerHTML = `
  <section class="page itw">
    <a class="retour" href="/interviews" data-lien>← Interviews</a>
    <header class="entete">
      <p class="surtitre">Interview #${deux(i.numero)}${i.date ? " · " + jour(i.date) : ""}</p>
      <h1>${esc(i.profil || `Interview #${deux(i.numero)}`)}</h1>
    </header>
    ${
      i.audio
        ? `<div class="lecteur" id="lecteur">
            <button class="lire" type="button" aria-label="Lecture"><svg viewBox="0 0 24 24"><path class="i-play" d="M7 4.5v15l13-7.5z"/><path class="i-pause" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button>
            <div class="piste"><input type="range" min="0" max="${i.duree || 100}" step="0.1" value="0" aria-label="Position"><div class="temps"><span class="courant">0:00</span><span>${i.duree ? mmss(i.duree) : "--:--"}</span></div></div>
            <button class="vitesse" type="button">1×</button>
            <audio src="${i.audio}" preload="metadata"></audio>
          </div>`
        : `<p class="note-douce">Pas d'audio pour cette interview.</p>`
    }
    ${onglets.length > 1 ? `<div class="onglets">${onglets.map((o, k) => `<button type="button" data-onglet="${o}" class="${k ? "" : "actif"}">${o === "synthese" ? "Synthèse" : "Transcription"}</button>`).join("")}</div>` : ""}
    ${
      i.segments?.length
        ? `<div class="transcription" data-panneau="transcription">${i.segments
            .map((s, k) => `<p data-t="${s.t}" data-k="${k}" class="qui-${esc(s.qui.replace(/\D/g, "") || "x")}"><button type="button">${mmss(s.t)}</button><b>${esc(s.qui)}</b><span>${esc(s.texte)}</span></p>`)
            .join("")}</div>`
        : ""
    }
    ${i.synthese ? `<article class="prose" data-panneau="synthese" ${onglets[0] === "synthese" ? "" : "hidden"}>${i.synthese}</article>` : ""}
    ${!onglets.length ? `<p class="note-douce">Transcription en cours…</p>` : ""}
  </section>`;

  app.querySelectorAll("[data-onglet]").forEach((b) =>
    b.addEventListener("click", () => {
      app.querySelectorAll("[data-onglet]").forEach((x) => x.classList.toggle("actif", x === b));
      app.querySelectorAll("[data-panneau]").forEach((p) => (p.hidden = p.dataset.panneau !== b.dataset.onglet));
    }),
  );

  const lecteur = document.getElementById("lecteur");
  if (!lecteur) return;
  const audio = lecteur.querySelector("audio");
  const range = lecteur.querySelector("input");
  const courant = lecteur.querySelector(".courant");
  const vitesse = lecteur.querySelector(".vitesse");
  const paras = [...app.querySelectorAll(".transcription p")];
  let actif = -1;

  lecteur.querySelector(".lire").addEventListener("click", () => (audio.paused ? audio.play() : audio.pause()));
  audio.addEventListener("play", () => lecteur.classList.add("joue"));
  audio.addEventListener("pause", () => lecteur.classList.remove("joue"));
  audio.addEventListener("loadedmetadata", () => {
    range.max = audio.duration;
    lecteur.querySelector(".temps span:last-child").textContent = mmss(audio.duration);
  });
  range.addEventListener("input", () => (audio.currentTime = Number(range.value)));
  const vitesses = [1, 1.25, 1.5, 2];
  vitesse.addEventListener("click", () => {
    audio.playbackRate = vitesses[(vitesses.indexOf(audio.playbackRate) + 1) % vitesses.length];
    vitesse.textContent = `${audio.playbackRate}×`;
  });
  audio.addEventListener("timeupdate", () => {
    const t = audio.currentTime;
    range.value = t;
    range.style.setProperty("--p", t / (audio.duration || 1));
    courant.textContent = mmss(t);
    let k = -1;
    for (let j = 0; j < paras.length && Number(paras[j].dataset.t) <= t; j++) k = j;
    if (k !== actif) {
      paras[actif]?.classList.remove("actif");
      paras[k]?.classList.add("actif");
      if (!audio.paused && paras[k]) paras[k].scrollIntoView({ block: "center", behavior: "smooth" });
      actif = k;
    }
  });
  paras.forEach((p) =>
    p.querySelector("button").addEventListener("click", () => {
      audio.currentTime = Number(p.dataset.t);
      audio.play();
    }),
  );
}

// ---------- Guide d'interview ----------

function fragment(html) {
  const t = document.createElement("template");
  t.innerHTML = html;
  return t.content;
}
const enfants = (f, tag) => [...f.children].filter((e) => e.tagName === tag);
const items = (f) => [...f.children].filter((e) => e.tagName === "OL" || e.tagName === "UL").flatMap((l) => [...l.children].map((li) => li.innerHTML));

function sousParties(html) {
  // Coupe une section à chaque « ### » : [partie principale, ...{titre, html}]
  const [tete, ...reste] = html.split(/<h3[^>]*>/);
  return [tete, ...reste.map((r) => { const [t, h] = r.split("</h3>"); return { titre: t, html: h }; })];
}

function pageGuide() {
  const g = data.guide;
  if (!g) return introuvable();
  const objectif = fragment(g.intro).querySelector("strong")?.textContent.replace(/^Objectif\s*:\s*/i, "").replace(/\.$/, "");
  const numerotees = g.sections.filter((s) => /^\d+\./.test(s.titre));
  const avant = g.sections.filter((s) => /^avant/i.test(s.titre));
  const relances = g.sections.find((s) => /relance/i.test(s.titre));

  const etape = (s) => {
    const [num, ...mots] = s.titre.split(/\.\s*/);
    const titre = mots.join(". ");
    const [tete, ...subs] = sousParties(s.html);
    const f = fragment(tete);
    let corps;
    if (/florian/i.test(titre)) {
      const ps = enfants(f, "P");
      corps = `
        ${ps[0] ? `<p class="etape-intro">${ps[0].innerHTML}</p>` : ""}
        <div class="q-florian">${items(f).map((q, k) => `<article><span>0${k + 1}</span><p>${q}</p></article>`).join("")}</div>
        <p class="signature"><img src="/florian.jpg" alt="" width="36" height="36">Les questions de Florian Hervéou</p>
        ${ps.slice(1).map((p) => `<p class="etape-note">${p.innerHTML}</p>`).join("")}`;
    } else if (/profil/i.test(titre)) {
      const ps = enfants(f, "P");
      corps = `
        ${ps[0] ? `<p class="etape-intro">${ps[0].innerHTML}</p>` : ""}
        <div class="champs">${items(f).map((c) => `<div><span>${c}</span><i></i></div>`).join("")}</div>
        ${ps.slice(1).map((p) => `<p class="etape-note">${p.innerHTML}</p>`).join("")}`;
    } else {
      const ps = enfants(f, "P");
      corps = `
        ${ps[0] ? `<p class="etape-intro">${ps[0].innerHTML}</p>` : ""}
        <ol class="q-rebond">${items(f).map((q) => `<li>${q}</li>`).join("")}</ol>
        ${subs.length ? `<div class="sous">${subs.map((x) => `<div><h3>${x.titre}</h3><div class="prose">${x.html}</div></div>`).join("")}</div>` : ""}`;
    }
    return `<section class="etape"><header><span class="etape-num">${num}</span><h2>${titre}</h2></header>${corps}</section>`;
  };

  app.innerHTML = `
  <section class="page guide">
    <header class="entete">
      <p class="surtitre">Guide d'interview · 15 à 20 min</p>
      <h1>Écouter.<br><span class="serif">Pas vendre.</span></h1>
      ${objectif ? `<p class="objectif"><span>Objectif</span><b>${esc(objectif)}</b></p>` : ""}
    </header>
    ${avant.length ? `<div class="avant">${avant.map((s) => `<div><h3>${esc(s.titre)}</h3><div class="prose">${s.html}</div></div>`).join("")}</div>` : ""}
    ${numerotees.map(etape).join("")}
    ${relances ? `<section class="etape relances"><header><span class="etape-num">↻</span><h2>${esc(relances.titre)}</h2></header><div class="puces">${items(fragment(relances.html)).map((r) => `<span>${r}</span>`).join("")}</div></section>` : ""}
    <a class="source" href="https://github.com/voila-voila-dev/tchao-comptable/blob/main/interviews/guide-entretien.md">Modifier le guide sur GitHub ↗</a>
  </section>`;
}

// ---------- Carnet ----------

function carnet(route) {
  const doc = data.docs.find((d) => d.route === route) || (route === "/carnet" ? data.docs.find((d) => d.section === "analyses") || data.docs[0] : null);
  if (!doc) return introuvable();
  app.innerHTML = `
  <section class="page carnet">
    <aside>
      ${data.sections
        .map((s) => {
          const ds = data.docs.filter((d) => d.section === s.id);
          if (!ds.length) return "";
          return `<p class="surtitre">${s.titre}</p><ul>${ds.map((d) => `<li><a href="${d.route}" data-lien class="${d === doc ? "actif" : ""}">${esc(d.titre)}</a></li>`).join("")}</ul>`;
        })
        .join("")}
    </aside>
    <article>
      <p class="surtitre">${esc(data.sections.find((s) => s.id === doc.section)?.titre)}${doc.modifie ? ` · modifié ${ilYa(doc.modifie)}` : ""} · ${Math.max(1, Math.round(doc.mots / 220))} min de lecture</p>
      <h1>${esc(doc.titre)}</h1>
      <div class="prose">${doc.html}</div>
      <a class="source" href="https://github.com/voila-voila-dev/tchao-comptable/blob/main/${doc.chemin}">Voir sur GitHub ↗</a>
    </article>
  </section>`;
}

// ---------- Journal ----------

function journal() {
  const parJour = new Map();
  for (const c of data.journal) parJour.set(c.date.slice(0, 10), [...(parJour.get(c.date.slice(0, 10)) || []), c]);
  app.innerHTML = `
  <section class="page journal">
    <header class="entete">
      <p class="surtitre"><span class="pastille-live"></span>Dernier push ${ilYa(dernierPush)}</p>
      <h1>Journal</h1>
      <p class="chapeau">Chaque avancée, dans l'ordre où elle est arrivée.</p>
    </header>
    ${[...parJour]
      .map(
        ([j, commits]) => `<div class="jour"><h2>${jour(j)}</h2><ol>${commits
          .map((c) => `<li><time>${heure(c.date)}</time><p>${esc(c.message)}</p><a href="https://github.com/voila-voila-dev/tchao-comptable/commit/${c.sha}">${c.sha}</a></li>`)
          .join("")}</ol></div>`,
      )
      .join("")}
  </section>`;
}

function introuvable() {
  app.innerHTML = `<section class="page vide"><img src="/logo.svg" alt="" width="64" height="64"><p><b>Rien ici.</b><br>Comme dans le détail de la facture.</p><a class="bouton" href="/" data-lien>Retour</a></section>`;
}

// ---------- Routeur ----------

function rendre() {
  const p = decodeURI(location.pathname).replace(/\/$/, "") || "/";
  document.body.dataset.page = p === "/" ? "accueil" : p.split("/")[1];
  if (p === "/") accueil();
  else if (p === "/interviews") listeInterviews();
  else if (p.startsWith("/interviews/")) detailInterview(p.slice(12));
  else if (p === "/guide" || p === "/carnet/interviews/guide-entretien") pageGuide();
  else if (p.startsWith("/carnet")) carnet(p);
  else if (p === "/journal") journal();
  else introuvable();
  document.querySelectorAll(".nav nav a").forEach((a) => a.classList.toggle("actif", p.startsWith(a.getAttribute("href"))));
  if (!location.hash) window.scrollTo(0, 0);
}

document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target || !a.getAttribute("href").startsWith("/")) return;
  e.preventDefault();
  if (a.getAttribute("href") !== location.pathname) history.pushState(null, "", a.getAttribute("href"));
  rendre();
});
window.addEventListener("popstate", rendre);

rendre();
