import {
  CCNA_DOMAINS,
  DIFFICULTY_LEVELS,
  CCNA_RESOURCES,
  CCNA_QUESTIONS,
  CCNA_FLASHCARDS
} from '../data/questions.js';
import { renderLabWorkspace, CCNA_LABS } from './lab-sim.js';

const STORAGE_KEY = 'ccna_workbench_v1';

/* =========================================================
 * State & Persistence
 * ========================================================= */
function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      flagged: Array.isArray(parsed.flagged) ? parsed.flagged : [],
      subnetStreak: Number.isFinite(parsed.subnetStreak) ? parsed.subnetStreak : 0,
      subnetBest: Number.isFinite(parsed.subnetBest) ? parsed.subnetBest : 0,
      subnetSolved: Number.isFinite(parsed.subnetSolved) ? parsed.subnetSolved : 0,
      flashcardsMastered: Array.isArray(parsed.flashcardsMastered) ? parsed.flashcardsMastered : []
    };
  } catch {
    return defaultProgress();
  }
}

function defaultProgress() {
  return {
    answers: {},
    flagged: [],
    subnetStreak: 0,
    subnetBest: 0,
    subnetSolved: 0,
    flashcardsMastered: []
  };
}

const progress = loadSavedState();

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* Storage quota or private mode; keep running in memory */
  }
}

const appState = {
  view: 'overview',
  practice: {
    domain: 'all',
    level: 'all',
    queue: 'all',
    order: CCNA_QUESTIONS.map((q) => q.id),
    index: 0,
    draftSelection: []
  },
  exam: {
    status: 'setup', // 'setup' | 'running' | 'report'
    length: 20,
    questions: [],
    index: 0,
    responses: {}, // { qId: number[] }
    flagged: new Set(),
    secondsLeft: 0,
    timerId: null
  },
  subnet: {
    level: 'basic',
    current: null,
    checked: false,
    lastCorrect: false,
    userInput: ''
  },
  flashcards: {
    domain: 'all',
    deck: CCNA_FLASHCARDS.map((c) => c.id),
    revealed: false,
    sessionReviewed: 0
  }
};

/* =========================================================
 * Helpers
 * ========================================================= */
const domainMap = Object.fromEntries(CCNA_DOMAINS.map((d) => [d.id, d]));
const questionMap = Object.fromEntries(CCNA_QUESTIONS.map((q) => [q.id, q]));
const flashcardMap = Object.fromEntries(CCNA_FLASHCARDS.map((c) => [c.id, c]));

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatLevel(level) {
  if (level === 'basic') return 'Basic';
  if (level === 'intermediate') return 'Intermediate';
  if (level === 'advanced') return 'Advanced';
  return level;
}

function arraysEqualSorted(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.every((val, idx) => val === sb[idx]);
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function syncUrlState() {
  const params = new URLSearchParams();
  params.set('view', appState.view);
  if (appState.view === 'practice') {
    if (appState.practice.domain !== 'all') params.set('domain', appState.practice.domain);
    if (appState.practice.level !== 'all') params.set('level', appState.practice.level);
    if (appState.practice.queue !== 'all') params.set('queue', appState.practice.queue);
  }
  const nextUrl = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, '', nextUrl);
}

function readUrlState() {
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');
  const validViews = ['overview', 'practice', 'lab', 'exam', 'subnet', 'flashcards', 'resources'];
  if (view && validViews.includes(view)) {
    appState.view = view;
  }
  const domain = params.get('domain');
  if (domain && (domain === 'all' || domainMap[domain])) {
    appState.practice.domain = domain;
  }
  const level = params.get('level');
  if (level && ['all', 'basic', 'intermediate', 'advanced'].includes(level)) {
    appState.practice.level = level;
  }
  const queue = params.get('queue');
  if (queue && ['all', 'cli', 'missed', 'flagged'].includes(queue)) {
    appState.practice.queue = queue;
  }
}

/* =========================================================
 * Navigation & View Switching
 * ========================================================= */
function switchView(viewId) {
  appState.view = viewId;
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    const active = tab.dataset.view === viewId;
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.hidden = panel.id !== `view-${viewId}`;
  });
  syncUrlState();

  if (viewId === 'overview') renderOverview();
  if (viewId === 'practice') renderPractice();
  if (viewId === 'lab') renderLabWorkspace(document.getElementById('lab-workspace-root'));
  if (viewId === 'exam') renderExam();
  if (viewId === 'subnet') renderSubnetLab();
  if (viewId === 'flashcards') renderFlashcards();
  if (viewId === 'resources') renderResources();
}

function updateTopbarMetrics() {
  const entries = Object.values(progress.answers);
  const attempted = entries.length;
  const correct = entries.filter((e) => e.correct).length;
  const pct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

  const accEl = document.getElementById('topbar-accuracy');
  if (accEl) accEl.textContent = `${pct}%`;

  const pracCount = document.getElementById('nav-count-practice');
  if (pracCount) pracCount.textContent = String(CCNA_QUESTIONS.length);

  const labCount = document.getElementById('nav-count-labs');
  if (labCount) labCount.textContent = String(CCNA_LABS.length);

  const fcCount = document.getElementById('nav-count-flashcards');
  if (fcCount) fcCount.textContent = String(CCNA_FLASHCARDS.length);
}

/* =========================================================
 * VIEW 1: STUDY MAP (OVERVIEW)
 * ========================================================= */
