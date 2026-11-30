// CDN 迁移的路径改写：把「本地图片路径」换成解析器调用，由运行时查表得到 CDN 地址。
//
// 这里刻意不解析 JavaScript 语法树 —— 手写扫描器会被正则字面量里的引号带偏，
// 早先就因为 `/[&<>"']/g` 这种写法把整个文件的模板识别错了。
// 改用「路径片段」这种纯文本特征来定位，命中即替换，语法由 esbuild 在构建里兜底。

const IDENT = '[A-Za-z_$][\\w$]*';
const MEMBER = `${IDENT}(?:\\.${IDENT}|\\[[^\\]]*\\])*`;
const OPERAND = `(?:'[^']*'|"[^"]*"|${MEMBER})`;
const CHAIN = `(?:\\s*\\+\\s*${OPERAND})+`;

const ASSET_ROOTS = '(?:assets|playground\\/assets|corsage-media|digital-corsage)';

/**
 * 资源路径片段：根目录 + 一串路径字符，允许夹着 ${...} 插值。
 * 也允许以「前缀常量插值」开头（`${assets}heart-campaigns/${slug}.webp`）。
 */
function pathSpanPattern(prefixVarNames) {
  const start = prefixVarNames.length
    ? `(?:\\$\\{(?:${prefixVarNames.join('|')})\\}|(?:\\/)?${ASSET_ROOTS}\\/)`
    : `(?:\\/)?${ASSET_ROOTS}\\/`;
  return new RegExp(`(?<![\\w.\\-])(${start}[A-Za-z0-9_.\\-\\/$\\{\\}\\[\\]]+)`, 'g');
}

/** 字面量前缀 + 拼接：'/assets/shop-cutouts/' + id + '.webp' */
const LITERAL_CHAIN = new RegExp(
  `(['"\`])(?:\\/)?${ASSET_ROOTS}\\/[^'"\\\`]*?\\1\\s*${CHAIN}`, 'g');

/** 前缀常量声明：const assets = 'assets/edition-stories/' */
const PREFIX_DECL = new RegExp(
  `(?:const|let|var)\\s+(${IDENT})\\s*=\\s*(['"\`])((?:\\/)?${ASSET_ROOTS}\\/[^'"\\\`]*)\\2`, 'g');

const IMAGE_EXTENSION = /\.(?:webp|jpe?g|png|gif|avif)(?![A-Za-z0-9])/g;

export function looksLikeAssetPrefix(value) {
  return new RegExp(`^(?:\\/)?${ASSET_ROOTS}\\/`).test(value);
}

/** 找出源码里 `const|let|var NAME = '前缀/'` 这类前缀常量。 */
export function findPrefixVars(source) {
  const vars = new Map();
  PREFIX_DECL.lastIndex = 0;
  let match;
  while ((match = PREFIX_DECL.exec(source))) {
    if (!match[3].endsWith('/')) continue;
    vars.set(match[1], match[3]);
  }
  return vars;
}

/** 按外层引号风格生成字符串字面量，避免把外层的引号提前闭合。 */
function quoteLiteral(text, enclosing) {
  if (enclosing === "'") {
    return '"' + text.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  }
  return "'" + text.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
}

/** 把路径片段还原成 JS 表达式：字面量片段 + 插值。 */
export function fragmentToExpression(fragment, enclosing) {
  const pieces = [];
  let cursor = 0;
  const pattern = /\$\{[^{}]*\}/g;
  let match;
  while ((match = pattern.exec(fragment))) {
    if (match.index > cursor) pieces.push(quoteLiteral(fragment.slice(cursor, match.index), enclosing));
    pieces.push(match[0].slice(2, -1).trim());
    cursor = match.index + match[0].length;
  }
  if (cursor < fragment.length) pieces.push(quoteLiteral(fragment.slice(cursor), enclosing));
  return pieces.join(' + ');
}

/**
 * 修复「假定图片路径是站内相对路径」的写法。
 *
 * 站点里有 `const src = '/' + variant.image.replace(/^\//, '')` 这种写法：
 * 它给路径补一个前导斜杠，保证是站内绝对路径。图片换成 CDN 绝对地址后，
 * 再补斜杠就变成了 `/https://cdn...`，图片直接 404。
 *
 * 这里把这种写法改成：绝对地址原样返回，相对路径才补斜杠。
 */
