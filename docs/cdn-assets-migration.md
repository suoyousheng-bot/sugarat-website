# Sugarat 新版网站：公开图片外置到 S3 / CloudFront

本文记录把新版网站（`redesign-input` + `public`）里适合公开分发的图片迁移到现有
S3 / CloudFront 的做法、边界与回滚步骤。**未部署上线、未改 DNS、未提交或推送 Git。**

## 1. 为什么这么做

Vercel 部署产物里图片占了绝大部分体积。图片是静态资源，本来就不需要每次发版都跟着
站点代码一起打包。把它们放到 CDN 后：

- 前端部署包显著变小，上传更快；
- 图片走 CDN 边缘缓存，站点服务器只出 HTML / CSS / JS；
- 换图不需要重新发版（更新 CDN 对象即可）。

## 2. 迁移链路

复用 `roroleeAdmin` 后台已经在用的那条链路：

```
后台 token（私有 auth.env，经 scripts/admin.sh 管理）
  → POST /api-core-bot/admin/s3/get-presigned-post   拿预签名表单
  → multipart POST 到 S3                                上传原图
  → file_url 里把虚拟主机式 S3 域名换成 CDN 域名        得到 https://dcts99982ui0s.cloudfront.net/... 链接
```

后端会自己生成 UUID 对象名（`images/<uuid>.<ext>`），所以**不能用本地文件名推算远程路径**，
只能用接口返回的 `file_url`。

### MIME 必须是完整类型

预签名表单里的 `Content-Type` 直接取 `file_type` 参数。后台页面上传走的是大类
（`file.type.split('/')[0]`，图片就是 `image`），所以存下来的对象头是 `Content-Type: image`，
浏览器不会按图片渲染。

本项目改为传完整 MIME：

| 扩展名 | `file_type` | 实际响应头 |
| --- | --- | --- |
| `.webp` | `image/webp` | `image/webp` |
| `.jpg` / `.jpeg` | `image/jpeg` | `image/jpeg` |
| `.png` | `image/png` | `image/png` |

实测确认 `file_type` 原样进入预签名策略的 `Content-Type` 条件，并原样成为对象的
Content-Type。这解决了上一轮遗留的 MIME 阻塞，**没有改动共享 S3 或 CloudFront 的任何全局配置**。

## 3. 范围与边界

### 迁移动机

- **商品图**：`assets/shop-cutouts/`、`assets/product-*.jpg`、`assets/cutouts/`
- **活动摄影**：`assets/heart-campaigns/`、`assets/print-room-17/`、`assets/press-room-17/`（仅展示部分）
- **品牌图**：`assets/beetle-issue/`、`assets/brand-issue/`、`assets/world/`、`assets/edition-stories/`

### 首轮不迁（保留在部署产物里）

| 类别 | 例子 | 原因 |
| --- | --- | --- |
| 画布绘制 / 导出用图 | `assets/beetle-issue/wing-screen.webp`、`assets/hardware/desktop-poster-badge.png` | 画布合成后导出 PNG，跨域会污染画布 |
| 暗房负片帧 | `assets/heart-campaigns/lane-mate-*.webp`、`plus-one-*.webp` | 负片画布导出 PNG |
| 胸针合成底图 | `corsage-media/photo-*.webp` | 画布合成后导出 WebP |
| 封面画布素材 | `playground/assets/abilities/vinyl-screen.webp` 等 | 画布绘制封面 |
| 精灵图 / 多画布组件 | `assets/cyanotype-arcade/arcade/art/`、`playground/wolf/` | 多处画布合成，跨域支持未验证 |
| 下载原件 | `assets/press-room-17/`、`assets/beetle-issue/wing-study.png` | 下载链接，保持站点托管 |
| 字体 / 固件 / 模型 / PDF | `*.ttf` `*.woff` `*.bin` `*.glb` `*.pdf` | 不在迁移范围 |

完整规则见 `scripts/cdn-assets.config.json` 的 `exclude` 段，每条都带原因说明。

### 不修改原图

上传的是构建产物里的字节，和线上要发的文件完全一致。不重新压缩、不缩放、不改格式。
仓库里的原图始终保留，可随时回滚。

## 4. 构建流程怎么接入

映射来自提交进仓库的 `scripts/cdn-manifest.json`（只有公开 CDN 链接、SHA-256、字节数，
不含任何凭据）。构建末尾由 `scripts/apply-cdn-assets.mjs` 消费：

```
scripts/build-vercel.mjs
  ├─ copy public/ + redesign-input/ → dist/vercel-public
  ├─ optimizeAssets()                 无损压缩、字体替换、剪枝
  └─ applyCdnAssets()                 读清单 → 改写引用 → 剔除本地副本
```

`applyCdnAssets()` 做五件事：

1. **校验字节**：清单里记录的 SHA-256 与本次构建产物不一致的条目直接跳过，保持本地引用；
2. **改写字面量引用**：HTML 的 `src` / `srcset`、CSS 的 `url(...)`、JS 里的图片路径字面量，
   逐个换成 CDN 链接（原来的 `?v=` 缓存串一并去掉——CDN 对象名本身是唯一的）；
