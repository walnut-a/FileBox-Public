const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const repoRoot = path.resolve(__dirname, "..");
const manifestPath = path.join(repoRoot, "site", "src", "data", "stable-release.json");
const appSourcePath = path.join(repoRoot, "site", "src", "App.tsx");
const sitePackagePath = path.join(repoRoot, "site", "package.json");

test("stable update manifest is valid and website imports it as the version source", () => {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const appSource = fs.readFileSync(appSourcePath, "utf8");
  const sitePackage = JSON.parse(fs.readFileSync(sitePackagePath, "utf8"));

  assert.equal(manifest.schemaVersion, 1);
  assert.equal(manifest.channel, "stable");
  assert.match(manifest.version, /^\d+(?:\.\d+)+$/);
  assert.match(manifest.build, /^\d+(?:\.\d+)+$/);
  assert.equal(manifest.asset.sha256.length, 64);
  assert.ok(manifest.downloadPageURL.startsWith("https://"));
  assert.ok(manifest.releaseNotesURL.startsWith("https://"));

  assert.match(appSource, /import stableRelease from "\.\/data\/stable-release\.json"/);
  assert.match(appSource, /const currentVersion = stableRelease\.version/);
  assert.doesNotMatch(appSource, /const currentVersion = "\d/);
  assert.match(sitePackage.scripts.build, /copy-update-manifest\.mjs/);
});

test("旧地址持续手动下载，新地址随每次发版提供自动更新包", (t) => {
  const site = fs.mkdtempSync(path.join(os.tmpdir(), "filebox-manifests-"));
  t.after(() => fs.rmSync(site, { recursive: true, force: true }));
  const scripts = path.join(site, "scripts");
  const data = path.join(site, "src", "data");
  fs.mkdirSync(scripts);
  fs.mkdirSync(data, { recursive: true });
  const generator = path.join(scripts, "copy-update-manifest.mjs");
  fs.copyFileSync(path.join(repoRoot, "site", "scripts", "copy-update-manifest.mjs"), generator);

  const current = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const next = {
    ...current,
    version: "99.1.0",
    build: "20990101.1",
    releaseNotesURL: "https://example.com/releases/99.1.0",
    asset: { url: "https://example.com/FileBox-99.1.0.dmg", size: 100, sha256: "a".repeat(64) },
  };
  const rebuild = {
    ...next,
    build: "20990101.2",
    asset: { url: "https://example.com/FileBox-99.1.0-b2.dmg", size: 120, sha256: "b".repeat(64) },
  };
  for (const release of [current, next, rebuild]) {
    fs.writeFileSync(path.join(data, "stable-release.json"), JSON.stringify(release));
    execFileSync(process.execPath, [generator]);
    const readManifest = (name) => JSON.parse(fs.readFileSync(path.join(site, "dist", "updates", name), "utf8"));
    const { asset, ...metadata } = release;
    assert.deepEqual(readManifest("stable.json"), { ...metadata, downloadPageURL: asset.url });
    assert.deepEqual(readManifest("stable-auto.json"), release);
  }
});