function renderOverview() {
  updateTopbarMetrics();

  const totalQ = CCNA_QUESTIONS.length;
  const entries = Object.entries(progress.answers);
  const attempted = entries.length;
  const correct = entries.filter(([, a]) => a.correct).length;
  const missed = entries.filter(([, a]) => !a.correct).length;
  const accPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

  document.getElementById('stat-mastered').textContent = `${correct}/${totalQ}`;
  document.getElementById('stat-attempted-sub').textContent = `${attempted} attempted across 6 domains`;
  document.getElementById('stat-accuracy').textContent = `${accPct}%`;
  document.getElementById('stat-subnet-streak').textContent = String(progress.subnetStreak);
  document.getElementById('stat-subnet-total').textContent = `${progress.subnetSolved} drills solved (best ${progress.subnetBest})`;
  document.getElementById('stat-flagged').textContent = String(progress.flagged.length);
  document.getElementById('missed-count-btn').textContent = String(missed);

  const missedBtn = document.getElementById('btn-drill-missed');
  if (missedBtn) missedBtn.disabled = missed === 0;

  /* Progression Cards: Basic -> Intermediate -> Advanced */
  const progGrid = document.getElementById('progression-grid');
  progGrid.innerHTML = DIFFICULTY_LEVELS.map((tier, idx) => {
    const qs = CCNA_QUESTIONS.filter((q) => q.level === tier.id);
    const done = qs.filter((q) => progress.answers[q.id]?.correct).length;
    const pct = qs.length ? Math.round((done / qs.length) * 100) : 0;
    return `
      <article class="cut progression-step">
        <div>
          <div class="progression-step__num">Tier 0${idx + 1} (${qs.length} questions)</div>
          <h3 class="progression-step__title">${escapeHtml(tier.label)}</h3>
          <p class="progression-step__desc">${escapeHtml(tier.description)}</p>
        </div>
        <div class="progression-step__foot">
          <span class="num-mono">${done}/${qs.length} mastered (${pct}%)</span>
          <button type="button" class="key key--quiet" data-jump-level="${tier.id}">Drill ${escapeHtml(tier.label.toLowerCase())}</button>
        </div>
      </article>
    `;
  }).join('');

  progGrid.querySelectorAll('[data-jump-level]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.practice.domain = 'all';
      appState.practice.level = btn.dataset.jumpLevel;
      appState.practice.queue = 'all';
      appState.practice.index = 0;
      appState.practice.draftSelection = [];
      syncPracticeControls();
      switchView('practice');
    });
  });

  /* Domain Ledger Table */
  const tbody = document.getElementById('domain-ledger-body');
  tbody.innerHTML = CCNA_DOMAINS.map((dom) => {
    const qs = CCNA_QUESTIONS.filter((q) => q.domain === dom.id);
    const att = qs.filter((q) => progress.answers[q.id]);
    const cor = att.filter((q) => progress.answers[q.id].correct).length;
    const pct = att.length > 0 ? Math.round((cor / att.length) * 100) : null;

    let statusHtml = '<span class="status-text status-text--muted">Not started</span>';
    if (pct !== null) {
      if (att.length === qs.length && pct >= 82.5) {
        statusHtml = '<span class="status-text status-text--pass">Exam ready</span>';
      } else if (pct < 70) {
        statusHtml = '<span class="status-text status-text--fail">Needs focus</span>';
      } else {
        statusHtml = '<span class="status-text status-text--warn">In progress</span>';
      }
    }

    const basicN = qs.filter((q) => q.level === 'basic').length;
    const intermN = qs.filter((q) => q.level === 'intermediate').length;
    const advN = qs.filter((q) => q.level === 'advanced').length;

    return `
      <tr>
        <td>
          <div class="domain-name">${escapeHtml(dom.name)}</div>
          <div class="domain-summary">${escapeHtml(dom.summary)}</div>
        </td>
        <td data-label="Weight"><span class="num-mono">${dom.weight}%</span></td>
        <td data-label="Completed"><span class="num-mono">${att.length}/${qs.length}</span></td>
        <td data-label="Accuracy"><span class="num-mono">${pct === null ? '—' : `${pct}%`}</span></td>
        <td data-label="Status">${statusHtml}</td>
        <td data-label="Drill by tier">
          <div class="tier-actions">
            <button type="button" class="tier-btn" data-drill-domain="${dom.id}" data-drill-level="basic">Basic (${basicN})</button>
            <button type="button" class="tier-btn" data-drill-domain="${dom.id}" data-drill-level="intermediate">Interm (${intermN})</button>
            <button type="button" class="tier-btn" data-drill-domain="${dom.id}" data-drill-level="advanced">Adv (${advN})</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('[data-drill-domain]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.practice.domain = btn.dataset.drillDomain;
      appState.practice.level = btn.dataset.drillLevel;
      appState.practice.queue = 'all';
      appState.practice.index = 0;
      appState.practice.draftSelection = [];
      syncPracticeControls();
      switchView('practice');
    });
  });
}

/* =========================================================
 * VIEW 2: PRACTICE QUIZ WORKBENCH
 * ========================================================= */
function getFilteredPracticeQuestions() {
  const { domain, level, queue, order } = appState.practice;
  return order
    .map((id) => questionMap[id])
    .filter(Boolean)
    .filter((q) => (domain === 'all' ? true : q.domain === domain))
    .filter((q) => (level === 'all' ? true : q.level === level))
    .filter((q) => {
      if (queue === 'cli') return Boolean(q.cli || q.iosCommand || q.source === 'Cisco Packet Tracer');
      if (queue === 'missed') return Boolean(progress.answers[q.id] && !progress.answers[q.id].correct);
      if (queue === 'flagged') return progress.flagged.includes(q.id);
      return true;
    });
}

function syncPracticeControls() {
  const domainSel = document.getElementById('filter-domain');
  if (domainSel) domainSel.value = appState.practice.domain;

  document.querySelectorAll('#filter-level-tray .tray__btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.level === appState.practice.level ? 'true' : 'false');
  });

  document.querySelectorAll('#filter-queue-tray .tray__btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.queue === appState.practice.queue ? 'true' : 'false');
  });
}

function renderPractice() {
  syncPracticeControls();
  updateTopbarMetrics();

  const list = getFilteredPracticeQuestions();
  const stage = document.getElementById('practice-stage');
  const rail = document.getElementById('practice-rail');

  if (list.length === 0) {
    let emptyTitle = 'No questions match these filters';
    let emptyDesc = 'Reset your domain, tier, or queue filter to return to the full 60-question CCNA 200-301 bank.';
    if (appState.practice.queue === 'missed') {
      emptyTitle = 'Your missed queue is clear';
      emptyDesc = 'Any question you answer incorrectly during practice will automatically collect here for targeted review.';
    } else if (appState.practice.queue === 'flagged') {
      emptyTitle = 'No flagged questions yet';
      emptyDesc = 'Press F or use the Flag button on any tricky IOS output or routing question to bookmark it here.';
    }
    stage.innerHTML = `
      <div class="empty-state">
        <h2 class="empty-state__title">${escapeHtml(emptyTitle)}</h2>
        <p class="empty-state__desc">${escapeHtml(emptyDesc)}</p>
        <button type="button" class="key key--primary" id="btn-clear-practice-filters">Show all questions</button>
      </div>
    `;
    rail.innerHTML = `
      <h2 class="quiz-rail__title">Question navigator</h2>
      <p class="quiz-rail__meta">0 questions in current view.</p>
    `;
    document.getElementById('btn-clear-practice-filters')?.addEventListener('click', () => {
      appState.practice.domain = 'all';
      appState.practice.level = 'all';
      appState.practice.queue = 'all';
      appState.practice.index = 0;
      appState.practice.draftSelection = [];
      renderPractice();
    });
    return;
  }

  if (appState.practice.index >= list.length) {
    appState.practice.index = 0;
  }

  const q = list[appState.practice.index];
  const saved = progress.answers[q.id] || null;
  const isFlagged = progress.flagged.includes(q.id);
  const selected = saved ? saved.selected : appState.practice.draftSelection;
  const dom = domainMap[q.domain];

  const cliHtml = q.cli
    ? `
      <div class="graphite-cli">
        <div class="graphite-cli__head">
          <span>Cisco IOS / Packet Tracer output</span>
          <span class="num-mono">${escapeHtml(q.id)}</span>
        </div>
        <pre class="graphite-cli__body">${escapeHtml(q.cli)}</pre>
      </div>
    `
    : '';

  const optionsHtml = q.options
    .map((opt, i) => {
      const isPicked = selected.includes(i);
      const isRight = q.answer.includes(i);
      let cls = 'option-btn';
      let stateText = '';

      if (saved) {
        if (isRight) {
          cls += ' is-correct';
          stateText = isPicked ? 'Correct' : 'Expected';
        } else if (isPicked && !isRight) {
          cls += ' is-wrong';
          stateText = 'Incorrect';
        }
      } else if (isPicked) {
        cls += ' is-selected';
      }

      return `
        <button type="button" class="${cls}" data-opt-index="${i}" ${saved ? 'disabled' : ''} aria-pressed="${isPicked ? 'true' : 'false'}">
          <span class="option-btn__key">${i + 1}</span>
          <span class="option-btn__text">${escapeHtml(opt)}</span>
          <span class="option-btn__state">${stateText}</span>
        </button>
      `;
    })
    .join('');

  const explanationHtml = saved
    ? `
      <div class="explanation-box ${saved.correct ? 'explanation-box--pass' : 'explanation-box--fail'}" role="status" aria-live="polite">
        <div class="explanation-box__head">${saved.correct ? 'Correct answer' : 'Incorrect — review rationale'}</div>
        <p class="explanation-box__body">${escapeHtml(q.explanation)}</p>
        <div class="explanation-box__meta">
          <span>Study reference: <strong>${escapeHtml(q.source)}</strong> (${escapeHtml(q.studyRef)})</span>
          ${q.iosCommand ? `<span class="ios-snippet">IOS: ${escapeHtml(q.iosCommand)}</span>` : ''}
        </div>
      </div>
    `
    : '';

  stage.innerHTML = `
    <div class="quiz-meta">
      <div class="quiz-meta__tags">
        <span>${escapeHtml(dom.name)}</span>
        <span class="meta-sep">/</span>
        <span>${escapeHtml(formatLevel(q.level))}</span>
        <span class="meta-sep">/</span>
        <span>${escapeHtml(q.source)}</span>
      </div>
      <div class="quiz-id">Question ${appState.practice.index + 1} of ${list.length} (${escapeHtml(q.id)})</div>
    </div>

    <h2 class="quiz-prompt">${escapeHtml(q.prompt)}</h2>
    ${q.type === 'multi' ? '<p class="quiz-instruction">Select two answers, then check your response.</p>' : ''}
    ${cliHtml}

    <div class="options-list" role="group" aria-label="Answer choices">
      ${optionsHtml}
    </div>

    <div class="quiz-controls">
      <div class="quiz-controls__left">
        <button type="button" class="key key--quiet" id="btn-prev-q" ${appState.practice.index === 0 ? 'disabled' : ''}>Previous</button>
        <button type="button" class="key key--quiet" id="btn-flag-q" aria-pressed="${isFlagged ? 'true' : 'false'}">
          ${isFlagged ? 'Flagged' : 'Flag'} <span class="kbd-hint">F</span>
        </button>
        ${saved ? '<button type="button" class="key key--quiet" id="btn-retry-q">Retry question</button>' : ''}
      </div>
      <div class="quiz-controls__right">
        ${
          !saved
            ? `<button type="button" class="key key--primary" id="btn-check-q" ${selected.length === 0 ? 'disabled' : ''}>Check answer <span class="kbd-hint">Enter</span></button>`
            : `<button type="button" class="key key--primary" id="btn-next-q" ${appState.practice.index >= list.length - 1 ? 'disabled' : ''}>Next question <span class="kbd-hint">Enter</span></button>`
        }
      </div>
    </div>

    ${explanationHtml}
  `;

  /* Bind option clicks */
  stage.querySelectorAll('[data-opt-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (progress.answers[q.id]) return;
      const idx = Number(btn.dataset.optIndex);
      togglePracticeOption(q, idx);
    });
  });

  document.getElementById('btn-check-q')?.addEventListener('click', () => submitPracticeAnswer(q));
  document.getElementById('btn-next-q')?.addEventListener('click', () => {
    if (appState.practice.index < list.length - 1) {
      appState.practice.index += 1;
      appState.practice.draftSelection = [];
      renderPractice();
    }
  });
  document.getElementById('btn-prev-q')?.addEventListener('click', () => {
    if (appState.practice.index > 0) {
      appState.practice.index -= 1;
      appState.practice.draftSelection = [];
      renderPractice();
    }
  });
  document.getElementById('btn-flag-q')?.addEventListener('click', () => {
    toggleFlag(q.id);
    renderPractice();
  });
  document.getElementById('btn-retry-q')?.addEventListener('click', () => {
    delete progress.answers[q.id];
    appState.practice.draftSelection = [];
    saveProgress();
    renderPractice();
  });

  /* Render Side Rail Navigator */
  const solvedInList = list.filter((item) => progress.answers[item.id]?.correct).length;
  rail.innerHTML = `
    <h2 class="quiz-rail__title">Question navigator</h2>
    <p class="quiz-rail__meta">${solvedInList} of ${list.length} mastered in this queue</p>
    <div class="q-grid">
      ${list
        .map((item, idx) => {
          const ans = progress.answers[item.id];
          const flagged = progress.flagged.includes(item.id);
          let cls = 'q-cell';
          if (idx === appState.practice.index) cls += ' is-current';
          else if (ans?.correct) cls += ' is-pass';
          else if (ans && !ans.correct) cls += ' is-fail';
          if (flagged) cls += ' is-flagged';
          return `<button type="button" class="${cls}" data-nav-idx="${idx}" aria-label="Go to question ${idx + 1}">${idx + 1}</button>`;
        })
        .join('')}
    </div>
    <div class="rail-legend">
      <span>Keys 1 to 4 select options</span>
      <span>Enter checks answer or advances</span>
      <span>F toggles review flag</span>
    </div>
  `;

  rail.querySelectorAll('[data-nav-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.practice.index = Number(btn.dataset.navIdx);
      appState.practice.draftSelection = [];
      renderPractice();
    });
  });
}

function togglePracticeOption(q, idx) {
  if (q.type === 'multi') {
    const exists = appState.practice.draftSelection.includes(idx);
    if (exists) {
      appState.practice.draftSelection = appState.practice.draftSelection.filter((v) => v !== idx);
    } else if (appState.practice.draftSelection.length < q.answer.length) {
      appState.practice.draftSelection = [...appState.practice.draftSelection, idx];
    } else {
      appState.practice.draftSelection = [...appState.practice.draftSelection.slice(1), idx];
    }
  } else {
    appState.practice.draftSelection = [idx];
  }
  renderPractice();
}

function submitPracticeAnswer(q) {
  if (appState.practice.draftSelection.length === 0) return;
  const correct = arraysEqualSorted(appState.practice.draftSelection, q.answer);
  progress.answers[q.id] = {
    selected: [...appState.practice.draftSelection],
    correct
  };
  saveProgress();
  renderPractice();
}

function toggleFlag(qId) {
  if (progress.flagged.includes(qId)) {
    progress.flagged = progress.flagged.filter((id) => id !== qId);
  } else {
    progress.flagged = [...progress.flagged, qId];
  }
  saveProgress();
}

/* =========================================================
 * VIEW 3: TIMED EXAM SIMULATION (BOSON EXSIM STYLE)
 * ========================================================= */
function buildWeightedExam(count) {
  if (count >= CCNA_QUESTIONS.length) {
    return shuffleArray(CCNA_QUESTIONS);
  }
  const picked = [];
  const usedIds = new Set();

  CCNA_DOMAINS.forEach((dom) => {
    const target = Math.max(1, Math.round((dom.weight / 100) * count));
    const pool = shuffleArray(CCNA_QUESTIONS.filter((q) => q.domain === dom.id));
    for (let i = 0; i < Math.min(target, pool.length); i++) {
      if (picked.length < count) {
        picked.push(pool[i]);
        usedIds.add(pool[i].id);
      }
    }
  });

  const remaining = shuffleArray(CCNA_QUESTIONS.filter((q) => !usedIds.has(q.id)));
  while (picked.length < count && remaining.length > 0) {
    picked.push(remaining.pop());
  }

  return shuffleArray(picked);
}

function startExam(length) {
  stopExamTimer();
  const questions = buildWeightedExam(length);
  const minutes = length === 20 ? 30 : length === 40 ? 60 : length === 60 ? 90 : 120;
  appState.exam = {
    status: 'running',
    length: questions.length,
    questions,
    index: 0,
    responses: {},
    flagged: new Set(),
    secondsLeft: minutes * 60,
    timerId: null
  };
  appState.exam.timerId = window.setInterval(() => {
    appState.exam.secondsLeft -= 1;
    updateExamTimerDisplay();
    if (appState.exam.secondsLeft <= 0) {
      gradeExam();
    }
  }, 1000);
  renderExam();
}

function stopExamTimer() {
  if (appState.exam.timerId) {
    window.clearInterval(appState.exam.timerId);
    appState.exam.timerId = null;
  }
}

function formatClock(totalSeconds) {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function updateExamTimerDisplay() {
  const el = document.getElementById('exam-clock');
  if (!el) return;
  el.textContent = formatClock(appState.exam.secondsLeft);
  el.classList.toggle('exam-timer--warn', appState.exam.secondsLeft <= 300);
}

function gradeExam() {
  stopExamTimer();
  appState.exam.status = 'report';

  /* Also feed exam answers into persistent mastery progress */
  appState.exam.questions.forEach((q) => {
    const sel = appState.exam.responses[q.id] || [];
    if (sel.length > 0) {
      const correct = arraysEqualSorted(sel, q.answer);
      progress.answers[q.id] = { selected: [...sel], correct };
    }
  });
  saveProgress();
  updateTopbarMetrics();
  renderExam();
}

function renderExam() {
  const headerActions = document.getElementById('exam-header-actions');
  const container = document.getElementById('exam-container');

  if (appState.exam.status === 'setup') {
    headerActions.innerHTML = '';
    container.innerHTML = `
      <div class="cut exam-setup">
        <h2 class="section-block__title">Configure your CCNA 200-301 simulation</h2>
        <p class="view-header__desc">Questions are drawn proportionally to the official Cisco 200-301 exam blueprint (20% Fundamentals, 20% Access, 25% IP Connectivity, 10% IP Services, 15% Security, 10% Automation).</p>
        <div class="exam-setup__grid">
          <div class="exam-option">
            <div class="progression-step__num">Quick mock (30 min)</div>
            <h3 class="progression-step__title">20 questions</h3>
            <p class="progression-step__desc">Fast timed pacing drill across all 6 domains with Boson-style score report.</p>
            <div class="exam-option__action">
              <button type="button" class="key key--quiet" data-start-exam="20">Start 20-question exam</button>
            </div>
          </div>
          <div class="exam-option">
            <div class="progression-step__num">Standard mock (60 min)</div>
            <h3 class="progression-step__title">40 questions</h3>
            <p class="progression-step__desc">Realistic exam endurance session covering basic through advanced CLI items.</p>
            <div class="exam-option__action">
              <button type="button" class="key key--primary" data-start-exam="40">Start 40-question exam</button>
            </div>
          </div>
        </div>
        <div class="view-header__actions">
          <button type="button" class="key key--quiet" data-start-exam="60">Run 60-question half-exam (90 min)</button>
          <button type="button" class="key key--quiet" data-start-exam="100">Full 100-question CCNA exam (120 min)</button>
        </div>
      </div>
    `;
    container.querySelectorAll('[data-start-exam]').forEach((btn) => {
      btn.addEventListener('click', () => startExam(Number(btn.dataset.startExam)));
    });
    return;
  }

  if (appState.exam.status === 'running') {
    const q = appState.exam.questions[appState.exam.index];
    const sel = appState.exam.responses[q.id] || [];
    const answeredCount = Object.values(appState.exam.responses).filter((v) => v.length > 0).length;
    const isFlagged = appState.exam.flagged.has(q.id);

    headerActions.innerHTML = `
      <span class="exam-timer ${appState.exam.secondsLeft <= 300 ? 'exam-timer--warn' : ''}" id="exam-clock" aria-live="off">${formatClock(appState.exam.secondsLeft)}</span>
      <button type="button" class="key key--primary" id="btn-grade-exam">Grade exam (${answeredCount}/${appState.exam.questions.length})</button>
    `;
    document.getElementById('btn-grade-exam').addEventListener('click', () => {
      if (answeredCount < appState.exam.questions.length) {
        const ok = window.confirm(`You have answered ${answeredCount} of ${appState.exam.questions.length} questions. Submit and grade now?`);
        if (!ok) return;
      }
      gradeExam();
    });

    const cliHtml = q.cli
      ? `
        <div class="graphite-cli">
          <div class="graphite-cli__head">
            <span>Cisco IOS / Packet Tracer output</span>
            <span class="num-mono">Item ${appState.exam.index + 1}</span>
          </div>
          <pre class="graphite-cli__body">${escapeHtml(q.cli)}</pre>
        </div>
      `
      : '';

    container.innerHTML = `
      <div class="quiz-layout">
        <div class="cut quiz-stage">
          <div class="quiz-meta">
            <div class="quiz-meta__tags">
              <span>${escapeHtml(domainMap[q.domain].name)}</span>
              <span class="meta-sep">/</span>
              <span>${escapeHtml(formatLevel(q.level))}</span>
            </div>
            <div class="quiz-id">Question ${appState.exam.index + 1} of ${appState.exam.questions.length}</div>
          </div>

          <h2 class="quiz-prompt">${escapeHtml(q.prompt)}</h2>
          ${q.type === 'multi' ? '<p class="quiz-instruction">Choose two answers.</p>' : ''}
          ${cliHtml}

          <div class="options-list">
            ${q.options
              .map((opt, i) => {
                const picked = sel.includes(i);
                return `
                  <button type="button" class="option-btn ${picked ? 'is-selected' : ''}" data-exam-opt="${i}" aria-pressed="${picked ? 'true' : 'false'}">
                    <span class="option-btn__key">${i + 1}</span>
                    <span class="option-btn__text">${escapeHtml(opt)}</span>
                    <span class="option-btn__state">${picked ? 'Selected' : ''}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div class="quiz-controls">
            <div class="quiz-controls__left">
              <button type="button" class="key key--quiet" id="btn-exam-prev" ${appState.exam.index === 0 ? 'disabled' : ''}>Previous</button>
              <button type="button" class="key key--quiet" id="btn-exam-flag" aria-pressed="${isFlagged ? 'true' : 'false'}">${isFlagged ? 'Unflag' : 'Flag for review'}</button>
            </div>
            <div class="quiz-controls__right">
              <button type="button" class="key key--primary" id="btn-exam-next" ${appState.exam.index >= appState.exam.questions.length - 1 ? 'disabled' : ''}>Next</button>
            </div>
          </div>
        </div>

        <aside class="cut quiz-rail">
          <h2 class="quiz-rail__title">Exam navigator</h2>
          <p class="quiz-rail__meta">${answeredCount} of ${appState.exam.questions.length} answered</p>
          <div class="q-grid">
            ${appState.exam.questions
              .map((item, idx) => {
                const hasAns = (appState.exam.responses[item.id] || []).length > 0;
                const flg = appState.exam.flagged.has(item.id);
                let cls = 'q-cell';
                if (idx === appState.exam.index) cls += ' is-current';
                else if (hasAns) cls += ' is-pass';
                if (flg) cls += ' is-flagged';
                return `<button type="button" class="${cls}" data-exam-nav="${idx}">${idx + 1}</button>`;
              })
              .join('')}
          </div>
        </aside>
      </div>
    `;

    container.querySelectorAll('[data-exam-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.examOpt);
        const cur = appState.exam.responses[q.id] || [];
        if (q.type === 'multi') {
          if (cur.includes(idx)) {
            appState.exam.responses[q.id] = cur.filter((v) => v !== idx);
          } else if (cur.length < q.answer.length) {
            appState.exam.responses[q.id] = [...cur, idx];
          } else {
            appState.exam.responses[q.id] = [...cur.slice(1), idx];
          }
        } else {
          appState.exam.responses[q.id] = [idx];
        }
        renderExam();
      });
    });

    document.getElementById('btn-exam-prev')?.addEventListener('click', () => {
      appState.exam.index = Math.max(0, appState.exam.index - 1);
      renderExam();
    });
    document.getElementById('btn-exam-next')?.addEventListener('click', () => {
      appState.exam.index = Math.min(appState.exam.questions.length - 1, appState.exam.index + 1);
      renderExam();
    });
    document.getElementById('btn-exam-flag')?.addEventListener('click', () => {
      if (appState.exam.flagged.has(q.id)) appState.exam.flagged.delete(q.id);
      else appState.exam.flagged.add(q.id);
      renderExam();
    });
    container.querySelectorAll('[data-exam-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.exam.index = Number(btn.dataset.examNav);
        renderExam();
      });
    });
    return;
  }

  /* Report view */
  headerActions.innerHTML = `
    <button type="button" class="key key--primary" id="btn-new-exam">New simulation</button>
  `;
  document.getElementById('btn-new-exam').addEventListener('click', () => {
    appState.exam.status = 'setup';
    renderExam();
  });

  const qs = appState.exam.questions;
  const correctCount = qs.filter((q) => arraysEqualSorted(appState.exam.responses[q.id] || [], q.answer)).length;
  const pct = Math.round((correctCount / qs.length) * 100);
  /* Cisco CCNA scaled score runs 300 to 1000, passing ~825 */
  const scaledScore = Math.round(300 + (correctCount / qs.length) * 700);
  const passed = scaledScore >= 825;

  const domainRows = CCNA_DOMAINS.map((dom) => {
    const domQs = qs.filter((q) => q.domain === dom.id);
    if (domQs.length === 0) return '';
    const domRight = domQs.filter((q) => arraysEqualSorted(appState.exam.responses[q.id] || [], q.answer)).length;
    const domPct = Math.round((domRight / domQs.length) * 100);
    return `
      <tr>
        <td><span class="domain-name">${escapeHtml(dom.name)}</span></td>
        <td data-label="Score"><span class="num-mono">${domRight}/${domQs.length}</span></td>
        <td data-label="Accuracy"><span class="num-mono">${domPct}%</span></td>
        <td data-label="Verdict"><span class="status-text ${domPct >= 80 ? 'status-text--pass' : 'status-text--fail'}">${domPct >= 80 ? 'Strong' : 'Review domain'}</span></td>
      </tr>
    `;
  }).join('');

  const reviewItems = qs
    .map((q, idx) => {
      const sel = appState.exam.responses[q.id] || [];
      const ok = arraysEqualSorted(sel, q.answer);
      const yourText = sel.length ? sel.map((i) => q.options[i]).join('; ') : 'Unanswered';
      const rightText = q.answer.map((i) => q.options[i]).join('; ');
      return `
        <div class="explanation-box ${ok ? 'explanation-box--pass' : 'explanation-box--fail'}">
          <div class="explanation-box__head">Q${idx + 1} (${escapeHtml(q.id)}) — ${ok ? 'Correct' : 'Incorrect'}</div>
          <p class="explanation-box__body"><strong>${escapeHtml(q.prompt)}</strong></p>
          <p class="explanation-box__body" style="margin-top: var(--space-xs);">Your answer: ${escapeHtml(yourText)}</p>
          ${!ok ? `<p class="explanation-box__body">Correct answer: <strong>${escapeHtml(rightText)}</strong></p>` : ''}
          <p class="explanation-box__body" style="margin-top: var(--space-xs);">${escapeHtml(q.explanation)}</p>
          <div class="explanation-box__meta">
            <span>${escapeHtml(q.source)} (${escapeHtml(q.studyRef)})</span>
            ${q.iosCommand ? `<span class="ios-snippet">IOS: ${escapeHtml(q.iosCommand)}</span>` : ''}
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="cut exam-report">
      <div class="exam-score-hero">
        <div>
          <div class="stat-cell__label">Estimated Cisco scaled score (passing 825/1000)</div>
          <div class="exam-score-num">${scaledScore}</div>
        </div>
        <div>
          <span class="status-text ${passed ? 'status-text--pass' : 'status-text--fail'}" style="font-size: var(--text-xl);">
            ${passed ? 'Pass benchmark reached' : 'Below passing benchmark'}
          </span>
          <div class="stat-cell__sub">${correctCount} of ${qs.length} correct (${pct}%)</div>
        </div>
      </div>

      <h3 class="section-block__title" style="margin-bottom: var(--space-sm);">Domain breakdown</h3>
      <table class="ledger-table" style="margin-bottom: var(--space-xl);">
        <thead>
          <tr>
            <th scope="col">Exam domain</th>
            <th scope="col">Score</th>
            <th scope="col">Accuracy</th>
            <th scope="col">Verdict</th>
          </tr>
        </thead>
        <tbody>${domainRows}</tbody>
      </table>

      <h3 class="section-block__title">Full answer rationales</h3>
      ${reviewItems}
    </div>
  `;
}

/* =========================================================
 * VIEW 4: INFINITE IPv4 SUBNETTING SPEED LAB
 * ========================================================= */
function intToIp(num) {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255
  ].join('.');
}

