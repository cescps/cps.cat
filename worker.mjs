// cps.cat: serveix el web del Worker «cps» (el de cps.f.cat) amb l'adreça cps.cat.
const ORIGEN = "cps.f.cat";
const DOMINI = "cps.cat";
const canvia = (t) => t.replaceAll("www." + DOMINI, DOMINI).replaceAll(ORIGEN, DOMINI);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www." + DOMINI || (url.hostname === DOMINI && url.protocol === "http:")) {
      return Response.redirect("https://" + DOMINI + url.pathname + url.search, 301);
    }
    url.protocol = "https:";
    url.hostname = ORIGEN;
    url.port = "";
    const r = await env.WEB.fetch(new Request(url, new Request(request, { redirect: "manual" })));

    const headers = new Headers(r.headers);
    const desti = headers.get("location");
    if (desti) headers.set("location", canvia(desti));

    const tipus = headers.get("content-type") || "";
    if (!r.body || r.status === 206 || !/^text\/(html|css|plain|xml)|javascript|json|xml/.test(tipus) || /charset=(?!utf-?8)/i.test(tipus)) {
      return new Response(r.body, { status: r.status, headers });
    }
    headers.delete("content-length");
    return new Response(canvia(await r.text()), { status: r.status, headers });
  },
};
