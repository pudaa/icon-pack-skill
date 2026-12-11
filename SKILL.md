---
name: icons
description: 统一图标资源库与选型规则。收录 372 个可直接引用的矢量图标（Lucide / Phosphor / Material Symbols / Game Icon Pack），带中文检索标签、许可台账与跨端导出（网页、Qt、WPF、PPT、Android、iOS）。当需要给界面、页面、演示文稿或原生应用选图标、补图标、统一图标风格，或需要检查是否误用 Emoji、字符符号替代图标时使用。
---

# 图标资源库

图标默认**从本地资源包取，不联网现找**。只有当本地确实没有、且该图标不会再用第二次时，才走在线兜底。

资源包仓库：`D:\Codes\icon-pack`；本 skill 提供检索、选型规则与跨端落地方式。

## 何时使用

- 给界面选按钮/菜单/状态图标，需要风格统一
- 做 PPT、图表、海报，需要矢量图标
- 原生应用（Qt / WPF / Android / iOS）需要图标资源
- 审查交付件：是否用了 Emoji 或 `▾ ✕ ⚙ ★ ▶` 这类字符符号冒充图标
- 需要新增一类图标（游戏、低幼、品牌 logo）

## 三条硬规则

1. **禁止 Emoji 与字符符号充当图标**。`⚙ 🔍 ▾ ✕ ★ ▶ ⧉ ↻ ▶` 一律不允许出现在界面里。跨平台渲染完全不可控，且会破坏视觉一致。
2. **一个界面只用一套图标**。需要强调时用**同套的实心/填充变体**，不要跨库混搭。多套图标是"按项目选型"，不是"同屏混用"。
3. **颜色不写死**。SVG 统一用 `currentColor`，颜色由 CSS 或主题决定；需要固定颜色的场景（PPT、原生资源）用烘焙产物。品牌 logo 不受此限。

配套约束：尺寸走 16 / 20 / 24 三档；线性图标描边统一 2（24 网格）；**不要用 icon font**（有无样式闪烁、子像素渲染不可控、无障碍差）；纯装饰图标加 `aria-hidden="true"`，可点击图标必须有可访问名称，移动端点击热区不小于 44×44。

## 选型：先定场景，再定套件

| 场景 | 用哪套 | 说明 |
| --- | --- | --- |
| 网页 / 桌面产品界面 | `lucide` | 线性 24 网格，最通用；选中态用同套的填充逻辑或加底 |
| 需要强调、空状态、营销页 | `ph` 的 fill / duotone | 双色仅限这类场景，产品界面里不要用 |
| PPT、投影、Android | `material-symbols` | 实心，小尺寸和远距离更清楚 |
| 游戏、低幼应用、活泼演示 | `game` | 圆润卡通 10 网格；不要和线性图标同屏 |
| 品牌 / 第三方产品 logo | 单独一层，不入通用库 | 注意商标权，见许可台账 |

判断顺序：先看 `tier`（`ui` 还是 `playful`）→ 再看风格（线性还是实心）→ 最后才挑具体图标。

## 检索与取用

在**本 skill 目录**下执行（路径随安装位置而定）：

```bash
node scripts/icon.mjs sets                          # 看有哪些套件
node scripts/icon.mjs search 设置 删除 上传          # 中文检索，可多个关键词
node scripts/icon.mjs search 宝箱 --set game         # 限定套件
node scripts/icon.mjs get lucide:settings            # 元数据 + 文件绝对路径
node scripts/icon.mjs get lucide:settings --raw      # 直接输出 SVG
node scripts/icon.mjs export lucide:settings --color primary --size 24 --out a.svg
node scripts/icon.mjs export lucide:settings --android --color primary --out settings.xml
node scripts/icon.mjs export game:chest --png --size 256 --out chest.png
```

`--color` 可以给色值（`#2563EB`），也可以给色槽名（`default / primary / muted / inverse`）。

清单文件在 `D:\Codes\icon-pack\dist\manifest.json`，字段包含 id、中文标签、许可、平台、viewBox、哈希。需要程序化检索时直接读它，不要用 glob 扫 `dist/svg`。

## 缺图怎么办

默认路径是本地检索。三步都失败才允许创作或联网：

1. **换词再搜**。中文标签覆盖了同义词（设置/齿轮/偏好），先试同义词、再试英文名。
2. **在线兜底**。这是兜底，不是常规操作：

```bash
curl "https://api.iconify.design/search?query=齿轮&limit=8"
```

返回的是 `套件:图标名`，可直接用 Iconify 的 SVG 接口取图：`https://api.iconify.design/<套件>/<图标名>.svg`。

3. **决定是否沉淀**：

| 情况 | 做法 |
| --- | --- |
| 一次性使用 | 下载 SVG 放进项目 `assets/`，在代码或文档里注明来源与许可 |
| 大概率复用（同类项目还会用到） | 回填资源包：在 `curation/<套件>.json` 的白名单与 `tags` 里加上，然后 `npm run build`，提交 |

回填的完整流程见 `D:\Codes\icon-pack\docs\adding-an-icon-set.md`。**只有回填过的图标，下次才会自动命中**——这是"不用每次重新找"的关键。

绝不允许的替代方案：用 Emoji 顶替、用截图或位图放大冒充矢量图标、用 CSS 画一个近似形状。

## 各端落地

| 端 | 做法 | 关键点 |
| --- | --- | --- |
| 网页 | 内联 `dist/svg/...`，或构建期导入 | 颜色交给 `currentColor` 与 CSS |
| Qt | 用 `--theme` 烘焙好的产物 | Qt 的 SVG 渲染对 `currentColor` 不可靠 |
| WPF / WinUI | 取 Path 数据，或用系统 Segoe Fluent Icons | — |
| PPT | 烘焙颜色的 SVG，或 `--png` 位图 | PowerPoint 不认 `currentColor`，会渲染成黑色；改色需先"转换为形状" |
| Android | `dist/android/...xml` 直接放 `res/drawable` | 已转 VectorDrawable、颜色已烘焙、24dp；换色用 `--android --color` |
| 任意尺寸位图 | `export <id> --png --size N` | PPT、Word、旧版 Office、不支持 SVG 的控件 |
| iOS / macOS | SVG 或 PDF | 系统图标优先 SF Symbols（仅限 Apple 平台） |

生成批量产物：

```bash
cd D:\Codes\icon-pack
npm run build -- --theme    # 4 个色槽的 SVG
npm run build -- --png      # 24/48/72px 位图
```

Android VectorDrawable 不需要额外参数，每次构建都会生成。

## 交付前自检

- 全文搜索 Emoji 与 `▾ ✕ ⚙ ★ ▶ ◀ ▲ ▼` 等符号，确认没有当作图标
- 每屏图标是否同一套；线性与实心是否混用
- SVG 里是否有硬编码 `fill="#..."`（品牌 logo 除外）
- 交互图标是否有可访问名称；纯装饰是否 `aria-hidden`
- 移动端点击热区是否达到 44×44
- 分发含图标的交付件时，是否附上 `dist/LICENSES.md`

## 资源位置与维护

- 图标本体、清单、许可台账：`D:\Codes\icon-pack`
- 预览页（可搜索、点击复制 id）：`D:\Codes\icon-pack\preview.html`
- 更新上游：`cd D:\Codes\icon-pack && npm run update`；应用更新加 `--apply`
- 修改本 skill 后同步到 DSH 技能根：`pwsh D:\Codes\dsh-skills\icons\sync-to-dsh.ps1`

后续会扩展动画与动效资源，独立成第二个资源域，不与图标混放。
