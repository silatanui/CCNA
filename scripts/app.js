import {
  CCNA_DOMAINS,
  DIFFICULTY_LEVELS,
  CCNA_RESOURCES,
  CCNA_QUESTIONS,
  CCNA_FLASHCARDS
} from '../data/questions.js';
import { renderLabWorkspace, CCNA_LABS } from './lab-sim.js';
import { PRIMER_MODULES } from '../data/primer.js';
import { PRIMER_MEDIA } from '../data/primer-media.js';
import { CCST_DOMAINS, CCST_QUESTIONS } from '../data/ccst-questions.js';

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

const PRIMER_STORAGE_KEY = 'ccna_primer_v1';

function loadPrimerProgress() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PRIMER_STORAGE_KEY) || 'null');
    if (parsed && parsed.answers && typeof parsed.answers === 'object') return parsed;
  } catch {
    /* corrupt or unavailable storage: start fresh */
  }
  return { answers: {} };
}

const primerProgress = loadPrimerProgress();

function savePrimerProgress() {
  try {
    localStorage.setItem(PRIMER_STORAGE_KEY, JSON.stringify(primerProgress));
  } catch {
    /* storage unavailable; keep running in memory */
  }
}

const CCST_STORAGE_KEY = 'ccna_ccst_v1';

function loadCcstProgress() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CCST_STORAGE_KEY) || 'null');
    if (parsed && parsed.answers && typeof parsed.answers === 'object') return parsed;
  } catch {
    /* corrupt or unavailable storage: start fresh */
  }
  return { answers: {} };
}

const ccstProgress = loadCcstProgress();

function saveCcstProgress() {
  try {
    localStorage.setItem(CCST_STORAGE_KEY, JSON.stringify(ccstProgress));
  } catch {
    /* storage unavailable */
  }
}

const PRACTICE_MAX_QUESTIONS = 40;

