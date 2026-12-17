import assert from "node:assert/strict";
import test from "node:test";
import { buildSnapshot, compareSnapshots, snapshotPage } from "../scripts/seo-snapshot.mjs";

function page({ canonical = "https://example.com/a", link = "/b", body = "one two three four five six seven eight nine ten" } = {}): string {
  return `<html><head><title>A &amp; B</title><meta name="description" content="It&#x27;s"/><meta name="robots" content="index, follow"/><link rel="canonical" href="${canonical}"/></head>
<body><h1>Hello <!-- -->world</h1><p>${body}</p><a class="x" href="${link}">go</a><a href="https://other.com">out</a>
<script type="application/ld+json">[{"@type":"WebPage","name":"A"}]</script></body></html>`;
}

function site(html: string, extra: Record<string, string> = {}) {
  const pages = Object.fromEntries(Object.entries({ "/a": html, ...extra }).map(([r, h]) => [r, snapshotPage(h)]));
  return buildSnapshot(pages, "<loc>https://example.com/a</loc>", "User-agent: *");
}

test("reads the fields search engines use", () => {
  const snapshot = snapshotPage(page());
  assert.equal(snapshot.title, "A & B");
  assert.equal(snapshot.description, "It's");
  assert.equal(snapshot.canonical, "https://example.com/a");
  assert.deepEqual(snapshot.h1, ["Hello world"]);
  assert.deepEqual(snapshot.links, ["/b"]);
  assert.match(snapshot.jsonLd[0], /^WebPage /);
});

test("identical sites have no differences, and new pages are allowed", () => {
  const other = page({ link: "/c" });
  assert.deepEqual(compareSnapshots(site(page()), site(page())), []);
  assert.deepEqual(compareSnapshots(site(page(), { "/x": other }), site(page(), { "/x": other, "/y": other })), []);
});

test("reports a changed canonical, a missing page, a lost link and lost text", () => {
  const changes = (after: ReturnType<typeof site>, before = site(page())) => compareSnapshots(before, after).join("\n");
  assert.match(changes(site(page({ canonical: "https://example.com/z" }))), /\/a: canonical/);
  assert.match(changes(site(page()), site(page(), { "/gone": page() })), /\/gone: page missing/);
  assert.match(changes(site(page({ link: "/z" }))), /removed: \/b/);
  assert.match(changes(site(page({ body: "one" }))), /\/a: words/);
});
