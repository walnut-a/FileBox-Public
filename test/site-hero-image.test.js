const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const repoRoot = path.resolve(__dirname, "..");
const appSourcePath = path.join(repoRoot, "site", "src", "App.tsx");
const htmlPath = path.join(repoRoot, "site", "index.html");
const stylesPath = path.join(repoRoot, "site", "src", "styles.css");
const heroImagePath = path.join(
  repoRoot,
  "site",
  "public",
  "images",
  "filebox-demo-main.webp"
);
const quickPanelImagePath = path.join(
  repoRoot,
  "site",
  "public",
  "images",
  "filebox-demo-quick.png"
);

test("website hero uses the latest screenshot without cropping it on mobile", () => {
  const appSource = fs.readFileSync(appSourcePath, "utf8");
  const styles = fs.readFileSync(stylesPath, "utf8");
  const mobileStyles = styles.slice(styles.indexOf("@media (max-width: 620px)"));
  const windowCardImgStyles = styles.match(/\.window-card img\s*{[^}]*}/s)?.[0] ?? "";

  assert.match(appSource, /const HERO_SCREENSHOT_SRC = "\/images\/filebox-demo-main\.webp";/);
  assert.match(appSource, /filebox-demo-quick\.png/);
  assert.ok(fs.existsSync(heroImagePath));
  assert.ok(fs.existsSync(quickPanelImagePath));
  assert.match(windowCardImgStyles, /clip-path:\s*inset\(2px round 20px\);/);
  assert.match(mobileStyles, /\.window-card\s*{[^}]*aspect-ratio:\s*auto;/s);
  assert.match(mobileStyles, /\.window-card img\s*{[^}]*height:\s*auto;/s);
  assert.match(mobileStyles, /\.window-card img\s*{[^}]*object-fit:\s*contain;/s);
  assert.doesNotMatch(mobileStyles, /\.window-card img\s*{[^}]*object-fit:\s*cover;/s);
});

test("the homepage preloads only the WebP used by the hero", () => {
  const html = fs.readFileSync(htmlPath, "utf8");
  const imagePreloads = (html.match(/<link\b[^>]+>/g) ?? []).filter(tag =>
    /\brel="preload"/.test(tag) && /\bas="image"/.test(tag)
  );
  assert.equal(imagePreloads.length, 1);
  assert.match(imagePreloads[0], /href="\/images\/filebox-demo-main\.webp"/);
  assert.match(imagePreloads[0], /fetchpriority="high"/);
  const shareImagePath = path.join(path.dirname(heroImagePath), "filebox-demo-main.png");
  const hero = fs.readFileSync(heroImagePath);
  assert.equal(hero.toString("ascii", 8, 12), "WEBP");
  assert.ok(hero.length < fs.statSync(shareImagePath).size);
});

test("published screenshots include the PNG used for social sharing", () => {
  const imageDir = path.dirname(heroImagePath);
  const productImages = fs.readdirSync(imageDir).filter(name =>
    /^filebox-(demo-|main-window|quick-window|settings-cli)/.test(name)
  );
  assert.deepEqual(productImages.sort(), [
    "filebox-demo-activity.png", "filebox-demo-main.png", "filebox-demo-main.webp", "filebox-demo-quick.png"
  ]);
  const html = fs.readFileSync(htmlPath, "utf8");
  assert.match(html, /property="og:image"[^>]+filebox-demo-main\.png/);
  assert.match(html, /name="twitter:image"[^>]+filebox-demo-main\.png/);
});
