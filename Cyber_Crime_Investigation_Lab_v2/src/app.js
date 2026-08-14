import { CASES } from './data/cases.js';
import { StorageService } from './services/storage.js';
import { fmtTime, escapeHtml, generateInvestigatorId, fakeHash, clamp } from './utils/helpers.js';
import { renderInvestigationBoard } from './components/investigationBoard.js';
import { renderAdminPanel } from './components/adminPanel.js';

// ============================================================
// Config
// ============================================================
export const EVENT_MODE = false; // flip to true at the event: hides answers/admin nav, larger timer, locks navigation
const CASE_TIME_SECONDS = 300; // unchanged from original (5:00)
const POINTS_PER_CORRECT = 25; // unchanged from original
const MAX_SCORE = 100; // unchanged from original

// ============================================================
// State
// ============================================================
const state = {
  screen: 'landing',
  player: { name: '', participantId: '', investigatorId: '' },
  currentCaseId: null,
  qIndex: 0,
  score: 0,
  answers: [], // booleans per question
  startedAt: 0,
  timerHandle: null,
  soundOn: false,
  caseStatuses: {}, // caseId -> 'available' | 'solved'
  lastResult: null,
};

function loadCaseStatuses() {
  try {
    state.caseStatuses = JSON.parse(localStorage.getItem('cyberLab_caseStatus') || '{}');
  } catch (e) { state.caseStatuses = {}; }
}
function saveCaseStatuses() {
  localStorage.setItem('cyberLab_caseStatus', JSON.stringify(state.caseStatuses));
}

// ============================================================
// DOM refs / helpers
// ============================================================
const appEl = document.getElementById('app');
const toastEl = document.getElementById('toast');

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 2000);
}

