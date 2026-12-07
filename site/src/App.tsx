import * as ToggleGroup from "@radix-ui/react-toggle-group";
import {
  Activity,
  ArrowDownToLine,
  Check,
  Command,
  Copy,
  Eye,
  FolderOpen,
  Moon,
  Sun,
  TerminalSquare
} from "lucide-react";
import { useEffect, useState } from "react";
import cliCapabilities from "./data/cli-capabilities.json";
import stableRelease from "./data/stable-release.json";

type Locale = "zh" | "en";
type Theme = "light" | "dark";
type FeatureId = "activity" | "preview" | "quickPanel" | "folders";
type FormatCategoryId = "all" | "cad" | "docs" | "code" | "archive";
type CliExampleId = "activity" | "stats" | "watch" | "capabilities";

const currentVersion = stableRelease.version;
const directDownloadURL = stableRelease.asset?.url ?? "https://github.com/walnut-a/FileBox-Public/releases/latest";
const assetSizeMB = stableRelease.asset?.size
  ? `${(stableRelease.asset.size / (1024 * 1024)).toFixed(1)} MB`
  : null;
const skillURL = "https://github.com/walnut-a/FileBox-Public/tree/main/skills/filebox-activity";
const cliDocsURL = "https://github.com/walnut-a/FileBox-Public/blob/main/docs/agent-cli-and-skill.md";
const releaseURL = "https://github.com/walnut-a/FileBox-Public/releases";
const releaseNotesURL = stableRelease.releaseNotesURL ?? releaseURL;

const HERO_SCREENSHOT_SRC = "/images/filebox-demo-main.webp";
const QUICK_PANEL_SCREENSHOT_SRC = "/images/filebox-demo-quick.png";
const ACTIVITY_SCREENSHOT_SRC = "/images/filebox-demo-activity.png";

type FeatureItem = {
  id: FeatureId;
  title: string;
  body: string;
  meta: string;
  visual: "main" | "quick" | "activity";
  caption: string;
};

type FormatRow = {
  id: Exclude<FormatCategoryId, "all">;
  label: string;
  summary: string;
  formats: string[];
};

type CliExample = {
  id: CliExampleId;
  label: string;
  command: string;
  output: string;
};

type SiteCopy = {
  langLabel: string;
  themeToDark: string;
  themeToLight: string;
  heroLead: string;
  primaryCta: string;
  secondaryCta: string;
  latest: string;
  system: string;
  heroScreenshotAlt: string;
  quickPanelAlt: string;
  activityAlt: string;
  featuresTitle: string;
  featuresLead: string;
  features: FeatureItem[];
  previewTitle: string;
  previewLead: string;
  formatFilters: { id: FormatCategoryId; label: string }[];
  formatRows: FormatRow[];
  previewModes: { keys: string[]; title: string; body: string }[];
  cliTitle: string;
  cliLead: string;
  cliExamples: CliExample[];
  copyCommand: string;
  copied: string;
  copyFailed: string;
  downloadTitle: string;
  downloadLead: string;
  downloadButton: string;
  releaseHighlightsTitle: string;
  releaseLink: string;
  footer: string;
};

const capabilitiesOutput = JSON.stringify({ ...cliCapabilities, version: currentVersion }, null, 2);

function cliExamples(locale: Locale): CliExample[] {
  const zh = locale === "zh";
  return [
    {
      id: "activity",
      label: zh ? "动态" : "Activity",
      command: "filebox activity --all --path ~/Downloads --since 24h --path-only --limit 3",
      output: `/Users/alex/Downloads/bracket-v2.step
/Users/alex/Downloads/bracket-v2.stl
/Users/alex/Downloads/release-notes.pdf`
    },
    {
      id: "stats",
      label: zh ? "统计" : "Stats",
      command: "filebox stats --all --path ~/Downloads --since 24h --group-by extension",
      output: "step\t8\nstl\t5\npdf\t2"
    },
    {
      id: "watch",
      label: zh ? "监听" : "Watch",
      command: "filebox watch --all --path ~/Downloads --count 2 --timeout 60s --path-only",
      output: "/Users/alex/Downloads/bracket-v3.step\n/Users/alex/Downloads/bracket-v3.stl"
    },
    {
      id: "capabilities",
      label: zh ? "能力" : "Features",
      command: "filebox --capabilities --json",
      output: capabilitiesOutput
    }
  ];
}

