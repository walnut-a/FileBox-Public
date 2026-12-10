import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const source = new URL("../src/data/stable-release.json", import.meta.url);
const outputDirectory = new URL("../dist/updates/", import.meta.url);
const output = new URL("stable.json", outputDirectory);

await mkdir(outputDirectory, { recursive: true });
const release = JSON.parse(await readFile(source, "utf8"));
if (release.version === "1.6.28" && release.build === "20261210.1229") {
  // 旧版在更新弹窗打开时无法退出。本次升级使用客户端已有的手动下载入口。
  const { asset, ...manifest } = release;
  manifest.downloadPageURL = asset.url;
  await writeFile(output, JSON.stringify(manifest, null, 2) + "\n");
} else {
  await copyFile(source, output);
}