function playSound(kind) {
  if (!state.soundOn) return;
  try {
    const ctx = playSound._ctx || (playSound._ctx = new (window.AudioContext || window.webkitAudioContext)());
    const freqMap = { open: 440, correct: 660, wrong: 220, solved: 880, warn: 330 };
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = freqMap[kind] || 440;
    o.type = 'sine';
    g.gain.value = 0.06;
    o.connect(g); g.connect(ctx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    o.stop(ctx.currentTime + 0.26);
  } catch (e) { /* audio not available */ }
}

const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function goto(screenId) {
  state.screen = screenId;
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}

function getCase(id) { return CASES.find((c) => c.id === id); }

// ============================================================
// Screen: Landing
// ============================================================
function renderLanding() {
  const el = document.getElementById('landing');
  el.innerHTML = `
    <div class="wrap">
      <div class="hero">
        <div class="system-status-line"><span class="status-dot"></span>INVESTIGATION SYSTEM ONLINE</div>
        <h1>CYBER CRIME<br><span class="accent">INVESTIGATION LAB</span></h1>
        <p class="hero-sub">Every clue matters. Every decision counts.</p>
        <div class="hero-actions">
          <button class="btn-primary" id="btnEnter">ENTER INVESTIGATION</button>
          <button class="btn-secondary" id="btnLeaderboard">VIEW LEADERBOARD</button>
        </div>
      </div>
      <div class="stat-strip">
        <div class="stat-cell"><span class="num">10</span><span class="lbl">Cases</span></div>
        <div class="stat-cell"><span class="num">50</span><span class="lbl">Evidence Files</span></div>
        <div class="stat-cell"><span class="num">40</span><span class="lbl">Questions</span></div>
        <div class="stat-cell"><span class="num">5:00</span><span class="lbl">Timed Investigation</span></div>
        <div class="stat-cell"><span class="num">Live</span><span class="lbl">Leaderboard</span></div>
      </div>
      <div class="howitworks">
        ${[
          ['01', 'Receive a Case', 'Get assigned a case file from the active roster.'],
          ['02', 'Examine Evidence', 'Open each forensic evidence item in the case locker.'],
          ['03', 'Analyze the Clues', 'Cross-reference evidence on the investigation board.'],
          ['04', 'Answer Questions', 'Work through the investigation tasks for the case.'],
          ['05', 'Solve the Investigation', 'Submit before the timer runs out.'],
          ['06', 'Earn Your Rank', 'Land on the live leaderboard.'],
        ].map(([n, t, d]) => `<div class="step-card"><div class="step-no">${n}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}
      </div>
    </div>
  `;
  el.querySelector('#btnEnter').addEventListener('click', () => goto('register'));
  el.querySelector('#btnLeaderboard').addEventListener('click', () => { renderLeaderboardScreen(); goto('leaderboard'); });
}

// ============================================================
// Screen: Registration
// ============================================================
function renderRegister() {
  const el = document.getElementById('register');
  el.innerHTML = `
    <div class="wrap-narrow">
      <div class="panel reg-card">
        <div class="eyebrow-tag">INVESTIGATOR REGISTRATION</div>
        <h2>Identify Yourself</h2>
        <label for="regName">Investigator Name</label>
        <input id="regName" maxlength="24" placeholder="Enter your name" autocomplete="off" />
        <label for="regPid">Participant ID / Roll Number (optional)</label>
        <input id="regPid" maxlength="20" placeholder="e.g. 22CS045" autocomplete="off" />
        <div class="id-preview">
          <div class="id-label">INVESTIGATOR ID (generated)</div>
          <div class="id-value" id="idPreview">INV-XXXXX</div>
        </div>
        <p class="field-error" id="regError" role="alert"></p>
        <button class="btn-primary btn-block" id="regSubmit" style="margin-top:14px">VERIFY &amp; ASSIGN CASE</button>
      </div>
    </div>
  `;
  const idPreview = el.querySelector('#idPreview');
  let previewId = generateInvestigatorId();
  idPreview.textContent = previewId;

  el.querySelector('#regSubmit').addEventListener('click', () => {
    const name = el.querySelector('#regName').value.trim();
    const pid = el.querySelector('#regPid').value.trim();
    if (!name) {
      el.querySelector('#regError').textContent = 'Enter your name to continue.';
      return;
    }
    state.player = { name, participantId: pid, investigatorId: previewId };
    renderVerify();
    goto('verify');
  });
}

function renderVerify() {
  const el = document.getElementById('verify');
  el.innerHTML = `
    <div class="wrap-narrow">
      <div class="panel verify-screen">
        <svg class="verify-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>
        <h2>IDENTITY VERIFIED</h2>
        <p class="muted">Investigator <b>${escapeHtml(state.player.name)}</b> — <span class="mono">${state.player.investigatorId}</span></p>
        <p class="eyebrow-tag" style="margin-top:18px">CASE ASSIGNMENT PENDING</p>
        <button class="btn-primary" id="toSelect" style="margin-top:18px">PROCEED TO CASE SELECTION</button>
      </div>
    </div>
  `;
  el.querySelector('#toSelect').addEventListener('click', () => { renderCaseSelect(); goto('caseSelect'); });
}

// ============================================================
// Screen: Case selection
// ============================================================
function renderCaseSelect() {
  const el = document.getElementById('caseSelect');
  const cards = CASES.map((c) => {
    const solved = state.caseStatuses[c.id] === 'solved';
    const status = solved ? 'solved' : 'available';
    const label = solved ? 'SOLVED' : 'AVAILABLE';
    return `
      <button class="case-card" data-case="${c.id}">
        <div class="case-card-top">
          <span class="case-num">CASE ${c.caseNumber}</span>
          <span class="status-pill ${status}">${label}</span>
        </div>
        <h3>${escapeHtml(c.title)}</h3>
        <div class="case-card-meta">
          <span class="diff-tag diff-${c.difficulty}">${c.difficulty}</span>
          <span>${c.evidence.length} Files</span>
          <span>${c.questions.length} Questions</span>
          <span>${fmtTime(CASE_TIME_SECONDS)}</span>
        </div>
      </button>
    `;
  }).join('');

  el.innerHTML = `
    <div class="wrap">
      <div class="eyebrow-tag">ACTIVE CASE ROSTER</div>
      <h1 style="margin:8px 0 4px">Select Your Case</h1>
      <p class="muted">Investigator ${escapeHtml(state.player.name)} — ${state.player.investigatorId}</p>
      <div class="case-grid">${cards}</div>
    </div>
  `;
  el.querySelectorAll('.case-card').forEach((btn) => {
    btn.addEventListener('click', () => beginCase(Number(btn.dataset.case)));
  });
}

// ============================================================
// Screen: Investigation dashboard
// ============================================================
function beginCase(caseId) {
  state.currentCaseId = caseId;
  state.qIndex = 0;
  state.score = 0;
  state.answers = [];
  state.startedAt = Date.now();
  renderDashboard();
  goto('dashboard');
  startTimer();
  playSound('open');
  window.addEventListener('beforeunload', beforeUnloadHandler);
}

function beforeUnloadHandler(e) {
  if (state.screen === 'dashboard') {
    e.preventDefault();
    e.returnValue = '';
  }
}

function startTimer() {
  clearInterval(state.timerHandle);
  state.timerHandle = setInterval(tickTimer, 1000);
  tickTimer();
}

function secondsLeft() {
  return clamp(CASE_TIME_SECONDS - Math.floor((Date.now() - state.startedAt) / 1000), 0, CASE_TIME_SECONDS);
}

function tickTimer() {
  const left = secondsLeft();
  const chip = document.getElementById('timerChip');
  if (chip) {
    chip.querySelector('.m-value').textContent = fmtTime(left);
    chip.classList.remove('warning', 'critical');
    if (left <= 60) chip.classList.add('critical');
    else if (left <= 120) chip.classList.add('warning');
    if (left === 60) playSound('warn');
  }
  if (left <= 0) {
    clearInterval(state.timerHandle);
    finishCase(true);
  }
}

function renderDashboard() {
  const c = getCase(state.currentCaseId);
  const el = document.getElementById('dashboard');
  el.innerHTML = `
    <div class="wrap">
      <div class="dash-topbar">
        <div class="dash-title">
          <span class="eyebrow-tag">CASE #${c.caseNumber}</span>
          <h1>${escapeHtml(c.title)}</h1>
          <span class="dash-status"><span class="status-dot"></span>INVESTIGATION ACTIVE</span>
        </div>
        <div class="dash-metrics">
          <div class="metric-chip timer" id="timerChip"><span class="m-label">TIMER</span><span class="m-value">05:00</span></div>
          <div class="metric-chip score"><span class="m-label">SCORE</span><span class="m-value" id="scoreChip">${state.score}</span></div>
        </div>
      </div>
      <div class="dash-grid">
        <aside class="dash-side">
          <div class="side-block">
            <h4>Case Info</h4>
            <p class="side-note">Difficulty: <span class="diff-tag diff-${c.difficulty}">${c.difficulty}</span></p>
            <p class="side-note">${c.evidence.length} evidence files · ${c.questions.length} questions</p>
          </div>
          <div class="side-block">
            <h4>System Status</h4>
            <p class="side-note"><span class="status-dot"></span>EVIDENCE SERVER — ONLINE</p>
            <p class="side-note"><span class="status-dot"></span>DATABASE — ONLINE</p>
            <p class="side-note"><span class="status-dot"></span>INVESTIGATION ENGINE — ONLINE</p>
          </div>
        </aside>

        <section>
          <div class="panel">
            <h2>Evidence Locker</h2>
            <p class="muted">Open each item for full forensic detail. Cross-reference on the board below.</p>
            <div class="evidence-grid" id="evidenceGrid"></div>
          </div>
          <div class="panel">
            <h2>Investigation Board</h2>
            <div id="boardContainer"></div>
          </div>
          <div class="panel">
            <h2 id="qHead"></h2>
            <div id="questionsArea"></div>
            <div id="resultArea" style="display:none"></div>
          </div>
        </section>

        <aside class="dash-side">
          <div class="side-block">
            <h4>Investigator</h4>
            <p class="side-note">${escapeHtml(state.player.name)}</p>
            <p class="side-note mono">${state.player.investigatorId}</p>
          </div>
          <div class="side-block">
            <h4>Progress</h4>
            <p class="side-note" id="progressLabel">Question 1 / ${c.questions.length}</p>
            <div class="progress-track"><div class="progress-fill" id="progressFill" style="width:0%"></div></div>
          </div>
        </aside>
      </div>
    </div>
  `;

  renderEvidenceGrid(c);
  renderInvestigationBoard(document.getElementById('boardContainer'), c);
  renderQuestion(c);
}

function renderEvidenceGrid(c) {
  const grid = document.getElementById('evidenceGrid');
  grid.innerHTML = c.evidence.map((e) => `
    <div class="evidence-card">
      <div class="evidence-card-head">
        <span class="evidence-id">${e.id}</span>
      </div>
      <div class="evidence-type">${escapeHtml(e.type)}</div>
      <div class="evidence-snippet">${escapeHtml(e.content)}</div>
      <button class="btn-secondary evidence-open-btn" data-ev="${e.id}">OPEN EVIDENCE</button>
    </div>
  `).join('');
  grid.querySelectorAll('.evidence-open-btn').forEach((btn) => {
    btn.addEventListener('click', () => openEvidenceModal(c, btn.dataset.ev));
  });
}

function openEvidenceModal(c, evId) {
  const e = c.evidence.find((x) => x.id === evId);
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="evidence-modal" role="dialog" aria-modal="true" aria-label="Evidence ${e.id}">
      <div class="evidence-modal-head">
        <div>
          <span class="evidence-id">EVIDENCE ${e.id}</span>
          <div class="evidence-type">${escapeHtml(e.type)}</div>
        </div>
        <button class="modal-close" id="modalClose" aria-label="Close evidence viewer">✕</button>
      </div>
      <div class="evidence-modal-body">
        <div class="evidence-content-box" id="evContent">${escapeHtml(e.content)}</div>
        <div class="metadata-grid">
          <div><span class="meta-label">EVIDENCE ID</span><span class="meta-value">${e.id}</span></div>
          <div><span class="meta-label">SOURCE</span><span class="meta-value">${escapeHtml(c.title)}</span></div>
          <div><span class="meta-label">CLASSIFICATION</span><span class="meta-value"><span class="classification-tag suspicious">SUSPICIOUS</span></span></div>
          <div><span class="meta-label">HASH</span><span class="meta-value mono">${fakeHash(e.id + e.content)}</span></div>
        </div>
        <div class="modal-actions">
          <button class="btn-secondary" id="copyEv">Copy text</button>
          <button class="btn-ghost" id="downloadEv">Download</button>
        </div>
        <p class="hash-note">Hash is a visual identifier for this demo, not a real cryptographic signature.</p>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);
  playSound('open');
  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) close(); });
  backdrop.querySelector('#modalClose').addEventListener('click', close);
  backdrop.querySelector('#copyEv').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(e.content); toast('Evidence text copied'); }
    catch (err) { toast('Copy not available'); }
  });
  backdrop.querySelector('#downloadEv').addEventListener('click', () => {
    const blob = new Blob([`EVIDENCE ${e.id} — ${e.type}\n\n${e.content}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `evidence_${e.id}.txt`; a.click();
    URL.revokeObjectURL(url);
  });
  document.addEventListener('keydown', function escHandler(ev) {
    if (ev.key === 'Escape') { close(); document.removeEventListener('keydown', escHandler); }
  });
}

