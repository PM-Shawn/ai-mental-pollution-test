(() => {
const STORAGE_KEY = "ai-mental-pollution-result";
const app = document.querySelector("#app");
const { loadingLogs, questions, results, scanMessages } = window.AI_MENTAL_DATA;

const state = {
  step: "start",
  currentIndex: 0,
  answers: [],
  answerLabels: [],
  selectedLabel: "",
  latestResult: readLatestResult(),
  posterUrl: "",
  posterModalOpen: false,
  scanMessageIndex: 0,
  loadingLogIndex: 0,
  qrOpen: false,
};

let scanTimer = null;
let loadingTimer = null;
let loadingTimeout = null;

function readLatestResult() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function saveLatestResult(payload) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function calculateScore(answers) {
  return answers.reduce((sum, score) => sum + (Number.isFinite(score) ? score : 0), 0);
}

function getResult(score) {
  return results.find((result) => score >= result.min && score <= result.max) ?? results[0];
}

function getLiveHumanRate() {
  const answered = getAnsweredCount();
  if (answered === 0) return 100;
  const currentScore = calculateScore(state.answers);
  const maxCurrentScore = answered * 3;
  const corruptionRatio = maxCurrentScore ? currentScore / maxCurrentScore : 0;
  const progressPenalty = (answered / questions.length) * 14;
  return Math.max(2, Math.round(100 - corruptionRatio * 72 - progressPenalty));
}

function getAnsweredCount() {
  return state.answers.filter((score) => Number.isFinite(score)).length;
}

function setStep(step) {
  clearTimers();
  state.step = step;
  render();
}

function clearTimers() {
  if (scanTimer) clearInterval(scanTimer);
  if (loadingTimer) clearInterval(loadingTimer);
  if (loadingTimeout) clearTimeout(loadingTimeout);
  scanTimer = null;
  loadingTimer = null;
  loadingTimeout = null;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function splitReadableSentences(value) {
  const text = String(value).trim();
  if (!text) return [];
  if (text.includes("\n")) {
    return text.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  }

  const sentences = text.match(/[^。！？；.!?;]+[。！？；.!?;]?/g)
    ?.map((sentence) => sentence.trim())
    .filter(Boolean) ?? [text];

  return sentences.length > 1 && sentences.length <= 3 ? sentences : [text];
}

function renderReadableLines(value) {
  return splitReadableSentences(value).map(escapeHtml).join("<br />");
}

function render() {
  app.className = `app-shell app-${state.step}`;
  const html = {
    start: renderStart,
    protocol: renderProtocol,
    quiz: renderQuiz,
    loading: renderLoading,
    result: renderResult,
  }[state.step]();

  app.innerHTML = html;
  bindEvents();

  if (state.step === "start") startScanMessageLoop();
  if (state.step === "loading") startLoadingSequence();
}

function renderFrame(content, modifiers = "") {
  return `
    <div class="noise-layer" aria-hidden="true"></div>
    <div class="scanline-layer" aria-hidden="true"></div>
    <section class="screen ${modifiers}">
      ${content}
      ${renderSiteFooter()}
      ${state.qrOpen ? renderQrModal() : ""}
      ${state.posterModalOpen && state.posterUrl ? renderPosterModal() : ""}
    </section>
  `;
}

function renderSiteFooter() {
  return `
    <footer class="site-footer" aria-label="作者链接">
      <a class="social-icon" href="https://github.com/PM-Shawn" target="_blank" rel="noopener noreferrer" aria-label="打开 GitHub">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.4a9.7 9.7 0 0 0-3.1 18.9c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-4.8 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.5 9.5 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.7-2.3 4.5-4.6 4.8.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A9.7 9.7 0 0 0 12 2.4Z" />
        </svg>
      </a>
      <button class="social-icon" data-action="show-qr" type="button" aria-label="查看公众号二维码">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9.2 5.2c-4 0-7.2 2.6-7.2 5.8 0 1.8 1 3.4 2.7 4.4l-.6 2 2.4-1.2c.8.2 1.7.4 2.7.4h.5a5.9 5.9 0 0 1-.2-1.4c0-3.1 3-5.6 6.7-5.6h.1c-.8-2.5-3.6-4.4-7.1-4.4Zm-2.3 3.7a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Zm4.8 0a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z" />
          <path d="M16.2 10.8c-3.2 0-5.8 2-5.8 4.5s2.6 4.5 5.8 4.5c.7 0 1.4-.1 2-.3l2 1-.5-1.7c1.3-.8 2.1-2 2.1-3.4.2-2.6-2.4-4.6-5.6-4.6Zm-1.9 2.9a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4Zm3.8 0a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4Z" />
        </svg>
      </button>
      <a class="social-icon" href="https://myabu.cn/" target="_blank" rel="noopener noreferrer" aria-label="打开 MyABU 产品">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 4.5h8.2L19 9.3v10.2H6v-15Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M14 4.8V10h5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M9 14h6M9 17h4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
        </svg>
      </a>
    </footer>
  `;
}

function renderQrModal() {
  return `
    <div class="qr-modal" data-action="hide-qr" role="dialog" aria-modal="true" aria-label="公众号二维码">
      <div class="qr-card" role="document">
        <button class="qr-close" data-action="hide-qr" type="button" aria-label="关闭二维码">×</button>
        <p class="eyebrow">作者公众号</p>
        <img src="./public/wechat-qrcode.jpg" alt="公众号二维码" />
      </div>
    </div>
  `;
}

function renderPosterModal() {
  return `
    <div class="poster-modal" data-action="hide-poster" role="dialog" aria-modal="true" aria-label="污染报告海报预览">
      <div class="poster-modal-card" role="document">
        <button class="qr-close" data-action="hide-poster" type="button" aria-label="关闭海报预览">×</button>
        <p class="eyebrow">污染报告海报</p>
        <img src="${state.posterUrl}" alt="AI 精神污染检测结果海报" />
        <p class="poster-save-tip">长按图片保存到相册</p>
      </div>
    </div>
  `;
}

function renderStart() {
  const latest = state.latestResult
    ? `<button class="ghost-button" data-action="view-latest">查看上次污染报告</button>`
    : "";

  return renderFrame(`
    <section class="hero">
      <p class="eyebrow">AI 精神污染检测中心</p>
      <h1><span>测测你的人类</span><span>残留率还有多少。</span></h1>
      <p class="hero-subtitle">
        本系统将检测你的 Prompt 依赖、AI 工作流成瘾度、Agent 幻觉指数、人类沟通耐受度与 Vibe Coding 精神状态。
      </p>
      <div class="terminal-panel">
        <span class="terminal-label">LIVE SCAN</span>
        <span class="scan-message" id="scan-message">${scanMessages[state.scanMessageIndex]}</span>
      </div>
      <div class="hero-actions">
        <button class="primary-button" data-action="start">开始扫描</button>
        ${latest}
      </div>
      <p class="warning-copy">WARNING：检测结果可能永久改变你对自己的认知。</p>
    </section>
    <footer class="legal-note">本测试仅供娱乐，不构成任何心理或医学诊断。</footer>
  `, "home-screen");
}

function renderProtocol() {
  return renderFrame(`
    <header class="protocol-nav">
      <button class="icon-link" data-action="back-home" aria-label="返回首页">←</button>
    </header>
    <section class="protocol-card">
      <p class="eyebrow">AI 精神污染检测协议</p>
      <h2>请确认你已知晓以下风险。</h2>
      <div class="protocol-grid">
        <div>
          <h3>本系统将扫描</h3>
          <ul>
            <li>Prompt 依赖度</li>
            <li>多模型工作流成瘾度</li>
            <li>Agent 幻觉指数</li>
            <li>人类沟通耐受度</li>
            <li>Vibe Coding 风险等级</li>
          </ul>
        </div>
        <div>
          <h3>检测过程中可能出现</h3>
          <ul>
            <li>人类身份动摇</li>
            <li>AI 焦虑</li>
            <li>Agent PTSD</li>
            <li>精神污染波动</li>
          </ul>
        </div>
      </div>
      <button class="primary-button" data-action="consent">我已知晓风险</button>
      <p class="legal-note">继续即表示你理解：这只是互联网人格娱乐测试。</p>
    </section>
  `, "protocol-screen");
}

function renderQuiz() {
  const question = questions[state.currentIndex];
  const answeredCount = getAnsweredCount();
  const humanRate = getLiveHumanRate();
  const selectedLabel = state.answerLabels[state.currentIndex] ?? "";
  const isAnswered = Number.isFinite(state.answers[state.currentIndex]);
  const nextDisabled = isAnswered ? "" : "disabled";

  return renderFrame(`
    <div class="quiz-top">
      <nav class="quiz-nav" aria-label="题目导航">
        <button class="icon-link quiz-arrow" data-action="prev-question" type="button" aria-label="${state.currentIndex === 0 ? "返回协议页" : "上一题"}">←</button>
        <button class="icon-link quiz-arrow" data-action="next-question" type="button" ${nextDisabled} aria-label="下一题">→</button>
      </nav>
      <header class="system-bar quiz-bar">
        <div class="human-status">
          <span>人类残留率 ${humanRate}%</span>
          <div class="progress-track human-track" aria-label="人类残留率">
            <span style="width: ${humanRate}%"></span>
          </div>
        </div>
      </header>
    </div>
    <section class="question-card ${state.selectedLabel ? "is-answering" : ""}">
      <div class="chapter-row">
        <span>${escapeHtml(question.chapter)}</span>
        <span>题目 ${String(question.id).padStart(2, "0")} / ${questions.length}</span>
      </div>
      <h2>${escapeHtml(question.title)}</h2>
      ${question.quote ? `<blockquote>${escapeHtml(question.quote).replaceAll("\n", "<br />")}</blockquote>` : ""}
      <div class="options-list">
        ${question.options.map((option) => `
          <button class="option-button ${selectedLabel === option.label ? "is-selected" : ""}" data-action="answer" data-score="${option.score}" data-label="${option.label}">
            <span>${option.label}</span>
            <strong>${escapeHtml(option.text)}</strong>
          </button>
        `).join("")}
      </div>
    </section>
  `, "quiz-screen");
}

function renderLoading() {
  const visibleLogs = Array.from({ length: 5 }, (_, index) => {
    const log = loadingLogs[(state.loadingLogIndex + index) % loadingLogs.length];
    return `<li>${escapeHtml(log)}</li>`;
  }).join("");

  return renderFrame(`
    <section class="loading-card">
      <p class="eyebrow">REPORT GENERATOR</p>
      <h2>正在生成 AI 精神污染报告...</h2>
      <div class="loader-orbit" aria-hidden="true">
        <span></span>
        <span></span>
      </div>
      <ul class="loading-log">${visibleLogs}</ul>
    </section>
  `, "loading-screen");
}

function renderResult() {
  const score = calculateScore(state.answers);
  const result = getResult(score);

  saveLatestResult({
    score,
    title: result.title,
    humanRate: result.humanRate,
    timestamp: new Date().toISOString(),
  });
  state.latestResult = readLatestResult();

  return renderFrame(`
    <header class="system-bar">
      <span>AI 精神污染报告</span>
      <span class="danger-dot">SCAN COMPLETE</span>
    </header>
    <section class="result-layout">
      <article class="result-card">
        <div class="result-hero">
          <div class="human-meter">
            <strong>${result.humanRate}%</strong>
            <span>人类残留率</span>
          </div>
          <div class="result-type-panel">
            <span>诊断等级</span>
            <h2 class="result-type">“${escapeHtml(result.title)}”</h2>
          </div>
        </div>
        <blockquote class="result-diagnosis">${renderReadableLines(result.quote || result.description)}</blockquote>
        <div class="symptom-list">
          <h3>污染症状</h3>
          <ul>
            ${result.symptoms.map((symptom) => `<li>${escapeHtml(symptom)}</li>`).join("")}
          </ul>
        </div>
        <div class="advice-box">
          <span>系统建议</span>
          <p>${escapeHtml(result.advice)}</p>
        </div>
        <div class="result-actions">
          <button class="primary-button" data-action="poster">生成污染报告海报</button>
          <button class="ghost-button" data-action="restart">重新检测</button>
        </div>
      </article>
    </section>
    <footer class="legal-note">本测试仅供娱乐，不构成任何心理或医学诊断。</footer>
  `, "result-screen");
}

function bindEvents() {
  app.querySelectorAll("[data-action]").forEach((element) => {
    element.addEventListener("click", handleAction);
  });
}

function handleAction(event) {
  const action = event.currentTarget.dataset.action;

  if (action === "start") {
    setStep("protocol");
    return;
  }

  if (action === "back-home") {
    setStep("start");
    return;
  }

  if (action === "consent") {
    restartQuiz();
    setStep("quiz");
    return;
  }

  if (action === "answer") {
    handleAnswer(Number(event.currentTarget.dataset.score), event.currentTarget.dataset.label);
    return;
  }

  if (action === "prev-question") {
    goPreviousQuestion();
    return;
  }

  if (action === "next-question") {
    goNextQuestion();
    return;
  }

  if (action === "poster") {
    createPoster();
    return;
  }

  if (action === "restart") {
    restartQuiz();
    setStep("quiz");
    return;
  }

  if (action === "view-latest") {
    hydrateLatestResult();
    setStep("result");
    return;
  }

  if (action === "show-qr") {
    state.qrOpen = true;
    render();
    return;
  }

  if (action === "hide-qr") {
    if (event.currentTarget.classList.contains("qr-modal") && event.target !== event.currentTarget) {
      return;
    }
    state.qrOpen = false;
    render();
    return;
  }

  if (action === "hide-poster") {
    if (event.currentTarget.classList.contains("poster-modal") && event.target !== event.currentTarget) {
      return;
    }
    state.posterModalOpen = false;
    render();
  }
}

function restartQuiz() {
  state.answers = [];
  state.answerLabels = [];
  state.currentIndex = 0;
  state.selectedLabel = "";
  state.posterUrl = "";
  state.posterModalOpen = false;
}

function hydrateLatestResult() {
  const latest = readLatestResult();
  if (!latest) return;
  const result = results.find((item) => item.title === latest.title) ?? results[0];
  const targetScore = Math.min(result.max, Math.max(result.min, Number(latest.score) || result.min));
  state.answers = [];
  state.answerLabels = [];

  for (let index = 0; index < questions.length; index += 1) {
    if (calculateScore(state.answers) < targetScore) {
      const remaining = targetScore - calculateScore(state.answers);
      const score = Math.min(3, remaining);
      state.answers.push(score);
      state.answerLabels.push(questions[index].options.find((option) => option.score === score)?.label ?? "A");
    } else {
      state.answers.push(0);
      state.answerLabels.push("A");
    }
  }
}

function handleAnswer(score, label) {
  if (state.selectedLabel) return;
  state.answers[state.currentIndex] = score;
  state.answerLabels[state.currentIndex] = label;
  state.selectedLabel = label;
  state.posterUrl = "";
  state.posterModalOpen = false;
  render();

  window.setTimeout(() => {
    state.selectedLabel = "";

    if (state.currentIndex < questions.length - 1) {
      state.currentIndex += 1;
      render();
      return;
    }

    setStep("loading");
  }, 260);
}

function goPreviousQuestion() {
  if (state.currentIndex === 0) {
    state.selectedLabel = "";
    setStep("protocol");
    return;
  }
  state.selectedLabel = "";
  state.currentIndex -= 1;
  render();
}

function goNextQuestion() {
  if (!Number.isFinite(state.answers[state.currentIndex])) return;
  state.selectedLabel = "";

  if (state.currentIndex < questions.length - 1) {
    state.currentIndex += 1;
    render();
    return;
  }

  setStep("loading");
}

function startScanMessageLoop() {
  scanTimer = window.setInterval(() => {
    state.scanMessageIndex = (state.scanMessageIndex + 1) % scanMessages.length;
    const message = app.querySelector("#scan-message");
    if (message) message.textContent = scanMessages[state.scanMessageIndex];
  }, 1500);
}

function startLoadingSequence() {
  loadingTimer = window.setInterval(() => {
    state.loadingLogIndex = (state.loadingLogIndex + 1) % loadingLogs.length;
    render();
  }, 430);

  loadingTimeout = window.setTimeout(() => {
    setStep("result");
  }, 1900);
}

function drawWrappedText(context, text, x, y, maxWidth, lineHeight, maxLines = 20) {
  const characters = Array.from(text);
  const lines = [];
  let line = "";

  characters.forEach((character) => {
    const testLine = line + character;
    if (context.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = character;
    } else {
      line = testLine;
    }
  });

  if (line) lines.push(line);

  lines.slice(0, maxLines).forEach((currentLine, index) => {
    context.fillText(currentLine, x, y + index * lineHeight);
  });

  return y + Math.min(lines.length, maxLines) * lineHeight;
}

async function createPoster() {
  const score = calculateScore(state.answers);
  const result = getResult(score);
  const canvas = document.createElement("canvas");
  const width = 1080;
  const height = 1600;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#050505";
  ctx.fillRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "rgba(0,217,255,0.2)");
  gradient.addColorStop(0.38, "rgba(255,59,48,0.12)");
  gradient.addColorStop(1, "rgba(0,255,133,0.18)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(0,217,255,0.18)";
  ctx.lineWidth = 2;
  for (let y = 78; y < height; y += 78) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#00D9FF";
  ctx.lineWidth = 4;
  ctx.strokeRect(70, 70, width - 140, height - 140);

  ctx.fillStyle = "#00FF85";
  ctx.font = "36px Menlo, Consolas, monospace";
  ctx.fillText("AI精神污染：人类残留率报告", 104, 158);

  ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
  ctx.fillRect(104, 196, 872, 330);

  ctx.font = "bold 230px system-ui, sans-serif";
  const rateText = `${result.humanRate}%`;
  ctx.fillStyle = "#00D9FF";
  ctx.fillText(rateText, 116, 424);
  ctx.fillStyle = result.humanRate <= 23 ? "#FF3B30" : "#00D9FF";
  ctx.fillText(rateText, 104, 424);

  ctx.fillStyle = "#00FF85";
  ctx.font = "34px system-ui, sans-serif";
  ctx.fillText("人类残留率", 104, 488);

  ctx.fillStyle = "rgba(0,217,255,0.14)";
  ctx.fillRect(104, 556, 872, 104);
  ctx.strokeStyle = "rgba(0,217,255,0.52)";
  ctx.lineWidth = 2;
  ctx.strokeRect(104, 556, 872, 104);
  ctx.fillStyle = "#E5E7EB";
  ctx.font = "bold 56px system-ui, sans-serif";
  ctx.shadowColor = "rgba(0,217,255,0.7)";
  ctx.shadowBlur = 18;
  const afterTitle = drawWrappedText(ctx, `“${result.title}”`, 136, 626, 800, 64, 2);
  ctx.shadowBlur = 0;

  const diagnosis = result.quote || result.description;
  const diagnosisY = afterTitle + 36;
  const diagnosisLines = splitReadableSentences(diagnosis).slice(0, 2);
  const diagnosisHeight = Math.max(118, diagnosisLines.length * 46 + 70);
  ctx.fillStyle = "rgba(255,59,48,0.16)";
  ctx.fillRect(104, diagnosisY, 872, diagnosisHeight);
  ctx.fillStyle = "#FF3B30";
  ctx.fillRect(104, diagnosisY, 7, diagnosisHeight);
  ctx.fillStyle = "rgba(229,231,235,0.9)";
  ctx.font = "34px system-ui, sans-serif";
  let afterDiagnosis = diagnosisY + 48;
  diagnosisLines.forEach((line) => {
    afterDiagnosis = drawWrappedText(ctx, line, 136, afterDiagnosis, 790, 46, 1) + 8;
  });

  ctx.fillStyle = "#00FF85";
  ctx.font = "30px Menlo, Consolas, monospace";
  ctx.fillText("污染症状", 104, afterDiagnosis + 54);

  ctx.fillStyle = "#E5E7EB";
  ctx.font = "32px system-ui, sans-serif";
  let symptomY = afterDiagnosis + 104;
  result.symptoms.slice(0, 4).forEach((symptom) => {
    ctx.fillText("-", 104, symptomY);
    symptomY = drawWrappedText(ctx, symptom, 146, symptomY, 780, 42, 2) + 10;
  });

  const adviceY = symptomY + 34;
  ctx.fillStyle = "rgba(255,59,48,0.18)";
  ctx.fillRect(104, adviceY, 872, 150);
  ctx.strokeStyle = "rgba(255,59,48,0.46)";
  ctx.lineWidth = 2;
  ctx.strokeRect(104, adviceY, 872, 150);
  ctx.fillStyle = "#FF3B30";
  ctx.font = "30px system-ui, sans-serif";
  ctx.fillText("系统提示", 136, adviceY + 50);
  ctx.fillStyle = "#E5E7EB";
  ctx.font = "32px system-ui, sans-serif";
  drawWrappedText(ctx, result.advice, 136, adviceY + 104, 800, 42, 2);

  ctx.fillStyle = "#00D9FF";
  ctx.font = "32px system-ui, sans-serif";
  ctx.fillText("你也来测测。", 104, height - 122);
  ctx.fillStyle = "rgba(229,231,235,0.72)";
  ctx.font = "24px system-ui, sans-serif";
  ctx.fillText("AI 精神污染检测中心", 104, height - 84);

  state.posterUrl = canvas.toDataURL("image/png");
  state.posterModalOpen = true;
  render();
}

window.addEventListener("beforeunload", clearTimers);
render();
})();
