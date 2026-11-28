# 工具页共享 CSS 模板

`style.css` 从月度复盘提取，月度复盘是视觉基准。当前使用页面包括月度复盘、税后工资（含裁员补偿）、股票费用、债券收益、房地产贷款与税费计算器；此列表记录现有调用位置，不限制相似页面复用模板。

## 接入

1. 在页面样式顶部引入本文件。
2. 页面根节点添加 `tool-page`。
3. 新工具可使用 `tool-heading`、`tool-eyebrow`、`tool-panel`、`tool-fields`、`tool-field`、`tool-columns`、`tool-summary`、`tool-summary-row`。已有 `mr-*`、`salary-*`、`sf-*` 对应结构通过模板的别名选择器接入，无需影响组件状态和计算代码。

模板统一管理色彩变量、标题、按钮、输入框、卡片、表格及移动端断点；下拉框通过 `components/Select` 组件统一管理。页面样式仅负责业务布局、特殊状态和专用控件；不要在各页面重新复制基础样式。股票和债券继续通过 `Financial/CalculatorLayout/style.css` 共用金融专属布局，再由该文件引入基础模板。

普通按钮及其悬停默认样式通过 `:where()` 保持低优先级，让 tab 等专用控件始终优先，避免路由懒加载公共 CSS 的先后顺序改变外观。

所有结构相似的工具页都应复用本模板的标题、面板、摘要和明细样式，不按当前页面名单限制。房地产计算器的右侧结果区通过 `src/components/RealEstate/results.css` 共用间距及指标排版，这是专用共享样式的现有示例。新增同类页面应直接复用合适的共享样式；若业务目录或类名使其无法复用，先将通用部分提升或拆分到合适的共享模板，再供所有匹配页面使用。不得从兄弟页面导入私有 `style.css`。

页面按路由懒加载，CSS 注入顺序不能作为覆盖规则。需要覆盖模板时，限定在唯一页面根类下，并让业务选择器优先级明确高于共享基线；禁止直接重写 `.tool-page`、依赖导入顺序或使用 `!important`。每次调整后执行硬刷新，并在菜单中切换所有共享该模板的相关工具再切回，确认标题、摘要、面板和表格在首次加载及返回时保持一致。

紧凑的辅助按钮可添加公共类 `tool-button--small`，统一使用 12px 字号、18px 行高和 4px / 8px 内边距；业务侧只摆放按钮，不覆盖其内部尺寸。

语义色按钮使用 `tool-button--success`（绿）、`tool-button--warning`（黄）、`tool-button--danger`（红），可与紧凑尺寸组合。禁用时统一显示灰色，悬停不恢复语义色。

新增页面先查阅项目 [组件复用清单](../../../docs/CODING_GUIDELINES.md#现有复用清单)，直接组合现有组件；不得复制基础控件和样式。下拉框、日期框等组件的接入与回归要求以 [编码规范](../../../docs/CODING_GUIDELINES.md) 为准。

## 配置

CSS 变量限定在 `.tool-page` 内，不影响其他页面。可覆写 `--tool-panel-padding` 等明确的布局变量。所有下拉框必须从 `@/components/Select` 导入，组件内部固定管理 12px 箭头间距和 36px 文字留白，页面不再配置间距变量或单独绘制箭头。普通选择、紧凑富文本选择和自动补全分别使用 `Select`、`CompactSelect`、`SelectAutoComplete`，功能与事件保持各自原有约定。组件样式内部引入，弹窗内同样生效；业务样式只负责布局。接口见 [组件说明](../Select/README.md)。

窄屏标题与列布局使用月度复盘的 1050px / 600px 断点；表格可横向滚动。弹窗通过 `ToolDialog` 挂载；弹窗根节点携带 `tool-page tool-dialog`，即使挂到页面外也复用相同的样式变量。月度复盘的 `MonthlyDialog` 只是兼容入口，业务专属的表格列宽、收益图表规则仍留在页面内。


## 对话框与确认框

页面加载 `style.css` 后，从本目录导入 `ToolDialog`。支持 `size="normal" | "wide" | "compact"`，分别用于普通表单、宽表格和简短确认。标题、关闭按钮、输入框、表格、操作区和移动端留白由模板统一管理；关闭回调、Esc、遮罩关闭和缓存选项沿用原有 Dialog 合约。弹窗从首帧通过 CSS 居中，长弹窗在视口内滚动。

使用 `useToolConfirm()` 获取 `confirm` 和 `confirmationDialog`，将后者渲染在页面中。执行修改前先 `await confirm({ title, message, confirmLabel, danger })`；只有返回 `true` 才执行动作。取消、Esc、点击遮罩和页面卸载均返回 `false`，重复调用不会替换正在等待的确认。浏览器自身的关闭页面 / 刷新警告不属于应用内对话框。

股票、债券与工资输入模式的分段切换复用 `SegmentedControl`，下拉框复用 `Select`；金融表单的尺寸、边框和颜色统一放在 `Financial/CalculatorLayout/style.css`，通过 `.financial-calculator` 限定作用域和优先级。左右输入与结果采用独立卡片，列间距和窄屏断点仍使用基础模板。

## 可排序表头

使用 `SortableTableHeader` 传入 `label`、`direction`（`asc` / `desc` / `null`）及 `onClick`。组件统一管理箭头、按钮样式、键盘激活和 `aria-sort`；业务负责排序数据和方向切换，不覆盖组件内部样式。
