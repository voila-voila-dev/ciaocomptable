import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { listerExperts } from "../experts";
import { Navigation } from "../nav";
import appCss from "../styles.css?url";

// Chrome met en pause les animations d'un onglet en arrière-plan (ou piloté par un débogueur) : le hero
// restait alors flou, à moitié apparu. Onglet caché au chargement : pas d'animation d'apparition ;
// et dans tous les cas, au bout d'1,5 s, le contenu est affiché tel quel.
const sansAnimBloquee = `(function(){var d=document.documentElement,f=function(){d.classList.add("apparu")};if(document.visibilityState!=="visible")f();setTimeout(f,1500)})()`;

export const Route = createRootRoute({
  // Toute l'app (barre de navigation comprise) travaille sur la même liste d'experts.
  loader: () => listerExperts(),
  // Pas besoin de recharger la liste à chaque frappe dans la recherche (chaque filtre est une navigation).
  shouldReload: false,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "HelloComptable" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  component: () => (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: sansAnimBloquee }} />
      </head>
      <body>
        <Navigation />
        <Outlet />
        <Scripts />
      </body>
    </html>
  ),
});