function generateSubnetDrill(level) {
  let prefix;
  let oct1, oct2, oct3, oct4;

  if (level === 'basic') {
    prefix = 24 + Math.floor(Math.random() * 7); // /24 to /30
    oct1 = 192;
    oct2 = 168;
    oct3 = Math.floor(Math.random() * 200) + 1;
    oct4 = Math.floor(Math.random() * 254) + 1;
  } else if (level === 'intermediate') {
    prefix = 16 + Math.floor(Math.random() * 8); // /16 to /23
    oct1 = 172;
    oct2 = 16 + Math.floor(Math.random() * 16);
    oct3 = Math.floor(Math.random() * 255);
    oct4 = Math.floor(Math.random() * 254) + 1;
  } else {
    prefix = 8 + Math.floor(Math.random() * 23); // /8 to /30
    oct1 = 10;
    oct2 = Math.floor(Math.random() * 255);
    oct3 = Math.floor(Math.random() * 255);
    oct4 = Math.floor(Math.random() * 254) + 1;
  }

  const ipInt = (((oct1 << 24) | (oct2 << 16) | (oct3 << 8) | oct4) >>> 0);
  const maskInt = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0);
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const firstHostInt = (networkInt + 1) >>> 0;
  const lastHostInt = (broadcastInt - 1) >>> 0;
  const usableHosts = Math.max(0, Math.pow(2, 32 - prefix) - 2);

  const ipStr = intToIp(ipInt);
  const maskStr = intToIp(maskInt);
  const wildcardStr = intToIp(wildcardInt);
  const networkStr = intToIp(networkInt);
  const broadcastStr = intToIp(broadcastInt);
  const firstHostStr = intToIp(firstHostInt);
  const lastHostStr = intToIp(lastHostInt);

  const askPool =
    level === 'advanced'
      ? ['network', 'broadcast', 'first', 'last', 'wildcard', 'mask']
      : ['network', 'broadcast', 'first', 'last', 'hosts'];

  const askType = askPool[Math.floor(Math.random() * askPool.length)];

  const askMeta = {
    network: { label: 'What is the Network Address?', answer: networkStr, placeholder: 'e.g. 192.168.10.64' },
    broadcast: { label: 'What is the Broadcast Address?', answer: broadcastStr, placeholder: 'e.g. 192.168.10.127' },
    first: { label: 'What is the First Usable Host IP?', answer: firstHostStr, placeholder: 'e.g. 192.168.10.65' },
    last: { label: 'What is the Last Usable Host IP?', answer: lastHostStr, placeholder: 'e.g. 192.168.10.126' },
    hosts: { label: 'How many Usable Host IPs are in this subnet?', answer: String(usableHosts), placeholder: 'e.g. 62' },
    wildcard: { label: 'What is the ACL Wildcard Mask for this prefix?', answer: wildcardStr, placeholder: 'e.g. 0.0.3.255' },
    mask: { label: 'What is the Dotted-Decimal Subnet Mask?', answer: maskStr, placeholder: 'e.g. 255.255.252.0' }
  }[askType];

  /* Compute interesting octet and magic number */
  const interestingOctetIndex = Math.min(3, Math.floor(prefix / 8));
  const maskOctets = maskStr.split('.').map(Number);
  const interestingMaskVal = maskOctets[interestingOctetIndex];
  const magicNumber = 256 - interestingMaskVal;

  return {
    ipStr,
    prefix,
    maskStr,
    wildcardStr,
    networkStr,
    broadcastStr,
    firstHostStr,
    lastHostStr,
    usableHosts,
    interestingOctetIndex: interestingOctetIndex + 1,
    interestingMaskVal,
    magicNumber,
    askType,
    askLabel: askMeta.label,
    answer: askMeta.answer,
    placeholder: askMeta.placeholder
  };
}

