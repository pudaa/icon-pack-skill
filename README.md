# icons skill

DSH 全局技能，负责"选哪个图标、怎么用、缺图怎么办"。
图标本体不在这里，在 [icon-pack](../../icon-pack)：本仓库只放规则、检索脚本与同步脚本。

## 结构

``
icons/
  SKILL.md            # agent 入口：硬规则、选型决策树、缺图流程、自检清单
  scripts/icon.mjs    # 本地检索与导出 CLI（不联网）
  sync-to-dsh.ps1     # 同步到 D:\AppData\dsh\skills\icons
  README.md
``

## 为什么图标不放在 skill 目录里

skill 目录是**上下文入口**，不是资产仓库：

- agent 只读 SKILL.md，不会遍历资产；但一旦有人 glob 图标树，几千个文件就是灾难
- 全局技能根本身不在项目版本控制里，图标放这里，项目就无法锁定版本
- 图标需要构建产物（多端格式、许可台账、主题色变体），这是构建流程的活

所以：规则在 skill，资产在仓库，两边用路径与命令连接。

## CLI

``bash
node scripts/icon.mjs sets
node scripts/icon.mjs search 设置
node scripts/icon.mjs get lucide:settings --raw
node scripts/icon.mjs export lucide:settings --color primary --out a.svg
``

清单来源：`ICON_PACK_DIR` 环境变量，默认 `D:\Codes\icon-pack`。

## 同步

``powershell
pwsh D:\Codes\dsh-skills\icons\sync-to-dsh.ps1
``

脚本会校验图标包清单存在，并报告图标总数。DSH 不跟随 junction，所以是真实目录副本，每次覆盖。
