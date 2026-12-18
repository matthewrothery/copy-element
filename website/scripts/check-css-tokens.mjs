/**
 * Keeps component and page CSS on design tokens.
 *
 *   node scripts/check-css-tokens.mjs            fails on undefined var() names, lists raw colours
 *   node scripts/check-css-tokens.mjs --strict   fails on raw colours too
 *
 * A colour that must stay raw (a brand logo, say) is allowed with a reason on the same line:
 *   fill: #d97757; /* raw-color: Claude brand *\/
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const RAW_COLOR = /#[\da-f]{3,8}\b|\b(?:rgb|hsl)a?\(|:\s*(?:white|black)\b/i;
const TOKENS_FILE = "styles/tokens.css";

/** Blanks comments but keeps line numbers, and keeps the `raw-color:` escape hatch visible. */
function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (comment) =>
    comment.includes("raw-color:") ? "/*raw-ok*/" : comment.replace(/[^\n]/g, " "),
  );
}

/**
 * @param {Record<string, string>} cssFiles path -> contents
 * @param {string[]} externalNames custom properties defined outside CSS (next/font, inline styles)
 */
export function checkCss(cssFiles, externalNames = []) {
  const files = Object.entries(cssFiles).map(([path, css]) => [path, stripComments(css).split("\n")]);
  const defined = new Set(externalNames);
  for (const [, lines] of files) {
    for (const line of lines) for (const [, name] of line.matchAll(/(--[\w-]+)\s*:/g)) defined.add(name);
  }

  const rawColors = [];
  const undefinedTokens = [];
  for (const [path, lines] of files) {
    lines.forEach((line, index) => {
      const at = `${path}:${index + 1}`;
      if (path !== TOKENS_FILE && RAW_COLOR.test(line) && !line.includes("/*raw-ok*/")) {
        rawColors.push(`${at} ${line.trim()}`);
      }
      // `var(--x, fallback)` is safe without a definition.
      for (const [, name] of line.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) {
        if (!defined.has(name)) undefinedTokens.push(`${at} ${name}`);
      }
    });
  }
  return { rawColors, undefinedTokens };
}

function readFiles(root, dirs, pattern) {
  const found = {};
  for (const dir of dirs) {
    for (const file of readdirSync(join(root, dir), { recursive: true, encoding: "utf8" })) {
      if (pattern.test(file)) found[`${dir}/${file}`] = readFileSync(join(root, dir, file), "utf8");
    }
  }
  return found;
}

function main() {
  const root = join(import.meta.dirname, "..");
  const css = readFiles(root, ["app", "components", "styles"], /\.css$/);
  const code = Object.values(readFiles(root, ["app", "components", "lib"], /\.tsx?$/)).join("\n");
  const externalNames = [...code.matchAll(/["'](--[\w-]+)["']/g)].map(([, name]) => name);
  const { rawColors, undefinedTokens } = checkCss(css, externalNames);
  const strict = process.argv.includes("--strict");

  if (rawColors.length > 0) console.log(`Raw colours (${rawColors.length}):\n${rawColors.join("\n")}`);
  if (undefinedTokens.length > 0) console.error(`Undefined tokens (${undefinedTokens.length}):\n${undefinedTokens.join("\n")}`);
  if (undefinedTokens.length > 0 || (strict && rawColors.length > 0)) process.exit(1);
  console.log("CSS token check passed.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
