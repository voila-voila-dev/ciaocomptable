/// <reference types="vite/client" />
// Types minimaux des bindings Cloudflare utilisés par l'app (voir wrangler.jsonc).
declare module "cloudflare:workers" {
  interface D1PreparedStatement {
    bind(...values: unknown[]): D1PreparedStatement;
    first<T = Record<string, unknown>>(): Promise<T | null>;
    all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
    run(): Promise<unknown>;
  }
  export const env: {
    DB: { prepare(query: string): D1PreparedStatement };
    // Envoi des emails (src/email.ts) : secrets Cloudflare, ou .dev.vars en local.
    GMAIL_ADRESSE?: string;
    GMAIL_MOT_DE_PASSE_APP?: string;
    SENDGRID_API_KEY?: string;
    EMAIL_EXPEDITEUR?: string;
    EMAIL_NOM_EXPEDITEUR?: string;
    SITE_URL?: string;
  };
}
