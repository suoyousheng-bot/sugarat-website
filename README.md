# Sugar At 网站部署交接

官网日常开发从 `main` 创建任务分支，通过 PR 审查后合并。命令和可转发给同事或 Agent 的提示词见 [官网协作说明](CONTRIBUTING.md)。线上构建使用 `npm run build:vercel`，具体发布入口见 [Vercel 发布说明](docs/redesign-launch.md)。

## SayCraft 海外配对

打开 [SayCraft 设备绑定](https://sugarat.ai/#/pair)，使用 Sugarat 账号登录，输入徽章显示的六位配对码。登录回跳只保留页面地址。服务端从海外 Agent Link 读取个人智能体、类型和能力目录。首次绑定或保存设置时创建名为 saycraft 的个人智能体，复用已有的同名智能体。语言选项来自类型属性，模型和音色来自能力目录。绑定前需向所选提供商开放 `saycraft-pocketjs-v30` 技能。

设备列表中的“解除绑定”经确认后从账号注销所选徽章，保留智能体。徽章联网后重新认证，收到密钥撤销响应时重新申请配对码。

配对弹窗随手机键盘上方的可视区域移动。验证时可将可视高度缩至 170 CSS 像素，再将可视区域向下平移 66 像素，检查六位输入格、关闭和确认按钮是否同时可见。

配对卡片的英文和数字使用启动器点阵字形，中文使用系统字体。安装 fonttools 和 brotli 后，在官网根目录运行 `python3 scripts/export-saycraft-font.py /path/to/ThinkReady` 更新字体。

网页角色使用固件的倾听和说话帧。更新角色时在官网根目录运行 `python3 scripts/export-saycraft.py /path/to/ThinkReady`，需要 C 编译器和 Pillow。运行 `node --test tests/saycraft.mjs tests/platform-account.mjs` 验证登录回跳和绑定请求。

## 历史更新

2026-11-17：已增加 Shopify 商品与结账接入，配置、商品 SKU 映射和验收边界见 [Shopify integration](docs/shopify-integration.md)。使用真实 Shopify 配置时，旧静态报价不作为可购买价格；未上架商品与缺货商品不能购买。

2026-11-12 本地开发更新：英文开发者页和真实玩法社区入口已加入，浏览器安装流程使用 Web Serial。最新来源、构建和验证边界见 [Web community implementation](docs/web-community.md)。下文 v9 为原始导出记录，不表示本地更新已发布。

社区列表、详情、授权登录和上传通过网站服务端访问 `https://bot.sugarat.ai`。访客可浏览公开玩法，个人玩法和上传需要登录。浏览器直接访问平台签发的文件地址，文件服务须允许网站域名跨域访问。

本包导出自当前已发布网站 **v9**，源代码提交为 `ea5a83d860f53704890931ee831f9bb864e2b912`。包含网站源码、完整本地静态资源、四种配色的可拖动 3D 硬件展示、Playground、表单与社区接口，以及数据库迁移。

网站页面和商品内容保持该线上版本。最近生成但尚未上线的穿戴预览图片不包含在本次网站版本中。

## 1. 部署方式

完整站点使用 **Cloudflare Workers + D1**。需要 Node.js **22.13 或更高版本**及部署同事自己的 Cloudflare 账户。

解压后，在包含 `package.json` 的文件夹打开终端：

```sh
npm ci
npm run login
npm run deploy
```

登录时选择目标 Cloudflare 账户。首次使用 Workers 时，按终端提示设置账户的 `workers.dev` 子域名。部署成功后，终端会输出新网址。

本包默认配置：

| 项目 | 值 |
| --- | --- |
| Worker 名称 | `sugarat-handoff-20261110` |
| D1 数据库名称 | `sugarat-handoff-20261110-db` |
| 数据库绑定 | `DB` |
| 静态资源绑定 | `ASSETS` |

`npm run deploy` 会先构建网站，再查找或创建上述名称的 D1 数据库，将数据库 ID 写入本地 `wrangler.json`，应用尚未执行的迁移，最后上传 Worker 和资源。

如果只部署包内已构建好的当前版本、不修改源码，也可在完成 `npm ci` 和登录后运行 `npm run deploy:prebuilt`。此命令直接部署 `public/` 与 `runtime/`，跳过重新构建；仍会准备数据库并应用迁移。

**如果目标账户已有同名 Worker 或数据库，请先修改 `wrangler.json` 中的 Worker 名称和数据库名称。** 脚本会复用同名数据库；使用唯一的新名称可避免影响该账户已有项目。不要填入原网站的数据库 ID。

如需绑定正式域名，在 Cloudflare 的 Workers & Pages 中选择新 Worker，在 Settings → Domains & Routes 中添加 Custom Domain。

## 2. 本机预览

预构建的运行文件和图片已包含在包内。本机预览不需要先安装 npm 依赖：

```sh
npm start
```

浏览器打开 `http://127.0.0.1:8080`；按 Ctrl+C 停止。`npm run dev` 也使用本地预览。需要换端口时可设置 `SUGARAT_PORT`。

本地预览会创建自己的 SQLite 数据，并自动执行迁移。它仅用于查看页面和检查本地表单，不连接原站数据库，也不会自动载入邮件或支付凭据。

## 3. 文件与构建

| 路径 | 用途 |
| --- | --- |
| `public/` | 网站页面、图片、字体、SVG 标志、前端脚本、Playground 和已构建的 3D 查看器 |
| `src/` | 3D 硬件查看器源码 |
| `server/` | 预订、联系表单、社区、账户和支付接口源码 |
| `deploy/worker.mjs`、`deploy/handler.mjs` | Worker 入口与请求路由 |
| `runtime/worker.mjs` | 预构建的完整 Worker，可由构建命令更新 |
| `drizzle/` | 按编号执行的 3 个数据库迁移 |
| `wrangler.json` | Cloudflare 部署配置 |
| `package-lock.json` | 固定依赖版本，供 `npm ci` 使用 |

修改源码后运行：

```sh
npm run build
```

构建会更新 3D 前端资源，将 `public/index.html` 同步到 `storefront.html`，并通过 esbuild 从 Worker 入口和 `server/` 源码重新编译服务端。产物为：

- `dist/server/index.js`
- `dist/server/wrangler.json`
- `dist/client/`
- `dist/migrations/`

为避免图片等资源重复打包，ZIP 中不附带重复的 `dist/` 文件夹；运行 `npm run build` 后会生成。包内已有 `public/` 和 `runtime/`，可以本地预览，也可以通过 `npm run deploy:prebuilt` 直接部署。

构建和部署不依赖原网站的托管服务元数据。日常重新部署仍使用根目录的 `npm run deploy`，不要只上传 `public/`：静态上传无法提供数据库写入、社区投稿及账户接口。

社区页的 Apple Silicon 下载按钮在点击时直接查询公开的 GitHub Releases，从已发布的 `rc` 版本中选择版本号最高且含 ARM64 DMG 的发行版。安装包通过 GitHub 下载，发布新版本无需修改网站配置。查询失败后可再次点击按钮重试。

## 4. 数据与表单

使用新数据库名称部署时，迁移会创建空表。网站的免付款预订、候补登记、联系表单、建议提交和社区投稿依靠 Worker 与 D1 保存。

本包**不迁移原站订单、用户、表单记录或社区投稿数据**，也不含线上数据库副本。预订提交是免付款登记，不等于完成支付。

## 5. 邮件登录与收款配置

基础展示和免付款登记可以先上线。邮件登录与真实收款需要商家提供自己的服务账户及配置；包内不含这些凭据。请在新 Worker 的 Cloudflare 配置中设置变量和 Secrets，勿将密钥写入前端或提交到源码仓库。

### 邮件验证码登录

| 配置项 | 内容 |
| --- | --- |
| `APP_ORIGIN` | 新站 HTTPS 根域名，例如 `https://shop.example.com`，不带子路径、查询参数或片段 |
| `AUTH_SECRET` | 至少 32 个字符的随机密钥，作为 Secret 保存 |
| `EMAIL_FROM` | 已在邮件服务验证的发件地址 |
| `RESEND_API_KEY` | 商家 Resend API 密钥，作为 Secret 保存 |

正式域名更换后，必须同步更新 `APP_ORIGIN`，否则登录、账户和支付写入请求会被来源校验拒绝。

### Stripe 收款

收款依赖上述邮件登录配置，并需要：

| 配置项 | 内容 |
| --- | --- |
| `STRIPE_SECRET_KEY` | 商家的 Stripe Secret Key，作为 Secret 保存 |
| `STRIPE_WEBHOOK_SECRET` | 新站 webhook 的签名密钥，作为 Secret 保存 |
| `CHECKOUT_ENABLED` | 确认商家配置完成后设为字符串 `true` |
| `CHECKOUT_CATALOG_JSON` | 商家批准的商品、选项、价格与 Stripe Price ID 对照表 |
| `SHIPPING_COUNTRIES_JSON` | 配送国家代码 JSON 数组，例如 `["US"]` |
| `STRIPE_SHIPPING_RATE_IDS_JSON` | 1–5 个 Stripe 运费 ID 的 JSON 数组 |
| `STRIPE_AUTOMATIC_TAX` | 字符串 `true`，并在商家账户完成相应税务配置 |

商品对照表的校验与字段格式见 `server/catalog.js`；商品选择与展示价格见 `public/sugar-offers.js`。Stripe 价格必须为 USD、单次按件计价、税额另计；运费必须为 USD 固定金额、税额另计。所有 Price、运费、密钥及 webhook 必须属于同一测试或正式模式。

在 Stripe 配置新站 webhook 地址：

```text
https://你的新域名/api/payments/webhook
```

监听以下事件：

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`
- `checkout.session.expired`

配置不齐时，真实结账会保持关闭。应先在 Stripe 测试模式验证登录、付款跳转、webhook 和订单状态，再启用正式收款。

## 6. 部署后检查

确认首页、Shop、商品详情、四种配色的 3D 拖动、Playground 和手机布局正常；检查图片与本地字体加载。提交一条测试表单，确认新 D1 中产生记录。

新域名确定后，检查首页中的社交分享图片绝对地址，将其改为新域名下的 `/assets/edition-social.webp`，然后重新构建部署。浏览器日常显示所用的图片、字体与 3D 资源已随代码包提供。

如需运行代码检查：

```sh
npm test
```

本地预览地址仅供本机访问；生产部署使用上述 Worker 配置，不以本地预览服务器代替生产服务。

## 官网启动器烧录

[上手指南](https://sugarat.ai/#/my-device/guide)的快捷烧录和完整烧录都在页面内通过 Web Serial 运行。完整烧录从固件中心获取最新官方启动器，并将它写入包含三个预装玩法的 32 MiB 镜像。用户确认后才擦除整片 Flash，重启前校验整片读回的摘要。

更换预装玩法时，从 ThinkReady 的启动器在线工作台构建输出取用已校验的 `starter-<sha256>.bin.gz`，同时更新 `public/assets/firmware/` 下的文件与 `src/web/launcher-full-flash.js` 中的 SHA-256。单独发布启动器应用时，网站会自动取到新版本。

## 官网 Mac 安装包

下载页从同域的 `/downloads/desktop.json` 读取版本和 Apple Silicon 安装包地址。Vercel 将该请求转发到 [桌面发布仓库的清单](https://github.com/deotamade/sugarat-releases/blob/main/downloads/desktop.json)。安装包地址使用 `deotamade/sugarat-releases`；仓库迁移前写入的 `suoyousheng-bot/sugarat-releases` 地址仍被接受，GitHub 会把它跳转到新仓库。桌面发布器在公开验证 DMG 后更新清单，每次发版无需重新部署网站。本地预览使用 `public/downloads/desktop.json` 作为离线示例，该文件不进入 Vercel 部署。

## Sugarat 平台登录与新版社区（2026-11-13）

新版社区现与桌面端统一使用 `bot.sugarat.ai` 的平台账号、产品及固件版本接口，取代上文 `sugapi` 直连说明。线上入口 `/playground/community.html`，个人玩法 `/playground/my-plays.html`。Vercel 生产环境需要 `APP_ORIGIN` 和 Secret `SUGARAT_SESSION_SECRET`；社区授权独立于旧的商城邮件登录。回调、会话、上传和验证边界见 [平台登录与社区说明](docs/platform-login.md)。

本地 `npm start` 默认监听已获准的 `http://127.0.0.1:57439`，平台回调路径为 `/api/sugarat-account/callback`。端口被桌面端登录监听器占用时应先结束该次桌面授权；不要修改成未登记的回调端口。