const appState = {
  track: 'ccna', // 'ccna' | 'ccst'
  view: 'home',  // 'home' | 'overview' | 'primer' | 'practice' | 'ccst' | 'lab' | 'exam' | 'subnet' | 'flashcards' | 'resources'
  primer: { moduleId: null, mode: 'lessons', quizIndex: 0, draft: {}, showResults: false },
  ccst: {
    status: 'topics', // 'topics' | 'running' | 'report'
    domain: 'all',
    limit: 20,
    title: '',
    questions: [],
    index: 0,
    responses: {}, // { [qId]: number }
    lastReport: null
  },
  ccstExam: {
    status: 'idle', // 'idle' | 'running' | 'report'
    questions: [],
    index: 0,
    responses: {}, // { [qId]: number }
    flagged: new Set(),
    endsAt: 0,
    secondsLeft: 0,
    timerId: null,
    lastReport: null
  },
  practice: {
    status: 'topics', // 'topics' | 'running' | 'report'
    domain: 'all',
    level: 'all',
    queue: 'all',
    limit: 20,
    title: '',
    questions: [],
    index: 0,
    responses: {}, // { [qId]: number[] }
    lastReport: null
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
  if (appState.view === 'home') {
    window.history.replaceState(null, '', window.location.pathname);
    return;
  }
  const params = new URLSearchParams();
  params.set('track', appState.track);
  params.set('view', appState.view);
  if (appState.view === 'primer' && appState.primer.moduleId) {
    params.set('module', appState.primer.moduleId);
    if (appState.primer.mode === 'quiz') params.set('mode', 'quiz');
  }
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
  const track = params.get('track');
  const view = params.get('view');
  const validViews = ['home', 'overview', 'primer', 'practice', 'ccst', 'lab', 'exam', 'subnet', 'flashcards', 'resources'];

  if (track === 'ccst' || track === 'ccna') {
    appState.track = track;
    if (!view) {
      appState.view = track === 'ccst' ? 'ccst' : 'overview';
    }
  }
  if (view && validViews.includes(view)) {
    appState.view = view;
    if (!track) {
      appState.track = view === 'ccst' ? 'ccst' : 'ccna';
    }
  }
  const moduleParam = params.get('module');
  if (moduleParam && PRIMER_MODULES.some((m) => m.id === moduleParam)) {
    appState.primer.moduleId = moduleParam;
    const modeParam = params.get('mode');
    if (modeParam === 'quiz') {
      appState.primer.mode = 'quiz';
      const mod = PRIMER_MODULES.find((m) => m.id === moduleParam);
      if (mod && primerStats(mod).done) {
        appState.primer.showResults = true;
      }
    }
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
  if (appState.view === 'practice' && (domain || level || queue)) {
    startPracticeSession({
      domain: appState.practice.domain,
      level: appState.practice.level,
      queue: appState.practice.queue,
      limit: PRACTICE_MAX_QUESTIONS,
      shuffle: appState.practice.domain === 'all'
    });
  }
}

/* =========================================================
 * Navigation, Track Switching & View Switching
 * ========================================================= */
function applyTrack(track) {
  appState.track = track === 'ccst' ? 'ccst' : 'ccna';
  const isCcst = appState.track === 'ccst';

  const codeEl = document.getElementById('brand-code');
  const nameEl = document.getElementById('brand-name');
  const crumbTrackEl = document.getElementById('crumb-track');
  if (codeEl) codeEl.textContent = isCcst ? '100-150' : '200-301';
  if (nameEl) nameEl.textContent = isCcst ? 'CCST Workbench' : 'CCNA Workbench';
  if (crumbTrackEl) crumbTrackEl.textContent = isCcst ? 'CCST 100-150' : 'CCNA 200-301';

  document.querySelectorAll('[data-tracks]').forEach((el) => {
    const allowed = el.dataset.tracks.split(/\s+/);
    el.hidden = !allowed.includes(appState.track);
  });

  if (appState.view === 'home') {
    document.title = 'Cisco Networking Revision Hub — CCST 100-150 & CCNA 200-301';
  } else {
    document.title = isCcst ? 'CCST Networking (100-150) Workbench' : 'CCNA 200-301 Exam Workbench';
  }
}

function renderHome() {
  const ccstDone = CCST_QUESTIONS.filter((q) => ccstProgress.answers[q.id]?.correct).length;
  const ccnaDone = CCNA_QUESTIONS.filter((q) => progress.answers[q.id]?.correct).length;
  const ccstEl = document.getElementById('hub-ccst-progress');
  const ccnaEl = document.getElementById('hub-ccna-progress');
  if (ccstEl) ccstEl.textContent = `${ccstDone}/${CCST_QUESTIONS.length} mastered`;
  if (ccnaEl) ccnaEl.textContent = `${ccnaDone}/${CCNA_QUESTIONS.length} mastered`;

  const ccstMeter = document.getElementById('hub-ccst-meter');
  const ccnaMeter = document.getElementById('hub-ccna-meter');
  if (ccstMeter) ccstMeter.style.width = `${CCST_QUESTIONS.length ? (ccstDone / CCST_QUESTIONS.length) * 100 : 0}%`;
  if (ccnaMeter) ccnaMeter.style.width = `${CCNA_QUESTIONS.length ? (ccnaDone / CCNA_QUESTIONS.length) * 100 : 0}%`;
}

function switchView(viewId) {
  appState.view = viewId;
  const isHome = viewId === 'home';
  document.body.classList.toggle('is-landing', isHome);

  applyTrack(appState.track);

  document.querySelectorAll('.nav-tab').forEach((tab) => {
    const active = tab.dataset.view === viewId;
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.hidden = panel.id !== `view-${viewId}`;
  });
  const titleEl = document.getElementById('navbar-title');
  const activeLabel = document.querySelector(`.nav-tab[data-view="${viewId}"] .nav-tab__label`);
  if (titleEl && activeLabel) titleEl.textContent = activeLabel.textContent;
  syncUrlState();
  updateTopbarMetrics();

  if (isHome) renderHome();
  if (viewId === 'overview') renderOverview();
  if (viewId === 'primer') renderPrimer();
  if (viewId === 'practice') renderPractice();
  if (viewId === 'ccst') renderCcst();
  if (viewId === 'lab') renderLabWorkspace(document.getElementById('lab-workspace-root'));
  if (viewId === 'exam') renderExam();
  if (viewId === 'subnet') renderSubnetLab();
  if (viewId === 'flashcards') renderFlashcards();
  if (viewId === 'resources') renderResources();
}

function updateTopbarMetrics() {
  const isCcst = appState.track === 'ccst';
  const entries = isCcst ? Object.values(ccstProgress.answers) : Object.values(progress.answers);
  const attempted = entries.length;
  const correct = entries.filter((e) => e.correct).length;
  const pct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

  const accEl = document.getElementById('topbar-accuracy');
  if (accEl) accEl.textContent = `${pct}%`;

  const total = isCcst ? CCST_QUESTIONS.length : CCNA_QUESTIONS.length;
  const missed = attempted - correct;
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };
  setText('side-mastered', `${correct}/${total}`);
  setText('side-missed', String(missed));
  setText('side-flagged', isCcst ? '—' : String(progress.flagged.length));
  const okBar = document.getElementById('side-meter-ok');
  const badBar = document.getElementById('side-meter-bad');
  if (okBar) okBar.style.width = `${total ? (correct / total) * 100 : 0}%`;
  if (badBar) badBar.style.width = `${total ? (missed / total) * 100 : 0}%`;
  document.getElementById('side-meter')?.setAttribute('aria-label', `${correct} correct, ${missed} missed, ${total - attempted} unanswered`);

  setText('navbar-accuracy', `${pct}%`);
  setText('navbar-missed-count', String(missed));
  const navMissed = document.getElementById('navbar-drill-missed');
  if (navMissed) navMissed.disabled = missed === 0;

  const pracCount = document.getElementById('nav-count-practice');
  if (pracCount) pracCount.textContent = String(CCNA_QUESTIONS.length);

  const ccstCount = document.getElementById('nav-count-ccst');
  if (ccstCount) ccstCount.textContent = String(CCST_QUESTIONS.length);

  const primerCount = document.getElementById('nav-count-primer');
  if (primerCount) primerCount.textContent = String(PRIMER_MODULES.length);

  const labCount = document.getElementById('nav-count-labs');
  if (labCount) labCount.textContent = String(CCNA_LABS.length);

  const fcCount = document.getElementById('nav-count-flashcards');
  if (fcCount) fcCount.textContent = String(CCNA_FLASHCARDS.length);
}

/* =========================================================
 * VIEW 1: STUDY MAP (OVERVIEW)
 * ========================================================= */
const EXAM_TARGET_PCT = 82.5;

function meterHtml(ok, bad, total, withTarget = false) {
  const okPct = total ? (ok / total) * 100 : 0;
  const badPct = total ? (bad / total) * 100 : 0;
  const label = `${ok} correct, ${bad} missed, ${Math.max(total - ok - bad, 0)} unanswered`;
  return `
    <div class="meter" role="img" aria-label="${label}">
      <span class="meter__ok" style="width:${okPct.toFixed(1)}%"></span>
      <span class="meter__bad" style="width:${badPct.toFixed(1)}%"></span>
      ${withTarget ? `<span class="meter__target" style="left:${EXAM_TARGET_PCT}%"></span>` : ''}
    </div>`;
}

function renderReadiness() {
  const panel = document.getElementById('readiness-panel');
  if (!panel) return;

  const domainStats = CCNA_DOMAINS.map((dom) => {
    const qs = CCNA_QUESTIONS.filter((q) => q.domain === dom.id);
    const att = qs.filter((q) => progress.answers[q.id]);
    const cor = att.filter((q) => progress.answers[q.id].correct).length;
    return { dom, total: qs.length, attempted: att.length, correct: cor, missed: att.length - cor };
  });

  const totalWeight = CCNA_DOMAINS.reduce((s, d) => s + d.weight, 0) || 100;
  const readiness = domainStats.reduce(
    (s, d) => s + (d.total ? (d.correct / d.total) * d.dom.weight : 0),
    0
  ) / totalWeight * 100;
  const attemptedAll = domainStats.reduce((s, d) => s + d.attempted, 0);
  const rounded = Math.round(readiness);

  let stateClass = 'is-muted';
  let stateText = 'Not started';
  if (attemptedAll > 0) {
    if (readiness >= EXAM_TARGET_PCT) {
      stateClass = 'is-pass';
      stateText = 'On target for 825+';
    } else {
      stateClass = readiness >= 55 ? 'is-warn' : 'is-fail';
      stateText = `${Math.ceil(EXAM_TARGET_PCT - readiness)} points to target`;
    }
  }

  const R = 58;
  const C = 2 * Math.PI * R;
  const offset = C * (1 - Math.min(readiness, 100) / 100);
  const targetAngle = (EXAM_TARGET_PCT / 100) * 360;

  const rows = domainStats.map(({ dom, total, attempted, correct, missed }) => {
    const acc = attempted ? Math.round((correct / attempted) * 100) : null;
    return `
      <li class="dom-row">
        <div class="dom-row__head">
          <span class="dom-row__name">${escapeHtml(dom.name)}</span>
          <span class="dom-row__meta num-mono">${dom.weight}% of exam</span>
        </div>
        ${meterHtml(correct, missed, total, true)}
        <div class="dom-row__foot num-mono">
          <span>${correct}/${total} mastered</span>
          <span>${acc === null ? 'no attempts' : `${acc}% accuracy`}</span>
        </div>
      </li>`;
  }).join('');

  panel.innerHTML = `
    <div class="readiness__gauge">
      <div class="gauge ${stateClass}">
        <svg viewBox="0 0 140 140" aria-hidden="true">
          <circle class="gauge__track" cx="70" cy="70" r="${R}" />
          <circle class="gauge__value" cx="70" cy="70" r="${R}"
            stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"
            transform="rotate(-90 70 70)" />
          <line class="gauge__target" x1="70" y1="3" x2="70" y2="19" transform="rotate(${targetAngle} 70 70)" />
        </svg>
        <div class="gauge__center">
          <div class="gauge__num">${rounded}<span>%</span></div>
          <div class="gauge__cap">weighted readiness</div>
        </div>
      </div>
      <div class="gauge__state ${stateClass}">${stateText}</div>
      <p class="gauge__note">Mastered questions weighted by each domain's share of the exam. Tick marks the 82.5% target.</p>
    </div>
    <div class="readiness__domains">
      <div class="readiness__head">
        <h2 class="section-block__title">Readiness by domain</h2>
        <ul class="legend" aria-label="Chart legend">
          <li><span class="legend__sw legend__sw--ok"></span>Correct</li>
          <li><span class="legend__sw legend__sw--bad"></span>Missed</li>
          <li><span class="legend__sw legend__sw--none"></span>Unanswered</li>
          <li><span class="legend__sw legend__sw--target"></span>82.5% target</li>
        </ul>
      </div>
      <ul class="dom-rows">${rows}</ul>
    </div>`;
}

function renderOverview() {
  updateTopbarMetrics();
  renderReadiness();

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
        ${meterHtml(done, qs.filter((q) => progress.answers[q.id] && !progress.answers[q.id].correct).length, qs.length)}
        <div class="progression-step__foot">
          <span class="num-mono">${done}/${qs.length} mastered (${pct}%)</span>
          <button type="button" class="key key--quiet" data-jump-level="${tier.id}">Drill ${escapeHtml(tier.label.toLowerCase())}</button>
        </div>
      </article>
    `;
  }).join('');

  progGrid.querySelectorAll('[data-jump-level]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startPracticeSession({
        domain: 'all',
        level: btn.dataset.jumpLevel,
        queue: 'all',
        limit: PRACTICE_MAX_QUESTIONS,
        shuffle: true
      });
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
        <td data-label="Completed">
          <div class="cell-meter">
            <span class="num-mono">${att.length}/${qs.length}</span>
            ${meterHtml(cor, att.length - cor, qs.length)}
          </div>
        </td>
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
      startPracticeSession({
        domain: btn.dataset.drillDomain,
        level: btn.dataset.drillLevel,
        queue: 'all',
        limit: PRACTICE_MAX_QUESTIONS,
        shuffle: false
      });
      switchView('practice');
    });
  });
}

/* =========================================================
 * VIEW 2: PRACTICE QUIZ WORKBENCH (by topic, max 40, end results)
 * ========================================================= */
function getPracticePool(domain, level, queue) {
  return CCNA_QUESTIONS
    .filter((q) => (domain === 'all' ? true : q.domain === domain))
    .filter((q) => (level === 'all' ? true : q.level === level))
    .filter((q) => {
      if (queue === 'cli') return Boolean(q.cli || q.iosCommand || q.source === 'Cisco Packet Tracer');
      if (queue === 'missed') return Boolean(progress.answers[q.id] && !progress.answers[q.id].correct);
      if (queue === 'flagged') return progress.flagged.includes(q.id);
      return true;
    });
}

function buildPracticeTitle(domain, level, queue) {
  if (queue === 'cli') return 'Packet Tracer CLI';
  if (queue === 'missed') return 'Missed questions';
  if (queue === 'flagged') return 'Flagged questions';
  const domName = domain === 'all' ? 'Mixed review' : (domainMap[domain]?.name || 'Practice');
  return level === 'all' ? domName : `${domName} (${formatLevel(level)})`;
}

function startPracticeSession({ domain = 'all', level = 'all', queue = 'all', limit = PRACTICE_MAX_QUESTIONS, shuffle = false, title = '', customQuestions = null } = {}) {
  const cap = Math.min(limit, PRACTICE_MAX_QUESTIONS);
  let pool = customQuestions ? [...customQuestions] : getPracticePool(domain, level, queue);
  if (shuffle) pool = shuffleArray(pool);
  const questions = pool.slice(0, cap);

  appState.practice.domain = domain;
  appState.practice.level = level;
  appState.practice.queue = queue;
  appState.practice.limit = cap;
  appState.practice.title = title || buildPracticeTitle(domain, level, queue);
  appState.practice.questions = questions;
  appState.practice.index = 0;
  appState.practice.responses = {};
  appState.practice.lastReport = null;
  appState.practice.status = 'running';
}

function togglePracticeOption(q, idx) {
  const cur = appState.practice.responses[q.id] || [];
  let next;
  if (q.type === 'multi') {
    if (cur.includes(idx)) {
      next = cur.filter((v) => v !== idx);
    } else if (cur.length < q.answer.length) {
      next = [...cur, idx];
    } else {
      next = [...cur.slice(1), idx];
    }
  } else {
    next = [idx];
  }
  appState.practice.responses[q.id] = next;
  renderPractice();
}

function finishPracticeQuiz() {
  const qs = appState.practice.questions;
  const answeredCount = qs.filter((q) => (appState.practice.responses[q.id] || []).length > 0).length;
  if (answeredCount < qs.length) {
    const ok = window.confirm(`You have answered ${answeredCount} of ${qs.length} questions. Finish and see results now?`);
    if (!ok) return;
  }

  let correct = 0;
  const items = qs.map((q) => {
    const picked = appState.practice.responses[q.id] || [];
    const ok = picked.length > 0 && arraysEqualSorted(picked, q.answer);
    if (ok) correct += 1;
    if (picked.length > 0) {
      progress.answers[q.id] = { selected: [...picked], correct: ok };
    }
    return { q, picked, ok };
  });

  saveProgress();
  appState.practice.lastReport = { correct, total: qs.length, items };
  appState.practice.status = 'report';
  renderPractice();
  window.scrollTo({ top: 0 });
}

const PRACTICE_TOPIC_MEDIA = {
  fundamentals: 'topic-fundamentals',
  access: 'topic-access',
  connectivity: 'topic-connectivity',
  services: 'topic-services',
  security: 'topic-security',
  automation: 'topic-automation'
};

function renderPracticeTopics(root, headerActions) {
  headerActions.innerHTML = '';
  const level = appState.practice.level;

  const topicCards = CCNA_DOMAINS.map((dom) => {
    const qs = getPracticePool(dom.id, level, 'all');
    const mastered = qs.filter((q) => progress.answers[q.id]?.correct).length;
    const attempted = qs.filter((q) => progress.answers[q.id]).length;
    const media = PRIMER_MEDIA[PRACTICE_TOPIC_MEDIA[dom.id]];
    let status = '<span class="status-text status-text--muted">Not started</span>';
    if (attempted > 0) {
      const pct = Math.round((mastered / qs.length) * 100);
      status = mastered === qs.length
        ? `<span class="status-text status-text--pass">${mastered}/${qs.length} mastered</span>`
        : `<span class="status-text status-text--warn">${mastered}/${qs.length} mastered (${pct}%)</span>`;
    }
    return `
      <article class="cut practice-topic-card">
        <div class="practice-topic-card__cover">
          ${media ? `<img src="${escapeHtml(media.src)}" alt="${escapeHtml(dom.name)}" loading="lazy" />` : ''}
        </div>
        <div class="practice-topic-card__body">
          <div class="practice-topic-card__meta num-mono">${dom.weight}% of exam · ${qs.length} questions</div>
          <h2 class="practice-topic-card__title">${escapeHtml(dom.name)}</h2>
          <p class="practice-topic-card__desc">${escapeHtml(dom.summary)}</p>
          <div class="practice-topic-card__foot">
            ${status}
            <button type="button" class="key key--primary" data-start-topic="${dom.id}" ${qs.length === 0 ? 'disabled' : ''}>Start quiz</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  const cliCount = Math.min(getPracticePool('all', level, 'cli').length, PRACTICE_MAX_QUESTIONS);
  const missedCount = Math.min(getPracticePool('all', 'all', 'missed').length, PRACTICE_MAX_QUESTIONS);
  const flaggedCount = Math.min(getPracticePool('all', 'all', 'flagged').length, PRACTICE_MAX_QUESTIONS);

  root.innerHTML = `
    <div class="practice-picker-bar">
      <div class="tray" role="group" aria-label="Filter topics by difficulty" id="practice-tier-tray">
        <button type="button" class="tray__btn" data-practice-tier="all" aria-pressed="${level === 'all' ? 'true' : 'false'}">All tiers</button>
        <button type="button" class="tray__btn" data-practice-tier="basic" aria-pressed="${level === 'basic' ? 'true' : 'false'}">Basic</button>
        <button type="button" class="tray__btn" data-practice-tier="intermediate" aria-pressed="${level === 'intermediate' ? 'true' : 'false'}">Intermediate</button>
        <button type="button" class="tray__btn" data-practice-tier="advanced" aria-pressed="${level === 'advanced' ? 'true' : 'false'}">Advanced</button>
      </div>
      <span class="num-mono practice-picker-bar__note">Max ${PRACTICE_MAX_QUESTIONS} questions per quiz</span>
    </div>

    <div class="practice-topic-grid">${topicCards}</div>

    <div class="cut practice-mixed">
      <div class="practice-mixed__section">
        <div>
          <h2 class="section-block__title">Mixed review across all 6 topics</h2>
          <p class="view-header__desc">Pick a manageable session size up to ${PRACTICE_MAX_QUESTIONS} questions.</p>
        </div>
        <div class="practice-mixed__actions">
          <button type="button" class="key key--quiet" data-start-mixed="20">20 questions</button>
          <button type="button" class="key key--quiet" data-start-mixed="30">30 questions</button>
          <button type="button" class="key key--primary" data-start-mixed="40">40 questions (max)</button>
        </div>
      </div>

      <div class="practice-mixed__section practice-mixed__queues">
        <span class="practice-mixed__label">Focused queues (max ${PRACTICE_MAX_QUESTIONS}):</span>
        <div class="practice-mixed__actions">
          <button type="button" class="key key--quiet" data-start-queue="cli" ${cliCount === 0 ? 'disabled' : ''}>Packet Tracer CLI (${cliCount})</button>
          <button type="button" class="key key--quiet" data-start-queue="missed" ${missedCount === 0 ? 'disabled' : ''}>Missed (${missedCount})</button>
          <button type="button" class="key key--quiet" data-start-queue="flagged" ${flaggedCount === 0 ? 'disabled' : ''}>Flagged (${flaggedCount})</button>
        </div>
      </div>
    </div>
  `;

  root.querySelectorAll('[data-practice-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.practice.level = btn.dataset.practiceTier;
      renderPractice();
    });
  });

  root.querySelectorAll('[data-start-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startPracticeSession({
        domain: btn.dataset.startTopic,
        level: appState.practice.level,
        queue: 'all',
        limit: PRACTICE_MAX_QUESTIONS,
        shuffle: false
      });
      syncUrlState();
      renderPractice();
      window.scrollTo({ top: 0 });
    });
  });

  root.querySelectorAll('[data-start-mixed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lim = Number(btn.dataset.startMixed);
      startPracticeSession({
        domain: 'all',
        level: appState.practice.level,
        queue: 'all',
        limit: lim,
        shuffle: true
      });
      syncUrlState();
      renderPractice();
      window.scrollTo({ top: 0 });
    });
  });

  root.querySelectorAll('[data-start-queue]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qType = btn.dataset.startQueue;
      startPracticeSession({
        domain: 'all',
        level: qType === 'cli' ? appState.practice.level : 'all',
        queue: qType,
        limit: PRACTICE_MAX_QUESTIONS,
        shuffle: true
      });
      syncUrlState();
      renderPractice();
      window.scrollTo({ top: 0 });
    });
  });
}

