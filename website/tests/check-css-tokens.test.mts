import assert from "node:assert/strict";
import test from "node:test";
import { checkCss } from "../scripts/check-css-tokens.mjs";

const TOKENS = { "styles/tokens.css": ":root { --blue: #3b82f6; --accent: var(--blue); }" };

test("accepts component CSS built from defined tokens", () => {
  const css = ".a { --a-bg: var(--accent); background: var(--a-bg); color: var(--missing, inherit); font: var(--font-x); }";
  assert.deepEqual(checkCss({ ...TOKENS, "a.css": css }, ["--font-x"]), { rawColors: [], undefinedTokens: [] });
});

test("reports raw colours with their line, but not in comments or with a stated reason", () => {
  const css = "/* #fff */\n.a { color: #fff; }\n.b { background: rgba(0, 0, 0, 0.5); }\n.c { fill: #d97757; /* raw-color: brand */ }";
  assert.deepEqual(checkCss({ ...TOKENS, "a.css": css }).rawColors, [
    "a.css:2 .a { color: #fff; }",
    "a.css:3 .b { background: rgba(0, 0, 0, 0.5); }",
  ]);
});

test("reports a token nobody defines", () => {
  assert.deepEqual(checkCss({ ...TOKENS, "a.css": ".a { color: var(--acent); }" }).undefinedTokens, ["a.css:1 --acent"]);
});
