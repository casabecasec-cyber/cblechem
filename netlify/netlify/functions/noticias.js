// netlify/functions/noticias.js — Lechem
// Lee los canales RSS de medios cristianos evangélicos en español desde el
// servidor (el navegador no puede hacerlo por las restricciones CORS) y los
// devuelve unificados. Si un canal cambia de dirección, se intenta descubrirlo
// a partir de la página principal del medio.
const FUENTES = [
  { id: "protestante", nombre: "Protestante Digital", web: "https://protestantedigital.com", feeds: ["https://protestantedigital.com/rss", "https://protestantedigital.com/rss.xml", "https://protestantedigital.com/feed"] },
  { id: "evangelico", nombre: "Evangélico Digital", web: "https://www.evangelicodigital.com", feeds: ["https://www.evangelicodigital.com/rss", "https://www.evangelicodigital.com/rss.xml", "https://evangelicodigital.com/feed"] },
  { id: "noticiacristiana", nombre: "Noticia Cristiana", web: "https://www.noticiacristiana.com", feeds: ["https://www.noticiacristiana.com/feed", "https://noticiacristiana.com/feed/"] },
  { id: "bibliatodo", nombre: "BibliaTodo Noticias", web: "https://www.bibliatodo.com/NoticiasCristianas", feeds: ["https://www.bibliatodo.com/NoticiasCristianas/feed/", "https://www.bibliatodo.com/NoticiasCristianas/feed"] },
  { id: "cbn", nombre: "CBN Mundo Cristiano", web: "https://cbn.com/spanish", feeds: ["https://www1.cbn.com/rss-cbn-mundo-cristiano", "https://cbn.com/spanish/rss.xml"] },
  { id: "puertas", nombre: "Puertas Abiertas", web: "https://www.puertasabiertas.org", feeds: ["https://www.puertasabiertas.org/feed/", "https://www.puertasabiertas.org/rss.xml"] },
];
let CACHE = { t: 0, datos: null };
const UA = { "User-Agent": "Mozilla/5.0 (compatible; LechemBot/1.0; +https://netlify.app)", Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.8, */*;q=0.5" };
async function bajar(url, ms) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { headers: UA, signal: c.signal, redirect: "follow" }); if (!r.ok) return null; return { texto: await r.text(), tipo: r.headers.get("content-type") || "" }; } catch (e) { return null; } finally { clearTimeout(t); } }
const ent = s => String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCharCode(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const sinHtml = s => ent(s).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const etq = (b, n) => { const m = new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`, "i").exec(b); return m ? m[1] : ""; };
function parsear(xml, fuente) {
  const items = [], esAtom = /<feed[\s>]/i.test(xml) && !/<rss[\s>]/i.test(xml), re = esAtom ? /<entry[\s>][\s\S]*?<\/entry>/gi : /<item[\s>][\s\S]*?<\/item>/gi;
  for (const b of xml.match(re) || []) {
    const titulo = sinHtml(etq(b, "title")); let enlace = esAtom ? ((/<link[^>]*href="([^"]+)"/i.exec(b) || [])[1] || "") : sinHtml(etq(b, "link")) || ((/<guid[^>]*>(https?:[^<]+)<\/guid>/i.exec(b) || [])[1] || "");
    const fecha = sinHtml(etq(b, "pubDate") || etq(b, "published") || etq(b, "updated") || etq(b, "dc:date"));
    const desc = etq(b, "description") || etq(b, "summary") || etq(b, "content:encoded") || etq(b, "content");
    let imagen = (/<media:(?:content|thumbnail)[^>]*url="([^"]+)"/i.exec(b) || /<enclosure[^>]*url="([^"]+\.(?:jpe?g|png|webp)[^"]*)"/i.exec(b) || /<img[^>]*src="([^"]+)"/i.exec(ent(desc)) || [])[1] || "";
    if (imagen.startsWith("//")) imagen = "https:" + imagen;
    const t = Date.parse(fecha);
    if (titulo && /^https?:/.test(enlace)) items.push({ titulo, enlace: ent(enlace).trim(), fecha: isNaN(t) ? null : new Date(t).toISOString(), resumen: sinHtml(desc).slice(0, 260), imagen: ent(imagen), fuente: fuente.nombre, fid: fuente.id });
  }
  return items;
}
async function leerFuente(f) {
  for (const u of f.feeds) { const r = await bajar(u, 6000); if (r && /<(rss|feed|rdf:RDF)[\s>]/i.test(r.texto)) { const it = parsear(r.texto, f); if (it.length) return it; } }
  const h = await bajar(f.web, 6000); if (!h) return [];
  const m = /<link[^>]+type="application\/(?:rss|atom)\+xml"[^>]*>/i.exec(h.texto); const href = m && (/href="([^"]+)"/i.exec(m[0]) || [])[1];
  if (!href) return []; const url = new URL(ent(href), f.web).href, r = await bajar(url, 6000);
  return r ? parsear(r.texto, f) : [];
}
exports.handler = async function (event) {
  const headers = { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json", "Cache-Control": "public, max-age=900" };
  const forzar = event.queryStringParameters && event.queryStringParameters.forzar;
  if (!forzar && CACHE.datos && Date.now() - CACHE.t < 20 * 60 * 1000) return { statusCode: 200, headers, body: JSON.stringify(CACHE.datos) };
  const res = await Promise.all(FUENTES.map(f => leerFuente(f).then(it => ({ f, it })).catch(() => ({ f, it: [] }))));
  const vistos = new Set(), items = [];
  res.forEach(({ it }) => it.slice(0, 15).forEach(x => { const k = x.titulo.toLowerCase().slice(0, 80); if (!vistos.has(k)) { vistos.add(k); items.push(x); } }));
  items.sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));
  const datos = { actualizado: new Date().toISOString(), fuentes: res.map(({ f, it }) => ({ id: f.id, nombre: f.nombre, web: f.web, total: it.length })), items: items.slice(0, 80) };
  if (items.length) CACHE = { t: Date.now(), datos };
  return { statusCode: 200, headers, body: JSON.stringify(datos) };
};
