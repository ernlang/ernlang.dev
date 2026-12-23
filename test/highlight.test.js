import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { highlight } from "../src/lib/highlight.js";

test("tokens are classified and escaped", () => {
  assert.equal(
    highlight('let end_x: []u8 = "a<b"; // let 1'),
    '<span class="k">let</span> end_x: []<span class="t">u8</span> = <span class="s">"a&lt;b"</span>; <span class="c">// let 1</span>',
  );
});

test("highlighting never alters a sample", () => {
  const folder = new URL("../src/samples/", import.meta.url);
  for (const file of readdirSync(folder)) {
    const source = readFileSync(new URL(file, folder), "utf8");
    const text = highlight(source).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    assert.equal(text, source, file);
  }
});
