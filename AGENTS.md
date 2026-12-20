# stars-list

VitePress 站点展示按仓库主题分类的 GitHub stars 和 TODO。[站点配置](docs/.vitepress/config.ts)。

## 开发与发布

- 使用 Node.js ≥ 24.24.0 和 pnpm。`pnpm docs:dev` 启动，`pnpm docs:build` 本地构建，`pnpm docs:preview` 预览，`pnpm build` 或 `pnpm docs:build-in-github-page` 按 `/stars-list/` 构建 GitHub Pages。`pnpm format` 格式化，`pnpm up-taze` 更新依赖。
- 编辑首页改 [README.md](README.md)。`docs/index.md` 和 `docs/topics/*.md` 都是派生文件，禁止手改。仅生成按主题分类的 stars。本地刷新派生文档显式设置 `GENERATE_DERIVED_DOCS=true`，GitHub Actions 自动生成。
- `pnpm git:fetch` 获取并清理远端分支，`pnpm git:main-2-dev` 把 `dev` rebase 到 `main`，`pnpm git:dev-2-main` 把 `main` rebase 到 `dev` 并推送。执行带推送的命令或手动部署前确认授权。
- [Pages 部署](.github/workflows/deploy-github-page.yml) 仅由推送 `main` 或手动触发。[更新 stars](.github/workflows/schedules.yml) 每天 UTC 00:30，[扫描 TODO](.github/workflows/get-todo.yml) 每天 UTC 01:15。定时任务写回默认分支，由这些提交触发部署。
- CI 格式以根目录 [`.oxfmtrc.json`](.oxfmtrc.json)、[`.rumdl.toml`](.rumdl.toml) 和 `pnpm format` 为准：先 `rumdl fmt --no-cache .`（仅 MD089），再 `oxfmt --write .`。锁定 Node/pnpm。[格式检查](.github/workflows/format-check.yml) 在推送 `dev` 时运行 `pnpm format` 并核对工作区无改动。[云端 PR 格式化](.github/workflows/cloud-pr-prettier.yml) 由同仓 PR 的 `ready_for_review` 或手动指定 PR 触发，仅格式化并写回该 PR 的受支持改动文件。

## TODO 扫描

- 全量、离线 fixture、schema 验证和 `pnpm todo:test` 命令见 [README 的扫描章节](README.md#5-github-todo-扫描与工件)。`degit` 按 `dev → main → master` 选分支，默认排除 fork。`branch_unavailable` 表示没有目标分支。页面只读 [扫描工件](artifacts/github-todos/ruan-cat.json)，提交前结合 `scan.completeness`、`summary`、各仓状态及错误判断。
- 私有仓库本地使用具备目标内容读取权限的 `GITHUB_PAT_TOKEN`，Actions 用 `TODO_SCAN_PAT`，配置命令见 README。扫描 workflow 的 checkout 必须 `persist-credentials: false`。API Bearer 仅用于清单，Git transport 的 Basic 授权头不得进入命令参数，也不得向页面暴露凭据。

## 组件、验收与复盘

- 改 `components.json`、注册表或运行组件 CLI 前先读 [shadcn-vue 技能](.agents/skills/shadcn-vue/SKILL.md) 并查现有组件，复用语义令牌。技能只通过安装器从 `unovue/shadcn-vue` 安装或升级，以 [skills-lock.json](skills-lock.json) 为准。格式化该技能目录或锁文件须明确授权，禁止新增 ignore 来掩盖差异。
- 业务组件只组合由 shadcn-vue CLI 按 [components.json](components.json) 生成的 [ui 组件](docs/.vitepress/theme/components/ui)，可从 `reka-ui` 导入类型。仓库筛选 `TodoRepoCombobox.vue` 组合 `ui/combobox` 和 `ui/button`，交互见 [TODO UI 设计第 8 节](docs/superpowers/specs/2026-08-26-github-todo-vitepress-ui-design.md)。
- 浏览器调试、截图、登录或验收先读全局 `use-agent-browser`，再读 [本地派生技能](.agents/skills/use-agent-browser/SKILL.md) 的页面范围、会话、证据和 axe 约定。本地派生技能不进锁文件，不用安装器覆盖。
- 已解决问题见 [事故索引](docs/incidents/README.md)。新增复盘用全局 `record-bug-fix-memory` 技能记录。按要求写报告到 `docs/reports/YYYY-MM-DD-英文短横线名.md`，中文一级标题带日期，开头注明 Agent 和模型，日志块标 `log`。
- Vue 组件使用短横线命名，顺序为 `<script setup lang="ts">`、`<template>`、`<style scoped>`，文件头说明用途，页面另标业务名和访问地址。控制 UnoCSS 全局 shortcuts，JS/TS 注释用 JSDoc，`@example` 用单行示例。Markdown 表格居中，三级标题编号，Vue 示例用 `vue` 围栏及 `<template>`。
- 组件测试用 `pnpm test:components`，Vitest 新测试用 `*.test.ts`，`describe` 包 `test`，放入对应包的 `tests/` 或 `src/tests/`。