function renderSubnetLab() {
  document.querySelectorAll('#subnet-level-tray .tray__btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.subnetLevel === appState.subnet.level ? 'true' : 'false');
  });

  if (!appState.subnet.current) {
    appState.subnet.current = generateSubnetDrill(appState.subnet.level);
  }

  const d = appState.subnet.current;
  const stage = document.getElementById('subnet-stage');

  const feedbackHtml = appState.subnet.checked
    ? `
      <div class="explanation-box ${appState.subnet.lastCorrect ? 'explanation-box--pass' : 'explanation-box--fail'}" role="status" aria-live="polite">
        <div class="explanation-box__head">${appState.subnet.lastCorrect ? 'Exact match' : `Expected ${escapeHtml(d.answer)}`}</div>
        <p class="explanation-box__body">
          Magic number in octet ${d.interestingOctetIndex}: 256 − ${d.interestingMaskVal} = <strong>${d.magicNumber}</strong>.
        </p>
        <div class="graphite-cli" style="margin-top: var(--space-sm); margin-bottom: 0;">
          <pre class="graphite-cli__body">Host IP:        ${d.ipStr} /${d.prefix}
Subnet Mask:    ${d.maskStr}
Wildcard Mask:  ${d.wildcardStr}
Network ID:     ${d.networkStr}
Usable Range:   ${d.firstHostStr} – ${d.lastHostStr} (${d.usableHosts.toLocaleString()} hosts)
Broadcast ID:   ${d.broadcastStr}</pre>
        </div>
      </div>
    `
    : '';

  stage.innerHTML = `
    <div class="quiz-meta">
      <div class="quiz-meta__tags">
        <span>Streak: <strong class="num-mono">${progress.subnetStreak}</strong></span>
        <span class="meta-sep">/</span>
        <span>Best: <strong class="num-mono">${progress.subnetBest}</strong></span>
        <span class="meta-sep">/</span>
        <span>Solved: <strong class="num-mono">${progress.subnetSolved}</strong></span>
      </div>
      <span class="quiz-id">Tier: ${escapeHtml(formatLevel(appState.subnet.level))}</span>
    </div>

    <div class="subnet-target">
      <div class="subnet-target__label">Given IPv4 host address and CIDR prefix</div>
      <div class="subnet-target__ip">${escapeHtml(d.ipStr)} /${d.prefix}</div>
      <div class="subnet-target__ask">${escapeHtml(d.askLabel)}</div>
    </div>

    <form class="subnet-form" id="subnet-answer-form" novalidate>
      <div class="field-group">
        <label class="field-label" for="subnet-input">Your answer</label>
        <input
          type="text"
          id="subnet-input"
          name="subnetAnswer"
          class="field-input field-input--mono"
          autocomplete="off"
          spellcheck="false"
          placeholder="${escapeHtml(d.placeholder)}"
          value="${escapeHtml(appState.subnet.userInput)}"
          ${appState.subnet.checked ? 'disabled' : ''}
        >
        <div class="field-helper" id="subnet-helper">Enter a dotted-decimal IP or integer count, then press Enter.</div>
      </div>
      ${
        !appState.subnet.checked
          ? `<button type="submit" class="key key--primary">Check answer</button>`
          : `<button type="button" class="key key--primary" id="btn-next-subnet">Next drill</button>`
      }
      <button type="button" class="key key--quiet" id="btn-skip-subnet">Skip</button>
    </form>

    ${feedbackHtml}
  `;

  const input = document.getElementById('subnet-input');
  if (input && !appState.subnet.checked) {
    input.focus();
  }

  document.getElementById('subnet-answer-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (appState.subnet.checked) return;
    const raw = (document.getElementById('subnet-input')?.value || '').trim();
    if (!raw) {
      const helper = document.getElementById('subnet-helper');
      if (helper) helper.textContent = 'Enter an answer before checking.';
      input?.focus();
      return;
    }
    const normalized = raw.replaceAll(',', '');
    const isCorrect = normalized === d.answer;
    appState.subnet.userInput = raw;
    appState.subnet.checked = true;
    appState.subnet.lastCorrect = isCorrect;

    if (isCorrect) {
      progress.subnetStreak += 1;
      progress.subnetSolved += 1;
      if (progress.subnetStreak > progress.subnetBest) {
        progress.subnetBest = progress.subnetStreak;
      }
    } else {
      progress.subnetStreak = 0;
    }
    saveProgress();
    renderSubnetLab();
  });

  document.getElementById('btn-next-subnet')?.addEventListener('click', () => {
    appState.subnet.current = generateSubnetDrill(appState.subnet.level);
    appState.subnet.checked = false;
    appState.subnet.userInput = '';
    renderSubnetLab();
  });

  document.getElementById('btn-skip-subnet')?.addEventListener('click', () => {
    appState.subnet.current = generateSubnetDrill(appState.subnet.level);
    appState.subnet.checked = false;
    appState.subnet.userInput = '';
    renderSubnetLab();
  });
}

