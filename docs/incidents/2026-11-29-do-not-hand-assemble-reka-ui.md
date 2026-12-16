# 2026-11-29 业务组件不要直接拼 reka-ui

## 1. 问题现象

- `/todos.html` 的仓库筛选能选中、能清空，搜索框也不再回填仓库名。
- 视觉和交互仍然不像组件库：触发器旁边的搜索框像原生输入框，间距、边框和弹层都要业务代码自己维护。
- 用户确认根因后要求改掉：不要在业务组件里直接拼 `reka-ui`。

## 2. 实际根因

- shadcn-vue 的正确用法是 CLI 把组件源码生成到 `docs/.vitepress/theme/components/ui/`。`reka-ui` 是这些生成文件的底层依赖。
- `TodoRepoCombobox.vue` 当时跳过 `ui/combobox`，直接从 `reka-ui` 引入 `ComboboxRoot`、`ComboboxInput`、`ComboboxContent` 等组件，再手写 class。样式和交互因此回到项目自己维护。
- 仓库里当时没有 `ui/combobox/`。分支和类型已经走 CLI 生成的 `ui/select`，仓库筛选没有走同一层。

## 3. 关键误导点

- 「项目已经依赖 `reka-ui`」不等于业务文件应该直接拼它。生成后的 `ui/*` 继续引用 `reka-ui` 是正常的。
- 手写弹层可以把清空和空搜索框做对，所以测试能过，但过测试不代表视觉已经回到组件库。
- 把 `reka-ui` 从生成文件里删掉会拆掉 shadcn-vue 组件。要禁止的是业务文件里的组件拼装，不是生成文件里的依赖。

## 4. 有效修复

- 用 `pnpm dlx shadcn-vue@latest add combobox --yes` 生成 `docs/.vitepress/theme/components/ui/combobox/`。
- `TodoRepoCombobox.vue` 改为组合 `ui/combobox` 和 `ui/button`。`ComboboxInput` 的 `display-value` 固定返回空字符串。清空按钮只用选中时出现，并且是触发器按钮的兄弟节点。
- 空字符串仍然不能作为选项值。全部项用 `__all__`，写回筛选模型时转成 `""`。
- 纪律写入 `AGENTS.md` 的「vue 组件编写规则」第 4、5 条。筛选行为仍以设计规格第 8 节为准。

## 5. 验证方式

- `pnpm test:components -- docs/.vitepress/theme/components/todo-dashboard.component.test.ts`：2026-11-29 00:30 为 6 项通过。覆盖选中仓库、选中后才有清空按钮、清空后仓库变回空字符串、打开搜索框时值为空且占位为「搜索仓库……」。
- fresh 页面 `http://127.0.0.1:8080/todos.html`，agent-browser 会话 `todo-dev-20261129-combobox`。打开仓库弹层时搜索框值为空；选中 `11comm` 后可见 TODO 为 96，清空按钮宽 20px 且不压住仓库名；清空后触发器回到「所有仓库」，清空按钮消失，可见 TODO 回到 701。弹层视口最大高度为 320px。
- 官方 Combobox 视口隐藏滚动条。滚轮可以滚动。这是生成组件的行为，不是业务文件再画一套滚动条。

## 6. 后续约束

- 新增下拉、弹层、按钮时，先看 `docs/.vitepress/theme/components/ui/` 有没有对应组件。没有就用 shadcn-vue CLI 从 `components.json` 添加，不要在业务 `.vue` 里从 `reka-ui` 引入组件。
- 业务文件可以保留 `reka-ui` 的类型导入。组件导入只来自 `@/components/ui/*`。
- 改仓库筛选时同时保住三件事：选中后能清空、搜索框不回填已选值、选项值不用空字符串。
- 不要把这次修复理解成「三个筛选都改成 Combobox」。分支和类型仍然用 `ui/Select.vue`。