// ============================================================
// Questions
// ============================================================
let questionLocked = false;

function renderQuestion(c) {
  const q = c.questions[state.qIndex];
  document.getElementById('qHead').textContent = `Investigation Task ${state.qIndex + 1}`;
  document.getElementById('progressLabel').textContent = `Question ${state.qIndex + 1} / ${c.questions.length}`;
  document.getElementById('progressFill').style.width = `${Math.round((state.qIndex / c.questions.length) * 100)}%`;
  questionLocked = false;
  const area = document.getElementById('questionsArea');
  area.innerHTML = `
    <div class="q-progress">TASK ${state.qIndex + 1} OF ${c.questions.length}</div>
    <div class="q-text">${escapeHtml(q.text)}</div>
    <div id="optionsList"></div>
    <p class="feedback-line" id="feedbackLine"></p>
  `;
  const list = document.getElementById('optionsList');
  list.innerHTML = q.options.map((opt, i) => `
    <button class="option-btn" data-i="${i}"><span class="opt-letter">${String.fromCharCode(65 + i)}.</span>${escapeHtml(opt)}</button>
  `).join('');
  list.querySelectorAll('.option-btn').forEach((btn) => {
    btn.addEventListener('click', () => answerQuestion(c, Number(btn.dataset.i)));
  });
}

