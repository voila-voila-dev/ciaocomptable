// Sert le site (assets statiques) et les audios depuis R2, avec support des requêtes Range pour la lecture.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/audio/")) return env.ASSETS.fetch(request);

    const cle = decodeURIComponent(url.pathname.slice(1));
    const head = request.method === "HEAD";
    const objet = head
      ? await env.AUDIO.head(cle)
      : await env.AUDIO.get(cle, { range: request.headers, onlyIf: request.headers });
    if (!objet) return new Response("Introuvable", { status: 404 });

    const headers = new Headers();
    objet.writeHttpMetadata(headers);
    headers.set("etag", objet.httpEtag);
    headers.set("accept-ranges", "bytes");
    headers.set("cache-control", "public, max-age=31536000, immutable");

    if (head || !("body" in objet) || !objet.body) {
      headers.set("content-length", String(objet.size));
      return new Response(null, { status: head ? 200 : 304, headers });
    }
    if (objet.range && request.headers.has("range")) {
      const { offset = 0, length = objet.size - offset } = objet.range;
      headers.set("content-range", `bytes ${offset}-${offset + length - 1}/${objet.size}`);
      headers.set("content-length", String(length));
      return new Response(objet.body, { status: 206, headers });
    }
    headers.set("content-length", String(objet.size));
    return new Response(objet.body, { headers });
  },
};
