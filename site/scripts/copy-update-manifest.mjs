import { mkdir, readFile, writeFile } from "node:fs/promises";

const source = new URL("../src/data/stable-release.json", import.meta.url);
const outputDirectory = new URL("../dist/updates/", import.meta.url);
const release = await readFile(source, "utf8");
const { asset, ...manualManifest } = JSON.parse(release);
manualManifest.downloadPageURL = asset.url;

await mkdir(outputDirectory, { recursive: true });
await writeFile(new URL("stable.json", outputDirectory), JSON.stringify(manualManifest, null, 2) + "\n");
await writeFile(new URL("stable-auto.json", outputDirectory), release);