/* =========================================================
 * VIEW 5: CLI & CONCEPT FLASHCARDS (ANKI STYLE)
 * ========================================================= */
function rebuildFlashcardDeck() {
  const dom = appState.flashcards.domain;
  appState.flashcards.deck = CCNA_FLASHCARDS
    .filter((c) => (dom === 'all' ? true : c.domain === dom))
    .map((c) => c.id);
  appState.flashcards.revealed = false;
}

function renderFlashcards() {
  const stage = document.getElementById('flashcard-stage');
  const deck = appState.flashcards.deck;

  if (deck.length === 0) {
    stage.innerHTML = `
      <div class="cut empty-state">
        <h2 class="empty-state__title">Flashcard deck complete</h2>
        <p class="empty-state__desc">You reviewed all cards in this filter (${appState.flashcards.sessionReviewed} ratings this session). Reload the deck to run another spaced-repetition pass.</p>
        <button type="button" class="key key--primary" id="btn-reload-deck">Reload flashcard deck</button>
      </div>
    `;
    document.getElementById('btn-reload-deck').addEventListener('click', () => {
      rebuildFlashcardDeck();
      renderFlashcards();
    });
    return;
  }

  const card = flashcardMap[deck[0]];
  const dom = domainMap[card.domain];

  stage.innerHTML = `
    <div class="cut flashcard-stage">
      <div>
        <div class="quiz-meta">
          <div class="quiz-meta__tags">
            <span>${escapeHtml(dom.name)}</span>
            <span class="meta-sep">/</span>
            <span>${escapeHtml(formatLevel(card.level))}</span>
            <span class="meta-sep">/</span>
            <span>${escapeHtml(card.source)}</span>
          </div>
          <span class="quiz-id">${deck.length} remaining in queue</span>
        </div>

        <h2 class="flashcard-front">${escapeHtml(card.front)}</h2>

        ${
          appState.flashcards.revealed
            ? `
              <div class="flashcard-answer graphite-cli">
                <div class="graphite-cli__head">
                  <span>Cisco IOS / Exam reference</span>
                  <span class="num-mono">${escapeHtml(card.id)}</span>
                </div>
                <pre class="graphite-cli__body">${escapeHtml(card.back)}</pre>
              </div>
            `
            : ''
        }
      </div>

      <div class="quiz-controls">
        ${
          !appState.flashcards.revealed
            ? `<button type="button" class="key key--primary" id="btn-reveal-card">Show answer <span class="kbd-hint">Space</span></button>`
            : `
              <div class="anki-ratings" role="group" aria-label="Rate recall">
                <button type="button" class="key key--danger" data-rate="again">Again (in 2 cards)</button>
                <button type="button" class="key key--quiet" data-rate="hard">Hard (in 5 cards)</button>
                <button type="button" class="key key--primary" data-rate="good">Good (done)</button>
              </div>
            `
        }
      </div>
    </div>
  `;

  document.getElementById('btn-reveal-card')?.addEventListener('click', () => {
    appState.flashcards.revealed = true;
    renderFlashcards();
  });

  stage.querySelectorAll('[data-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rate = btn.dataset.rate;
      const currentId = appState.flashcards.deck.shift();
      appState.flashcards.sessionReviewed += 1;

      if (rate === 'again') {
        appState.flashcards.deck.splice(Math.min(2, appState.flashcards.deck.length), 0, currentId);
      } else if (rate === 'hard') {
        appState.flashcards.deck.splice(Math.min(5, appState.flashcards.deck.length), 0, currentId);
      } else {
        if (!progress.flashcardsMastered.includes(currentId)) {
          progress.flashcardsMastered.push(currentId);
          saveProgress();
        }
      }
      appState.flashcards.revealed = false;
      renderFlashcards();
    });
  });
}

