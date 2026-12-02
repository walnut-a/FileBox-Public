# FileBox

FileBox 是一个本地优先的原生 macOS 文件工作台，把常用目录、快捷窗口、实时文件动态、多格式增强预览与面向 AI Agent 的只读 CLI 收拢在一处，让你少切 Finder 窗口，更快找到和查看本机文件。

这个公开仓库用于发布 FileBox 安装包、维护公开官网和 CLI 文档。FileBox App 主体源码不在这个仓库中。

官网地址：[getfilebox.app](https://getfilebox.app)

## 下载与安装

**下载软件**：[前往 Releases](https://github.com/walnut-a/FileBox-Public/releases) 或在 [官网](https://getfilebox.app/#download) 下载最新版本。

**系统要求**：当前安装包适用于 macOS 14.0+ 的 Apple Silicon Mac。

**安装方法**：打开 DMG 文件后，将 FileBox 拖入 Applications 文件夹。首次打开会通过简洁的三步新手引导帮助你固定常用目录并试用快捷窗口。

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

<img src="https://github.com/walnut-a/FileBox-Public/blob/main/images/filebox-main-window-hero-20260509.png?raw=true" alt="FileBox 主窗口" width="760">

### 常用目录与快捷窗口

- 默认提供「下载」，点击侧栏 `+` 或在主窗口/快捷窗口右键任意文件夹即可固定为常用目录，并自动联动「文件动态」。
- 全局快捷键（默认 `⌃⌥Space`）呼出轻量**快捷窗口**，支持 `Tab` 切目录、`Space` 独立预览、复制路径、拖拽流转，以及可选的本地**文件夹同步**任务。
- 完整支持系统浅色（暖纸）与深色（暖炭）双外观，内置应用内静默更新与 SHA-256 完整性校验。

<img src="https://github.com/walnut-a/FileBox-Public/blob/main/images/filebox-quick-window-20260428.png?raw=true" alt="FileBox 快捷窗口" width="440">

## CLI

安装 FileBox 后，可以在应用内打开 `设置` -> `通用` -> `命令行工具`，安装只读 FileBox CLI。它在终端里的命令名是 `filebox`。

FileBox CLI 把已经配置好的常用目录和文件动态以结构化方式输出给终端、脚本、Raycast 或 AI Agent。它严格只读，不会删除、移动、重命名或修改你的任何文件。

常用命令：

```bash
filebox --capabilities --json
filebox folders --json
filebox activity --focused --json --limit 20
filebox activity --focused --path-only --limit 10
```

更多示例见 [FileBox CLI 使用说明](./docs/agent-cli-and-skill.md)。

## 这个仓库包含什么

| 内容 | 说明 |
| --- | --- |
| [Releases](https://github.com/walnut-a/FileBox-Public/releases) | FileBox 正式安装包 |
| [`site`](./site) | getfilebox.app 官网源码 |
| [`docs/agent-cli-and-skill.md`](./docs/agent-cli-and-skill.md) | FileBox CLI 使用说明 |
| [`scripts/check_no_secrets.sh`](./scripts/check_no_secrets.sh) | 公开仓库安全检查脚本 |

## 维护检查

公开仓库提交或发布前运行：

```bash
npm run check:release
```

这会检查：

- 官网资源和更新清单测试
- 公开仓库内容结构
- 公开文件中是否包含敏感凭据

本地配置 `.githooks/pre-push` 后，执行 `git push` 前会自动运行同一套检查。

官网本地构建：

```bash
npm run site:build
```
