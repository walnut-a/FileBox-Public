# 用 FileBox 查询文件变化

在 macOS 上打开 FileBox 的「设置 → 高级 → 命令行工具」，点击「安装」。终端、脚本和 AI 助手都可以调用同一个 `filebox` 命令。查询不会改动文件或监控设置。预览会打开窗口，目录扫描会读取磁盘。

```bash
filebox --version
filebox --capabilities --json
filebox --schema --json
```

能力清单把数据命令和界面命令分开列出。查看[当前稳定版参数表](cli-schema.json)可核对每条命令的选项、返回字段和退出码。如果本机版本不同，以本机输出为准。

## 接入本机 MCP

从 1.6.46 起，可以让支持 stdio 的客户端按需启动 `filebox mcp`。在终端用 `command -v filebox` 取得安装路径。如果 FileBox 位于「应用程序」，也可以直接使用包内程序。下例适用于使用 `mcpServers` 的客户端。

```json
{
  "mcpServers": {
    "filebox": {
      "command": "/Applications/FileBox.app/Contents/Helpers/filebox",
      "args": ["mcp"]
    }
  }
}
```

在客户端连接后，用 `tools/list` 查看可用工具及参数。服务只使用标准输入输出，随连接结束退出。查询结果会交给客户端，可能包括本机路径和文件名，请只接入可信的客户端。

- 用 `filebox_folders` 检查监控范围，`filebox_doctor` 查看索引状态。用 `filebox_activity` 查动态，`filebox_stats` 做统计。
- 用 `filebox_search` 找文件，`filebox_info` 核对元数据，`filebox_related` 找相关版本。等待导出用 `filebox_wait`，指定 `file` 或 `path`，最长 300 秒。
- 默认只提供上面 8 个只读工具。若需要显示预览，可将启动参数改成 `["mcp", "--allow-preview"]`。此时 `filebox_preview` 能在已运行的 FileBox 中打开预览窗口。
- 持续监听、保存快照和比较目录仍用 CLI。下文的命令适用于终端和脚本。

## 给 AI 助手安装 Skill

下载 [filebox-activity](../skills/filebox-activity) 整个目录，包含 `SKILL.md` 和 `agents/openai.yaml`。使用 Codex 时，将目录放在 `~/.codex/skills/` 下。也可以在终端执行以下首次安装命令。目标已存在时，先比较本地修改，再决定是否替换。

```bash
(
  set -e
  dest="$HOME/.codex/skills/filebox-activity"
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  git clone --quiet --depth 1 https://github.com/walnut-a/FileBox-Public.git "$tmp/public"
  mkdir -p "$HOME/.codex/skills"
  mkdir "$dest"
  cp -R "$tmp/public/skills/filebox-activity/." "$dest/"
)
```

重启 Codex 后在新对话中试试下面的请求。Skill 提供查询步骤，调度由自动化工具负责。

> 使用 $filebox-activity，汇总 ~/Downloads 昨天的文件变化。按类型统计，列出重要文件和路径，说明数据覆盖。如果目录未监控，请告诉我。

## 每天生成一份文件夹报告

先检查目录是否存在、是否在监控范围内，以及该目录记录哪些后缀。把下方日期替换为要统计的那一天，保留时区。

```bash
DIR="$HOME/Downloads"
START="2026-12-06T00:00:00+08:00"
END="2026-12-07T00:00:00+08:00"
filebox folders --check "$DIR" --json
filebox doctor --json
filebox activity --all --path "$DIR" --from "$START" --to "$END" --flat --order asc --limit 200 --json
filebox stats --all --path "$DIR" --from "$START" --to "$END" --group-by extension --json
```

- **范围**　检查 `check.monitored` 和 `recordingScope`。结果里结合 `coverage`、`indexCoverage`、`appRunning` 判断数据是否完整。`--focused` 按关注后缀查询，`--all` 读取索引中保留的记录，无法补回未采集的变化。
- **翻页**　若 `hasMore` 为真，取 `nextCursor`，在原命令末尾追加 `--after "$CURSOR"`。保持目录、模式、时间和过滤条件一致，直到读完。每页 1 至 10,000 条。游标过期或过滤条件改变时，去掉游标重新同步。若要接续实时监听，先用监听支持的相同条件读取并翻完，避免把带日期范围的游标传给监听。
- **统计**　时间范围包含两端。连续日报只计入开始时刻至下一天零点之前的明细，排除恰好落在结束边界的记录。聚合命令可按 `extension`、`creator` 或 `project` 分组。要严格去重时，按读完的明细计算。近期活动会合并覆写，批次 ID 表示一次写入，不能据此认定工作完成。
- **定时**　让调度工具每天按本地时区计算前一天的起止时间。报告中写明目录、时间、记录数、重点变化以及索引局限。报告和快照保存在观察范围外，避免下次把报告本身计入。

## 搜索和定位文件

```bash
filebox folders --json
filebox activity --focused --path "$DIR" --since 24h --path-only --limit 10
filebox search "bracket" --path "$DIR" --source index --sort modified --json
filebox info "$DIR/bracket.step" --json
filebox related "$DIR/bracket.step" --json
filebox preview "$DIR/bracket.step" --no-launch --json
```

`search` 可改用 `--source spotlight` 查询系统索引。按需用 `--ext step,stl`、`--name '*.step'`、`--exists` 缩小范围，或用 `--fields path,modifiedAt` 精简输出。支持路径输出的命令可配合 `--path-only --null` 处理特殊文件名。`related` 的关联理由是线索。预览需要本地可读的普通文件，`--no-launch` 只把请求交给正在运行的 FileBox。

## 等待导出和实时监听

```bash
filebox wait --file "$DIR/bracket.step" --stable 3s --timeout 120s --json
filebox watch --all --path "$DIR" --count 5 --timeout 60s --json
filebox watch --in-place --all --path "$DIR" --ext step --stable 3s --timeout 60s --json
```

`wait` 等到文件稳定后返回。普通 `watch` 依赖运行中的 FileBox，按行输出 JSON，区分就绪、事件和状态。原地监听直接检查磁盘，适合关注导出文件的反复覆写。定期汇总通常只需运行一次查询，无需常驻监听。

## 比较两次目录快照

想知道两次扫描之间哪些文件新增、修改或消失，可以在同一终端中分两次执行。先建立基线，再在目录发生变化后运行最后一行。示例由 shell 在临时目录写入一份快照。

```bash
BASE=$(mktemp)
filebox snapshot --path "$DIR" --json > "$BASE"
filebox diff --against "$BASE" --path "$DIR" --json
```

两个命令必须指向同一根目录。快照比较普通文件的大小、修改时间和 inode，跳过符号链接和包内文件。结果反映两次扫描之间的净变化，无法还原中间步骤。快照包含路径信息，请妥善保管。

## 排查问题

退出码 `0` 表示成功，`1` 表示存储或运行错误，`3` 表示 App 未运行，`4` 表示路径错误，`5` 表示超时，`6` 表示索引过旧，`64` 表示参数错误。失败时检查 JSON 中的 `errorCode`。没有匹配记录时先检查监控和索引状态。