const copy: Record<Locale, SiteCopy> = {
  zh: {
    langLabel: "语言",
    themeToDark: "切换到深色外观",
    themeToLight: "切换到浅色外观",
    heroLead:
      "专为在 Mac 上高频产出文件的人打造：刚下载的素材、项目近期变化和 Agent 刚写好的文档一触即达，连原生访达看不了的 3D 模型与代码也能按空格直看。",
    primaryCta: "下载 macOS 版",
    secondaryCta: "查看 CLI 文档",
    latest: `v${currentVersion}`,
    system: `macOS ${stableRelease.minimumSystemVersion}+`,
    heroScreenshotAlt: "FileBox 主窗口，项目样例文件夹中选中了 Markdown 设计说明，右侧显示正文",
    quickPanelAlt: "FileBox 快捷窗口，显示虚构项目的文件列表和键盘提示",
    activityAlt: "FileBox 文件动态，按目录显示示例项目最近更新的文件",
    featuresTitle: "不替代 Finder，只把最高频的路径缩短一半。",
    featuresLead: "少翻几层目录，少切几个窗口。一切留在本地，文件系统始终是唯一事实。",
    features: [
      {
        id: "activity",
        title: "实时文件动态",
        body: "按时间线归拢关注目录和项目的近期产出，也支持按格式跨目录浏览、自动识别 Git Worktree 工作区，并自定义忽略目录名。",
        meta: "时间线 · 按格式 · Worktree · 屏蔽规则",
        visual: "activity",
        caption: "文件动态 · 支持时间线、按格式跨目录筛选与关联工作区"
      },
      {
        id: "preview",
        title: "多格式增强预览",
        body: "按空格免装软件直看 3D CAD、渲染 Markdown、代码、HTML、CSV 与 ZIP 压缩包。支持主窗口右侧预览栏与可置顶独立窗，可选开启访达空格接管。",
        meta: "Space 独立窗 · ⇧⌘P 右侧分栏 · 可选访达接管",
        visual: "main",
        caption: "增强预览 · 独立窗口与主窗口右侧分栏双模式共存"
      },
      {
        id: "quickPanel",
        title: "全键盘快捷窗口",
        body: "按下全局快捷键随时呼出悬浮面板，不打断当前工作。Tab 切目录、Space 空格预览、回车直开或一键复制路径，拖拽流转一步到位。",
        meta: "⌃⌥Space 全局呼出 · Tab 切目录 · 记住宽高位置",
        visual: "quick",
        caption: "快捷窗口 · Tab 切目录 · Space 空格预览 · ↵ 直接打开"
      },
      {
        id: "folders",
        title: "常用目录与本地同步",
        body: "默认提供「下载」，点击侧栏 + 或右键任意文件夹即可固定为常用目录，自动联动「文件动态」；支持按需配置本地文件夹单向同步。",
        meta: "一键固定 · 自动联动动态 · 本地文件夹同步",
        visual: "main",
        caption: "常用目录 · 从侧栏打开已固定的项目文件夹"
      }
    ],
    previewTitle: "原生访达看不了的，按空格直接看。",
    previewLead:
      "内置多引擎原生预览路由，专为工业设计、硬件工程与软件开发高频格式打造，每种格式都可在设置中独立开关。",
    formatFilters: [
      { id: "all", label: "全部" },
      { id: "cad", label: "3D & CAD" },
      { id: "docs", label: "文档与表格" },
      { id: "code", label: "代码与工程" },
      { id: "archive", label: "压缩包" }
    ],
    formatRows: [
      {
        id: "cad",
        label: "3D & CAD",
        summary: "交互式旋转缩放与二进制网格缓存，无需启动重型 CAD 软件即可查件。",
        formats: ["STEP / STP", "IGES / IGS", "BREP", "STL", "3MF", "GLTF / GLB", "OBJ", "PLY", "FCStd"]
      },
      {
        id: "docs",
        label: "文档与表格",
        summary: "Markdown 渲染与目录大纲、HTML 预览/源码切换、原生 CSV 表格与字幕预览。",
        formats: ["Markdown", "HTML", "CSV / TSV", "SRT / VTT", "PDF", "图片 / 音视频"]
      },
      {
        id: "code",
        label: "代码与工程",
        summary: "清晰等宽排版与语法高亮，同时支持常见数控 CNC G-Code 文件检查。",
        formats: ["Swift", "TypeScript", "Python", "Rust / Go", "JSON / YAML", "Shell", "CNC G-Code"]
      },
      {
        id: "archive",
        label: "压缩包",
        summary: "无需解压污染目录，按空格直接浏览包内层级结构与各文件大小。",
        formats: ["ZIP", "TAR", "TGZ / TAR.GZ"]
      }
    ],
    previewModes: [
      {
        keys: ["Space"],
        title: "独立窗口预览",
        body: "主窗口、快捷窗口与文件动态通用，支持窗口置顶（Pin）。"
      },
      {
        keys: ["⇧", "⌘", "P"],
        title: "主窗口右侧分栏",
        body: "与文件列表共享同一工作板，方向键切换条目实时联动。"
      },
      {
        keys: ["Finder"],
        title: "可选访达空格接管",
        body: "在设置开启后，直接选中 Finder 里的 STEP 或 Markdown 按空格即可直看。"
      }
    ],
    cliTitle: "让 AI 助手整理文件夹日报",
    cliLead: "在「设置 → 高级 → 命令行工具」安装 FileBox CLI。按目录查询动态、统计文件类型，或对比两次快照。配合 Skill 和定时任务，每天整理一份报告。",
    cliExamples: cliExamples("zh"),
    copyCommand: "复制命令",
    copied: "已复制",
    copyFailed: "复制失败",
    downloadTitle: "开启更安静的文件工作台",
    downloadLead: "下载最新 DMG，拖进 Applications 即可开始使用。后续可在应用内检查更新、下载并校验安装包，再手动安装。",
    downloadButton: assetSizeMB ? `立即下载 (${assetSizeMB})` : "立即下载",
    releaseHighlightsTitle: `v${currentVersion} 更新亮点`,
    releaseLink: "更新日志与历史版本",
    footer: "FileBox 是一个本地优先的原生 macOS 文件工作台。"
  },
  en: {
    langLabel: "Language",
    themeToDark: "Switch to dark appearance",
    themeToLight: "Switch to light appearance",
    heroLead:
      "Built for people who produce files all day on Mac: reach fresh downloads, project changes, and Agent outputs in one stroke—and preview 3D models and code Quick Look leaves behind.",
    primaryCta: "Download for macOS",
    secondaryCta: "Read CLI docs",
    latest: `v${currentVersion}`,
    system: `macOS ${stableRelease.minimumSystemVersion}+`,
    heroScreenshotAlt: "FileBox main window showing a sample project with a Markdown brief open in the preview pane",
    quickPanelAlt: "FileBox Quick Panel with fictional project files and keyboard hints",
    activityAlt: "File Activity showing recent changes grouped by sample project",
    featuresTitle: "Built alongside Finder to shorten everyday file paths.",
    featuresLead: "Less folder hunting, fewer context switches. Everything stays local-first on your Mac.",
    features: [
      {
        id: "activity",
        title: "Live File Activity",
        body: "Gather recent outputs by timeline or browse across folders by file format, with automatic Git Worktree grouping and customizable ignore rules.",
        meta: "Timeline · By Format · Worktrees · Ignore Rules",
        visual: "activity",
        caption: "File Activity · Timeline, cross-folder format view, and linked Git worktrees"
      },
      {
        id: "preview",
        title: "Enhanced Multi-Format Preview",
        body: "Press Space to inspect 3D CAD, rendered Markdown, code, HTML, CSV, and ZIP archives—via a pinnable preview window, right-side pane, or optional Finder Space takeover.",
        meta: "Space window · ⇧⌘P split pane · Optional Finder takeover",
        visual: "main",
        caption: "Enhanced Preview · Standalone pinnable window and embedded split pane"
      },
      {
        id: "quickPanel",
        title: "Keyboard-First Quick Panel",
        body: "Summon a compact floating panel from any app. Switch folders with Tab, preview with Space, open with Return, copy paths, or drag straight into your workflow.",
        meta: "⌃⌥Space anywhere · Tab to switch · Remembers size",
        visual: "quick",
        caption: "Quick Panel · Tab to switch · Space to preview · ↵ to open"
      },
      {
        id: "folders",
        title: "Pinned Folders & Local Sync",
        body: "Downloads is ready out of the box—pin any folder from the sidebar “+” or right-click menu to sync with File Activity, plus optional one-way local folder sync.",
        meta: "One-click pin · Synced with Activity · Folder Sync",
        visual: "main",
        caption: "Pinned folders · Open a saved project folder from the sidebar"
      }
    ],
    previewTitle: "Inspect what Quick Look skips.",
    previewLead:
      "A native multi-engine preview router covering 3D CAD, rendered docs, source code, tables, subtitles, and archives—each individually toggleable in Settings.",
    formatFilters: [
      { id: "all", label: "All" },
      { id: "cad", label: "3D & CAD" },
      { id: "docs", label: "Docs & Data" },
      { id: "code", label: "Code & CNC" },
      { id: "archive", label: "Archives" }
    ],
    formatRows: [
      {
        id: "cad",
        label: "3D & CAD",
        summary: "Interactive orbit and zoom with binary mesh caching—no heavy CAD app required.",
        formats: ["STEP / STP", "IGES / IGS", "BREP", "STL", "3MF", "GLTF / GLB", "OBJ", "PLY", "FCStd"]
      },
      {
        id: "docs",
        label: "Docs & Data",
        summary: "Rendered Markdown with outline, HTML visual/source toggle, native CSV tables, and subtitles.",
        formats: ["Markdown", "HTML", "CSV / TSV", "SRT / VTT", "PDF", "Images / Media"]
      },
      {
        id: "code",
        label: "Code & CNC",
        summary: "Clean monospace syntax highlighting plus CNC G-Code inspection.",
        formats: ["Swift", "TypeScript", "Python", "Rust / Go", "JSON / YAML", "Shell", "CNC G-Code"]
      },
      {
        id: "archive",
        label: "Archives",
        summary: "Inspect archive trees and file sizes directly without extracting onto disk.",
        formats: ["ZIP", "TAR", "TGZ / TAR.GZ"]
      }
    ],
    previewModes: [
      {
        keys: ["Space"],
        title: "Standalone Preview Window",
        body: "Works across the main window, Quick Panel, and File Activity—pinnable on top."
      },
      {
        keys: ["⇧", "⌘", "P"],
        title: "Main Window Preview Pane",
        body: "Shares the same workbench sheet as your file list and updates as you step."
      },
      {
        keys: ["Finder"],
        title: "Optional Finder Takeover",
        body: "Enable in Settings so pressing Space in Finder opens FileBox preview."
      }
    ],
    cliTitle: "Turn folder activity into a daily report",
    cliLead: "Install the FileBox CLI in Settings → Advanced. Check recent changes, count files by type, or compare snapshots without editing your files. Pair the Skill with a scheduled task for a daily report.",
    cliExamples: cliExamples("en"),
    copyCommand: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed",
    downloadTitle: "Start with a quieter file workbench",
    downloadLead: "Download the latest DMG and drag FileBox into Applications. For updates, FileBox can check for a new version, download the DMG, and verify it. Open the DMG to install the update.",
    downloadButton: assetSizeMB ? `Download DMG (${assetSizeMB})` : "Download DMG",
    releaseHighlightsTitle: `What's new in v${currentVersion}`,
    releaseLink: "Release notes & history",
    footer: "FileBox is a local-first native macOS file workbench."
  }
};

