import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSpecs, parseHeading, render } from "../src/lib/specs.js";

test("headings give stable anchors", () => {
  assert.equal(parseHeading("C15. New Transition — `deriveSync`").id, "c15");
  assert.equal(parseHeading("43. Effective Rights").id, "s43");
  assert.equal(parseHeading("20.1 — Normative Transition Relations").id, "s20-1");
  assert.equal(parseHeading("II. Synchronized Authority").id, "part-ii");
  assert.equal(parseHeading("Scope").id, "scope");
});

test("references link only to clauses that exist", () => {
  const anchors = { "concurrency-model": new Set(["c14"]), "memory-model": new Set(["s43"]) };
  const { html } = render("See C14.1, C99, OB-C14x, `C14` and Spec 1 §43.", "concurrency-model", anchors);
  assert.match(html, /<a href="#c14">C14\.1<\/a>, C99, OB-C14x, <code>C14<\/code>/);
  assert.match(html, /<a href="\/specs\/memory-model\/#s43">Spec 1 §43<\/a>/);
});

test("published specifications render with unique anchors and no broken link", async () => {
  const specs = await loadSpecs();
  const ids = Object.fromEntries(specs.map(({ slug, html }) => [slug, [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])]));
  for (const { slug, html, toc } of specs) {
    assert.equal(new Set(ids[slug]).size, ids[slug].length, `duplicate anchor in ${slug}`);
    assert.ok(toc.length > 0);
    for (const [, target, id] of html.matchAll(/href="(?:\/specs\/([^/]+)\/)?#([^"]+)"/g)) {
      assert.ok(ids[target ?? slug].includes(id), `${slug} links to a missing #${id}`);
    }
  }
});