function renderPracticeRunning(root, headerActions) {
  const list = appState.practice.questions;

  if (list.length === 0) {
    headerActions.innerHTML = '<button type="button" class="key key--quiet" id="btn-practice-topics">All topics</button>';
    document.getElementById('btn-practice-topics')?.addEventListener('click', () => {
      appState.practice.status = 'topics';
      appState.practice.domain = 'all';
      appState.practice.queue = 'all';
      syncUrlState();
      renderPractice();
    });

    let emptyTitle = 'No questions match this selection';
    let emptyDesc = 'Return to the topic list to pick a CCNA topic or adjust your tier filter.';
    if (appState.practice.queue === 'missed') {
      emptyTitle = 'Your missed queue is clear';
      emptyDesc = 'Any question you miss after submitting a quiz will collect here for targeted review.';
    } else if (appState.practice.queue === 'flagged') {
      emptyTitle = 'No flagged questions yet';
      emptyDesc = 'Press F or use the Flag button during any quiz to bookmark tricky questions here.';
    }
    root.innerHTML = `
      <div class="cut empty-state">
        <h2 class="empty-state__title">${escapeHtml(emptyTitle)}</h2>
        <p class="empty-state__desc">${escapeHtml(emptyDesc)}</p>
        <button type="button" class="key key--primary" id="btn-back-to-topics">Back to topics</button>
      </div>
    `;
    document.getElementById('btn-back-to-topics')?.addEventListener('click', () => {
      appState.practice.status = 'topics';
      appState.practice.domain = 'all';
      appState.practice.queue = 'all';
      syncUrlState();
      renderPractice();
    });
    return;
  }

  if (appState.practice.index >= list.length) {
    appState.practice.index = 0;
  }

  const q = list[appState.practice.index];
  const selected = appState.practice.responses[q.id] || [];
  const isFlagged = progress.flagged.includes(q.id);
  const dom = domainMap[q.domain];
  const answeredCount = list.filter((item) => (appState.practice.responses[item.id] || []).length > 0).length;
  const isLast = appState.practice.index === list.length - 1;

  headerActions.innerHTML = `
    <button type="button" class="key key--quiet" id="btn-practice-topics">All topics</button>
    <button type="button" class="key key--primary" id="btn-finish-practice">Finish quiz (${answeredCount}/${list.length})</button>
  `;
  document.getElementById('btn-practice-topics')?.addEventListener('click', () => {
    if (answeredCount > 0 && !window.confirm('Leave this quiz in progress and return to topics?')) return;
    appState.practice.status = 'topics';
    appState.practice.domain = 'all';
    appState.practice.queue = 'all';
    syncUrlState();
    renderPractice();
  });
  document.getElementById('btn-finish-practice')?.addEventListener('click', finishPracticeQuiz);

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
      return `
        <button type="button" class="option-btn ${isPicked ? 'is-selected' : ''}" data-opt-index="${i}" aria-pressed="${isPicked ? 'true' : 'false'}">
          <span class="option-btn__key">${i + 1}</span>
          <span class="option-btn__text">${escapeHtml(opt)}</span>
          <span class="option-btn__state">${isPicked ? 'Selected' : ''}</span>
        </button>
      `;
    })
    .join('');

  root.innerHTML = `
    <div class="quiz-layout">
      <div class="cut quiz-stage">
        <div class="quiz-meta">
          <div class="quiz-meta__tags">
            ${appState.practice.domain === 'all' ? `<span>${escapeHtml(appState.practice.title)}</span><span class="meta-sep">/</span>` : ''}
            <span>${escapeHtml(dom.name)}</span>
            <span class="meta-sep">/</span>
            <span>${escapeHtml(formatLevel(q.level))}</span>
            <span class="meta-sep">/</span>
            <span>${escapeHtml(q.source)}</span>
          </div>
          <div class="quiz-id">Question ${appState.practice.index + 1} of ${list.length} (${escapeHtml(q.id)})</div>
        </div>

        <h2 class="quiz-prompt">${escapeHtml(q.prompt)}</h2>
        ${q.type === 'multi' ? '<p class="quiz-instruction">Select two answers.</p>' : ''}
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
          </div>
          <div class="quiz-controls__right">
            ${
              isLast
                ? `<button type="button" class="key key--primary" id="btn-submit-practice">Finish &amp; see results <span class="kbd-hint">Enter</span></button>`
                : `<button type="button" class="key key--primary" id="btn-next-q">Next question <span class="kbd-hint">Enter</span></button>`
            }
          </div>
        </div>
      </div>

      <aside class="cut quiz-rail" aria-label="Question navigator">
        <h2 class="quiz-rail__title">${escapeHtml(appState.practice.title)}</h2>
        <p class="quiz-rail__meta">${answeredCount} of ${list.length} answered · results shown at the end</p>
        <div class="q-grid">
          ${list
            .map((item, idx) => {
              const hasAns = (appState.practice.responses[item.id] || []).length > 0;
              const flagged = progress.flagged.includes(item.id);
              let cls = 'q-cell';
              if (idx === appState.practice.index) cls += ' is-current';
              else if (hasAns) cls += ' is-answered';
              if (flagged) cls += ' is-flagged';
              return `<button type="button" class="${cls}" data-nav-idx="${idx}" aria-label="Go to question ${idx + 1}">${idx + 1}</button>`;
            })
            .join('')}
        </div>
        <div class="rail-legend">
          <span>Keys 1 to 4 select options</span>
          <span>Enter advances to next</span>
          <span>F toggles review flag</span>
        </div>
      </aside>
    </div>
  `;

  root.querySelectorAll('[data-opt-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      togglePracticeOption(q, Number(btn.dataset.optIndex));
    });
  });

  document.getElementById('btn-prev-q')?.addEventListener('click', () => {
    if (appState.practice.index > 0) {
      appState.practice.index -= 1;
      renderPractice();
    }
  });
  document.getElementById('btn-next-q')?.addEventListener('click', () => {
    if (appState.practice.index < list.length - 1) {
      appState.practice.index += 1;
      renderPractice();
    }
  });
  document.getElementById('btn-submit-practice')?.addEventListener('click', finishPracticeQuiz);
  document.getElementById('btn-flag-q')?.addEventListener('click', () => {
    toggleFlag(q.id);
    renderPractice();
  });

  root.querySelectorAll('[data-nav-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.practice.index = Number(btn.dataset.navIdx);
      renderPractice();
    });
  });
}

