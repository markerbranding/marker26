import assert from "node:assert/strict";
import http from "node:http";
import https from "node:https";
import {readFile, writeFile} from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3000";
const exportPath = process.argv[3];
const canonicalOrigin = "https://www.marker.mx";
const oldHosts = ["marker.com.mx", "www.marker.com.mx"];
const paths = JSON.parse(await readFile(new URL("./marker-legacy-paths.json", import.meta.url), "utf8"));
// Explicit Host headers are required to exercise both legacy domains on localhost.
const read = (path, host) => new Promise((resolve, reject) => {
  const url = new URL(path, base);
  const {get} = url.protocol === "https:" ? https : http;
  const request = get(url, {
    headers: host ? {host} : undefined,
    signal: AbortSignal.timeout(20_000),
  }, (response) => {
    const chunks = [];
    response.on("data", (chunk) => chunks.push(chunk));
    response.on("error", reject);
    response.on("end", () => resolve({
      status: response.statusCode,
      headers: new Headers(response.headers),
      text: () => Buffer.concat(chunks).toString("utf8"),
    }));
  });
  request.on("error", reject);
});

const sitemap = await read("/sitemap.xml");
assert.equal(sitemap.status, 200);
const indexable = new Set([...((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g))].map((match) => match[1]));
const pages = new Map();
const rules = [];
const pending = [];
const oldLanguageFrom = (path) => /^\/(es|en)(?:\/|$)/.exec(path)?.[1] ?? "es";

for (let start = 0; start < paths.length; start += 8) {
  await Promise.all(paths.slice(start, start + 8).map(async (path) => {
    const responses = await Promise.all(oldHosts.map((host) => read(path, host)));
    const locations = responses.map((response) => response.headers.get("location"));
    assert.equal(responses[0].status, responses[1].status, path);
    assert.equal(locations[0], locations[1], path);
    if (!locations[0]) {
      pending.push(path);
      return;
    }

    assert.equal(responses[0].status, 308, path);
    const destination = new URL(locations[0]);
    assert.equal(destination.origin, canonicalOrigin, path);
    assert(!destination.pathname.endsWith("/"), path);
    const canonical = canonicalOrigin + destination.pathname;
    const oldLanguage = oldLanguageFrom(path);
    const privacyException = path === `/${oldLanguage}/privacy/` && destination.pathname === `/${oldLanguage}/legal/privacy`;
    assert.equal(indexable.has(canonical), !privacyException, path + " → " + canonical);

    const [language, ...segments] = destination.pathname.slice(1).split("/");
    assert(["es", "en"].includes(language), path);
    assert.equal(language, oldLanguage, path);

    if (!pages.has(canonical)) {
      pages.set(canonical, (async () => {
        const response = await read(destination.pathname + destination.search, "www.marker.mx");
        assert.equal(response.status, 200, canonical);
        assert(!response.headers.has("location"), canonical);
        const html = await response.text();
        const noindex = /\bnoindex\b/i.test(response.headers.get("x-robots-tag") ?? "")
          || /<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(html);
        assert.equal(noindex, privacyException, canonical);
        assert(html.includes(`rel="canonical" href="${canonical}"`), canonical);
        const suffix = segments.length ? "/" + segments.join("/") : "";
        for (const locale of ["es", "en"]) {
          const alternate = `${canonicalOrigin}/${locale}${suffix}`;
          assert.equal(indexable.has(alternate), !privacyException, alternate);
          assert(html.includes(`hrefLang="${locale}" href="${alternate}"`), canonical);
        }
      })());
    }
    await pages.get(canonical);
    rules.push({source: path, destination: destination.href, status: 308});
  }));
}

for (const host of oldHosts) {
  for (const [path, expected] of [
    ["/", "/es"], ["/es/about/", "/es/about"], ["/en/contact/", "/en/contact"],
    ["/es/work", "/es/projects"], ["/en/work/camaleones/", "/en/projects/camaleones"],
    ["/es/services/", "/es/services"], ["/en/services/branding/", "/en/services/branding"],
    ["/en/services/web/", "/en/services/web"], ["/es/services/marketing/", "/es/services/marketing"],
    ["/es/privacy/", "/es/legal/privacy"], ["/en/privacy/?ref=legacy", "/en/legal/privacy?ref=legacy"],
    ["/es/work/web/?utm_source=legacy&category=branding", "/es/projects?utm_source=legacy&category=web"],
    ["/en/work/brosweld/?ref=a&ref=b", "/en/projects/brosweld?ref=a&ref=b"],
  ]) {
    const response = await read(path, host);
    assert.equal(response.status, 308, path);
    assert.equal(response.headers.get("location"), canonicalOrigin + expected);
  }
}

for (const path of ["/en/work/not-a-project/", "/es/work/marketing/", "/en/blog/what-is-branding-part-1/"]) {
  const response = await read(path, oldHosts[0]);
  assert(!response.headers.has("location"), path);
}
assert.equal((await read("/en/work/suhissa", "www.marker.mx")).headers.get("location"), null);
assert.equal((await read("/en/projects/suhissa/", "www.marker.mx")).headers.get("location"), "/en/projects/suhissa");
assert.equal((await read("/en/work/suhissa?ref=x", "marker.com.mx.attacker.test")).headers.get("location"), null);

rules.sort((a, b) => a.source.localeCompare(b.source));
pending.sort();
if (exportPath) await writeFile(exportPath, JSON.stringify({hosts: oldHosts, rules, pending}, null, 2) + "\n");
console.log(`${rules.length} rutas verificadas en ambos hosts, ${pages.size} destinos válidos, ${pending.length} rutas pendientes.`);
