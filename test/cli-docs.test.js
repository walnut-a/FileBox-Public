const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

test("官网、命令说明和 Skill 使用一致的 CLI 命令与选项", () => {
  const caps = JSON.parse(read("site/src/data/cli-capabilities.json"));
  const schema = JSON.parse(read("docs/cli-schema.json"));
  const commands = [...caps.commands, ...caps.uiCommands];
  assert.deepEqual(commands.sort(), Object.keys(schema.commands).sort());
  assert.deepEqual(commands.filter(c => schema.commands[c].opensUI), caps.uiCommands);
  const site = read("site/src/App.tsx");
  assert.match(site, /import cliCapabilities from ".\/data\/cli-capabilities.json"/);
  assert.match(site, /\.\.\.cliCapabilities, version: currentVersion/);
  for (const file of ["README.md", "docs/agent-cli-and-skill.md", "skills/filebox-activity/SKILL.md", "site/src/App.tsx"]) {
    const text = read(file);
    assert.match(text, /filebox-activity/, file);
    assert.doesNotMatch(text, /--refresh\b/, file);
    if (file.endsWith(".md") && file !== "README.md") {
      for (const cmd of commands) assert.ok(text.includes("filebox " + cmd + " "), file + " 缺少 " + cmd);
      for (const key of ["hasMore", "nextCursor", "indexCoverage", "--schema"]) assert.ok(text.includes(key), file + " 缺少 " + key);
    }
    for (const [, cmd, args] of text.matchAll(/\bfilebox ([a-z]+) ([^\n`|]*)/g)) {
      if (!args.includes("--")) continue;
      assert.ok(schema.commands[cmd], file + " 未知命令 " + cmd);
      for (const option of args.match(/--[a-z][a-z-]*/g) || []) {
        assert.ok(schema.commands[cmd].options.includes(option), file + " 不支持 " + cmd + " " + option);
      }
    }
  }
  assert.match(read("skills/filebox-activity/agents/openai.yaml"), /\$filebox-activity/);
});
