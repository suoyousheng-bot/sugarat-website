# Sugarat 新版网站图片外置：迁移报告

**日期**：2026-11-26
**范围**：`SugarAt-Website-Deploy-2026-11-10`（新版网站 = `redesign-input/` + `public/`，Vercel 产物）
**状态**：本地正式构建与验收已通过。**未部署上线、未改 DNS、未提交或推送 Git。**

---

## 1. 结论

| 指标 | 迁移前 | 迁移后 | 变化 |
| --- | ---: | ---: | ---: |
| 部署包总体积 | 105.32 MiB | **43.43 MiB** | **−61.89 MiB（−58.8%）** |
| 图片数量 | 501 | 74 | −427 |
| 图片体积 | 75.91 MiB | 13.95 MiB | −61.96 MiB（−81.6%） |
| 文件总数 | 844 | 416 | −428 |
| 非图片体积 | 29.41 MiB | 29.48 MiB | +0.07 MiB（运行时解析器） |

427 张公开图片已外置到 `https://dcts99982ui0s.cloudfront.net`，部署产物不再携带它们。
仓库原图（`public/assets/`、`redesign-input/assets/`）**一个字节都没有动**，随时可回滚。

---

## 2. 三级验收（分开记录，不混为一谈）

### 2.1 上传成功

427/427 条上传到 S3 返回 `204`，对象名由后端生成（`images/<uuid>.<ext>`），未用本地文件名推算路径。
相同内容按 SHA-256 去重复用。

### 2.2 CDN 可访问

| 检查 | 结果 |
| --- | --- |
| 无鉴权 GET 返回 `200` | 427/427 |
| SHA-256 与本地原图一致 | 427/427 |
| `Content-Type` 与扩展名匹配（`image/webp` / `image/jpeg` / `image/png`） | 427/427 |
| 复检（上传后重新 HEAD 全部链接） | 424/427 一次通过；3 条为 CloudFront 偶发 TLS 握手失败，单条重试即 200 + 正确 MIME |

**MIME 阻塞已解除**：上一轮拿到的是 `Content-Type: image`（后台页面按大类传 `file.type.split('/')[0]`）。
实测 `file_type` 会原样进入预签名策略的 `Content-Type` 条件，因此改为传完整 MIME
（`image/webp` / `image/jpeg` / `image/png`）即可。**没有改动共享 S3 或 CloudFront 的任何全局配置。**

### 2.3 页面正常显示

浏览器（Electron 内置浏览器）逐页实测，**每个页面的图片请求 0 失败、0 4xx/5xx、0 控制台错误**：

| 页面 | 地址 | 图片请求 | 控制台 |
| --- | --- | --- | --- |
| 首页 | `/#/` | 0 失败 | 0 错误 |
| Shop | `/#/shop` | 0 失败 | — |
| 商品详情 | `/#/product/P05-denim` | 0 失败 | — |
| Digital Corsage | `/digital-corsage/` | 0 失败 | 0 错误 |
| Community | `/#/community` | 0 失败 | — |
| Play | `/#/play` | 0 失败 | — |
| 活动页（journal） | `/#/campaigns/patch-shop` | 0 失败 | 0 错误 |
| Playground | `/playground/play-editor.html` | 0 失败 | — |

**移动端 390×844 视口**（390×844 iframe 内嵌真实站点）迁移前后逐图对比，结果完全一致：
20 张图中 16 张渲染成功、4 张为视口外的 `loading="lazy"` 图（迁移前后都是这 4 张）；
迁移后这 16 张全部来自 CDN。

---

## 3. 迁移清单

完整清单（本地路径 → CDN URL → SHA-256 → 验证状态）：

- 可读版：[docs/cdn-migration-list.md](cdn-migration-list.md) — 427 行表格
- 机器可读：`scripts/cdn-manifest.json` — 含完整 SHA-256、字节数、响应 Content-Type、验证结果

抽查的已验证 CDN 链接：

