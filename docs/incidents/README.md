# 项目事故索引

按日期查找已验证的修复。点击标题查看原始证据。新增案例使用全局 `record-bug-fix-memory` 技能，在本目录独立存档并补充索引。

### [GitHub TODO Explorer UI 连续回归（2026-08-26）](./2026-08-26-todo-explorer-ui-regressions.md)

- 适用场景：VitePress/Vue 递归 Tree、shadcn-vue/Reka UI 控件和 Iconify 视觉交互迭代。
- 关键约束：组件契约、递归 scoped CSS、盒模型装饰线和 fresh Chrome 验收必须同时闭环，不能用构建/单测替代视觉证据。文中「三个筛选都用 Select」已被 2026-11-28 案例覆盖。

### [TanStack Query SSR GC 定时器阻塞 VitePress 构建退出（2026-08-27）](./2026-08-27-tanstack-query-ssr-gctime-build-hang.md)

- 适用场景：VitePress/SSR/SSG/Node 构建或测试在输出完成后进程长期不退出，且项目共享 TanStack Query 客户端配置。
- 关键约束：浏览器有限 `gcTime` 不得无条件复用于 SSR；先用 fresh Actions step 状态确认卡点，再用观察窗口 + `async_hooks` 区分短 timer 与长期 ref'ed timer。

### [TODO 快照接口生产不可用与 Select 弹层高度失效（2026-08-28）](./2026-08-28-todo-artifact-same-origin-url-and-portal-scoped-css.md)

- 适用场景：浏览器端请求仓库自有静态资源（artifact）、或给 Reka UI Portal 弹层写 scoped 样式时。
- 关键约束：生产代码禁直连 `raw.githubusercontent.com`，一律走同源 `BASE_URL` 路径；Portal 内容的样式必须 `:global()` 并用真实浏览器 `getComputedStyle` 验证；curl 结果不能代表浏览器网络环境。

### [Select 弹层关闭后残留遮挡页面（2026-08-29）](./2026-08-29-select-presence-animation-leftover.md)

- 适用场景：给 Reka/Radix 系 Portal 弹层写 CSS animation/transition 时。
- 关键约束：Presence 卸载机制依据 animationName 决定是否等待 animationend——禁止给这类弹层声明任何 animation（除非提供成对 enter/leave）；弹层回归必须用 DOM 卸载+截图做证据，不能用组件内部状态。

### [TODO 筛选改为仓库 Combobox，并保留按需清空（2026-11-28）](./2026-11-28-todo-filter-combobox-clear.md)

- 适用场景：改 `/todos.html` 的仓库、分支、类型筛选，或阅读 2026-08-26、2026-08-30 的 Select 文档时。
- 关键约束：仓库用 Combobox，分支和类型用 Select；清空按钮只在已选中时出现；仓库搜索框在弹层内且不回填已选值。现行规格是 `docs/superpowers/specs/2026-08-26-github-todo-vitepress-ui-design.md` 第 8 节。

### [业务组件不要直接拼 reka-ui（2026-11-29）](./2026-11-29-do-not-hand-assemble-reka-ui.md)

- 适用场景：新增或修改 Vue 交互控件，尤其是下拉、弹层、按钮，或者看到业务文件从 `reka-ui` 引入组件时。
- 关键约束：业务组件只组合 CLI 生成的 `ui/*`。`reka-ui` 留在这些生成文件内部。仓库筛选的现行文件是 `TodoRepoCombobox.vue`。纪律写在 `AGENTS.md` 的「vue 组件编写规则」。

## 项目约定

仅在用户明确要求同步项目指令时更新根级 `CLAUDE.md`、`AGENTS.md`、`GEMINI.md`。仅查阅时不写入，外部记忆另需授权。

## 中断后续做

先核对同日期、同名案例和已有链接。原文一致时只补缺失的索引，内容冲突时保留双方，核实后再继续。