function renderPracticeReport(root, headerActions) {
  const report = appState.practice.lastReport;
  if (!report) {
    appState.practice.status = 'topics';
    renderPracticeTopics(root, headerActions);
    return;
  }

  const pct = report.total > 0 ? Math.round((report.correct / report.total) * 100) : 0;
  const passed = pct >= 80;
  const missedQs = report.items.filter((it) => !it.ok).map((it) => it.q);

  headerActions.innerHTML = '<button type="button" class="key key--quiet" id="btn-practice-topics">All topics</button>';
  document.getElementById('btn-practice-topics')?.addEventListener('click', () => {
    appState.practice.status = 'topics';
    appState.practice.domain = 'all';
    appState.practice.queue = 'all';
    syncUrlState();
    renderPractice();
  });

  const reviewHtml = report.items
    .map((it, idx) => {
      const { q, picked, ok } = it;
      const yourText = picked.length > 0 ? picked.map((i) => q.options[i]).join('; ') : 'Unanswered';
      const rightText = q.answer.map((i) => q.options[i]).join('; ');
      const cliHtml = q.cli
        ? `<div class="graphite-cli" style="margin: var(--space-xs) 0;"><pre class="graphite-cli__body">${escapeHtml(q.cli)}</pre></div>`
        : '';
      return `
        <div class="explanation-box primer-review-item ${ok ? 'explanation-box--pass' : 'explanation-box--fail'}">
          <div class="explanation-box__head">Q${idx + 1} (${escapeHtml(q.id)}) — ${ok ? 'Correct' : 'Incorrect'}</div>
          <p class="explanation-box__body"><strong>${escapeHtml(q.prompt)}</strong></p>
          ${cliHtml}
          <p class="explanation-box__body primer-review__ans">Your answer: ${escapeHtml(yourText)}</p>
          ${!ok ? `<p class="explanation-box__body">Correct answer: <strong>${escapeHtml(rightText)}</strong></p>` : ''}
          <p class="explanation-box__body primer-review__exp">${escapeHtml(q.explanation)}</p>
          <div class="explanation-box__meta">
            <span>${escapeHtml(q.source)} (${escapeHtml(q.studyRef)})</span>
            ${q.iosCommand ? `<span class="ios-snippet">IOS: ${escapeHtml(q.iosCommand)}</span>` : ''}
          </div>
        </div>
      `;
    })
    .join('');

  root.innerHTML = `
    <div class="cut primer-results">
      <div class="primer-results__head">
        <div>
          <div class="primer-card__num num-mono">${escapeHtml(appState.practice.title)} · quiz complete</div>
          <h2 class="section-block__title">${report.correct} / ${report.total} correct (${pct}%)</h2>
          <p class="view-header__desc">${passed ? 'Strong result on this topic. Ready to move to the next one.' : 'Review the explanations below and retry the missed questions.'}</p>
        </div>
        <div class="primer-results__actions">
          <button type="button" class="key key--quiet" id="btn-practice-retake">Retake quiz</button>
          ${missedQs.length > 0 ? `<button type="button" class="key key--quiet" id="btn-practice-drill-missed">Retry missed (${missedQs.length})</button>` : ''}
          <button type="button" class="key key--primary" id="btn-practice-all-topics">All topics</button>
        </div>
      </div>
    </div>

    <h3 class="primer-section-label">Answer review</h3>
    <div class="primer-review-list">${reviewHtml}</div>
  `;

  document.getElementById('btn-practice-retake')?.addEventListener('click', () => {
    startPracticeSession({
      domain: appState.practice.domain,
      level: appState.practice.level,
      queue: appState.practice.queue,
      limit: appState.practice.limit,
      shuffle: true,
      title: appState.practice.title
    });
    renderPractice();
    window.scrollTo({ top: 0 });
  });

  document.getElementById('btn-practice-drill-missed')?.addEventListener('click', () => {
    startPracticeSession({
      domain: appState.practice.domain,
      level: appState.practice.level,
      queue: 'missed',
      limit: PRACTICE_MAX_QUESTIONS,
      shuffle: false,
      title: `${appState.practice.title} — missed`,
      customQuestions: missedQs
    });
    renderPractice();
    window.scrollTo({ top: 0 });
  });

  document.getElementById('btn-practice-all-topics')?.addEventListener('click', () => {
    appState.practice.status = 'topics';
    appState.practice.domain = 'all';
    appState.practice.queue = 'all';
    syncUrlState();
    renderPractice();
    window.scrollTo({ top: 0 });
  });
}

function renderPractice() {
  updateTopbarMetrics();
  const root = document.getElementById('practice-root');
  const headerActions = document.getElementById('practice-header-actions');
  if (!root || !headerActions) return;

  if (appState.practice.status === 'running') {
    renderPracticeRunning(root, headerActions);
  } else if (appState.practice.status === 'report') {
    renderPracticeReport(root, headerActions);
  } else {
    renderPracticeTopics(root, headerActions);
  }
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
  const titleEl = document.getElementById('exam-view-title');
  const descEl = document.getElementById('exam-view-desc');

  if (appState.track === 'ccst') {
    if (titleEl) titleEl.textContent = 'CCST 100-150 timed exam simulation';
    if (descEl) descEl.textContent = 'Timed Cisco CCST Networking (100-150) simulation balanced across all 6 official domains. Answers and explanations stay hidden until you submit.';
    renderCcstExam(container, headerActions);
    return;
  }

  if (titleEl) titleEl.textContent = 'Timed exam simulation';
  if (descEl) descEl.textContent = 'Blueprint-weighted CCNA 200-301 simulation modeled on Boson ExSim. Answers and explanations stay hidden until you grade the exam.';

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
  const fcSel = document.getElementById('flashcard-domain-select');
  if (!fcSel) return;
  CCNA_DOMAINS.forEach((dom) => {
    const opt = document.createElement('option');
    opt.value = dom.id;
    opt.textContent = dom.name;
    fcSel.appendChild(opt);
  });
}

