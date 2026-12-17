import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** One URL per page type. Screenshots go to test-results/screenshots/<SHOTS or "current">/. */
const ROUTES = [
  "/",
  "/product",
  "/features",
  "/pricing",
  "/compare/element-armory-vs-divmagic",
  "/examples",
  "/examples/hero-section",
  "/examples/hero-section/edit",
  "/tools/html-to-react",
  "/topics",
  "/topics/ai-coding-workflows",
  "/topics/ai-coding-workflows/claude-code-workflows",
  "/topics/ai-coding-workflows/claude-code-workflows/capture-ui-for-claude",
  "/blog",
  "/blog/how-to-vibe-code-beautiful-ui",
  "/changelog",
  "/roadmap",
  "/support",
  "/uninstall",
  "/privacy",
  "/url-sitemap",
  "/sign-in",
  "/account",
  "/billing",
  "/auth/extension-callback",
  "/page-that-does-not-exist",
];
const WIDTHS = [360, 768, 1024, 1440];
const SHOTS = process.env.SHOTS ?? "current";

for (const route of ROUTES) {
  for (const width of WIDTHS) {
    test(`${route} at ${width}px`, async ({ page, baseURL }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("response", (response) => {
        const { origin, pathname } = new URL(response.url());
        const isPage = response.request().isNavigationRequest();
        if (origin === baseURL && response.status() >= 400 && !isPage) errors.push(`${response.status()} ${pathname}`);
      });
      // Nothing leaves this machine: third parties are blocked, and the API acts as "signed out".
      await page.route((url) => url.origin !== baseURL, (r) => r.abort());
      await page.route(/\/(api|oauth)\//, (r) => r.fulfill({ status: 200, json: null }));

      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      await page.evaluate(async () => {
        await document.fonts.ready;
        // Jump entrance animations to their end; looping ones can't be finished.
        for (const animation of document.getAnimations()) {
          if (animation.effect?.getComputedTiming().endTime !== Infinity) animation.finish();
        }
      });

      const name = route.slice(1).replaceAll("/", "_") || "home";
      await page.screenshot({ path: `test-results/screenshots/${SHOTS}/${name}-${width}.png`, fullPage: true });

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const serious = violations
        .filter(({ impact }) => impact === "serious" || impact === "critical")
        .map(({ id, nodes }) => `${id}: ${nodes.length} (${nodes[0].target.join(" ")})`);

      expect.soft(errors, "page errors and missing files").toEqual([]);
      expect.soft(overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);
      expect.soft(serious, "serious accessibility problems").toEqual([]);
    });
  }
}