/* =========================================================
 * VIEW 6: CURATED RESOURCES
 * ========================================================= */
function renderResources() {
  const list = document.getElementById('resource-list');
  list.innerHTML = CCNA_RESOURCES.map((res) => `
    <article class="resource-row">
      <div>
        <h2 class="resource-row__name">${escapeHtml(res.name)}</h2>
        <div class="resource-row__format">${escapeHtml(res.format)}</div>
      </div>
      <div>
        <p class="resource-row__desc">${escapeHtml(res.bestFor)}</p>
        <div class="resource-row__domains">Strongest domains: ${escapeHtml(res.domains.join(', '))}</div>
      </div>
      <div>
        <a class="key key--quiet" href="${escapeHtml(res.url)}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">Open resource</a>
      </div>
    </article>
  `).join('');
}

/* =========================================================
 * Initialization & Global Event Wiring
 * ========================================================= */
function populateDomainSelects() {
  const pracSel = document.getElementById('filter-domain');
  const fcSel = document.getElementById('flashcard-domain-select');
  CCNA_DOMAINS.forEach((dom) => {
    const opt1 = document.createElement('option');
    opt1.value = dom.id;
    opt1.textContent = `${dom.name} (${dom.weight}%)`;
    pracSel.appendChild(opt1);

    const opt2 = document.createElement('option');
    opt2.value = dom.id;
    opt2.textContent = dom.name;
    fcSel.appendChild(opt2);
  });
}

