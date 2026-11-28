import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { listerExperts } from "../experts";
import { Navigation } from "../nav";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  // Toute l'app (barre de navigation comprise) travaille sur la même liste d'experts.
  loader: () => listerExperts(),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Ciao Comptable" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  component: () => (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        <Navigation />
        <Outlet />
        <Scripts />
      </body>
    </html>
  ),
});
