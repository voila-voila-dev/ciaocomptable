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
  };
}