function bindEvents() {
  /* Navigation tabs */
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  });

  document.getElementById('brand-home')?.addEventListener('click', (e) => {
    e.preventDefault();
    switchView('overview');
  });

  /* Overview actions */
  document.getElementById('btn-start-recommended')?.addEventListener('click', () => {
    appState.practice.domain = 'all';
    appState.practice.level = 'basic';
    appState.practice.queue = 'all';
    appState.practice.index = 0;
    appState.practice.draftSelection = [];
    switchView('practice');
  });

  document.getElementById('btn-drill-missed')?.addEventListener('click', () => {
    appState.practice.domain = 'all';
    appState.practice.level = 'all';
    appState.practice.queue = 'missed';
    appState.practice.index = 0;
    appState.practice.draftSelection = [];
    switchView('practice');
  });

  document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
    const confirmed = window.confirm('Clear all saved CCNA quiz accuracy, flagged items, and subnetting streaks?');
    if (!confirmed) return;
    Object.assign(progress, defaultProgress());
    saveProgress();
    renderOverview();
  });

  /* Practice filter controls */
  document.getElementById('filter-domain')?.addEventListener('change', (e) => {
    appState.practice.domain = e.target.value;
    appState.practice.index = 0;
    appState.practice.draftSelection = [];
    syncUrlState();
    renderPractice();
  });

  document.querySelectorAll('#filter-level-tray .tray__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.practice.level = btn.dataset.level;
      appState.practice.index = 0;
      appState.practice.draftSelection = [];
      syncUrlState();
      renderPractice();
    });
  });

  document.querySelectorAll('#filter-queue-tray .tray__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.practice.queue = btn.dataset.queue;
      appState.practice.index = 0;
      appState.practice.draftSelection = [];
      syncUrlState();
      renderPractice();
    });
  });

  document.getElementById('btn-shuffle-quiz')?.addEventListener('click', () => {
    appState.practice.order = shuffleArray(appState.practice.order);
    appState.practice.index = 0;
    appState.practice.draftSelection = [];
    renderPractice();
  });

  /* Subnetting difficulty tray */
  document.querySelectorAll('#subnet-level-tray .tray__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.subnet.level = btn.dataset.subnetLevel;
      appState.subnet.current = generateSubnetDrill(appState.subnet.level);
      appState.subnet.checked = false;
      appState.subnet.userInput = '';
      renderSubnetLab();
    });
  });

  /* Flashcards domain select */
  document.getElementById('flashcard-domain-select')?.addEventListener('change', (e) => {
    appState.flashcards.domain = e.target.value;
    rebuildFlashcardDeck();
    renderFlashcards();
  });

  /* Keyboard shortcuts for Practice & Flashcards */
  document.addEventListener('keydown', (e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (appState.view === 'practice') {
      const list = getFilteredPracticeQuestions();
      if (list.length === 0) return;
      const q = list[appState.practice.index];
      const saved = progress.answers[q.id];

      if (['1', '2', '3', '4', '5'].includes(e.key) && !saved) {
        const idx = Number(e.key) - 1;
        if (idx < q.options.length) {
          e.preventDefault();
          togglePracticeOption(q, idx);
        }
      } else if (e.key === 'Enter') {
        if (!saved && appState.practice.draftSelection.length > 0) {
          e.preventDefault();
          submitPracticeAnswer(q);
        } else if (saved && appState.practice.index < list.length - 1) {
          e.preventDefault();
          appState.practice.index += 1;
          appState.practice.draftSelection = [];
          renderPractice();
        }
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFlag(q.id);
        renderPractice();
      }
    } else if (appState.view === 'flashcards' && e.code === 'Space') {
      if (!appState.flashcards.revealed && appState.flashcards.deck.length > 0) {
        e.preventDefault();
        appState.flashcards.revealed = true;
        renderFlashcards();
      }
    }
  });
}

/* Boot */
populateDomainSelects();
readUrlState();
bindEvents();
switchView(appState.view);