function bindEvents() {
  bindPrimerEvents();

  /* Navigation tabs */
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  });

  /* Sidebar drawer (small screens) */
  const toggleBtn = document.getElementById('sidebar-toggle');
  const scrim = document.getElementById('sidebar-scrim');
  const setSidebarOpen = (open) => {
    document.body.classList.toggle('sidebar-open', open);
    if (scrim) scrim.hidden = !open;
    toggleBtn?.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggleBtn?.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  };
  toggleBtn?.addEventListener('click', () => setSidebarOpen(!document.body.classList.contains('sidebar-open')));
  scrim?.addEventListener('click', () => setSidebarOpen(false));
  document.querySelectorAll('.nav-tab, #brand-home').forEach((el) => {
    el.addEventListener('click', () => setSidebarOpen(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
      setSidebarOpen(false);
      toggleBtn?.focus();
    }
  });

  ['brand-home', 'side-all-certs', 'crumb-home'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      e.preventDefault();
      setSidebarOpen(false);
      switchView('home');
      window.scrollTo({ top: 0 });
    });
  });

  document.querySelectorAll('[data-open-track]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const track = el.dataset.openTrack;
      const targetView = el.dataset.openView || (track === 'ccst' ? 'ccst' : 'overview');
      appState.track = track;
      if (targetView === 'ccst') appState.ccst.status = 'topics';
      switchView(targetView);
      window.scrollTo({ top: 0 });
    });
  });

  /* Overview & Topbar actions */
  const openPractice = (level, queue) => {
    startPracticeSession({
      domain: 'all',
      level,
      queue,
      limit: queue === 'missed' ? PRACTICE_MAX_QUESTIONS : 20,
      shuffle: true
    });
    switchView('practice');
  };

  document.getElementById('btn-start-recommended')?.addEventListener('click', () => openPractice('basic', 'all'));
  document.getElementById('btn-drill-missed')?.addEventListener('click', () => openPractice('all', 'missed'));

  document.getElementById('navbar-quick-quiz')?.addEventListener('click', () => {
    if (appState.track === 'ccst') {
      startCcstSession({ domain: 'all', limit: 20, shuffle: true });
      switchView('ccst');
    } else {
      openPractice('basic', 'all');
    }
  });

  document.getElementById('navbar-drill-missed')?.addEventListener('click', () => {
    if (appState.track === 'ccst') {
      const missedQs = CCST_QUESTIONS.filter((q) => ccstProgress.answers[q.id] && !ccstProgress.answers[q.id].correct);
      if (missedQs.length === 0) return;
      startCcstSession({
        domain: 'all',
        limit: PRACTICE_MAX_QUESTIONS,
        shuffle: true,
        title: 'CCST 100-150 — missed questions',
        customQuestions: missedQs
      });
      switchView('ccst');
    } else {
      openPractice('all', 'missed');
    }
  });

  document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
    const confirmed = window.confirm('Clear all saved CCNA quiz accuracy, flagged items, and subnetting streaks?');
    if (!confirmed) return;
    Object.assign(progress, defaultProgress());
    saveProgress();
    renderOverview();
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

    if (appState.view === 'practice' && appState.practice.status === 'running') {
      const list = appState.practice.questions;
      if (list.length === 0) return;
      const q = list[appState.practice.index];

      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < q.options.length) {
          e.preventDefault();
          togglePracticeOption(q, idx);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (appState.practice.index < list.length - 1) {
          appState.practice.index += 1;
          renderPractice();
        } else {
          finishPracticeQuiz();
        }
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFlag(q.id);
        renderPractice();
      }
    } else if (appState.view === 'exam' && appState.track === 'ccst' && appState.ccstExam.status === 'running') {
      const ex = appState.ccstExam;
      const q = ex.questions[ex.index];
      if (!q) return;

      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < q.options.length) {
          e.preventDefault();
          ex.responses[q.id] = idx;
          renderExam();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (ex.index < ex.questions.length - 1) {
          ex.index += 1;
          renderExam();
        }
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        if (ex.flagged.has(q.id)) ex.flagged.delete(q.id);
        else ex.flagged.add(q.id);
        renderExam();
      }
    } else if (appState.view === 'ccst' && appState.ccst.status === 'running') {
      const list = appState.ccst.questions;
      if (list.length === 0) return;
      const q = list[appState.ccst.index];

      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < q.options.length) {
          e.preventDefault();
          appState.ccst.responses[q.id] = idx;
          renderCcst();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (appState.ccst.index < list.length - 1) {
          appState.ccst.index += 1;
          renderCcst();
        } else {
          finishCcstQuiz();
        }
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

/* =========================================================
 * DEVICE & TOPOLOGY PRIMER (preparatory course)
 * ========================================================= */
function primerStats(mod) {
  const total = mod.quiz.length;
  const answered = mod.quiz.filter((q) => primerProgress.answers[q.id]).length;
  const correct = mod.quiz.filter((q) => primerProgress.answers[q.id]?.correct).length;
  return { total, answered, correct, done: answered === total };
}

function primerFigure(key, alt, className = '', label = '') {
  const m = PRIMER_MEDIA[key];
  if (!m) return '';
  return `
    <figure class="primer-figure ${className}">
      <img src="${escapeHtml(m.src)}" alt="${escapeHtml(alt)}" loading="lazy" />
      <figcaption>
        ${label ? `<span class="primer-figure__label">${escapeHtml(label)}</span>` : ''}
        <span class="primer-figure__credit">Image: ${escapeHtml(m.author)} · ${escapeHtml(m.license)} · <a href="${escapeHtml(m.sourceUrl)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a></span>
      </figcaption>
    </figure>`;
}

function renderPrimerIndex() {
  const cards = PRIMER_MODULES.map((mod) => {
    const s = primerStats(mod);
    const cover = PRIMER_MEDIA[mod.cover];
    let status = '<span class="status-text status-text--muted">Quiz not taken</span>';
    if (s.done) {
      status = `<span class="status-text status-text--pass">Quiz complete, ${Math.round((s.correct / s.total) * 100)}%</span>`;
    }
    return `
      <article class="cut primer-card">
        <div class="primer-card__cover">
          ${cover ? `<img src="${escapeHtml(cover.src)}" alt="" loading="lazy" />` : ''}
        </div>
        <div class="primer-card__body">
          <div class="primer-card__num num-mono">Module ${mod.number} · ${mod.lessons.length} lessons · ${s.total} questions</div>
          <h2 class="primer-card__title">${escapeHtml(mod.title)}</h2>
          <p class="primer-card__desc">${escapeHtml(mod.summary)}</p>
          <div class="primer-card__foot">
            ${status}
            <div class="primer-card__actions">
              <button type="button" class="key key--quiet" data-primer-open="${mod.id}" data-primer-open-mode="lessons">Lessons</button>
              <button type="button" class="key key--primary" data-primer-open="${mod.id}" data-primer-open-mode="quiz">${s.done ? 'Results' : 'Quiz'}</button>
            </div>
          </div>
        </div>
      </article>`;
  }).join('');
  return `<div class="primer-grid">${cards}</div>`;
}

function renderPrimerLessons(mod) {
  const s = primerStats(mod);
  const lessons = mod.lessons.map((l) => {
    const hasGallery = Array.isArray(l.gallery) && l.gallery.length > 0;
    const gallery = hasGallery
      ? `<div class="primer-gallery">
           ${l.gallery.map((g) => primerFigure(g.media, g.label, 'primer-gallery__item', g.label)).join('')}
         </div>`
      : '';
    return `
    <article class="cut primer-lesson ${l.media ? '' : 'primer-lesson--text'}">
      <div class="primer-lesson__text">
        <h3 class="primer-lesson__title">${escapeHtml(l.title)}</h3>
        ${l.body.map((p) => `<p class="primer-lesson__body">${escapeHtml(p)}</p>`).join('')}
        <ul class="primer-points">${(l.points || []).map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
      </div>
      ${l.media ? primerFigure(l.media, l.title, 'primer-lesson__figure') : ''}
      ${gallery}
    </article>`;
  }).join('');

  return `
    <div class="primer-module-title">
      <h2 class="section-block__title">Module ${mod.number}: ${escapeHtml(mod.title)}</h2>
      <p class="view-header__desc">${escapeHtml(mod.summary)}</p>
    </div>
    ${lessons}
    <div class="primer-finish cut">
      <p class="primer-finish__text">Ready to check what you learned in <strong>${escapeHtml(mod.title)}</strong>?</p>
      <button type="button" class="key key--primary" data-primer-mode="quiz">${s.done ? 'View quiz results' : `Start quiz (${mod.quiz.length} questions)`}</button>
    </div>`;
}

function renderPrimerQuizStep(mod) {
  const total = mod.quiz.length;
  const idx = Math.max(0, Math.min(appState.primer.quizIndex, total - 1));
  appState.primer.quizIndex = idx;
  const q = mod.quiz[idx];
  const picked = appState.primer.draft[q.id];
  const answeredCount = mod.quiz.filter((item) => appState.primer.draft[item.id] !== undefined).length;
  const allAnswered = answeredCount === total;
  const isLast = idx === total - 1;

  const steps = mod.quiz.map((item, i) => {
    const hasPick = appState.primer.draft[item.id] !== undefined;
    let cls = 'primer-step';
    if (i === idx) cls += ' is-current';
    else if (hasPick) cls += ' is-answered';
    return `<button type="button" class="${cls}" data-primer-step="${i}" aria-label="Question ${i + 1}${hasPick ? ', answered' : ''}">${i + 1}</button>`;
  }).join('');

  const options = q.options.map((opt, i) => {
    const isSel = picked === i;
    return `
      <button type="button" class="option-btn ${isSel ? 'is-selected' : ''}" data-primer-q="${escapeHtml(q.id)}" data-primer-opt="${i}" aria-pressed="${isSel ? 'true' : 'false'}">
        <span class="option-btn__key">${i + 1}</span>
        <span class="option-btn__text">${escapeHtml(opt)}</span>
        <span class="option-btn__state">${isSel ? 'Selected' : ''}</span>
      </button>`;
  }).join('');

  const nextOrSubmit = isLast
    ? `<button type="button" class="key key--primary" data-primer-submit ${allAnswered ? '' : 'disabled'}>Submit quiz (${answeredCount}/${total})</button>`
    : `<button type="button" class="key key--primary" data-primer-next>Next</button>`;

  return `
    <div class="primer-module-title">
      <h2 class="section-block__title">Module ${mod.number} quiz: ${escapeHtml(mod.title)}</h2>
      <p class="view-header__desc">Answer each question one at a time. Results and explanations are shown after you submit.</p>
    </div>
    <div class="primer-steps" aria-label="Quiz questions">${steps}</div>
    <article class="cut primer-q">
      <div class="primer-q__head">
        <span class="num-mono">Question ${idx + 1} of ${total}</span>
        <span class="num-mono">${answeredCount}/${total} answered</span>
      </div>
      ${q.media ? primerFigure(q.media, 'Image shown in the question', 'primer-q__figure') : ''}
      <h3 class="primer-q__prompt">${escapeHtml(q.prompt)}</h3>
      <div class="options-list">${options}</div>
      <div class="quiz-controls">
        <div class="quiz-controls__left">
          <button type="button" class="key key--quiet" data-primer-prev ${idx === 0 ? 'disabled' : ''}>Previous</button>
        </div>
        <div class="quiz-controls__right">
          ${isLast && !allAnswered ? `<span class="status-text status-text--muted">Answer all ${total} questions to submit</span>` : ''}
          ${nextOrSubmit}
        </div>
      </div>
    </article>`;
}

function renderPrimerResults(mod) {
  const s = primerStats(mod);
  const pct = Math.round((s.correct / s.total) * 100);
  const index = PRIMER_MODULES.indexOf(mod);
  const nextMod = PRIMER_MODULES[index + 1];
  const passed = pct >= 80;

  const review = mod.quiz.map((q, idx) => {
    const saved = primerProgress.answers[q.id];
    const ok = Boolean(saved?.correct);
    const yourText = saved && q.options[saved.picked] !== undefined ? q.options[saved.picked] : 'No answer';
    const rightText = q.options[q.answer];
    return `
      <div class="explanation-box primer-review-item ${ok ? 'explanation-box--pass' : 'explanation-box--fail'}">
        <div class="explanation-box__head">Question ${idx + 1} — ${ok ? 'Correct' : 'Incorrect'}</div>
        ${q.media ? primerFigure(q.media, 'Image shown in the question', 'primer-review__figure') : ''}
        <p class="explanation-box__body"><strong>${escapeHtml(q.prompt)}</strong></p>
        <p class="explanation-box__body primer-review__ans">Your answer: ${escapeHtml(yourText)}</p>
        ${!ok ? `<p class="explanation-box__body">Correct answer: <strong>${escapeHtml(rightText)}</strong></p>` : ''}
        <p class="explanation-box__body primer-review__exp">${escapeHtml(q.explanation)}</p>
      </div>`;
  }).join('');

  return `
    <div class="cut primer-results">
      <div class="primer-results__head">
        <div>
          <div class="primer-card__num num-mono">Module ${mod.number} quiz complete</div>
          <h2 class="section-block__title">${s.correct} / ${s.total} correct (${pct}%)</h2>
          <p class="view-header__desc">${passed ? 'Solid grasp of this module. You are ready for the next one.' : 'Review the explanations below or revisit the lessons, then retake the quiz.'}</p>
        </div>
        <div class="primer-results__actions">
          <button type="button" class="key key--quiet" data-primer-retake>Retake quiz</button>
          <button type="button" class="key key--quiet" data-primer-mode="lessons">Review lessons</button>
          ${nextMod ? `<button type="button" class="key key--primary" data-primer-open="${nextMod.id}" data-primer-open-mode="lessons">Next: ${escapeHtml(nextMod.title)}</button>` : ''}
        </div>
      </div>
    </div>
    <h3 class="primer-section-label">Answer review</h3>
    <div class="primer-review-list">${review}</div>`;
}

function renderPrimerModule(mod) {
  const mode = appState.primer.mode === 'quiz' ? 'quiz' : 'lessons';
  const body = mode === 'quiz'
    ? (appState.primer.showResults ? renderPrimerResults(mod) : renderPrimerQuizStep(mod))
    : renderPrimerLessons(mod);

  return `
    <div class="primer-module-head">
      <button type="button" class="key key--quiet" data-primer-back>All modules</button>
      <div class="tray" role="group" aria-label="Module section">
        <button type="button" class="tray__btn" data-primer-mode="lessons" aria-pressed="${mode === 'lessons' ? 'true' : 'false'}">Lessons (${mod.lessons.length})</button>
        <button type="button" class="tray__btn" data-primer-mode="quiz" aria-pressed="${mode === 'quiz' ? 'true' : 'false'}">Quiz (${mod.quiz.length})</button>
      </div>
    </div>
    ${body}`;
}

function renderPrimer() {
  const root = document.getElementById('primer-root');
  if (!root) return;

  const totals = PRIMER_MODULES.reduce(
    (acc, mod) => {
      const s = primerStats(mod);
      acc.total += s.total;
      acc.correct += s.correct;
      return acc;
    },
    { total: 0, correct: 0 }
  );
  const overallEl = document.getElementById('primer-overall');
  if (overallEl) overallEl.textContent = `${totals.correct}/${totals.total} correct`;

  const mod = PRIMER_MODULES.find((m) => m.id === appState.primer.moduleId);
  root.innerHTML = mod ? renderPrimerModule(mod) : renderPrimerIndex();
}

function bindPrimerEvents() {
  const root = document.getElementById('primer-root');
  if (!root) return;

  root.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-primer-open]');
    if (openBtn) {
      const modId = openBtn.dataset.primerOpen;
      const mode = openBtn.dataset.primerOpenMode === 'quiz' ? 'quiz' : 'lessons';
      const mod = PRIMER_MODULES.find((m) => m.id === modId);
      appState.primer.moduleId = modId;
      appState.primer.mode = mode;
      appState.primer.quizIndex = 0;
      const hasDraft = mod?.quiz.some((q) => appState.primer.draft[q.id] !== undefined);
      appState.primer.showResults = mode === 'quiz' && Boolean(mod && primerStats(mod).done && !hasDraft);
      syncUrlState();
      renderPrimer();
      window.scrollTo({ top: 0 });
      return;
    }

    if (e.target.closest('[data-primer-back]')) {
      appState.primer.moduleId = null;
      appState.primer.mode = 'lessons';
      appState.primer.showResults = false;
      syncUrlState();
      renderPrimer();
      return;
    }

    const modeBtn = e.target.closest('[data-primer-mode]');
    if (modeBtn) {
      const mode = modeBtn.dataset.primerMode === 'quiz' ? 'quiz' : 'lessons';
      const mod = PRIMER_MODULES.find((m) => m.id === appState.primer.moduleId);
      appState.primer.mode = mode;
      if (mode === 'quiz' && mod) {
        const hasDraft = mod.quiz.some((q) => appState.primer.draft[q.id] !== undefined);
        appState.primer.showResults = primerStats(mod).done && !hasDraft;
        if (!appState.primer.showResults) {
          appState.primer.quizIndex = Math.max(0, Math.min(appState.primer.quizIndex, mod.quiz.length - 1));
        }
      }
      syncUrlState();
      renderPrimer();
      window.scrollTo({ top: 0 });
      return;
    }

    const stepBtn = e.target.closest('[data-primer-step]');
    if (stepBtn) {
      appState.primer.quizIndex = Number(stepBtn.dataset.primerStep);
      renderPrimer();
      return;
    }

    if (e.target.closest('[data-primer-prev]')) {
      appState.primer.quizIndex = Math.max(0, appState.primer.quizIndex - 1);
      renderPrimer();
      return;
    }

    if (e.target.closest('[data-primer-next]')) {
      const mod = PRIMER_MODULES.find((m) => m.id === appState.primer.moduleId);
      if (mod) {
        appState.primer.quizIndex = Math.min(mod.quiz.length - 1, appState.primer.quizIndex + 1);
        renderPrimer();
      }
      return;
    }

    const optBtn = e.target.closest('[data-primer-opt]');
    if (optBtn) {
      const qid = optBtn.dataset.primerQ;
      const idx = Number(optBtn.dataset.primerOpt);
      appState.primer.draft[qid] = idx;
      renderPrimer();
      return;
    }

    if (e.target.closest('[data-primer-submit]')) {
      const mod = PRIMER_MODULES.find((m) => m.id === appState.primer.moduleId);
      if (!mod) return;
      const allAnswered = mod.quiz.every((q) => appState.primer.draft[q.id] !== undefined);
      if (!allAnswered) return;
      for (const q of mod.quiz) {
        const picked = appState.primer.draft[q.id];
        primerProgress.answers[q.id] = { picked, correct: picked === q.answer };
        delete appState.primer.draft[q.id];
      }
      savePrimerProgress();
      appState.primer.showResults = true;
      renderPrimer();
      window.scrollTo({ top: 0 });
      return;
    }

    if (e.target.closest('[data-primer-retake]')) {
      const mod = PRIMER_MODULES.find((m) => m.id === appState.primer.moduleId);
      if (!mod) return;
      for (const q of mod.quiz) {
        delete appState.primer.draft[q.id];
      }
      appState.primer.quizIndex = 0;
      appState.primer.showResults = false;
      renderPrimer();
      window.scrollTo({ top: 0 });
    }
  });
}

