# Workflow State

- current_stage: Stage 1 - Prototype Exploration
- reason: 用户提供完整 PRD，并要求先设计结构、文件、元素然后开发；当前尚未进行原型方向审批，因此默认进入 Stage 1。
- generated: 静态互动网页原型和 Stage 1 内部记录。
- not_generated_yet: Stage 2 review package、验收用例页、工程导出、API/数据库设计。
- gate: Gate 1 - prototype approval
- gate_status: pending_user_review
- recommended_next_step: 用户体验原型后，确认视觉风格、答题节奏、结果文案和分享海报方向。

## 文件结构

```text
ai_cyber/
├── ai_mental_pollution_prd.md
├── index.html
├── public/
│   └── favicon.svg
├── src/
│   ├── app.js
│   ├── data.js
│   └── styles.css
└── internal/
    ├── design-system.md
    ├── source-notes.md
    ├── open-questions.md
    ├── workflow-state.md
    └── user-facing-summary.md
```
