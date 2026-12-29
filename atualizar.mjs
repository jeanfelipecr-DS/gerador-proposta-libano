// Gera dados/cursos.json: cópia dos dados públicos dos cursos do site da Líbano.
// Por que existe: em dez/2026 o site parou de mandar access-control-allow-origin e o navegador
// passou a bloquear a leitura direta. Fora do navegador a leitura continua normal.
// Uso: node atualizar.mjs  (Node 18+), depois commit + push de dados/cursos.json.
import { mkdir, writeFile } from "node:fs/promises";

const SITE = "https://institutolibanopos.com.br";
const PARALELO = 4;
const MESES = "janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro";
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', "#x27": "'", "#39": "'", nbsp: " " };
const limpa = s => String(s || "").replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ")
  .replace(/&(#?\w+);/g, (m, e) => ENT[e] ?? m).replace(/\s+/g, " ").trim();

async function getHTML(url) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.text();
    } catch (e) {
      if (i === 3) throw e;
      await new Promise(ok => setTimeout(ok, 2000 * i));
    }
  }
}
function pageProps(html) {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error("página sem __NEXT_DATA__ (o site mudou?)");
  return JSON.parse(m[1]).props.pageProps || {};
}
function campanha(html) {
  const m = html.match(new RegExp('<span class="[^"]*\\bcapitalize\\b[^"]*">\\s*(' + MESES + ")\\s*</span>[\\s\\S]*?<strong>([\\s\\S]*?)</strong>", "i"));
  const texto = m ? limpa(m[2]) : "";
  return texto && texto.length <= 80 ? { mes: m[1].toLowerCase(), camp: texto } : { mes: "", camp: "" };
}
function mec(html) {
  const t = limpa(html);
  const m = t.match(/Portaria[^0-9]{0,40}?(\d[\d.]*)\s+de\s+(\d{2}\/\d{2}\/\d{4})/i)
    || t.match(/Portaria[^0-9]{0,15}?(\d[\d.]*)\s+de\s+(\d{2}\/\d{2}\/\d{2})\b/i);
  return { notaMax: /nota m[aá]xima/i.test(t), portaria: m ? "Portaria nº " + m[1] + " de " + m[2] : "" };
}

const vistos = new Set();
const lista = (pageProps(await getHTML(SITE + "/")).allCourses || [])
  .filter(c => c?.alias && c.name && c.area?.[0] && !vistos.has(c.alias) && vistos.add(c.alias));
if (!lista.length) throw new Error("catálogo vazio");

const cursos = [], falhas = [], fila = [...lista];
await Promise.all(Array.from({ length: PARALELO }, async () => {
  for (let c; (c = fila.shift());) {
    try {
      const html = await getHTML(`${SITE}/pos-graduacao/${c.area[0].alias}/curso/${c.alias}`);
      const api = pageProps(html).courseAreaAPI;
      if (!api?.name) throw new Error("curso sem dados na página");
      cursos.push({
        alias: c.alias, name: c.name.trim(), area: c.area[0].alias, areaName: c.area[0].name || "",
        titulo: String(api.name).trim(), areaCurso: api.area?.[0]?.name || "",
        workload: Number(api.workload) || null, tcc: !!api.tccRequired, estagio: !!api.internshipRequired,
        disc: (api.curriculumns || []).map(d => [String(d.name || "").replace(/\s+/g, " ").trim(), Number(d.workload) || null]).filter(d => d[0]),
        ...campanha(html), mec: mec(html)
      });
    } catch (e) { falhas.push(c.alias + ": " + e.message); }
  }
}));

console.log(`${cursos.length} de ${lista.length} cursos; ${falhas.length} falhas`);
falhas.slice(0, 20).forEach(f => console.log("  " + f));
// Não troca uma cópia boa por uma pela metade.
if (cursos.length < lista.length * 0.95) { console.error("Falhas demais: arquivo NÃO gravado."); process.exit(1); }
cursos.sort((a, b) => a.alias.localeCompare(b.alias));
await mkdir(new URL("dados/", import.meta.url), { recursive: true });
await writeFile(new URL("dados/cursos.json", import.meta.url), JSON.stringify({ atualizado: new Date().toISOString(), cursos }));
