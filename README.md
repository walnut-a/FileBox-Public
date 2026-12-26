# FileBox

FileBox 是一个本地优先的原生 macOS 文件工作台，把常用目录、快捷窗口、实时文件动态、多格式增强预览与面向 AI Agent 的只读 CLI 收拢在一处，让你少切 Finder 窗口，更快找到和查看本机文件。

这个公开仓库用于发布 FileBox 安装包、维护公开官网和 CLI 文档。FileBox App 主体源码不在这个仓库中。

官网地址：[getfilebox.app](https://getfilebox.app)

## 下载与安装

**下载软件**：[前往 Releases](https://github.com/walnut-a/FileBox-Public/releases) 或在 [官网](https://getfilebox.app/#download) 下载最新版本。

**系统要求**：当前安装包适用于 macOS 14.0+ 的 Apple Silicon Mac。

**安装方法**：打开 DMG 文件后，将 FileBox 拖入 Applications 文件夹。首次打开会通过简洁的三步新手引导帮助你固定常用目录并试用快捷窗口。

**更新 FileBox**

- 使用 1.6.30 或更高版本时，在「设置 → 关于 FileBox」中检查更新，选择「立即更新并重启」。FileBox 会自动下载、校验并安装更新。
- 使用 1.6.29 或更早版本时，请先退出 FileBox，打开新版 DMG，将 FileBox 拖入「应用程序」并替换旧版。下次即可在应用内更新。
- 从 1.6.33 开始，FileBox 使用 Sparkle 验证并安装更新。后台检查只显示红点。通过 Sparkle 升级后不再自动回退。如需恢复，请备份重要数据并退出 FileBox，从[历史版本](https://github.com/walnut-a/FileBox-Public/releases)下载之前的 DMG，拖回原安装位置并替换。降级不会自动恢复旧版数据格式。

FileBox 完全在本地运行，无需账号也不上传任何文件数据。

## 核心功能

### 增强预览（3D / 代码 / 文档 / 压缩包）

- **主窗口右侧预览栏（`⇧⌘P`）**与**独立预览窗口（`Space`）**双模式共存，独立窗口支持置顶（Pin）。
- 原生支持 **3D / CAD 模型**（`STEP` / `IGES` / `BREP` / `STL` / `3MF` / `GLTF` / `OBJ` / `PLY` / `FCStd`）、**Markdown**（渲染 + 目录大纲）、**HTML**、**代码与 CNC G-Code**、**CSV / TSV 表格**、**SRT / VTT 字幕**以及 **ZIP / TAR 压缩包免解压浏览**。
- 支持可选开启**访达空格接管**，直接在 Finder 中按空格使用 FileBox 增强预览。

### 文件动态

- 按时间线聚合关注目录和项目的近期文件改动，快速找回刚下载、导出或由 AI Agent 写入的文件。
- 支持**按格式跨目录浏览**（例如一键查看全部 STEP 模型、Markdown 或 PDF）。
- 自动识别 **Git Worktree 关联工作区**，支持内置屏蔽规则与自定义忽略目录名。

<img src="site/public/images/filebox-demo-main.png" alt="FileBox 主窗口" width="760">

### 常用目录与快捷窗口

- 默认提供「下载」，点击侧栏 `+` 或在主窗口/快捷窗口右键任意文件夹即可固定为常用目录，并自动联动「文件动态」。
- 全局快捷键（默认 `⌃⌥Space`）呼出轻量**快捷窗口**，支持 `Tab` 切目录、`Space` 独立预览、复制路径、拖拽流转，以及可选的本地**文件夹同步**任务。
- 在主窗口和快捷窗口按 `⌘0` 查看文件动态，按 `⌘1–9` 打开常用目录。双击侧栏「文件动态」返回当前视图总览。
- 多选后按 `⇧⌘A` 把不同目录的文件加入暂存，再一起复制或拖出。选中文件后按 `⇧⌘L` 查看关联文件。
- 支持系统浅色（暖纸）与深色（暖炭）两种外观。

<img src="site/public/images/filebox-demo-quick.png" alt="FileBox 快捷窗口" width="440">

## CLI

安装 FileBox 后，可以在应用内打开 `设置` -> `高级` -> `命令行工具`，安装只读 FileBox CLI。它在终端里的命令名是 `filebox`。

想知道下载目录今天多了哪些文件，或让 AI 助手每天整理一份项目报告，可以先检查监控范围，再查询动态。命令行也支持搜索、等待导出、实时监听、对比目录快照和打开预览。

```bash
filebox --capabilities --json
filebox --schema --json
filebox folders --check "$HOME/Downloads" --json
filebox activity --all --path "$HOME/Downloads" --since 24h --flat --json
filebox stats --all --path "$HOME/Downloads" --since 24h --group-by extension --json
```

从 1.6.46 起，同一个程序还可通过 `filebox mcp` 为本机 AI 客户端提供 8 个只读工具。[查看 MCP 配置示例](./docs/agent-cli-and-skill.md#接入本机-mcp)。

[CLI 使用说明与日报示例](./docs/agent-cli-and-skill.md) · [安装 filebox-activity Skill](./skills/filebox-activity) · [命令和参数表](./docs/cli-schema.json)

## 这个仓库包含什么

| 内容 | 说明 |
| --- | --- |
| [Releases](https://github.com/walnut-a/FileBox-Public/releases) | FileBox 正式安装包 |
| [`site`](./site) | getfilebox.app 官网源码 |
| [`docs/agent-cli-and-skill.md`](./docs/agent-cli-and-skill.md) | FileBox CLI 使用说明 |
| [`scripts/check_no_secrets.sh`](./scripts/check_no_secrets.sh) | 公开仓库安全检查脚本 |

## CLI 发版核对

在 macOS 上用本次安装包内的 CLI 检查。默认使用 PATH 中的 `filebox`，也可以显式设置 `FILEBOX_CLI` 指向候选文件。版本号取自稳定版清单，导出文件不含本机目录或用户活动。

1. 在更新清单前运行 `npm run sync:cli`，审阅命令及参数差异。若有变化，同步中英文官网示例、README、CLI 使用说明、Skill 和入口描述。用隔离目录实测变化的示例。
2. 更新稳定版清单后，运行以下检查和官网构建。缺少 CLI 或版本、命令、参数不一致会阻止发布。没有 macOS 环境时可用 `npm run check` 做静态检查，发版仍须验证安装包。
3. 部署后核对线上中英文示例、文档和 Skill 链接。已安装 Skill 的维护者先对比本机自定义内容，再同步两个文件并在新会话验证。

发布前运行：

```bash
npm run check:release
```

这会检查：

- 实际 CLI 的版本、能力清单、参数表和公开示例
- 官网资源和更新清单测试
- 公开仓库内容结构
- 公开文件中是否包含敏感凭据

本地配置 `.githooks/pre-push` 后，执行 `git push` 前会自动运行同一套检查。

官网本地构建：

```bash
npm run site:build
```
