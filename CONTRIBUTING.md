# Sugarat 官网协作说明

官网源码在 `suoyousheng-bot/sugarat-website`，基准分支为 `main`。每个任务用一个独立分支，有写权限的同事推到原仓库，其他贡献者先 Fork 并推到自己的 Fork。所有变更通过 Pull Request（PR）提交给维护者审核。

## 拉取代码与开分支

有写权限的同事直接克隆。使用 Fork 时，将下面的克隆地址替换为自己 Fork 的地址，随后运行注释中的两行命令。

```bash
git clone https://github.com/suoyousheng-bot/sugarat-website.git
cd sugarat-website
# git remote add upstream https://github.com/suoyousheng-bot/sugarat-website.git
# git fetch upstream main
git fetch origin main
git switch -c feat/short-description origin/main
# 使用 Fork 时，上一行的 origin/main 改为 upstream/main。
```

## 验证与提交

使用 Node.js 24。新版官网页面在 `redesign-input/`，官网集成和设备安装交互在 `src/web/`。需要比较新版布局时，启动 Vercel 构建产物的本地预览。

```bash
npm ci
npm test
npm run build:vercel
node scripts/serve-vercel-build.mjs
```

检查改动并只暂存本任务相关文件。提交后在 GitHub 打开 PR，目标选 `suoyousheng-bot/sugarat-website:main`，来源选自己的任务分支。说明改动、验证结果和待确认事项，界面改动附截图。

```bash
git status --short
git diff
git add -- path/to/changed-file
git commit -m "Describe the website change"
git push -u origin HEAD
```

维护者在 PR 的 **Files changed** 审查改动。获得维护者批准、通过 **Verify website** 检查并解决审查讨论后，由维护者合并。批准后再推送改动需要重新审核。生产发布由维护者在现有 Vercel 项目中处理。

## 可直接交给同事或 Agent 的提示词

```text
请在 Sugarat 官网仓库完成这个任务：[填写任务和验收标准]。
仓库：https://github.com/suoyousheng-bot/sugarat-website

从原仓库最新的 main 建独立分支 feat/<短描述>，修复用 fix/<短描述>。
没有原仓库写权限时，先 Fork，添加原仓库为 upstream，从 upstream/main 起分支。
用 Node.js 24 运行 npm ci、npm test 和 npm run build:vercel。
界面改动用 node scripts/serve-vercel-build.mjs 查看桌面和移动端，并提供截图。
提交前用 git status 和 git diff 检查范围，只暂存本任务的文件，勿提交凭证、.env 或构建产物。
将任务分支推送到有写权限的 origin，向原仓库 main 开 PR。PR 描述列出改动、验证结果和待确认事项。
把 PR 链接和验证结果交回，等待维护者审核与合并。生产发布由维护者处理。
```