/* =========================================================
 * VIEW: CCST NETWORKING (100-150) REVISION
 * ========================================================= */
const ccstDomainMap = Object.fromEntries(CCST_DOMAINS.map((d) => [d.id, d]));

function startCcstSession({ domain = 'all', limit = PRACTICE_MAX_QUESTIONS, shuffle = false, title = '', customQuestions = null } = {}) {
  const cap = Math.min(limit, PRACTICE_MAX_QUESTIONS);
  let pool = customQuestions
    ? [...customQuestions]
    : CCST_QUESTIONS.filter((q) => (domain === 'all' ? true : q.domain === domain));
  if (shuffle) pool = shuffleArray(pool);
  const questions = pool.slice(0, cap);

  const dom = ccstDomainMap[domain];
  appState.ccst.domain = domain;
  appState.ccst.limit = cap;
  appState.ccst.title = title || (dom ? `${dom.code} ${dom.name}` : `CCST 100-150 mixed (${questions.length})`);
  appState.ccst.questions = questions;
  appState.ccst.index = 0;
  appState.ccst.responses = {};
  appState.ccst.lastReport = null;
  appState.ccst.status = 'running';
}

function finishCcstQuiz() {
  const qs = appState.ccst.questions;
  const answeredCount = qs.filter((q) => appState.ccst.responses[q.id] !== undefined).length;
  if (answeredCount < qs.length) {
    const ok = window.confirm(`You have answered ${answeredCount} of ${qs.length} questions. Finish and see results now?`);
    if (!ok) return;
  }

  let correct = 0;
  const items = qs.map((q) => {
    const picked = appState.ccst.responses[q.id];
    const ok = picked !== undefined && picked === q.answer;
    if (ok) correct += 1;
    if (picked !== undefined) {
      ccstProgress.answers[q.id] = { picked, correct: ok };
    }
    return { q, picked, ok };
  });

  saveCcstProgress();
  appState.ccst.lastReport = { correct, total: qs.length, items };
  appState.ccst.status = 'report';
  renderCcst();
  window.scrollTo({ top: 0 });
}

function renderCcstTopics(root, headerActions) {
  const totalCorrect = CCST_QUESTIONS.filter((q) => ccstProgress.answers[q.id]?.correct).length;
  headerActions.innerHTML = `
    <span class="num-mono">${totalCorrect}/${CCST_QUESTIONS.length} mastered</span>
    <a class="key key--quiet" href="https://learningnetwork.cisco.com/s/ccst-networking-exam-topics" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">Official blueprint</a>
  `;

  const cards = CCST_DOMAINS.map((dom) => {
    const qs = CCST_QUESTIONS.filter((q) => q.domain === dom.id);
    const mastered = qs.filter((q) => ccstProgress.answers[q.id]?.correct).length;
    const attempted = qs.filter((q) => ccstProgress.answers[q.id]).length;
    const media = PRIMER_MEDIA[dom.media];
    let status = '<span class="status-text status-text--muted">Not started</span>';
    if (attempted > 0) {
      const pct = Math.round((mastered / qs.length) * 100);
      status = mastered === qs.length
        ? `<span class="status-text status-text--pass">${mastered}/${qs.length} mastered</span>`
        : `<span class="status-text status-text--warn">${mastered}/${qs.length} mastered (${pct}%)</span>`;
    }
    return `
      <article class="cut practice-topic-card">
        <div class="practice-topic-card__cover">
          ${media ? `<img src="${escapeHtml(media.src)}" alt="${escapeHtml(dom.name)}" loading="lazy" />` : ''}
        </div>
        <div class="practice-topic-card__body">
          <div class="practice-topic-card__meta num-mono">Domain ${escapeHtml(dom.code)} · ${qs.length} questions</div>
          <h2 class="practice-topic-card__title">${escapeHtml(dom.name)}</h2>
          <p class="practice-topic-card__desc">${escapeHtml(dom.summary)}</p>
          <div class="practice-topic-card__foot">
            ${status}
            <button type="button" class="key key--primary" data-ccst-topic="${dom.id}">Start quiz</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  const missedQs = CCST_QUESTIONS.filter((q) => ccstProgress.answers[q.id] && !ccstProgress.answers[q.id].correct);

  const lastExam = ccstProgress.lastExam;
  const examCard = `
    <div class="cut practice-mixed">
      <div class="practice-mixed__section">
        <div>
          <h2 class="section-block__title">Full CCST exam simulation</h2>
          <p class="view-header__desc">${CCST_EXAM_LENGTH} questions in ${CCST_EXAM_MINUTES} minutes, balanced across all 6 domains. Answers and explanations stay hidden until you submit, as on the real exam.</p>
          ${lastExam ? `<p class="view-header__desc num-mono">Last exam: ${lastExam.correct}/${lastExam.total} (${lastExam.pct}%)</p>` : ''}
        </div>
        <div class="practice-mixed__actions">
          <button type="button" class="key key--primary" id="btn-ccst-exam-start">Start ${CCST_EXAM_LENGTH}-question exam</button>
        </div>
      </div>
    </div>
  `;

  root.innerHTML = `
    ${examCard}
    <div class="practice-topic-grid">${cards}</div>

    <div class="cut practice-mixed">
      <div class="practice-mixed__section">
        <div>
          <h2 class="section-block__title">Mixed CCST Networking (100-150) drill</h2>
          <p class="view-header__desc">Practice across all 6 official CCST domains in one session (max ${PRACTICE_MAX_QUESTIONS} questions).</p>
        </div>
        <div class="practice-mixed__actions">
          <button type="button" class="key key--quiet" data-ccst-mixed="20">20 questions</button>
          <button type="button" class="key key--quiet" data-ccst-mixed="30">30 questions</button>
          <button type="button" class="key key--primary" data-ccst-mixed="40">40 questions (max)</button>
        </div>
      </div>

      <div class="practice-mixed__section practice-mixed__queues">
        <span class="practice-mixed__label">Targeted review:</span>
        <div class="practice-mixed__actions">
          <button type="button" class="key key--quiet" id="btn-ccst-missed" ${missedQs.length === 0 ? 'disabled' : ''}>Missed (${Math.min(missedQs.length, PRACTICE_MAX_QUESTIONS)})</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-ccst-exam-start')?.addEventListener('click', () => {
    startCcstExam(CCST_EXAM_LENGTH, CCST_EXAM_MINUTES);
  });

  root.querySelectorAll('[data-ccst-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startCcstSession({ domain: btn.dataset.ccstTopic, limit: PRACTICE_MAX_QUESTIONS, shuffle: false });
      renderCcst();
      window.scrollTo({ top: 0 });
    });
  });

  root.querySelectorAll('[data-ccst-mixed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startCcstSession({ domain: 'all', limit: Number(btn.dataset.ccstMixed), shuffle: true });
      renderCcst();
      window.scrollTo({ top: 0 });
    });
  });

  document.getElementById('btn-ccst-missed')?.addEventListener('click', () => {
    if (missedQs.length === 0) return;
    startCcstSession({
      domain: 'all',
      limit: PRACTICE_MAX_QUESTIONS,
      shuffle: true,
      title: 'CCST 100-150 — missed questions',
      customQuestions: missedQs
    });
    renderCcst();
    window.scrollTo({ top: 0 });
  });
}

function renderCcstRunning(root, headerActions) {
  const list = appState.ccst.questions;
  if (list.length === 0) {
    appState.ccst.status = 'topics';
    renderCcstTopics(root, headerActions);
    return;
  }

  if (appState.ccst.index >= list.length) appState.ccst.index = 0;
  const q = list[appState.ccst.index];
  const picked = appState.ccst.responses[q.id];
  const dom = ccstDomainMap[q.domain];
  const answeredCount = list.filter((item) => appState.ccst.responses[item.id] !== undefined).length;
  const isLast = appState.ccst.index === list.length - 1;

  headerActions.innerHTML = `
    <button type="button" class="key key--quiet" id="btn-ccst-topics">All CCST topics</button>
    <button type="button" class="key key--primary" id="btn-ccst-finish">Finish quiz (${answeredCount}/${list.length})</button>
  `;
  document.getElementById('btn-ccst-topics')?.addEventListener('click', () => {
    if (answeredCount > 0 && !window.confirm('Leave this CCST quiz in progress and return to topics?')) return;
    appState.ccst.status = 'topics';
    renderCcst();
  });
  document.getElementById('btn-ccst-finish')?.addEventListener('click', finishCcstQuiz);

  const cliHtml = q.cli
    ? `<div class="graphite-cli"><div class="graphite-cli__head"><span>Cisco IOS output</span><span class="num-mono">${escapeHtml(q.id)}</span></div><pre class="graphite-cli__body">${escapeHtml(q.cli)}</pre></div>`
    : '';

  const optionsHtml = q.options
    .map((opt, i) => {
      const isSel = picked === i;
      return `
        <button type="button" class="option-btn ${isSel ? 'is-selected' : ''}" data-ccst-opt="${i}" aria-pressed="${isSel ? 'true' : 'false'}">
          <span class="option-btn__key">${i + 1}</span>
          <span class="option-btn__text">${escapeHtml(opt)}</span>
          <span class="option-btn__state">${isSel ? 'Selected' : ''}</span>
        </button>
      `;
    })
    .join('');

  root.innerHTML = `
    <div class="quiz-layout">
      <div class="cut quiz-stage">
        <div class="quiz-meta">
          <div class="quiz-meta__tags">
            <span>CCST 100-150</span>
            <span class="meta-sep">/</span>
            <span>${escapeHtml(dom ? `${dom.code} ${dom.name}` : '')}</span>
            <span class="meta-sep">/</span>
            <span>Objective ${escapeHtml(q.objective)}</span>
          </div>
          <div class="quiz-id">Question ${appState.ccst.index + 1} of ${list.length} (${escapeHtml(q.id)})</div>
        </div>

        <h2 class="quiz-prompt">${escapeHtml(q.prompt)}</h2>
        ${cliHtml}

        <div class="options-list" role="group" aria-label="Answer choices">
          ${optionsHtml}
        </div>

        <div class="quiz-controls">
          <div class="quiz-controls__left">
            <button type="button" class="key key--quiet" id="btn-ccst-prev" ${appState.ccst.index === 0 ? 'disabled' : ''}>Previous</button>
          </div>
          <div class="quiz-controls__right">
            ${
              isLast
                ? `<button type="button" class="key key--primary" id="btn-ccst-submit">Finish &amp; see results <span class="kbd-hint">Enter</span></button>`
                : `<button type="button" class="key key--primary" id="btn-ccst-next">Next question <span class="kbd-hint">Enter</span></button>`
            }
          </div>
        </div>
      </div>

      <aside class="cut quiz-rail" aria-label="Question navigator">
        <h2 class="quiz-rail__title">${escapeHtml(appState.ccst.title)}</h2>
        <p class="quiz-rail__meta">${answeredCount} of ${list.length} answered · results shown at the end</p>
        <div class="q-grid">
          ${list
            .map((item, idx) => {
              const hasAns = appState.ccst.responses[item.id] !== undefined;
              let cls = 'q-cell';
              if (idx === appState.ccst.index) cls += ' is-current';
              else if (hasAns) cls += ' is-answered';
              return `<button type="button" class="${cls}" data-ccst-nav="${idx}" aria-label="Go to question ${idx + 1}">${idx + 1}</button>`;
            })
            .join('')}
        </div>
        <div class="rail-legend">
          <span>Keys 1 to 4 select options</span>
          <span>Enter advances to next</span>
        </div>
      </aside>
    </div>
  `;

  root.querySelectorAll('[data-ccst-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.ccst.responses[q.id] = Number(btn.dataset.ccstOpt);
      renderCcst();
    });
  });
  document.getElementById('btn-ccst-prev')?.addEventListener('click', () => {
    if (appState.ccst.index > 0) {
      appState.ccst.index -= 1;
      renderCcst();
    }
  });
  document.getElementById('btn-ccst-next')?.addEventListener('click', () => {
    if (appState.ccst.index < list.length - 1) {
      appState.ccst.index += 1;
      renderCcst();
    }
  });
  document.getElementById('btn-ccst-submit')?.addEventListener('click', finishCcstQuiz);
  root.querySelectorAll('[data-ccst-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.ccst.index = Number(btn.dataset.ccstNav);
      renderCcst();
    });
  });
}

