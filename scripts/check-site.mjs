// 从任意目录运行 node scripts/check-site.mjs。只读、无需安装依赖或启动服务器。
import { readdirSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(join(root, file), 'utf8');
function* walk(dir = '') {
  for (const entry of readdirSync(join(root, dir), { withFileTypes:true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const file = dir + entry.name;
    if (entry.isDirectory()) yield* walk(file + '/');
    else if (entry.isFile()) yield file;
  }
}
const files = new Set(walk());
const pages = [...files].filter(file => file.endsWith('.html'));
const games = pages.filter(file => /^games\/[^/]+\/index\.html$/.test(file));
const required = new Set(['index.html', 'manifest.json']);
let scripts = 0, json = 0;

// 按页面或样式表所在目录解析相对路径。用磁盘目录条目比较大小写，避免部署后才发现 404。
function ref(file, value) {
  if (/^(data:|tel:|mailto:|#)/i.test(value)) return;
  assert(value && !/^(?:\/|\w+:)/.test(value), `${file}: 需要本地相对路径 ${value}`);
  const path = posix.join(posix.dirname(file), decodeURIComponent(value.split(/[?#]/)[0]));
  const target = path.endsWith('/') ? path + 'index.html' : path;
  assert(files.has(target), `${file}: 找不到 ${value} → ${target}`);
  if (target !== 'sw.js') required.add(target);
  return target;
}
function css(file, text) {
  for (const [, value] of text.matchAll(/url\(\s*("[^"]*"|'[^']*'|[^\s)]+)\s*\)/gi)) {
    ref(file, value.replace(/^["']|["']$/g, ''));
  }
}
function js(file, source, lineOffset = 0) {
  new Script(source, { filename:file, lineOffset }); // 只编译，不运行页面代码
  scripts++;
  for (const [, path] of source.matchAll(/(?:new URL\(|\.src\s*=|\.href\s*=)\s*['"]([^'"]+)['"]/g)) ref(file, path);
}

// 站内 HTML 约定显式闭合非空元素。跳过注释与脚本、样式的原始文本，保留 template 内的清单。
const empty = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
function html(file, text) {
  const stack = [], ids = new Set(), anchors = [], meta = new Map(), assets = new Set(), structure = [];
  assert(/^<!doctype html>/i.test(text.trim()), file + ': 缺少 HTML5 doctype');
  const markup = text.replace(/<!--[\s\S]*?-->|<(script|style)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi,
    (whole, tag, attrs, content, offset) => {
      if (!tag) return '';
      if (tag === 'style') css(file, content);
      else if (content.trim()) js(file, content, text.slice(0, offset).split('\n').length - 1);
      return `<${tag}${attrs}></${tag}>`;
    });
  const tags = /<(\/?)([a-z][\w:-]*)((?:[^"'<>]|"[^"]*"|'[^']*')*)>/gi;
  assert(!/<[!?/a-z]/i.test(markup.replace(/<!doctype html>/i, '').replace(tags, '')), `${file}: 标签格式错误`);
  for (const [, end, tag, raw] of markup.matchAll(tags)) {
    if (end) {
      assert.equal(stack.pop(), tag, `${file}: </${tag}> 闭合顺序错误`);
      continue;
    }
    const attrs = Object.create(null);
    for (const [, name, value] of raw.matchAll(/([^\s=\/]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s]+))?/g)) {
      assert(!(name in attrs), `${file}: <${tag}> 重复属性 ${name}`);
      attrs[name] = value?.replace(/^["']|["']$/g, '') ?? '';
    }
    if (attrs.id) {
      assert(!ids.has(attrs.id), `${file}: 重复 id ${attrs.id}`);
      ids.add(attrs.id);
    }
    if (['html', 'head', 'title', 'body'].includes(tag) && !stack.includes('svg')) structure.push(tag);
    if (tag === 'meta') meta.set(attrs.name || 'charset', attrs.content || attrs.charset);
    if (tag === 'body' && file.startsWith('games/')) assert.equal(attrs['data-game'], file.slice(6, 8), file);
    if (attrs.style) css(file, attrs.style);
    if (attrs.href?.startsWith('#')) anchors.push(attrs.href.slice(1));
    for (const key of ['src', 'href', 'poster']) {
      if (key in attrs) assets.add((attrs.rel || tag) + ':' + ref(file, attrs[key]));
    }
    if (!empty.has(tag) && !raw.endsWith('/')) stack.push(tag);
  }
  assert(!stack.length, `${file}: 未闭合 ${stack.join(' ')}`);
  for (const id of anchors) assert(ids.has(id), `${file}: 无效锚点 #${id}`);
  assert.deepEqual(structure, ['html', 'head', 'title', 'body'], `${file}: 检查文档结构`);
  for (const key of ['width=device-width','initial-scale=1','viewport-fit=cover']) {
    assert(meta.get('viewport')?.replace(/\s/g,'').split(',').includes(key), `${file}: 缺少 ${key}`);
  }
  for (const [key, value] of Object.entries({
    charset:'utf-8', 'theme-color':'#FAF7F2', 'mobile-web-app-capable':'yes',
    'apple-mobile-web-app-capable':'yes', 'apple-mobile-web-app-status-bar-style':'default',
    'apple-mobile-web-app-title':'心尖儿'
  })) assert.equal(meta.get(key), value, `${file}: meta ${key}`);
  assert.match(markup, /<template\s+id=["']app-manifest["']>\s*<link\s+rel=["']manifest["']/, file);
  for (const asset of ['manifest:manifest.json', 'apple-touch-icon:shared/icons/apple-touch-icon.png',
    'icon:shared/icons/icon-192.png', 'stylesheet:shared/theme.css', 'script:shared/core.js']) {
    assert(assets.has(asset), `${file}: 缺少 ${asset}`);
  }
  const usesJournal = /\bXJJournal\b/.test(text) || [...assets].some(asset =>
    asset.startsWith('script:games/') && /\bXJJournal\b/.test(read(asset.slice(7))));
  if (usesJournal || file==='index.html') {
    assert(assets.has('script:shared/journal.js'), file+': 缺少手帐脚本');
  }
  if (file==='games/03-worry-shredder/index.html') {
    assert(!assets.has('script:shared/journal.js'), '烦恼碎纸机应与手帐隔离');
  }
}

for (const file of files) {
  if (file.endsWith('.html')) html(file, read(file));
  if (file.endsWith('.js')) js(file, read(file));
  if (file.endsWith('.mjs')) execFileSync(process.execPath, ['--check', join(root, file)]);
  if (file.endsWith('.css')) css(file, read(file));
  if (file.endsWith('.json')) {
    const data = JSON.parse(read(file));
    json++;
    if (file === 'manifest.json') {
      assert.equal(ref(file, data.start_url), 'index.html');
      assert.equal(data.scope, './');
      for (const icon of data.icons) ref(file, icon.src);
    }
  }
}

// 读取本项目的静态注册表与预缓存数组，双向检查漏项、重复项和过期引用。
const core = read('shared/core.js'), worker = read('sw.js');
const uncomment = list => list.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
const registry = uncomment(core.match(/const GAMES_REGISTRY\s*=\s*\[([\s\S]*?)\];/)[1]);
const filterGroup = read('index.html').match(/<div id="moods"[^>]*>([\s\S]*?)<\/div>/)[1];
const filters = [...filterGroup.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map(m=>m[1]);
assert.equal(filters.shift(), '全部');
const usedFilters = new Set();
const entries = [...registry.matchAll(/\{([^{}]+)\}/g)].map(([, item]) => {
  const path = ref('index.html', item.match(/\bpath:\s*['"]([^'"]+)/)?.[1]);
  const art = ref('index.html', item.match(/\bart:\s*['"]([^'"]+)/)?.[1]);
  assert.equal(art, `shared/art/${path.slice(6, 8)}.png`, path);
  const png = readFileSync(join(root,art));
  assert.equal(png.subarray(0,8).toString('hex'), '89504e470d0a1a0a', art+' 应为 PNG');
  const moods = item.match(/\bmoods:\s*\[([^\]]+)\]/)?.[1];
  assert(moods, path+' 缺少状态分类');
  for (const [,name] of moods.matchAll(/['"]([^'"]+)['"]/g)) usedFilters.add(name);
  return path;
});
assert.deepEqual([...usedFilters].sort(),filters.sort(),'首页状态与游戏分类不一致');
assert.deepEqual(entries.sort(), games.sort(), '游戏目录与 GAMES_REGISTRY 不一致');
for (const [, href] of core.matchAll(/href="(\.\.\/[^"]+)"/g)) for (const page of games) ref(page, href);
const version = worker.match(/const CACHE_VERSION\s*=\s*['"]([^'"]+)/)[1];
const list = uncomment(worker.match(/const REQUIRED\s*=\s*\[([\s\S]*?)\]\.map\(appURL\)/)[1]);
const cached = [...list.matchAll(/['"]([^'"]+)['"]/g)].map(m => m[1]);
for (const file of files) {
  if (/^(games|shared)\//.test(file) && !file.endsWith('.md')) required.add(file);
}
assert.deepEqual(cached.sort(), [...required].sort(), 'sw.js REQUIRED 与站内资源清单不一致');
for (const [, optional] of worker.matchAll(/appURL\(['"]([^'"]+)['"]\)/g)) assert(files.has(optional), optional);
console.log(`通过 · ${pages.length} 个 HTML · ${scripts} 段 JS · ${json} 个 JSON · ${games.length} 款游戏 · ${version} 预缓存 ${cached.length} 项`);
