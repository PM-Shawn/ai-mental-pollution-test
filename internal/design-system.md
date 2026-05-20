# AI 精神污染检测中心 - Stage 1 设计系统

## 视觉方向

- 核心气质：赛博精神病院 / 黑客终端 / AI 医疗检测系统。
- 第一屏直接传达“AI 精神污染检测中心”和“测测你离正常人还有多远”。
- 题目页保持高对比、低操作成本，每题点击选项后自动推进。
- 结果页优先服务截图传播，人类残留率和人格类型是视觉主锚点。

## 颜色

| Token | 用途 | 色值 |
|---|---|---|
| `--bg` | 页面背景 | `#050505` |
| `--red` | 警告 / 高污染 / 主按钮 | `#FF3B30` |
| `--blue` | 扫描线 / 边框 / 系统态 | `#00D9FF` |
| `--green` | 系统日志 / 成功态 / 终端文字 | `#00FF85` |
| `--text` | 正文 | `#E5E7EB` |
| `--muted` | 次级说明 | `#9CA3AF` |

## 字体

- 中文优先：HarmonyOS Sans / MiSans / PingFang SC / Microsoft YaHei / system-ui。
- 英文和数字：JetBrains Mono / IBM Plex Mono / Menlo。
- 不使用负字距，不随 viewport 宽度线性缩放字体。

## 组件

- `system-bar`：顶部状态栏，展示系统版本、风险状态、HUMAN REMAINING。
- `primary-button`：红色主行动按钮，用于开始、确认、生成海报。
- `ghost-button`：次级行动按钮，用于查看历史、重新检测。
- `question-card`：答题容器，含章节、题目、引用、选项、进度。
- `option-button`：固定高度选项按钮，左侧 A/B/C/D，右侧选项文案。
- `result-card`：结果报告主卡，突出人类残留率、人格类型、症状、建议。
- `poster-area`：海报生成预览区域。

## 状态

- Hover：按钮上移 1px，并增加蓝/红发光。
- 选项点击：红色污染态、短暂 glitch 位移。
- Loading：双环扫描动画和系统日志滚动。
- Result：保存最近一次结果到 `localStorage`，首页可回看。

## 响应式规则

- 移动端优先，375px 到 430px 宽度可完整答题。
- 选项按钮高度不低于 56px。
- 移动端主按钮全宽，结果页由双栏改为单栏。
- 固定格式 UI 使用明确 min-height、grid、border-box，避免布局跳动。
