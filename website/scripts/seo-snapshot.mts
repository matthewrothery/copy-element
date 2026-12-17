/**
 * Records what search engines see in the static build (`out/`) and compares it with a
 * committed baseline, so a redesign can't change SEO output by accident.
 *
 *   npm run seo:check    compare out/ with tests/seo-baseline.json (exit 1 on differences)
 *   npm run seo:update   rewrite the baseline; review the git diff before committing
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export type PageSnapshot = {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  h1: string[];
  jsonLd: string[];
  words: number;
  links: string[];
};

export type SiteSnapshot = {
  /** Links on at least 90% of pages (header and footer), kept apart so one nav edit is one difference. */
  sitewideLinks: string[];
  sitemapUrls: string[];
  robotsTxt: string;
  pages: Record<string, PageSnapshot>;
};

const SITEWIDE_RATIO = 0.9;
const MAX_WORD_LOSS = 0.1;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(text: string): string {
  return text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (match, hex, dec, name) => {
    if (hex) return String.fromCodePoint(parseInt(hex, 16));
    if (dec) return String.fromCodePoint(Number(dec));
    return ENTITIES[name] ?? match;
  });
}

function toText(html: string): string {
  return decode(html.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function attribute(tag: string, name: string): string {
  return decode(new RegExp(`\\s${name}="([^"]*)"`, "i").exec(tag)?.[1] ?? "");
}

function tagWith(html: string, tagName: string, name: string, value: string): string {
  const tags = html.match(new RegExp(`<${tagName}\\s[^>]*>`, "gi")) ?? [];
  return tags.find((tag) => attribute(tag, name) === value) ?? "";
}

function jsonLdEntries(html: string): string[] {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  return blocks
    .flatMap(([, body]) => {
      const parsed = JSON.parse(body) as Record<string, unknown> | Record<string, unknown>[];
      return Array.isArray(parsed) ? parsed : [parsed];
    })
    .map((entry) => {
      const hash = createHash("sha256").update(JSON.stringify(entry)).digest("hex").slice(0, 12);
      return `${String(entry["@type"])} ${hash}`;
    })
    .sort();
}

export function snapshotPage(html: string): PageSnapshot {
  const visible = html.replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/g, " ");
  const body = visible.slice(Math.max(visible.indexOf("<body"), 0));
  const hrefs = (body.match(/<a\s[^>]*>/gi) ?? []).map((tag) => attribute(tag, "href"));

  return {
    title: toText(/<title>([\s\S]*?)<\/title>/.exec(html)?.[1] ?? ""),
    description: attribute(tagWith(html, "meta", "name", "description"), "content"),
    canonical: attribute(tagWith(html, "link", "rel", "canonical"), "href"),
    robots: attribute(tagWith(html, "meta", "name", "robots"), "content"),
    h1: [...body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map(([, inner]) => toText(inner)),
    jsonLd: jsonLdEntries(html),
    words: toText(body).split(" ").filter(Boolean).length,
    links: [...new Set(hrefs.filter((href) => href.startsWith("/")))].sort(),
  };
}

export function buildSnapshot(
  pages: Record<string, PageSnapshot>,
  sitemapXml: string,
  robotsTxt: string,
): SiteSnapshot {
  const all = Object.values(pages);
  const counts = new Map<string, number>();
  for (const { links } of all) for (const link of links) counts.set(link, (counts.get(link) ?? 0) + 1);
  const sitewide = new Set([...counts].filter(([, n]) => n >= all.length * SITEWIDE_RATIO).map(([link]) => link));

  return {
    sitewideLinks: [...sitewide].sort(),
    sitemapUrls: [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url).sort(),
    robotsTxt: robotsTxt.trim(),
    pages: Object.fromEntries(
      Object.entries(pages).map(([route, page]) => [
        route,
        { ...page, links: page.links.filter((link) => !sitewide.has(link)) },
      ]),
    ),
  };
}

function listChanges(label: string, before: string[], after: string[]): string[] {
  return [
    ...before.filter((item) => !after.includes(item)).map((item) => `${label} removed: ${item}`),
    ...after.filter((item) => !before.includes(item)).map((item) => `${label} added: ${item}`),
  ];
}

/** New pages are fine (articles are published continuously). Missing or changed pages are not. */
export function compareSnapshots(before: SiteSnapshot, after: SiteSnapshot): string[] {
  const changes = listChanges("sitewide link", before.sitewideLinks, after.sitewideLinks);
  changes.push(...listChanges("sitemap URL", before.sitemapUrls, after.sitemapUrls).filter((c) => c.includes(" removed: ")));
  if (before.robotsTxt !== after.robotsTxt) changes.push("robots.txt changed");

  for (const [route, old] of Object.entries(before.pages)) {
    const now = after.pages[route];
    if (!now) {
      changes.push(`${route}: page missing`);
      continue;
    }
    for (const key of ["title", "description", "canonical", "robots"] as const) {
      if (old[key] !== now[key]) changes.push(`${route}: ${key} "${old[key]}" -> "${now[key]}"`);
    }
    if (old.h1.join("|") !== now.h1.join("|")) {
      changes.push(`${route}: h1 "${old.h1.join("|")}" -> "${now.h1.join("|")}"`);
    }
    changes.push(...listChanges(`${route}: JSON-LD`, old.jsonLd, now.jsonLd));
    // A link that moved between the page body and the shared shell was not lost.
    changes.push(
      ...listChanges(`${route}: link`, old.links, [...now.links, ...after.sitewideLinks]).filter((c) =>
        c.includes(" removed: "),
      ),
    );
    if (now.words < old.words * (1 - MAX_WORD_LOSS)) changes.push(`${route}: words ${old.words} -> ${now.words}`);
  }
  return changes;
}

function readSite(outDir: string): SiteSnapshot {
  const files = readdirSync(outDir, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".html"));
  if (files.length === 0) throw new Error(`No HTML files in ${outDir}. Run npm run build first.`);
  const pages: Record<string, PageSnapshot> = {};
  for (const file of files.sort()) {
    const route = `/${file.replace(/\.html$/, "").replace(/^index$/, "")}`;
    pages[route] = snapshotPage(readFileSync(join(outDir, file), "utf8"));
  }
  return buildSnapshot(
    pages,
    readFileSync(join(outDir, "sitemap.xml"), "utf8"),
    readFileSync(join(outDir, "robots.txt"), "utf8"),
  );
}

function main(): void {
  const root = join(import.meta.dirname, "..");
  const baselinePath = join(root, "tests", "seo-baseline.json");
  const current = readSite(join(root, "out"));
  const pageCount = Object.keys(current.pages).length;

  if (process.argv.includes("--update")) {
    writeFileSync(baselinePath, `${JSON.stringify(current, null, 1)}\n`);
    console.log(`SEO baseline written: ${pageCount} pages.`);
    return;
  }
  const changes = compareSnapshots(JSON.parse(readFileSync(baselinePath, "utf8")) as SiteSnapshot, current);
  if (changes.length > 0) {
    console.error(`SEO check found ${changes.length} differences:\n${changes.map((c) => `- ${c}`).join("\n")}`);
    process.exit(1);
  }
  console.log(`SEO check passed: ${pageCount} pages match the baseline.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