function renderCcstReport(root, headerActions) {
  const report = appState.ccst.lastReport;
  if (!report) {
    appState.ccst.status = 'topics';
    renderCcstTopics(root, headerActions);
    return;
  }

  const pct = report.total > 0 ? Math.round((report.correct / report.total) * 100) : 0;
  const passed = pct >= 80;
  const missedQs = report.items.filter((it) => !it.ok).map((it) => it.q);

  headerActions.innerHTML = '<button type="button" class="key key--quiet" id="btn-ccst-topics">All CCST topics</button>';
  document.getElementById('btn-ccst-topics')?.addEventListener('click', () => {
    appState.ccst.status = 'topics';
    renderCcst();
  });

  const reviewHtml = report.items
    .map((it, idx) => {
      const { q, picked, ok } = it;
      const yourText = picked !== undefined ? q.options[picked] : 'Unanswered';
      const rightText = q.options[q.answer];
      const cliHtml = q.cli
        ? `<div class="graphite-cli" style="margin: var(--space-xs) 0;"><pre class="graphite-cli__body">${escapeHtml(q.cli)}</pre></div>`
        : '';
      return `
        <div class="explanation-box primer-review-item ${ok ? 'explanation-box--pass' : 'explanation-box--fail'}">
          <div class="explanation-box__head">Q${idx + 1} (${escapeHtml(q.id)} · Obj ${escapeHtml(q.objective)}) — ${ok ? 'Correct' : 'Incorrect'}</div>
          <p class="explanation-box__body"><strong>${escapeHtml(q.prompt)}</strong></p>
          ${cliHtml}
          <p class="explanation-box__body primer-review__ans">Your answer: ${escapeHtml(yourText)}</p>
          ${!ok ? `<p class="explanation-box__body">Correct answer: <strong>${escapeHtml(rightText)}</strong></p>` : ''}
          <p class="explanation-box__body primer-review__exp">${escapeHtml(q.explanation)}</p>
        </div>
      `;
    })
    .join('');

  root.innerHTML = `
    <div class="cut primer-results">
      <div class="primer-results__head">
        <div>
          <div class="primer-card__num num-mono">${escapeHtml(appState.ccst.title)} · quiz complete</div>
          <h2 class="section-block__title">${report.correct} / ${report.total} correct (${pct}%)</h2>
          <p class="view-header__desc">${passed ? 'Solid CCST score on this section. Keep moving through the remaining domains.' : 'Review the explanations below and retry the missed questions.'}</p>
        </div>
        <div class="primer-results__actions">
          <button type="button" class="key key--quiet" id="btn-ccst-retake">Retake quiz</button>
          ${missedQs.length > 0 ? `<button type="button" class="key key--quiet" id="btn-ccst-retry-missed">Retry missed (${missedQs.length})</button>` : ''}
          <button type="button" class="key key--primary" id="btn-ccst-all">All CCST topics</button>
        </div>
      </div>
    </div>

    <h3 class="primer-section-label">Answer review</h3>
    <div class="primer-review-list">${reviewHtml}</div>
  `;

  document.getElementById('btn-ccst-retake')?.addEventListener('click', () => {
    startCcstSession({
      domain: appState.ccst.domain,
      limit: appState.ccst.limit,
      shuffle: true,
      title: appState.ccst.title
    });
    renderCcst();
    window.scrollTo({ top: 0 });
  });
  document.getElementById('btn-ccst-retry-missed')?.addEventListener('click', () => {
    startCcstSession({
      domain: appState.ccst.domain,
      limit: PRACTICE_MAX_QUESTIONS,
      shuffle: false,
      title: `${appState.ccst.title} — missed`,
      customQuestions: missedQs
    });
    renderCcst();
    window.scrollTo({ top: 0 });
  });
  document.getElementById('btn-ccst-all')?.addEventListener('click', () => {
    appState.ccst.status = 'topics';
    renderCcst();
    window.scrollTo({ top: 0 });
  });
}

/* ---------- CCST exam simulation (50 min, 45 questions, graded at the end) ---------- */
const CCST_EXAM_LENGTH = 45;
const CCST_EXAM_MINUTES = 50;
/* Cisco reports CCST as pass/fail and does not publish its cut score; this is a study target only. */
const CCST_PASS_BENCHMARK = 70;

function resetCcstExam(status = 'idle') {
  if (appState.ccstExam.timerId) window.clearInterval(appState.ccstExam.timerId);
  appState.ccstExam = {
    status,
    questions: [],
    index: 0,
    responses: {},
    flagged: new Set(),
    startedAt: 0,
    endsAt: 0,
    secondsLeft: 0,
    timerId: null,
    lastReport: null
  };
}

/* Balanced draw: equal share per official domain, extra questions go to random domains. */
function buildCcstExam(count) {
  const base = Math.floor(count / CCST_DOMAINS.length);
  const extra = count - base * CCST_DOMAINS.length;
  const bonus = new Set(shuffleArray(CCST_DOMAINS.map((d) => d.id)).slice(0, extra));
  const picked = [];
  CCST_DOMAINS.forEach((dom) => {
    const quota = base + (bonus.has(dom.id) ? 1 : 0);
    const pool = shuffleArray(CCST_QUESTIONS.filter((q) => q.domain === dom.id));
    picked.push(...pool.slice(0, quota));
  });
  return shuffleArray(picked);
}

function startCcstExam(length = CCST_EXAM_LENGTH, minutes = CCST_EXAM_MINUTES) {
  resetCcstExam('running');
  const ex = appState.ccstExam;
  const now = Date.now();
  const count = Math.min(length, CCST_QUESTIONS.length);
  ex.questions = buildCcstExam(count);
  ex.startedAt = now;
  ex.endsAt = now + minutes * 60 * 1000;
  ex.secondsLeft = minutes * 60;
  ex.durationSeconds = minutes * 60;
  /* Timer is based on the wall clock, so it stays correct if the tab is backgrounded. */
  ex.timerId = window.setInterval(tickCcstExam, 1000);
  if (appState.view !== 'exam') {
    switchView('exam');
  } else {
    renderExam();
  }
  window.scrollTo({ top: 0 });
}

function tickCcstExam() {
  const ex = appState.ccstExam;
  if (ex.status !== 'running') {
    if (ex.timerId) window.clearInterval(ex.timerId);
    ex.timerId = null;
    return;
  }
  ex.secondsLeft = Math.max(0, Math.ceil((ex.endsAt - Date.now()) / 1000));
  const clock = document.getElementById('ccst-exam-clock');
  if (clock) {
    clock.textContent = formatClock(ex.secondsLeft);
    clock.classList.toggle('exam-timer--warn', ex.secondsLeft <= 300);
  }
  if (ex.secondsLeft <= 0) gradeCcstExam({ timedOut: true });
}

function gradeCcstExam({ timedOut = false } = {}) {
  const ex = appState.ccstExam;
  if (ex.status !== 'running') return;
  if (ex.timerId) {
    window.clearInterval(ex.timerId);
    ex.timerId = null;
  }

  let correct = 0;
  let answered = 0;
  const items = ex.questions.map((q) => {
    const picked = ex.responses[q.id];
    const ok = picked !== undefined && picked === q.answer;
    if (picked !== undefined) answered += 1;
    if (ok) correct += 1;
    if (picked !== undefined) {
      ccstProgress.answers[q.id] = { picked, correct: ok };
    }
    return { q, picked, ok };
  });

  const domains = CCST_DOMAINS.map((dom) => {
    const domItems = items.filter((it) => it.q.domain === dom.id);
    return { dom, right: domItems.filter((it) => it.ok).length, total: domItems.length };
  });

  const total = ex.questions.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  ccstProgress.lastExam = { correct, total, pct, at: new Date().toISOString() };
  saveCcstProgress();

  const maxDuration = ex.durationSeconds || CCST_EXAM_MINUTES * 60;
  ex.lastReport = {
    correct,
    total,
    answered,
    pct,
    items,
    domains,
    timedOut,
    usedSeconds: Math.min(maxDuration, Math.round((Date.now() - ex.startedAt) / 1000))
  };
  ex.status = 'report';
  updateTopbarMetrics();
  renderExam();
  window.scrollTo({ top: 0 });
}

function submitCcstExam() {
  const ex = appState.ccstExam;
  const answered = Object.keys(ex.responses).length;
  if (answered < ex.questions.length) {
    const ok = window.confirm(`You have answered ${answered} of ${ex.questions.length} questions. Submit the exam now?`);
    if (!ok) return;
  }
  gradeCcstExam();
}

function abandonCcstExam() {
  if (!window.confirm('Abandon this exam? Nothing will be graded or saved.')) return;
  resetCcstExam('idle');
  renderExam();
}