```
https://dcts99982ui0s.cloudfront.net/images/f6b7b26a-791b-4dcb-8c67-9c854f363d2c.jpg   ← assets/product-A01.jpg
https://dcts99982ui0s.cloudfront.net/images/4469f0c3-7273-499c-86ab-5c0a95d7a60c.webp  ← corsage-media/phone-hero.webp
https://dcts99982ui0s.cloudfront.net/images/d52d1016-a158-456f-9139-485d3b4ef43f.webp  ← assets/heart-campaigns/patch-shop-2.webp
https://dcts99982ui0s.cloudfront.net/images/4469f0c3-7273-499c-86ab-5c0a95d7a60c.webp  ← assets/edition-home/*.webp（动态拼接）
```

按目录分布（迁移张数）：

```
138  playground/assets          （screen-prints 动态拼接组）
 63  assets/heart-campaigns     （活动摄影）
 36  assets/shop-cutouts        （商品透明底图，动态拼接组）
 22  assets/edition-stories     （品牌故事）
 14  assets/tidb-edition
 12  assets/home-thumbnails     （动态拼接组）
  9  assets/beetle-issue        （品牌图）
  8  assets/sugarbits / shell-drop / edition-home / v14-play / edition-community
  7  assets/developers          （开发者指南，动态拼接组）
  5  assets/foldout
  4  assets/brand-issue
  3  assets/print-room-17       （动态拼接组）
 …  其余零散
```

---

## 4. 失败项与保留项

### 4.1 失败项

**0 条最终失败。**

过程中有两类失败，都已处理：

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 首轮 15 条 CDN 校验报 `SSL_ERROR_SYSCALL` | CloudFront 偶发 TLS 握手失败，**上传本身已成功** | 加指数退避重试后 15 条全部通过（`node scripts/cdn-upload.mjs --retry-failed`） |
| 小批量首测 6 条里 4 条 MIME/字节判定错误 | 并发校验共用同一个临时文件，互相覆盖 | 每次校验用独立临时文件后 6/6 全通过 |

**遗留（无害）**：首轮失败后重试为那 15 张生成了第二份对象（合计 2.24 MiB），旧对象成为
S3 上的未引用副本。后台没有提供可用的对象列举接口（`s3/list` 返回 404），无法安全地
只删这 15 个而不误伤共享桶里的其它文件，因此**未做删除**。它们不在清单里、不被任何页面引用。

### 4.2 保留在部署产物里的本地图片（74 个，13.95 MiB）

| 类别 | 数量 | 体积 | 原因 |
| --- | ---: | ---: | --- |
| 画布绘制 / 导出用图 | 35 | 4.24 MiB | 跨域会污染画布，导致 PNG / WebP 导出失败 |
| 下载原件 | 4 | 4.39 MiB | 新闻室摄影 JPG、工作室打印稿 PNG，保持站点托管 |
| 无引用的孤儿图 | 35 | 5.32 MiB | 产物里本就无人引用，不属于迁移范围 |

画布 / 导出用图的具体清单（每条都有原因）：

- `assets/beetle-issue/wing-screen.webp` — `studio.js` 载入后画布合成并导出 PNG
- `assets/hardware/desktop-poster-badge.png` — `redesign-preview.js` 读像素生成分享海报 PNG
- `assets/hardware/35ab7e09905055d1665094524fe1bcbb.jpg` — `three-studio.js` 读像素的贴图
- `assets/heart-campaigns/{lane-mate-1,3,4,plus-one-1,2,4}.webp` — `darkroom-17.js` 负片画布导出 PNG
- `corsage-media/photo-*.webp` — `digital-corsage/corsage.js` 载入后画布合成并导出 WebP
- `playground/assets/abilities/{vinyl-screen,music-cover}.webp` 与 `playground/assets/community/scenes/**` — `play-covers.js` 画布绘制封面
- `playground/wolf/**` — 狼玩偶组件多处画布合成，跨域支持未验证
- `assets/cyanotype-arcade/arcade/art/**` — 街机精灵图画布合成，跨域支持未验证

