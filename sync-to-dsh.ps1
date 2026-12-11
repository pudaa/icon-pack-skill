# 同步 icons skill：仓库 -> DSH 全局技能根
# 仓库统一位于 D:\Codes\dsh-skills\<name>；技能根只放真实目录副本（DSH 不跟随 junction）。
$ErrorActionPreference = "Stop"
$repo = "D:\Codes\dsh-skills\icons"
$dst  = "D:\AppData\dsh\skills\icons"
$pack = "D:\Codes\icon-pack"

if (Test-Path -LiteralPath $dst) { Remove-Item -LiteralPath $dst -Recurse -Force -Confirm:$false }
New-Item -ItemType Directory -Path $dst -Force | Out-Null
foreach ($item in @("SKILL.md", "README.md", "scripts")) {
    Copy-Item -LiteralPath (Join-Path $repo $item) -Destination $dst -Recurse -Force
}

# 自检：图标包与清单必须存在，否则 skill 里的检索命令会失效
$manifest = Join-Path $pack "dist\manifest.json"
if (-not (Test-Path -LiteralPath $manifest)) {
    throw "缺少图标包清单：$manifest。请先在 $pack 运行 npm run build"
}
$count = (Get-Content -LiteralPath $manifest -Raw | ConvertFrom-Json).icons.Count
Write-Host "synced: $repo -> $dst（图标包 $count 个）"