export function repairRootPrefixedPaths(source) {
  const marker = ".replace(/^\\//, '')";
  const edits = [];
  let index = source.indexOf(marker);
  while (index !== -1) {
    const before = source.slice(0, index);
    const prefix = before.match(/'\/'\s*\+\s*([\s\S]{1,160}?)$/);
    if (prefix) {
      const expression = prefix[1];
      const start = before.length - prefix[0].length;
      const replacement =
        `(/^https?:\\/\\//.test(${expression}) ? ${expression} : '/' + ${expression}${marker})`;
      edits.push({ start, end: index + marker.length, text: replacement });
    }
    index = source.indexOf(marker, index + marker.length);
  }
  if (!edits.length) return { source, count: 0 };
  let result = source;
  for (const edit of edits.reverse()) {
    result = result.slice(0, edit.start) + edit.text + result.slice(edit.end);
  }
  return { source: result, count: edits.length };
}

/**
 * 把源码里所有动态图片路径表达式包进解析器。
 * 返回 { source, count }。
 */
export function wrapDynamicPaths(source, resolverGlobal) {
  const prefixVars = findPrefixVars(source);
  const edits = [];

  // 1) 路径片段：assets/…/${var}.webp、${assets}…/${var}.webp 这类写法
  const spanPattern = pathSpanPattern([...prefixVars.keys()]);
  let match;
  while ((match = spanPattern.exec(source))) {
    const span = match[1];
    if (!span.includes('${')) continue;   // 纯静态路径由字面量改写那一步处理
    // 截到最后一个图片扩展名，路径后面的内容不属于这个地址
    IMAGE_EXTENSION.lastIndex = 0;
    const extensions = [...span.matchAll(IMAGE_EXTENSION)];
    let trimmed = span;
    if (extensions.length) {
      const last = extensions[extensions.length - 1];
      trimmed = span.slice(0, last.index + last[0].length);
    } else if (!trimmed.endsWith('}')) {
      continue;   // 既没有扩展名也不是以插值结尾，不是图片地址
    }
    if (trimmed === span && extensions.length === 0 && /^\$\{[A-Za-z_$][\w$]*\}$/.test(trimmed)) continue;
    // 外层引号风格决定内层字面量用哪种引号
    const before = source[match.index - 1];
    const enclosing = before === "'" ? "'" : '';
    const expression = fragmentToExpression(trimmed, enclosing);
    // 片段里带 ${...}，说明它在模板字面量里，必须用插值包起来才会被求值。
    edits.push({
      start: match.index,
      end: match.index + trimmed.length,
      text: `\${${resolverGlobal}(${expression})}`,
    });
  }

  // 2) 字面量前缀 + 拼接
  LITERAL_CHAIN.lastIndex = 0;
  while ((match = LITERAL_CHAIN.exec(source))) {
    edits.push({ start: match.index, end: match.index + match[0].length, text: `${resolverGlobal}(${match[0]})` });
  }

  // 3) 前缀常量 + 拼接
  for (const name of prefixVars.keys()) {
    const pattern = new RegExp(`\\b${name}\\b\\s*${CHAIN}`, 'g');
    while ((match = pattern.exec(source))) {
      edits.push({ start: match.index, end: match.index + match[0].length, text: `${resolverGlobal}(${match[0]})` });
    }
  }

  // 去重、去掉相互重叠的改动，再按位置倒序应用
  const unique = new Map();
  for (const edit of edits) unique.set(`${edit.start}:${edit.end}`, edit);
  const ordered = [...unique.values()].sort((a, b) => a.start - b.start || a.end - b.end);
  const accepted = [];
  let cursor = -1;
  for (const edit of ordered) {
    if (edit.start < cursor) continue;
    accepted.push(edit);
    cursor = edit.end;
  }
  let result = source;
  for (const edit of accepted.reverse()) {
    result = result.slice(0, edit.start) + edit.text + result.slice(edit.end);
  }
  return { source: result, count: accepted.length };
}