> 这些图若换成 CDN 地址，`<img>` 载入后画布会被判定为跨域污染，`toDataURL()` / `getImageData()` 会抛
> `SecurityError`，导出功能直接失效。所以首轮**不迁移**；如果后续要给它们加 `crossorigin="anonymous"`
> 并确认 CDN 的 `Access-Control-Allow-Origin`（实测当前是 `*`），可以再单独开一轮。

---

## 5. 构建怎么接入的

映射来自提交进仓库的 `scripts/cdn-manifest.json`（只有公开 CDN 链接、SHA-256、字节数，
**不含任何凭据**）。`scripts/build-vercel.mjs` 在 `optimizeAssets()` 之后调用
`scripts/apply-cdn-assets.mjs`：

1. **校验字节**：清单里的 SHA-256 与本次构建产物不一致的条目直接跳过，保持本地引用；
2. **改写字面量引用**：HTML 的 `src` / `srcset`、CSS 的 `url(...)`、JS 里的图片路径字面量
   （含旧域名下的绝对地址），逐个换成 CDN 链接；原来的 `?v=sugarat14` 缓存串一并去掉
   —— CDN 对象名本身唯一，不需要缓存串；
3. **包住动态拼接**：`'/assets/shop-cutouts/' + id + '.webp'`、
   `` `/assets/print-room-17/${id}.webp` ``、`const assets = 'assets/edition-stories/'`
   这类「前缀 + 运行时变量」的写法，统一包成 `__sugaratCdn(原表达式)`，由运行时查表；
   **查不到就原样返回，行为与迁移前一致**；
4. **修复补斜杠写法**：站点里有 `const src = '/' + variant.image.replace(/^\//, '')`
   这种「保证是站内绝对路径」的写法，CDN 绝对地址会被拼成 `/https://cdn...`，
   构建时改成「绝对地址原样返回，相对路径才补斜杠」；
5. **剔除本地副本**：改写后重新扫描全站，**确认没有任何本地引用残留**的图片才从产物里删除。

解析器 `cdn-assets.js` 是构建时生成的，注入到 44 个 HTML 的 `<head>` 最前面。

### 构建期两道闸门（任一不过直接让构建失败）

- **语法校验**：改写后的每个 JS（含生成的解析器）都过一遍 esbuild；
- **未改写引用检查**：如果还有引用指向已外置的本地副本，直接报错——本地副本已经被删了，
  这类引用必然 404；
- **解析器落进字符串检查**：解析器调用紧跟引号出现时说明它变成了字面文本，不会被求值。

### 本次实际改写量

```
字面量改写 420 处 · 旧域名绝对地址改写 28 处 · 动态包裹 75 处 · 补斜杠修复 2 处
触及 72 个文件 · 解析器注入 44 个 HTML · 剔除本地副本 427 个（61.96 MiB）
```

---

## 6. 过程中发现并修掉的问题

这些都是在浏览器实测阶段才暴露出来的，静态审计看不出来：

| 问题 | 现象 | 修复 |
| --- | --- | --- |
| 查询串被截断 | `?v=sugarat14` 只吃掉了 `?v`，CDN 地址变成 `…uuid.webp=sugarat14`（404） | 匹配式允许查询串里的 `=` |
| 生成的解析器少了逗号 | `cdn-assets.js` 语法错误，所有动态路径 `__sugaratCdn is not defined` | 补逗号，并把解析器也纳入 esbuild 校验 |
| 补斜杠写法被拼坏 | Digital Corsage 的商品图变成 `/https://cdn…`（404） | 构建时修复该写法 |
| 片段文字被复制两份 | 活动页图片变成 `…uuid.webpheart-campaigns/-.webp`（404） | 重写片段重组逻辑，并补「文字不能出现两次」的断言 |
| 正则字面量里的引号带偏扫描 | 手写 JS 扫描器把 `/[&<>"']/g` 当成字符串，整个文件模板识别错位 | 放弃手写 JS 扫描，改成纯文本路径特征匹配 |
| 路径夹在 HTML 字面量中间没被识别 | 首页 7 张图回落到本地路径（404） | 路径特征匹配覆盖「字面量中间」的情况 |
| 解析器调用落成字面文本 | 模板字面量里写成 `src="__sugaratCdn(...)"`，不会被求值 | 模板内统一用 `${__sugaratCdn(...)}` 插值形式 |