3. **包住动态拼接**：`'/assets/shop-cutouts/' + id + '.webp'`、`` `/assets/print-room-17/${id}.webp` ``、
   `const assets = 'assets/edition-stories/'` 这类「前缀 + 运行时变量」的写法，
   会被包成 `__sugaratCdn(原表达式)`，由运行时查表换成 CDN 链接；查不到就原样返回，行为不变；
4. **修复补斜杠写法**：`const src = '/' + variant.image.replace(/^\//, '')` 这类「保证是站内绝对路径」
   的写法，遇到 CDN 绝对地址会拼成 `/https://cdn...`；构建时改成绝对地址原样返回；
5. **剔除本地副本**：改写后重新扫描全站，只有确认没有任何本地引用残留的图片才从部署产物里删除。

动态路径的解析器是构建时生成的 `cdn-assets.js`，注入到每个 HTML 的 `<head>` 最前面。
解析器收录全部已外置路径（不只是动态组），这样即使分组判断漏了，运行时也能查到 CDN 地址。

### 构建期闸门

改写逻辑一旦出错，站点会大面积 404，所以构建里有三道闸门，任一不过直接让构建失败：

| 闸门 | 作用 |
| --- | --- |
| esbuild 语法校验 | 改写后的每个 JS（含生成的解析器）必须仍是合法 JavaScript |
| 未改写引用检查 | 产���里不能还有指向已外置本地副本的引用——本地副本已被删除，这类引用必然 404 |
| 解析器落进字符串检查 | 解析器调用紧跟引号出现时说明它变成了字面文本，不会被求值 |

改写器刻意不解析 JavaScript 语法树：手写扫描器会被正则字面量里的引号带偏
（早先就因为 `/[&<>"']/g` 这种写法把整个文件的模板识别错了）。现在改成用纯文本的
「路径片段」特征定位，命中即替换。`tests/cdn-rewrite.test.mjs` 有 18 条单测覆盖各种写法。

## 5. 回滚

### 只想关掉 CDN 替换（最快）

```sh
SUGARAT_CDN_ASSETS=off npm run build:vercel
```

产物与迁移前完全一致：所有图片回到本地路径，本地副本也全部保留。

### 想彻底撤掉外置

```sh
rm scripts/cdn-manifest.json
npm run build:vercel
```

没有清单时 `applyCdnAssets()` 直接跳过，等同于关闭。

### 恢复某几张图片

把 `scripts/cdn-manifest.json` 里对应条目的 `path` 从 `entries` 里删掉，重新构建。
该图会回到本地引用，本地副本也会被保留。

仓库原图（`public/assets/`、`redesign-input/assets/`）始终没有被删除或修改，
所以任何一步回滚都不需要重新准备素材。

## 6. 重新上传 / 更新清单

```sh
# 重新构建（先产出与线上一致的字节）
npm run build:vercel            # 想保留本地资源就加 SUGARAT_CDN_ASSETS=off

# 上传并生成清单
node scripts/cdn-upload.mjs                 # 全量
node scripts/cdn-upload.mjs --limit 6       # 先小批量验证
node scripts/cdn-upload.mjs --retry-failed  # 只重试上一轮失败项
node scripts/cdn-upload.mjs --dry-run       # 只看计划，不上传

# 再构建一次，这次把映射接进去
npm run build:vercel
```

相同内容按 SHA-256 去重，命中就复用同一个 CDN 对象。

## 7. 验收脚本

```sh
node scripts/cdn-audit.mjs              # 静态审计：产物里的 CDN 引用与残留本地引用
node scripts/serve-vercel-build.mjs     # 本地静态服务器（带生产响应头），供浏览器验收
```

## 8. 相关文件

| 文件 | 作用 |
| --- | --- |
| `scripts/cdn-assets.config.json` | 迁移范围、排除规则、动态组 |
| `scripts/cdn-manifest.json` | 本地路径 → CDN URL → SHA-256 → 验证状态 |
| `scripts/cdn-assets-lib.mjs` | 引用抽取、路径解析、排除判定 |
| `scripts/cdn-rewrite.mjs` | 动态路径包裹（`scripts/cdn-rewrite.mjs` 有单测） |
| `scripts/cdn-upload.mjs` | 上传与校验，写清单 |
| `scripts/apply-cdn-assets.mjs` | 构建收尾步骤 |
| `scripts/cdn-audit.mjs` | 迁移后静态审计 |
| `scripts/serve-vercel-build.mjs` | 本地验收用静态服务器 |
| `docs/cdn-assets-report.json` | 本次构建的外置执行报告 |
| `docs/cdn-assets-audit.json` | 本次构建的静态审计结果 |
| `docs/cdn-migration-report.md` | 迁移清单、失败与保留项、体积对比、验收结论 |
| `docs/cdn-migration-list.md` | 迁移清单（可读版，427 行表格） |