function answerQuestion(c, i) {
  if (questionLocked) return;
  questionLocked = true;
  const q = c.questions[state.qIndex];
  const buttons = [...document.querySelectorAll('.option-btn')];
  buttons.forEach((b) => { b.disabled = true; });
  const ok = q.options[i] === q.correct;
  const feedback = document.getElementById('feedbackLine');
  if (ok) {
    buttons[i].classList.add('correct');
    state.score += POINTS_PER_CORRECT;
    document.getElementById('scoreChip').textContent = state.score;
    feedback.textContent = `ANALYSIS VERIFIED +${POINTS_PER_CORRECT}`;
    feedback.className = 'feedback-line correct';
    playSound('correct');
  } else {
    buttons[i].classList.add('wrong');
    feedback.textContent = 'ANALYSIS MISMATCH';
    feedback.className = 'feedback-line wrong';
    playSound('wrong');
  }
  state.answers.push(ok);
  setTimeout(() => {
    state.qIndex++;
    if (state.qIndex < c.questions.length) renderQuestion(c);
    else finishCase(false);
  }, 650);
}

// ============================================================
// Completion / scoring
// ============================================================
async function finishCase(timedOut) {
  clearInterval(state.timerHandle);
  window.removeEventListener('beforeunload', beforeUnloadHandler);
  const c = getCase(state.currentCaseId);
  const elapsed = clamp(Math.floor((Date.now() - state.startedAt) / 1000), 0, CASE_TIME_SECONDS);
  const correctCount = state.answers.filter(Boolean).length;
  const baseScore = correctCount * POINTS_PER_CORRECT;
  const timeBonus = Math.max(0, Math.floor((CASE_TIME_SECONDS - elapsed) / 15));
  const finalScore = clamp(baseScore + timeBonus, 0, MAX_SCORE);
  state.score = finalScore;
  const accuracy = state.answers.length ? Math.round((correctCount / state.answers.length) * 100) : 0;

  state.caseStatuses[c.id] = 'solved';
  saveCaseStatuses();

  const result = {
    investigatorId: state.player.investigatorId,
    name: state.player.name,
    caseId: c.id,
    score: finalScore,
    accuracy,
    time: elapsed,
  };
  await StorageService.saveResult(result);
  state.lastResult = result;
  playSound('solved');

  const allResults = await StorageService.getResults();
  const sorted = [...allResults].sort((a, b) => b.score - a.score || a.time - b.time);
  const myRank = sorted.findIndex((r) => r.investigatorId === result.investigatorId && r.score === result.score && r.time === result.time) + 1;

  document.getElementById('questionsArea').innerHTML = '';
  const resultArea = document.getElementById('resultArea');
  resultArea.style.display = 'block';
  resultArea.innerHTML = `
    <div class="completion-wrap">
      <div class="completion-frame">
        <div class="case-solved-tag">${timedOut ? 'TIME EXPIRED — CASE SUBMITTED' : 'CASE SOLVED'}</div>
        <h1>Investigation Complete</h1>
        <div class="score-breakdown">
          <div><span>CORRECT ANSWERS</span><span>${baseScore}</span></div>
          <div><span>TIME BONUS</span><span>+${timeBonus}</span></div>
          <div class="total"><span>FINAL SCORE</span><span>${finalScore}</span></div>
        </div>
        <div class="completion-grid">
          <div class="c-stat"><span class="c-num">${accuracy}%</span><span class="c-lbl">Accuracy</span></div>
          <div class="c-stat"><span class="c-num">${fmtTime(elapsed)}</span><span class="c-lbl">Time</span></div>
          <div class="c-stat"><span class="c-num">#${myRank || '—'}</span><span class="c-lbl">Rank</span></div>
        </div>
        <div class="report-box">
          <h3>CONFIDENTIAL INVESTIGATION REPORT</h3>
          <p>${escapeHtml(c.investigationNote)}</p>
        </div>
        <div class="hero-actions" style="margin-top:24px">
          <button class="btn-primary" id="toLeaderboard">VIEW LEADERBOARD</button>
          <button class="btn-secondary" id="toMoreCases">MORE CASES</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('toLeaderboard').addEventListener('click', () => { renderLeaderboardScreen(); goto('leaderboard'); });
  document.getElementById('toMoreCases').addEventListener('click', () => { renderCaseSelect(); goto('caseSelect'); });
}

// ============================================================
// Leaderboard
// ============================================================
async function renderLeaderboardScreen() {
  const el = document.getElementById('leaderboard');
  const results = await StorageService.getResults();
  const sorted = [...results].sort((a, b) => b.score - a.score || a.time - b.time);
  const liveInvestigators = new Set(results.map((r) => r.investigatorId)).size;
  const avgScore = results.length ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length) : 0;

  const rows = sorted.slice(0, 100).map((r, i) => {
    const c = getCase(r.caseId);
    const cls = i === 0 ? 'top1' : i === 1 ? 'top2' : i === 2 ? 'top3' : '';
    return `<tr class="${cls}">
      <td class="rank-badge">#${i + 1}</td>
      <td>${escapeHtml(r.name)}</td>
      <td>#${c ? c.caseNumber : r.caseId}</td>
      <td><b>${r.score}</b></td>
      <td>${fmtTime(r.time)}</td>
      <td>SOLVED</td>
    </tr>`;
  }).join('');

  el.innerHTML = `
    <div class="wrap">
      <div class="eyebrow-tag">CASE CLOSED</div>
      <h1 style="margin:8px 0 18px">Investigator Leaderboard</h1>
      <div class="lb-stats">
        <div class="lb-stat"><b>${liveInvestigators}</b>LIVE INVESTIGATORS</div>
        <div class="lb-stat"><b>${results.length}</b>CASES SOLVED</div>
        <div class="lb-stat"><b>${avgScore}</b>AVERAGE SCORE</div>
      </div>
      <div class="panel">
        <div style="overflow-x:auto">
          <table class="lb-table">
            <thead><tr><th>Rank</th><th>Investigator</th><th>Case</th><th>Score</th><th>Time</th><th>Status</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="6" class="muted">No scores yet.</td></tr>'}</tbody>
          </table>
        </div>
        <button class="btn-secondary" id="lbNewInvestigation" style="margin-top:18px">← NEW INVESTIGATION</button>
      </div>
    </div>
  `;
  el.querySelector('#lbNewInvestigation').addEventListener('click', () => { renderLanding(); goto('landing'); });
}

// ============================================================
// Admin
// ============================================================
function renderAdminScreen() {
  const el = document.getElementById('admin');
  el.innerHTML = `<div class="wrap"><div id="adminMount"></div></div>`;
  renderAdminPanel(document.getElementById('adminMount'));
}

// ============================================================
// Sound toggle + topbar
// ============================================================
function initTopbar() {
  document.getElementById('soundToggle').addEventListener('click', (e) => {
    state.soundOn = !state.soundOn;
    e.currentTarget.textContent = state.soundOn ? '🔊' : '🔈';
    e.currentTarget.setAttribute('aria-label', state.soundOn ? 'Sound on' : 'Sound off');
    toast(state.soundOn ? 'Sound on' : 'Sound off');
  });
  if (!EVENT_MODE) {
    document.getElementById('adminNavBtn').addEventListener('click', () => { renderAdminScreen(); goto('admin'); });
  } else {
    document.getElementById('adminNavBtn').style.display = 'none';
  }
  document.getElementById('homeNavBtn').addEventListener('click', () => { renderLanding(); goto('landing'); });
}

// ============================================================
// Easter egg: click status dot 5x, or type "sudo"
// ============================================================
function initEasterEgg() {
  let typed = '';
  window.addEventListener('keydown', (e) => {
    if (e.key.length === 1) {
      typed = (typed + e.key).slice(-4);
      if (typed.toLowerCase() === 'sudo') showEasterEgg();
    }
  });
  let clicks = 0;
  const dot = document.querySelector('.topbar .status-dot');
  if (dot) {
    dot.parentElement.addEventListener('click', () => {
      clicks++;
      if (clicks >= 5) { clicks = 0; showEasterEgg(); }
    });
  }
}

function showEasterEgg() {
  const box = document.createElement('div');
  box.className = 'egg-terminal';
  box.innerHTML = `<div class="egg-box">
    <p>&gt; SYSTEM ACCESS GRANTED</p>
    <p>&gt; JUST KIDDING.</p>
    <p>&gt; KEEP INVESTIGATING.</p>
  </div>`;
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2200);
  box.addEventListener('click', () => box.remove());
}

// ============================================================
// Boot
// ============================================================
function boot() {
  loadCaseStatuses();
  renderLanding();
  renderRegister();
  initTopbar();
  initEasterEgg();
  goto('landing');
}

boot();
