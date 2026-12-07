const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const cli = process.env.FILEBOX_CLI || "filebox";
const read = option => JSON.parse(execFileSync(cli, [option, "--json"], { encoding: "utf8" }));
const { version, ...capabilities } = read("--capabilities");
const schema = read("--schema");
const release = require("../site/src/data/stable-release.json");
const write = process.argv.includes("--write");
assert.equal(capabilities.tool, "filebox");
assert.equal(capabilities.readOnly, true);
assert.equal(schema.tool, "filebox");
assert.deepEqual(Object.keys(schema.commands).sort(), [...capabilities.commands, ...capabilities.uiCommands].sort());
if (!write) assert.equal(version, release.version, "请用本次发布的 FileBox CLI 核对稳定版清单");
for (const [file, actual] of [
  ["site/src/data/cli-capabilities.json", capabilities],
  ["docs/cli-schema.json", schema]
]) {
  const target = path.join(root, file);
  if (write) fs.writeFileSync(target, JSON.stringify(actual, null, 2) + "\n");
  else assert.deepEqual(JSON.parse(fs.readFileSync(target, "utf8")), actual, file + " 与 CLI 不符，请运行 npm run sync:cli 并核对示例");
}
console.log("FileBox " + version + " · " + Object.keys(schema.commands).length + " 个命令 · " + (write ? "已导出，请复核文档和 Skill" : "能力及参数检查通过"));