function renderCcstExamSetup(root, headerActions) {
  const lastExam = ccstProgress.lastExam;
  headerActions.innerHTML = lastExam
    ? `<span class="num-mono">Last exam: ${lastExam.correct}/${lastExam.total} (${lastExam.pct}%)</span>`
    : '';
  root.innerHTML = `
    <div class="cut exam-setup">
      <h2 class="section-block__title">Configure your CCST Networking (100-150) simulation</h2>
      <p class="view-header__desc">Questions are drawn evenly across all 6 official CCST domains (Standards &amp; Concepts, Addressing &amp; Subnetting, Endpoints &amp; Media, Infrastructure, Diagnosing Problems, Security). The real Cisco 100-150 exam runs 50 minutes with roughly 40–50 questions.</p>
      <div class="exam-setup__grid">
        <div class="exam-option">
          <div class="progression-step__num">Quick mock (25 min)</div>
          <h3 class="progression-step__title">20 questions</h3>
          <p class="progression-step__desc">Fast timed pacing check across all 6 CCST domains with domain breakdown at the end.</p>
          <div class="exam-option__action">
            <button type="button" class="key key--quiet" data-start-ccst-exam="20" data-ccst-mins="25">Start 20-question exam</button>
          </div>
        </div>
        <div class="exam-option">
          <div class="progression-step__num">Full exam (50 min)</div>
          <h3 class="progression-step__title">45 questions</h3>
          <p class="progression-step__desc">Matches the real CCST 100-150 pacing: 45 questions in 50 minutes, balanced across all 6 domains.</p>
          <div class="exam-option__action">
            <button type="button" class="key key--primary" data-start-ccst-exam="45" data-ccst-mins="50">Start 45-question exam</button>
          </div>
        </div>
      </div>
      <div class="view-header__actions">
        <button type="button" class="key key--quiet" data-start-ccst-exam="60" data-ccst-mins="65">Extended 60-question endurance drill (65 min)</button>
      </div>
    </div>
  `;
  root.querySelectorAll('[data-start-ccst-exam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startCcstExam(Number(btn.dataset.startCcstExam), Number(btn.dataset.ccstMins));
    });
  });
}

function renderCcstExamRunning(root, headerActions) {
  const ex = appState.ccstExam;
  const list = ex.questions;
  const q = list[ex.index];
  const picked = ex.responses[q.id];
  const answeredCount = Object.keys(ex.responses).length;
  const flaggedCount = ex.flagged.size;
  const isLast = ex.index === list.length - 1;
  const isFlagged = ex.flagged.has(q.id);

  headerActions.innerHTML = `
    <span class="exam-timer ${ex.secondsLeft <= 300 ? 'exam-timer--warn' : ''}" id="ccst-exam-clock" aria-live="off">${formatClock(ex.secondsLeft)}</span>
    <button type="button" class="key key--quiet" id="btn-ccst-exam-abandon">Abandon</button>
    <button type="button" class="key key--primary" id="btn-ccst-exam-submit">Submit exam (${answeredCount}/${list.length})</button>
  `;
  document.getElementById('btn-ccst-exam-submit')?.addEventListener('click', submitCcstExam);
  document.getElementById('btn-ccst-exam-abandon')?.addEventListener('click', abandonCcstExam);

  const cliHtml = q.cli
    ? `<div class="graphite-cli"><div class="graphite-cli__head"><span>Cisco IOS output</span><span class="num-mono">Item ${ex.index + 1}</span></div><pre class="graphite-cli__body">${escapeHtml(q.cli)}</pre></div>`
    : '';

  const optionsHtml = q.options
    .map((opt, i) => {
      const isSel = picked === i;
      return `
        <button type="button" class="option-btn ${isSel ? 'is-selected' : ''}" data-ccst-exam-opt="${i}" aria-pressed="${isSel ? 'true' : 'false'}">
          <span class="option-btn__key">${i + 1}</span>
          <span class="option-btn__text">${escapeHtml(opt)}</span>
          <span class="option-btn__state">${isSel ? 'Selected' : ''}</span>
        </button>
      `;
    })
    .join('');

  root.innerHTML = `
    <div class="quiz-layout">
      <div class="cut quiz-stage">
        <div class="quiz-meta">
          <div class="quiz-meta__tags">
            <span>CCST 100-150 exam simulation</span>
            <span class="meta-sep">/</span>
            <span>Domain not shown, as on the real exam</span>
          </div>
          <div class="quiz-id">Question ${ex.index + 1} of ${list.length}</div>
        </div>

        <h2 class="quiz-prompt">${escapeHtml(q.prompt)}</h2>
        ${cliHtml}

        <div class="options-list" role="group" aria-label="Answer choices">
          ${optionsHtml}
        </div>

        <div class="quiz-controls">
          <div class="quiz-controls__left">
            <button type="button" class="key key--quiet" id="btn-ccst-exam-prev" ${ex.index === 0 ? 'disabled' : ''}>Previous</button>
            <button type="button" class="key key--quiet" id="btn-ccst-exam-flag" aria-pressed="${isFlagged ? 'true' : 'false'}">${isFlagged ? 'Unflag' : 'Flag for review'}</button>
          </div>
          <div class="quiz-controls__right">
            <button type="button" class="key key--primary" id="btn-ccst-exam-next" ${isLast ? 'disabled' : ''}>Next</button>
          </div>
        </div>
      </div>

      <aside class="cut quiz-rail" aria-label="Exam navigator">
        <h2 class="quiz-rail__title">Exam navigator</h2>
        <p class="quiz-rail__meta">${answeredCount} of ${list.length} answered · ${flaggedCount} flagged</p>
        <div class="q-grid">
          ${list
            .map((item, idx) => {
              const hasAns = ex.responses[item.id] !== undefined;
              let cls = 'q-cell';
              if (idx === ex.index) cls += ' is-current';
              else if (hasAns) cls += ' is-answered';
              if (ex.flagged.has(item.id)) cls += ' is-flagged';
              return `<button type="button" class="${cls}" data-ccst-exam-nav="${idx}" aria-label="Go to question ${idx + 1}">${idx + 1}</button>`;
            })
            .join('')}
        </div>
        <div class="rail-legend">
          <span>Keys 1 to 4 select an answer</span>
          <span>F flags, Enter goes next</span>
        </div>
      </aside>
    </div>
  `;

  root.querySelectorAll('[data-ccst-exam-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ex.responses[q.id] = Number(btn.dataset.ccstExamOpt);
      renderExam();
    });
  });
  document.getElementById('btn-ccst-exam-prev')?.addEventListener('click', () => {
    if (ex.index > 0) {
      ex.index -= 1;
      renderExam();
    }
  });
  document.getElementById('btn-ccst-exam-next')?.addEventListener('click', () => {
    if (ex.index < list.length - 1) {
      ex.index += 1;
      renderExam();
    }
  });
  document.getElementById('btn-ccst-exam-flag')?.addEventListener('click', () => {
    if (ex.flagged.has(q.id)) ex.flagged.delete(q.id);
    else ex.flagged.add(q.id);
    renderExam();
  });
  root.querySelectorAll('[data-ccst-exam-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ex.index = Number(btn.dataset.ccstExamNav);
      renderExam();
    });
  });
}

function renderCcstExamReport(root, headerActions) {
  const report = appState.ccstExam.lastReport;
  if (!report) {
    resetCcstExam('idle');
    renderExam();
    return;
  }

  headerActions.innerHTML = `
    <button type="button" class="key key--quiet" id="btn-ccst-exam-back">Exam setup</button>
    <button type="button" class="key key--primary" id="btn-ccst-exam-new">New 45-question exam</button>
  `;
  document.getElementById('btn-ccst-exam-back')?.addEventListener('click', () => {
    resetCcstExam('idle');
    renderExam();
    window.scrollTo({ top: 0 });
  });
  document.getElementById('btn-ccst-exam-new')?.addEventListener('click', () => {
    startCcstExam(CCST_EXAM_LENGTH, CCST_EXAM_MINUTES);
  });

  const passed = report.pct >= CCST_PASS_BENCHMARK;

  const domainRows = report.domains
    .filter((d) => d.total > 0)
    .map((d) => {
      const domPct = Math.round((d.right / d.total) * 100);
      const strong = domPct >= CCST_PASS_BENCHMARK;
      return `
        <tr>
          <td><span class="domain-name">${escapeHtml(d.dom.code)} ${escapeHtml(d.dom.name)}</span></td>
          <td data-label="Score"><span class="num-mono">${d.right}/${d.total}</span></td>
          <td data-label="Accuracy"><span class="num-mono">${domPct}%</span></td>
          <td data-label="Verdict"><span class="status-text ${strong ? 'status-text--pass' : 'status-text--fail'}">${strong ? 'Strong' : 'Review domain'}</span></td>
        </tr>
      `;
    })
    .join('');

  const reviewHtml = report.items
    .map((it, idx) => {
      const { q, picked, ok } = it;
      const yourText = picked !== undefined ? q.options[picked] : 'Unanswered';
      const rightText = q.options[q.answer];
      const cliHtml = q.cli
        ? `<div class="graphite-cli" style="margin: var(--space-xs) 0;"><pre class="graphite-cli__body">${escapeHtml(q.cli)}</pre></div>`
        : '';
      return `
        <div class="explanation-box primer-review-item ${ok ? 'explanation-box--pass' : 'explanation-box--fail'}">
          <div class="explanation-box__head">Q${idx + 1} (${escapeHtml(q.id)} · Obj ${escapeHtml(q.objective)}) — ${ok ? 'Correct' : 'Incorrect'}</div>
          <p class="explanation-box__body"><strong>${escapeHtml(q.prompt)}</strong></p>
          ${cliHtml}
          <p class="explanation-box__body primer-review__ans">Your answer: ${escapeHtml(yourText)}</p>
          ${!ok ? `<p class="explanation-box__body">Correct answer: <strong>${escapeHtml(rightText)}</strong></p>` : ''}
          <p class="explanation-box__body primer-review__exp">${escapeHtml(q.explanation)}</p>
        </div>
      `;
    })
    .join('');

  root.innerHTML = `
    <div class="cut exam-report">
      <div class="exam-score-hero">
        <div>
          <div class="stat-cell__label">Exam score</div>
          <div class="exam-score-num">${report.pct}%</div>
        </div>
        <div>
          <span class="status-text ${passed ? 'status-text--pass' : 'status-text--fail'}" style="font-size: var(--text-xl);">
            ${passed ? 'Above practice benchmark' : 'Below practice benchmark'}
          </span>
          <div class="stat-cell__sub">${report.correct} of ${report.total} correct · ${report.answered} answered · time used ${formatClock(report.usedSeconds)}${report.timedOut ? ' · time ran out, graded automatically' : ''}</div>
        </div>
      </div>
      <p class="view-header__desc" style="margin-top: var(--space-sm);">Cisco reports CCST as pass or fail only and does not publish its cut score. The ${CCST_PASS_BENCHMARK}% benchmark is a study target, not an official result.</p>

      <h3 class="section-block__title" style="margin: var(--space-xl) 0 var(--space-sm);">Domain breakdown</h3>
      <table class="ledger-table">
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
    </div>

    <h3 class="primer-section-label">Answer review</h3>
    <div class="primer-review-list">${reviewHtml}</div>
  `;
}

function renderCcstExam(root, headerActions) {
  if (!root || !headerActions) return;
  if (appState.ccstExam.status === 'running') {
    renderCcstExamRunning(root, headerActions);
  } else if (appState.ccstExam.status === 'report') {
    renderCcstExamReport(root, headerActions);
  } else {
    renderCcstExamSetup(root, headerActions);
  }
}

function renderCcst() {
  updateTopbarMetrics();
  const root = document.getElementById('ccst-root');
  const headerActions = document.getElementById('ccst-header-actions');
  if (!root || !headerActions) return;

  if (appState.ccst.status === 'running') {
    renderCcstRunning(root, headerActions);
  } else if (appState.ccst.status === 'report') {
    renderCcstReport(root, headerActions);
  } else {
    renderCcstTopics(root, headerActions);
  }
}

/* Boot */
populateDomainSelects();
readUrlState();
bindEvents();
updateTopbarMetrics();
switchView(appState.view);
