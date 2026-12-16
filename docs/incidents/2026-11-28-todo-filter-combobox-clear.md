# 2026-11-28 TODO 筛选改为仓库 Combobox，并保留按需清空

## 1. 问题现象

- 仓库、分支、类型一度都用自制 Select。未选中时，箭头右侧留着清空按钮的空位。
- 换成组件库实现后，清空按钮被拿掉了。选中仓库后无法从触发器上取消。
- 仓库弹层里的搜索框回填了当前仓库名，看起来像一个叠在菜单上的原生输入框。

## 2. 实际根因

- 换实现时把「所有仓库」菜单项当成了唯一的清空入口，触发器上的清空按钮没有迁过去。
- Reka `ComboboxInput` 在没有 `display-value` 时，会把当前 `modelValue` 写进搜索框。
- 更早的文档把三个筛选写成同一个 Select，并把「固定箭头槽」写成正确布局。后续阅读这些文档时，会把仓库改回 Select，或在未选中时重新留出空位。

## 3. 关键误导点

- `docs/superpowers/plans/2026-08-26-github-todo-vitepress-ui.md` 文首曾指向未归档路径 `openspec/changes/2026-8-30-use-shadcn-vue/`。该变更已在 `openspec/changes/archive/2026-8-30-use-shadcn-vue/`，而且里面的「三个筛选共用 Select」只是当时的验收基线。
- `2026-08-26-todo-explorer-ui-regressions.md` 把「文字 → × → Chevron」和固定箭头槽写在一起。顺序仍然对，固定空位不对。
- 2026-08-26 验证记录里的「三个 Reka Select」是当天观察，不是现行实现。

## 4. 有效修复

- 仓库使用 `docs/.vitepress/theme/components/TodoRepoCombobox.vue`。2026-11-29 起，这个文件只组合 CLI 生成的 `ui/combobox` 和 `ui/button`，不再从 `reka-ui` 手写弹层。分支和类型继续使用 `docs/.vitepress/theme/components/ui/Select.vue`。
- 清空按钮只在该维有值时渲染，放在文字和箭头之间，并且是触发器按钮的兄弟节点。
- 仓库搜索框在弹层内部，`display-value` 固定返回空字符串。
- 选项值仍禁止空字符串，全部项使用 `__all__`，写回筛选模型时转成 `""`。
- 现行规格写在 `docs/superpowers/specs/2026-08-26-github-todo-vitepress-ui-design.md` 第 8 节。计划、验证记录、原型注释、归档 OpenSpec 和本目录更早案例都已指向这一节。

## 5. 验证方式

- `pnpm test:components -- docs/.vitepress/theme/components/todo-dashboard.component.test.ts`：2026-11-28 为 6 项通过。覆盖选中仓库、只在选中后出现清空按钮、清空后该维变回空字符串、打开仓库搜索框时值为空且占位为「搜索仓库……」。
- agent-browser 会话 `todo-dev-20261128-visual`，视口 1440×900，页面 `http://127.0.0.1:8080/todos.html`。截图当时落在系统临时目录 `todo-dev-20261128-visual` 的 `dev-01` 至 `dev-05`，未纳入仓库。看图结果：未选中只有占位和箭头；选中 `11comm` 后出现清空按钮，点后恢复 701 条；分支选中 `main` 后同样出现清空按钮，点后触发器回到「所有分支」。
- 用户在 Cursor 内置浏览器确认这套交互比上一版好。

## 6. 后续约束

- 改筛选前先读设计规格第 8 节。归档 spec、2026-08-26 计划正文和原型里的三个原生 `select` 不能当作现行选型。
- 业务文件不要回到直接拼 `reka-ui`。这条纪律在 `AGENTS.md` 的「vue 组件编写规则」，事故记录是 `2026-11-29-do-not-hand-assemble-reka-ui.md`。
- 保留清空能力。换组件库时，选中态必须还能从触发器上删除。
- 仓库搜索框不得回填已选仓库名。分支和类型不加搜索框。
- 未选中不预留清空按钮空位。清空按钮不嵌进触发器按钮内部。
- Portal 弹层的高度和动画约束继续有效：仓库量 `todo-repo-combobox__viewport`，分支和类型量 Select viewport；动画必须成对。