改写器现在有 18 条单元测试（`tests/cdn-rewrite.test.mjs`），覆盖上面每一种写法。

---

## 7. 回滚

### 只想关掉 CDN 替换（最快）

```sh
SUGARAT_CDN_ASSETS=off npm run build:vercel
```

产物与迁移前完全一致：所有图片回到本地路径，本地副本也全部保留。

### 彻底撤掉外置

```sh
rm scripts/cdn-manifest.json
npm run build:vercel
```

没有清单时外置步骤直接跳过，等同于关闭。

### 只恢复某几张图

把 `scripts/cdn-manifest.json` 里对应条目的 `path` 从 `entries` 中删掉，重新构建。
该图会回到本地引用，本地副本也会被保留。

### 素材层面

仓库原图（`public/assets/`、`redesign-input/assets/`）**始终没有被删除或修改**，
任何一步回滚都不需要重新准备素材。`redesign-input/` 被 `.gitignore` 忽略、由设计 ZIP 重新落盘，
外置逻辑本身放在被跟踪的 `scripts/` 下，重新落盘不会丢。

---

## 8. 相关文件

| 文件 | 作用 |
| --- | --- |
| `scripts/cdn-assets.config.json` | 迁移范围、排除规则（含每条原因）、动态组 |
| `scripts/cdn-manifest.json` | 本地路径 → CDN URL → SHA-256 → 验证状态 |
| `scripts/cdn-assets-lib.mjs` | 引用抽取、路径解析、排除判定、未改写引用检查 |
| `scripts/cdn-rewrite.mjs` | 动态路径包裹、补斜杠修复（18 条单测） |
| `scripts/cdn-upload.mjs` | 上传与校验，写清单 |
| `scripts/apply-cdn-assets.mjs` | 构建收尾步骤与两道闸门 |
| `scripts/cdn-audit.mjs` | 迁移后静态审计 |
| `scripts/serve-vercel-build.mjs` | 本地验收用静态服务器（带生产响应头） |
| `tests/cdn-rewrite.test.mjs` | 改写器单元测试 |
| `docs/cdn-assets-migration.md` | 迁移做法与边界说明 |
| `docs/cdn-migration-list.md` | 迁移清单（可读版） |
| `docs/cdn-assets-report.json` | 本次构建的外置执行报告 |
| `docs/cdn-assets-audit.json` | 本次构建的静态审计结果 |

---

## 9. 还没做 / 待确认

- **没有部署上线**，没有改 DNS，没有提交或推送 Git；`scripts/` 与 `docs/` 下的新文件目前只在工作区。
- 站点后端接口（`/api/store/*`、`/api/auth/*`）在本地验收环境不可用，
  因此 Shop 的价格 / 库存、Community 的社区数据、登录下单等**依赖接口的功能未做端到端验收**；
  页面渲染、图片、路由、响应式布局均已验证。
- `assets/press-room-17/`、`assets/beetle-issue/wing-study.png` 等下载原件按首轮边界保留在站点；
  如果确认它们也要外置，需要先确认下载响应头与 `Content-Disposition` 的行为。
- S3 上那 15 个未引用的重复对象（2.24 MiB）尚未清理，理由见 §4.1。
- 画布 / 导出用图（4.24 MiB）保持本地；若后续要外置，需要给 `<img>` 加
  `crossorigin="anonymous"` 并复验导出链路。
