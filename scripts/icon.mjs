// 图标检索与导出 CLI（本地优先，不联网）
// 用法：
//   node scripts/icon.mjs sets
//   node scripts/icon.mjs search 设置 删除
//   node scripts/icon.mjs get lucide:settings [--raw]
//   node scripts/icon.mjs export lucide:settings --color primary --out out.svg
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const PACK = process.env.ICON_PACK_DIR || 'D:/Codes/icon-pack'
const MANIFEST = path.join(PACK, 'dist', 'manifest.json')
const CONFIG = path.join(PACK, 'icons.config.json')

const argv = process.argv.slice(2)
const flag = (n) => argv.includes('--' + n)
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i === -1 ? d : argv[i + 1] }
const cmd = argv[0]
const rest = argv.slice(1).filter((a) => !a.startsWith('--') && a !== opt('color', null) && a !== opt('out', null) && a !== opt('size', null))

async function load() {
  try {
    return JSON.parse(await fs.readFile(MANIFEST, 'utf8'))
  } catch (e) {
    console.error('找不到图标清单：' + MANIFEST)
    console.error('请确认 icon-pack 仓库存在（默认 D:/Codes/icon-pack），或用环境变量 ICON_PACK_DIR 指定。')
    process.exit(1)
  }
}

function score(icon, tokens) {
  let s = 0
  const id = icon.id.toLowerCase()
  const name = icon.name.toLowerCase()
  const tags = icon.tags.map((t) => String(t).toLowerCase())
  for (const t of tokens) {
    if (tags.includes(t)) s += 10
    else if (tags.some((x) => x.startsWith(t))) s += 6
    else if (tags.some((x) => x.includes(t))) s += 4
    else if (name === t) s += 8
    else if (name.includes(t)) s += 3
    else if (id.includes(t)) s += 1
  }
  return s
}

const m = await (cmd === 'sets' ? Promise.resolve(null) : load())

if (cmd === 'sets') {
  const man = await load()
  for (const [id, s] of Object.entries(man.sets)) {
    console.log(id.padEnd(20) + String(s.total).padStart(4) + ' 个  ' + s.style.padEnd(14) + s.license.spdx.padEnd(12) + s.homepage)
  }
  process.exit(0)
}

if (cmd === 'search') {
  const tokens = rest.map((t) => t.toLowerCase())
  if (!tokens.length) { console.error('用法：node scripts/icon.mjs search <关键词...>'); process.exit(1) }
  const setFilter = opt('set', null)
  const limit = Number(opt('limit', '12'))
  const hits = m.icons
    .filter((i) => !setFilter || i.set === setFilter)
    .map((i) => ({ i, s: score(i, tokens) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i.id.localeCompare(b.i.id))
    .slice(0, limit)
  if (!hits.length) {
    console.log('本地没有匹配。可改用在线检索兜底（见 SKILL.md「缺图怎么办」）。')
    process.exit(0)
  }
  for (const { i } of hits) {
    console.log(i.id.padEnd(28) + i.tags.slice(0, 5).join('/') + '  [' + i.style + ']')
  }
  console.log('\n取用：node scripts/icon.mjs get <id>')
  process.exit(0)
}

if (cmd === 'get') {
  const id = rest[0]
  const icon = m.icons.find((i) => i.id === id)
  if (!icon) { console.error('没有这个图标：' + id + '（先 search）'); process.exit(1) }
  const abs = path.join(PACK, 'dist', icon.file)
  if (flag('raw')) {
    console.log(await fs.readFile(abs, 'utf8'))
  } else {
    console.log(JSON.stringify({
      id: icon.id, category: icon.categoryLabel, style: icon.style, tier: icon.tier,
      tags: icon.tags, license: icon.license + ' / ' + icon.attribution,
      platforms: icon.platforms, viewBox: icon.viewBox,
      file: abs,
      android: icon.android ? path.join(PACK, 'dist', icon.android) : null
    }, null, 2))
  }
  process.exit(0)
}

if (cmd === 'export') {
  const id = rest[0]
  const icon = m.icons.find((i) => i.id === id)
  if (!icon) { console.error('没有这个图标：' + id); process.exit(1) }
  let color = opt('color', null)
  if (color && !color.startsWith('#')) {
    try {
      const cfg = JSON.parse(await fs.readFile(CONFIG, 'utf8'))
      color = cfg.theme.tokens[color] || color
    } catch (e) { /* 用原值 */ }
  }
  const out = opt('out', null)

  // 位图：交给 icon-pack 里的 render.mjs（依赖那边的 sharp）
  if (flag('png')) {
    if (!out) { console.error('--png 需要配合 --out <文件路径>'); process.exit(1) }
    const size = opt('size', '256')
    execFileSync(process.execPath, [path.join(PACK, 'render.mjs'), path.join(PACK, 'dist', icon.file), path.resolve(out), String(size), color || '#111827'], { stdio: 'inherit' })
    process.exit(0)
  }

  // Android VectorDrawable：直接取已生成的产物，按需替换颜色
  if (flag('android')) {
    if (!icon.android) { console.error('这个图标没有 android 产物'); process.exit(1) }
    let xml = await fs.readFile(path.join(PACK, 'dist', icon.android), 'utf8')
    if (color) xml = xml.split('#111827').join(color)
    if (out) {
      await fs.mkdir(path.dirname(path.resolve(out)), { recursive: true })
      await fs.writeFile(path.resolve(out), xml, 'utf8')
      console.log('已写入 ' + path.resolve(out))
    } else {
      process.stdout.write(xml)
    }
    process.exit(0)
  }

  let svg = await fs.readFile(path.join(PACK, 'dist', icon.file), 'utf8')
  if (color) svg = svg.split('currentColor').join(color)
  const size = opt('size', null)
  if (size) svg = svg.replace('<svg ', '<svg width="' + size + '" height="' + size + '" ')
  if (out) {
    await fs.mkdir(path.dirname(path.resolve(out)), { recursive: true })
    await fs.writeFile(path.resolve(out), svg, 'utf8')
    console.log('已写入 ' + path.resolve(out))
  } else {
    process.stdout.write(svg)
  }
  process.exit(0)
}

console.log([
  '用法：',
  '  node scripts/icon.mjs sets',
  '  node scripts/icon.mjs search 设置 删除 [--set lucide] [--limit 12]',
  '  node scripts/icon.mjs get lucide:settings [--raw]',
  '  node scripts/icon.mjs export lucide:settings --color primary --size 24 --out a.svg'
].join(String.fromCharCode(10)))