function FeatureIcon({ id }: { id: FeatureId }) {
  switch (id) {
    case "activity":
      return <Activity size={16} aria-hidden="true" />;
    case "preview":
      return <Eye size={16} aria-hidden="true" />;
    case "quickPanel":
      return <Command size={16} aria-hidden="true" />;
    case "folders":
      return <FolderOpen size={16} aria-hidden="true" />;
  }
}

function getInitialLocale(): Locale {
  if (typeof window === "undefined") return "zh";
  const requested = new URLSearchParams(window.location.search).get("lang");
  if (requested === "zh" || requested === "en") return requested;
  const saved = window.localStorage.getItem("filebox-site-locale");
  if (saved === "zh" || saved === "en") return saved;
  return window.navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
}

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem("filebox-site-theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

async function copyCommand(command: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(command);
    return true;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = command;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    const previousFocus = document.activeElement;
    document.body.appendChild(textarea);
    try {
      textarea.select();
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      textarea.remove();
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    }
  }
}

function CopyCommandButton({ command, text }: { command: string; text: SiteCopy }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (status === "idle") return;
    const timer = window.setTimeout(() => setStatus("idle"), 1800);
    return () => window.clearTimeout(timer);
  }, [status]);

  const label = { idle: text.copyCommand, copied: text.copied, failed: text.copyFailed }[status];
  return (
    <button
      type="button"
      className={`copy-button${status === "copied" ? " is-copied" : ""}`}
      onClick={async () => setStatus(await copyCommand(command) ? "copied" : "failed")}
    >
      {status === "copied" ? <Check aria-hidden="true" size={14} /> : <Copy aria-hidden="true" size={14} />}
      <span aria-live="polite">{label}</span>
    </button>
  );
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(getInitialLocale);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [activeFeature, setActiveFeature] = useState<FeatureId>("activity");
  const [activeFormatFilter, setActiveFormatFilter] = useState<FormatCategoryId>("all");
  const [activeCliExample, setActiveCliExample] = useState<CliExampleId>("activity");

  const text = copy[locale];
  const releaseSummary = locale === "zh" ? stableRelease.summary["zh-Hans"] : stableRelease.summary.en;
  const selectedFeature = text.features.find((item) => item.id === activeFeature) ?? text.features[0];
  const visibleFormatRows =
    activeFormatFilter === "all"
      ? text.formatRows
      : text.formatRows.filter((row) => row.id === activeFormatFilter);
  const currentCli = text.cliExamples.find((ex) => ex.id === activeCliExample) ?? text.cliExamples[0];

  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
    document.title =
      locale === "zh"
        ? "FileBox — 原生 macOS 本地文件工作台"
        : "FileBox — A quieter file workbench for Mac";
    window.localStorage.setItem("filebox-site-locale", locale);
  }, [locale]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("filebox-site-theme", theme);
  }, [theme]);

  return (
    <div className="site-shell">
      <header className="topbar" aria-label="FileBox">
        <a className="brand" href="#top" aria-label="FileBox home">
          <img
            className="brand-mark"
            src="/images/filebox-box-transparent-20260425.png"
            alt=""
            width="32"
            height="32"
            aria-hidden="true"
          />
          <span>FileBox</span>
        </a>

        <div className="topbar-controls">
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
            aria-label={theme === "light" ? text.themeToDark : text.themeToLight}
            title={theme === "light" ? text.themeToDark : text.themeToLight}
          >
            {theme === "light" ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
          </button>

          <div className="language-control" aria-label={text.langLabel}>
            <ToggleGroup.Root
              type="single"
              value={locale}
              onValueChange={(value) => {
                if (value === "zh" || value === "en") setLocale(value);
              }}
              aria-label={text.langLabel}
            >
              <ToggleGroup.Item value="zh" aria-label="中文">
                <span className="language-label language-label-zh">中</span>
              </ToggleGroup.Item>
              <ToggleGroup.Item value="en" aria-label="English">
                <span className="language-label">EN</span>
              </ToggleGroup.Item>
            </ToggleGroup.Root>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <h1>
              {locale === "zh" ? (
                <>
                  文件在手边，<span className="hero-title-nowrap">工作不打断</span>
                </>
              ) : (
                "Every file at hand. Zero broken flow."
              )}
            </h1>
            <p className="hero-lead">{text.heroLead}</p>
            <div className="hero-actions centered">
              <a className="button primary" href={directDownloadURL}>
                <ArrowDownToLine aria-hidden="true" size={16} />
                {text.primaryCta}
              </a>
              <a className="button secondary" href={cliDocsURL}>
                <TerminalSquare aria-hidden="true" size={16} />
                {text.secondaryCta}
              </a>
            </div>
            <div className="release-meta" aria-label="Release information">
              <span className="release-version">
                <i className="accent-dot" aria-hidden="true" />
                {text.latest}
              </span>
              <span className="meta-dot" aria-hidden="true">·</span>
              <span>{text.system}</span>
              {assetSizeMB && (
                <>
                  <span className="meta-dot" aria-hidden="true">·</span>
                  <span>{assetSizeMB}</span>
                </>
              )}
            </div>
          </div>

          <div className="hero-stage" aria-label={text.heroScreenshotAlt}>
            <div className="window-card">
              <img
                src={HERO_SCREENSHOT_SRC}
                alt={text.heroScreenshotAlt}
                width="960"
                height="576"
              />
            </div>
          </div>
        </section>

        <section id="features" className="section">
          <div className="section-intro">
            <h2>{text.featuresTitle}</h2>
            <p>{text.featuresLead}</p>
          </div>

          <div className="workbench-showcase">
            <div className="feature-list" role="tablist" aria-label={text.featuresTitle}>
              {text.features.map((feature) => {
                const isSelected = feature.id === activeFeature;
                return (
                  <button
                    key={feature.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`feature-card${isSelected ? " is-active" : ""}`}
                    onClick={() => setActiveFeature(feature.id)}
                  >
                    <div className="feature-card-header">
                      <span className="feature-icon-well">
                        <FeatureIcon id={feature.id} />
                      </span>
                      <h3>{feature.title}</h3>
                    </div>
                    <p>{feature.body}</p>
                    <span className="feature-meta">{feature.meta}</span>
                  </button>
                );
              })}
            </div>

            <figure className="feature-stage">
              <div
                key={selectedFeature.id}
                className={`feature-stage-frame${selectedFeature.visual === "quick" ? " is-quick" : ""}`}
              >
                <div
                  className={`window-card${selectedFeature.visual === "quick" ? " quick-panel-card" : ""}`}
                >
                  <img
                    src={{ main: HERO_SCREENSHOT_SRC, activity: ACTIVITY_SCREENSHOT_SRC, quick: QUICK_PANEL_SCREENSHOT_SRC }[selectedFeature.visual]}
                    alt={{ main: text.heroScreenshotAlt, activity: text.activityAlt, quick: text.quickPanelAlt }[selectedFeature.visual]}
                    width={selectedFeature.visual === "quick" ? 360 : 960}
                    height={selectedFeature.visual === "quick" ? 448 : 576}
                    loading="lazy"
                  />
                </div>
              </div>
              <figcaption>{selectedFeature.caption}</figcaption>
            </figure>
          </div>
        </section>

        <section id="preview" className="section">
          <div className="section-header-row">
            <div className="section-intro">
              <h2>{text.previewTitle}</h2>
              <p>{text.previewLead}</p>
            </div>

            <div className="segmented-tabs" role="tablist" aria-label={text.previewTitle}>
              {text.formatFilters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={activeFormatFilter === filter.id}
                  className={`segmented-tab${activeFormatFilter === filter.id ? " is-active" : ""}`}
                  onClick={() => setActiveFormatFilter(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`format-grid${visibleFormatRows.length === 1 ? " is-single" : ""}`}>
            {visibleFormatRows.map((row) => (
              <article className="format-card" key={row.id}>
                <div className="format-card-top">
                  <h3>{row.label}</h3>
                  <span className="format-count">{row.formats.length}</span>
                </div>
                <p className="format-card-summary">{row.summary}</p>
                <div className="format-tags">
                  {row.formats.map((format) => (
                    <code key={format}>{format}</code>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className="preview-modes-grid">
            {text.previewModes.map((mode) => (
              <article className="preview-mode-card" key={mode.title}>
                <div className="keycap-group">
                  {mode.keys.map((key) => (
                    <kbd className="keycap" key={key}>
                      {key}
                    </kbd>
                  ))}
                </div>
                <h3>{mode.title}</h3>
                <p>{mode.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="cli" className="section cli-section">
          <div className="cli-copy">
            <h2>{text.cliTitle}</h2>
            <p>{text.cliLead}</p>
            <div className="cli-links">
              <a href={cliDocsURL}>{locale === "zh" ? "查看命令与日报示例" : "Commands & report guide"}</a>
              <a href={skillURL}>{locale === "zh" ? "获取 Skill" : "Get the Skill"}</a>
            </div>

            <div className="segmented-tabs cli-tabs" role="tablist" aria-label="CLI examples">
              {text.cliExamples.map((example) => (
                <button
                  key={example.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCliExample === example.id}
                  className={`segmented-tab${activeCliExample === example.id ? " is-active" : ""}`}
                  onClick={() => setActiveCliExample(example.id)}
                >
                  {example.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cli-surface" aria-label="FileBox CLI">
            <div className="cli-surface-bar">
              <div className="terminal-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <code className="cli-command">
                <span className="cli-prompt" aria-hidden="true">$</span>
                <span>{currentCli.command.split(" ").map((word, i) => (
                  <span key={i}>{i > 0 && " "}<span className="cli-word">{word}</span></span>
                ))}</span>
              </code>
              <CopyCommandButton key={currentCli.id} command={currentCli.command} text={text} />
            </div>
            <pre className="cli-output" aria-label="Example CLI output">
              <code>{currentCli.output}</code>
            </pre>
          </div>
        </section>

        <section id="download" className="download-section">
          <img
            className="download-box-mark"
            src="/images/filebox-box-transparent-20260425.png"
            alt=""
            width="52"
            height="52"
            aria-hidden="true"
          />
          <h2>{text.downloadTitle}</h2>
          <p>{text.downloadLead}</p>
          <div className="hero-actions centered">
            <a className="button primary" href={directDownloadURL}>
              <ArrowDownToLine aria-hidden="true" size={16} />
              {text.downloadButton}
            </a>
            <a className="button secondary" href={releaseNotesURL}>
              {text.releaseLink}
            </a>
          </div>
          {releaseSummary && releaseSummary.length > 0 && (
            <div className="release-highlights">
              <p className="release-highlights-title">{text.releaseHighlightsTitle}</p>
              <ul>
                {releaseSummary.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>

      <footer>
        <span>{text.footer}</span>
        <div className="footer-links">
          <a href={cliDocsURL}>FileBox CLI</a>
          <a href={releaseURL}>Releases</a>
        </div>
      </footer>
    </div>
  );
}
