const $ = s => document.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const dk = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const START_DATE = new Date(2026, 11, 7);
const EXAM_DATE = new Date(2028, 1, 5);

const ROADMAP_PHASES = [
  ['C + DSA', ['C basics, data types, operators, conditions, loops, functions', 'Pointers, arrays, strings, structures, memory, recursion', 'Time complexity, asymptotic notation, arrays, searching', 'Linked lists, stacks, expression conversion', 'Queues, binary trees, traversals, BST, heaps']],
  ['Algorithms', ['Searching and basic sorting', 'Merge, quick, heap sort, hashing', 'Divide and conquer, recurrences, greedy', 'Dynamic programming, BFS, DFS, shortest paths, MST']],
  ['Engineering Mathematics', ['Propositional and first-order logic', 'Sets, relations, functions, lattices', 'Groups, graphs, matching, colouring', 'Counting, recurrences, generating functions', 'Matrices, determinants, eigenvalues, LU', 'Calculus, probability and statistics']],
  ['Digital Logic + COA', ['Number systems and complements', 'Floating point, Boolean algebra, gates', 'SOP, POS, K-maps', 'Combinational circuits', 'Flip-flops, counters, sequential circuits', 'COA: instructions, addressing, ALU, control', 'Memory, cache, DMA, pipelining']],
  ['TOC + Compiler Design', ['Languages and regular expressions', 'DFA, NFA, conversion', 'CFG, parse trees, ambiguity', 'PDA, pumping lemma', 'Turing machines, decidability', 'Compiler phases, lexical, top-down parsing', 'Bottom-up parsing, SDT, optimisation']],
  ['Operating Systems', ['OS basics, processes, context switching', 'Threads, IPC, CPU scheduling', 'Critical section, semaphores', 'Deadlocks', 'Memory management, virtual memory, files, I/O']],
  ['DBMS', ['ER model, relational model, keys', 'Relational algebra, calculus, SQL basics', 'SQL joins, nested queries, FDs', 'Closure, keys, normalisation', 'Indexing, B+ trees, transactions']],
  ['Computer Networks', ['OSI, TCP/IP, switching', 'Data link layer, MAC, Ethernet', 'IP, subnetting, routing', 'TCP, UDP, congestion control, DNS, HTTP']],
  ['Consolidation', ['Revise C and DSA', 'Revise Algorithms', 'Revise Discrete Maths and Linear Algebra', 'Revise Calculus and Probability', 'Revise Digital Logic and COA', 'Revise TOC and Compiler', 'Revise OS', 'Revise DBMS', 'Revise CN and full syllabus test']],
  ['Final revision and mocks', ['Programming, DSA, Algorithms', 'Maths and Digital Logic', 'COA, TOC, Compiler', 'OS and DBMS', 'CN and Aptitude', 'Subject-wise and mixed PYQ sets', 'Full mocks and mistake analysis', 'Formulas, weak topics, mocks']]
];
const ROADMAP_WEEKS = [];
ROADMAP_PHASES.forEach(([p, list]) => list.forEach(t => ROADMAP_WEEKS.push({ p, t })));
const DAY1_TOPICS = [
  'Introduction to C, structure of a C program, variables, data types',
  'Operators, expressions, type conversion',
  'If, if-else, nested conditions, switch',
  'for, while, do-while loops',
  'Functions, parameters, return values, scope',
  'Arrays and basic string operations',
  'Revision and 30-question beginner test'
];

const DAILY_BLOCK_LABELS = [
  { key: 'learn', name: 'Learn concepts', defaultMin: 90, icon: '📖' },
  { key: 'prac', name: 'Practice and PYQs', defaultMin: 60, icon: '✍️' },
  { key: 'math', name: 'Mathematics or Aptitude', defaultMin: 30, icon: '∑' },
  { key: 'rev', name: 'Revision and notes', defaultMin: 45, icon: '🔁' },
  { key: 'test', name: 'Short test', defaultMin: 15, icon: '⚡' }
];

const NAV_GROUPS = [
  {
    label: 'Preparation',
    items: [
      { id: 'dashboard', title: 'Home', icon: '🏠' },
      { id: 'subjects', title: 'Subjects', icon: '📚' },
      { id: 'question-bank', title: 'Questions', icon: '🗂️' },
      { id: 'mock-exams', title: 'Mocks', icon: '⏱️' },
      { id: 'formulas', title: 'Formulas', icon: '📐' },
      { id: 'notes', title: 'Notes', icon: '📝' },
      { id: 'videos', title: 'Videos', icon: '🎥' },
      { id: 'pyq-hub', title: 'Papers', icon: '📄' },
      { id: 'revision', title: 'Revision', icon: '🔁' },
      { id: 'study-plan', title: 'Planner', icon: '🗓️' },
      { id: 'analytics', title: 'Analytics', icon: '📊' }
    ]
  },
  {
    label: 'Tools',
    items: [
      { id: 'settings', title: 'Settings', icon: '⚙️' }
    ]
  }
];

function getSavedResume() {
  const pref = APP.user?.preferences || {};
  if (pref.last_topic_id) return pref;
  try { return JSON.parse(localStorage.getItem('gate26_resume') || '{}'); } catch { return {}; }
}

let _resumeTimer = null;
function saveResumeState(topicId, step, tab) {
  const payload = { last_topic_id: topicId, last_lesson_step: step, last_topic_tab: tab };
  localStorage.setItem('gate26_resume', JSON.stringify(payload));
  if (APP.user) {
    APP.user.preferences = { ...(APP.user.preferences || {}), ...payload };
    clearTimeout(_resumeTimer);
    _resumeTimer = setTimeout(() => {
      api('/api/auth/preferences', { method: 'PATCH', body: { preferences: payload } }).catch(() => {});
    }, 600);
  }
}

function getStudiedFormulas() {
  const pref = APP.user?.preferences?.studied_formulas;
  if (Array.isArray(pref)) return pref.map(Number);
  try { return JSON.parse(localStorage.getItem('gate26_studied_formulas') || '[]').map(Number); } catch { return []; }
}

function trackStudiedFormula(fId) {
  const cur = getStudiedFormulas().filter(id => id !== Number(fId));
  const next = [Number(fId), ...cur].slice(0, 40);
  try { localStorage.setItem('gate26_studied_formulas', JSON.stringify(next)); } catch {}
  if (APP.user) {
    APP.user.preferences = { ...(APP.user.preferences || {}), studied_formulas: next };
    api('/api/auth/preferences', { method: 'PATCH', body: { preferences: { studied_formulas: next } } }).catch(() => {});
  }
}

function renderKatexSafe(tex, displayMode = false) {
  if (typeof window !== 'undefined' && window.katex) {
    try {
      return window.katex.renderToString(tex, { throwOnError: false, displayMode });
    } catch {}
  }
  return displayMode ? `<div class="math-block">${esc(tex)}</div>` : `<span class="math-expr">${esc(tex)}</span>`;
}

function formatInlineRich(text) {
  const tokens = [];
  const keep = html => { tokens.push(html); return `@@RM${tokens.length - 1}@@`; };
  let work = String(text ?? '')
    .replace(/\[latex\]([\s\S]*?)\[\/latex\]/gi, (_, m) => keep(renderKatexSafe(m.trim(), false)))
    .replace(/\$\$([\s\S]*?)\$\$/g, (_, m) => keep(renderKatexSafe(m.trim(), true)))
    .replace(/\$([^$\n]+)\$/g, (_, m) => keep(renderKatexSafe(m.trim(), false)))
    .replace(/`([^`\n]+)`/g, (_, m) => keep(`<code>${esc(m)}</code>`));
  let s = esc(work);
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, '$1<i>$2</i>');
  s = s.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>').replace(/\^([a-zA-Z0-9−\-+nki])/g, '<sup>$1</sup>');
  s = s.replace(/_\{([^}]+)\}/g, '<sub>$1</sub>').replace(/(^|[^a-zA-Z])_([a-zA-Z0-9ijknp])\b/g, '$1<sub>$2</sub>');
  return s.replace(/@@RM(\d+)@@/g, (_, idx) => tokens[Number(idx)] || '');
}

function formatRichContent(raw) {
  const src = String(raw ?? '').replace(/\r\n/g, '\n');
  const codeBlocks = [];
  const masked = src.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, body) => {
    const idx = codeBlocks.length;
    codeBlocks.push(`<pre class="code-blk"${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${esc(body.trimEnd())}</code></pre>`);
    return `\n@@CODEBLK${idx}@@\n`;
  });

  const lines = masked.split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    const trimmed = ln.trim();
    if (!trimmed) { out.push('<div class="md-gap"></div>'); continue; }
    const cbMatch = /^@@CODEBLK(\d+)@@$/.exec(trimmed);
    if (cbMatch) { out.push(codeBlocks[Number(cbMatch[1])]); continue; }

    // Markdown table block
    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*\s*$/.test(lines[i + 1])) {
      const splitRow = r => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
      const headers = splitRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      i--;
      out.push(`
        <div class="table-wrap" style="margin:10px 0">
          <table class="md-table">
            <thead><tr>${headers.map(h => `<th>${formatInlineRich(h)}</th>`).join('')}</tr></thead>
            <tbody>${rows.map(r => `<tr>${headers.map((_, ci) => `<td>${formatInlineRich(r[ci] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>
      `);
      continue;
    }

    if (trimmed.startsWith('### ')) { out.push(`<h3 class="md-h3">${formatInlineRich(trimmed.slice(4))}</h3>`); continue; }
    if (trimmed.startsWith('#### ')) { out.push(`<h4 class="md-h4">${formatInlineRich(trimmed.slice(5))}</h4>`); continue; }
    if (/^(?:•|-)\s+/.test(trimmed)) {
      const body = trimmed.replace(/^(?:•|-)\s+/, '');
      out.push(`<div class="md-li"><span class="md-dot">•</span><div>${formatInlineRich(body)}</div></div>`);
      continue;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const m = /^(\d+\.)\s+(.*)$/.exec(trimmed);
      out.push(`<div class="md-li"><span class="md-num">${esc(m[1])}</span><div>${formatInlineRich(m[2])}</div></div>`);
      continue;
    }
    out.push(`<p class="md-p">${formatInlineRich(trimmed)}</p>`);
  }
  return out.join('');
}

function formatMath(raw) {
  const src = String(raw ?? '');
  if (/\\(?:frac|sum|int|lim|begin|sqrt|prod|cdot|times|le|ge|neq|approx|infty|alpha|beta|gamma|lambda|theta|sigma|omega|Delta|Sigma|Omega)\b/.test(src) && !src.includes('$') && !/\[latex\]/i.test(src)) {
    return renderKatexSafe(src, false);
  }
  return formatInlineRich(src);
}

function formatFormulaExpression(raw) {
  const src = String(raw ?? '').trim();
  if (!src) return '';
  // Split explicitly on newlines OR wide multi-formula separators (`  ·  ` / `   ·   `) so every formula displays cleanly vertically
  let lines = src.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (lines.length === 1 && /\s{2,}·\s{2,}/.test(lines[0])) {
    lines = lines[0].split(/\s{2,}·\s{2,}/).map(s => s.trim()).filter(Boolean);
  } else if (lines.length === 1 && / · (?=[A-Zα-ω])/.test(lines[0])) {
    lines = lines[0].split(/ · (?=[A-Zα-ω])/).map(s => s.trim()).filter(Boolean);
  }

  if (lines.length <= 1) {
    const single = lines[0] || src;
    const colonIdx = single.indexOf(':');
    if (colonIdx > 1 && colonIdx <= 34 && !single.slice(0, colonIdx).includes('$') && !single.slice(0, colonIdx).includes('=')) {
      const lbl = single.slice(0, colonIdx).trim();
      const eq = single.slice(colonIdx + 1).trim();
      return `<div class="formula-stack"><div class="formula-step-row"><span class="formula-step-lbl">${formatInlineRich(lbl)}</span><div class="formula-step-eq">${formatMath(eq)}</div></div></div>`;
    }
    return `<div class="formula-stack"><div class="formula-step-row"><div class="formula-step-eq">${formatMath(single)}</div></div></div>`;
  }

  return `<div class="formula-stack">${lines.map((ln, idx) => {
    const colonIdx = ln.indexOf(':');
    if (colonIdx > 1 && colonIdx <= 36 && !ln.slice(0, colonIdx).includes('$') && !ln.slice(0, colonIdx).includes('=')) {
      const lbl = ln.slice(0, colonIdx).trim();
      const eq = ln.slice(colonIdx + 1).trim();
      return `<div class="formula-step-row"><span class="formula-step-num">${idx + 1}</span><span class="formula-step-lbl">${formatInlineRich(lbl)}</span><div class="formula-step-eq">${formatMath(eq)}</div></div>`;
    }
    return `<div class="formula-step-row"><span class="formula-step-num">${idx + 1}</span><div class="formula-step-eq">${formatMath(ln)}</div></div>`;
  }).join('')}</div>`;
}

const APP = {
  user: null,
  route: 'dashboard',
  syllabus: null,
  selectedSubjectId: null,
  selectedTopicId: null,
  selectedQuestionId: null,
  selectedPaperId: null,
  dayOffset: null,
  plannerCache: null
};

async function api(url, opts = {}) {
  const headers = opts.headers ? { ...opts.headers } : {};
  const savedTok = typeof localStorage !== 'undefined' ? localStorage.getItem('gate26_token') : null;
  if (savedTok && !headers.Authorization) {
    headers.Authorization = `Bearer ${savedTok}`;
  }
  if (opts.body && !(opts.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, {
    ...opts,
    credentials: 'same-origin',
    headers,
    body: opts.body && !(opts.body instanceof FormData) && typeof opts.body !== 'string'
      ? JSON.stringify(opts.body)
      : opts.body
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && !url.includes('/api/auth/login') && !url.includes('/api/auth/register') && APP.user) {
      APP.user = null;
      if (typeof localStorage !== 'undefined') localStorage.removeItem('gate26_token');
      renderSidebar();
    }
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

/* Theme & Screen Sizing (Default 80%) */
const DEFAULT_SCREEN_ZOOM = 80;
function getScreenZoom() {
  const raw = Number(localStorage.getItem('gate26_zoom'));
  if (!Number.isFinite(raw) || raw < 60 || raw > 120) return DEFAULT_SCREEN_ZOOM;
  return Math.round(raw);
}
function applyScreenZoom() {
  const z = getScreenZoom();
  document.documentElement.style.setProperty('--ui-zoom', String(z / 100));
  const lbl = $('#zoom-val-btn');
  if (lbl) lbl.textContent = `${z}%`;
  const maxBtn = $('#zoom-max-btn');
  if (maxBtn) maxBtn.textContent = z >= 100 ? '80%' : 'Max';
}
function setScreenZoom(pctVal) {
  const clamped = Math.max(60, Math.min(120, Math.round(Number(pctVal) || DEFAULT_SCREEN_ZOOM)));
  localStorage.setItem('gate26_zoom', String(clamped));
  applyScreenZoom();
}
function adjustScreenZoom(delta) {
  setScreenZoom(getScreenZoom() + delta);
}
function toggleMaxScreenZoom() {
  setScreenZoom(getScreenZoom() >= 100 ? 80 : 100);
}

function applyTheme() {
  const t = localStorage.getItem('gate26_theme') || 'light';
  document.documentElement.setAttribute('data-theme', t);
  const b = $('#theme-btn');
  if (b) b.textContent = t === 'dark' ? '🌙 Dark' : '☀️ Light';
}
function toggleTheme() {
  const cur = localStorage.getItem('gate26_theme') || 'light';
  const nxt = cur === 'dark' ? 'light' : 'dark';
  localStorage.setItem('gate26_theme', nxt);
  applyTheme();
}

/* Toast & Modal */
let _toastTimer, _confirmCb = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove('on'), 3400);
}
function openModal(html) {
  $('#mdl').innerHTML = `<div class="mb" role="dialog" aria-modal="true">${html}</div>`;
  $('#mdl').style.display = 'flex';
}
function closeModal() {
  $('#mdl').style.display = 'none';
  _confirmCb = null;
}
function confirmAction(title, msg, okLabel, cb) {
  _confirmCb = cb;
  openModal(`
    <h3>${esc(title)}</h3>
    <div class="mu" style="margin:6px 0 16px">${esc(msg)}</div>
    <div class="row" style="justify-content:flex-end">
      <button class="btn g" onclick="closeModal()">Cancel</button>
      <button class="btn danger" onclick="if(_confirmCb)_confirmCb();closeModal()">${esc(okLabel)}</button>
    </div>
  `);
}

/* Sidebar */
function toggleSidebar(open) {
  $('#sidebar').classList.toggle('open', open);
  $('#sb-backdrop').classList.toggle('open', open);
}

const SUBJECT_META = {
  EM:  { slug: 'engineering-mathematics', icon: '∑' },
  DL:  { slug: 'digital-logic', icon: '🔌' },
  COA: { slug: 'computer-organization-architecture', icon: '🖥️' },
  PDS: { slug: 'programming-data-structures', icon: '🧩' },
  ALG: { slug: 'algorithms', icon: '⚡' },
  TOC: { slug: 'theory-of-computation', icon: '♾️' },
  CD:  { slug: 'compiler-design', icon: '⚙️' },
  OS:  { slug: 'operating-systems', icon: '🪟' },
  DB:  { slug: 'databases', icon: '🗄️' },
  CN:  { slug: 'computer-networks', icon: '🌐' },
  GA:  { slug: 'general-aptitude', icon: '🎯' }
};
const VALID_SUBJ_SECTIONS = ['formulas', 'videos', 'examples', 'practice', 'mock-tests', 'pyq', 'notes', 'resources', 'revision', 'tracker'];

function getSubjectMeta(subj) {
  return SUBJECT_META[subj?.code] || { slug: slugifyText(subj?.name || 'subject'), icon: '📘' };
}
function slugifyText(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
function findSubjectBySlug(slug) {
  return (APP.syllabus?.subjects || []).find(s => getSubjectMeta(s).slug === slug);
}

function openSubjectPage(subjId, section = 'overview') {
  APP.selectedSubjectId = Number(subjId);
  if (typeof subjSection !== 'undefined') subjSection = section;
  if (section === 'videos' && typeof subjActiveVideoId !== 'undefined') subjActiveVideoId = null;
  navigate('subjects');
}

function openTopicLessonPage(subjId, topicId, tab = 'videos') {
  APP.selectedSubjectId = Number(subjId);
  APP.selectedTopicId = Number(topicId);
  if (typeof topicTab !== 'undefined') topicTab = tab;
  navigate('subjects-topics');
}

function renderSidebar() {
  const groups = [...NAV_GROUPS];
  if (APP.user && APP.user.role === 'admin') {
    groups.push({
      label: 'Administration',
      items: [{ id: 'admin', title: 'Admin CMS & Verification', icon: '🛡️' }]
    });
  }
  const activeNav = APP.route === 'subjects-topics' ? 'subjects' : (APP.route === 'test-result' ? 'mock-exams' : APP.route);
  $('#sb-nav').innerHTML = groups.map(g => `
    <div class="sb-group">${esc(g.label)}</div>
    ${g.items.map(it => `
      <button class="sb-item ${activeNav === it.id ? 'on' : ''}" onclick="${it.id === 'subjects' ? 'APP.selectedSubjectId=null;' : (it.id === 'videos' ? 'if(typeof vidActiveId!==\'undefined\')vidActiveId=null;' : (it.id === 'mock-exams' ? 'if(typeof lastTestReport!==\'undefined\')lastTestReport=null;' : ''))}navigate('${it.id}')">
        <span>${it.icon}</span>
        <span>${esc(it.title)}</span>
      </button>
    `).join('')}
  `).join('');

  if (APP.user) {
    const initials = esc((APP.user.full_name || APP.user.username || 'U').slice(0, 2).toUpperCase());
    $('#sb-user').innerHTML = `
      <button class="btn g sm" style="width:100%;padding:4px 8px;font-size:11px" onclick="logoutUser()">Sign out</button>
    `;
    $('#top-auth').innerHTML = `
      <div class="row" style="gap:8px;padding:4px 10px 4px 6px;border:1px solid var(--bd);border-radius:999px;background:var(--surface-2)">
        <span class="subj-ico" style="width:28px;height:28px;font-size:12px;border-radius:999px">${initials}</span>
        <div style="line-height:1.15">
          <b style="font-size:12.5px">${esc(APP.user.full_name || APP.user.username)}</b>
          <div class="mu" style="font-size:10.5px">GATE CS 2028 · ${esc(APP.user.role)}</div>
        </div>
      </div>
    `;
  } else {
    $('#sb-user').innerHTML = `
      <button class="btn sm" style="width:100%;padding:5px 8px;font-size:11.5px" onclick="showAuthModal('login')">Sign In</button>
    `;
    $('#top-auth').innerHTML = `<button class="btn sm" onclick="showAuthModal('login')">Sign In</button>`;
  }
}

/* Persistent Focus Timer */
let _fTimer = null, _fRem = 0, _fPaused = false;
function renderGlobalTimer() {
  const el = $('#global-timer');
  const heroEl = $('#hero-timer');
  if (_fRem <= 0 && !_fTimer) {
    if (el) el.innerHTML = '';
    if (heroEl) heroEl.textContent = 'Ready';
    return;
  }
  const m = Math.floor(_fRem / 60), s = _fRem % 60;
  const txt = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  if (heroEl) heroEl.textContent = txt + (_fPaused ? ' (paused)' : '');
  if (el) {
    el.innerHTML = `<span class="timer-pill">⏱ ${txt}
      <button onclick="_fPaused=!_fPaused;renderGlobalTimer()" title="${_fPaused ? 'Resume' : 'Pause'}">${_fPaused ? '▶' : '⏸'}</button>
      <button onclick="clearInterval(_fTimer);_fTimer=null;_fRem=0;renderGlobalTimer()" title="Stop">✕</button>
    </span>`;
  }
}
function startFocusTimer(mins, label = 'Study') {
  clearInterval(_fTimer);
  _fRem = mins * 60;
  _fPaused = false;
  renderGlobalTimer();
  toast(`${mins}-minute ${label} timer started.`);
  _fTimer = setInterval(() => {
    if (_fPaused) return;
    _fRem--;
    if (_fRem <= 0) {
      clearInterval(_fTimer);
      _fTimer = null;
      _fRem = 0;
      renderGlobalTimer();
      toast('Focus block finished! Take a short break.');
      return;
    }
    renderGlobalTimer();
  }, 1000);
}

/* Auth Modal */
const CLIENT_FAKE_DOMAINS = new Set([
  'mailinator.com', 'tempmail.com', 'temp-mail.org', 'guerrillamail.com', '10minutemail.com',
  'yopmail.com', 'throwawaymail.com', 'fakeinbox.com', 'trashmail.com', 'sharklasers.com',
  'getnada.com', 'test.com', 'test.in', 'abc.com', 'xyz.com', 'asdf.com', 'asdfgh.com',
  'qwert.com', 'qwerty.com', 'sample.com', 'fake.com', 'none.com', 'na.com',
  'noemail.com', 'domain.com', 'email.com', 'example.com', 'example.org', 'example.net',
  'localhost', 'invalid'
]);
const CLIENT_TYPO_DOMAINS = {
  'gmal.com': 'gmail.com', 'gmial.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com',
  'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.om': 'gmail.com',
  'yaho.com': 'yahoo.com', 'yhoo.com': 'yahoo.com', 'yahoo.con': 'yahoo.com',
  'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'hotmal.com': 'hotmail.com', 'hotmail.con': 'hotmail.com'
};
const CLIENT_BLOCKED_TLDS = new Set(['test', 'local', 'localhost', 'invalid', 'example', 'con', 'cmo', 'vom', 'xom', 'cm', 'ocm']);

function validateClientEmail(raw) {
  const email = String(raw || '').trim().toLowerCase();
  if (!email || email.length > 254 || /\s/.test(email)) return 'Please enter a valid email address with no spaces.';
  const parts = email.split('@');
  if (parts.length !== 2) return 'Email must contain exactly one @ symbol (e.g. name@gmail.com).';
  const [local, domain] = parts;
  if (!local || local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return 'Invalid email username before @.';
  }
  if (!/^[a-z0-9][a-z0-9._+-]*[a-z0-9]$/.test(local) && !/^[a-z0-9]$/.test(local)) {
    return 'Email contains invalid characters before @.';
  }
  if (!domain || !domain.includes('.') || domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return 'Email must include a valid domain and extension after @ (e.g. @gmail.com or @iitg.ac.in).';
  }
  const labels = domain.split('.');
  if (labels.some(l => !l || l.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(l))) {
    return 'Invalid domain format after @.';
  }
  const tld = labels[labels.length - 1], sld = labels[labels.length - 2];
  if (!/^[a-z]{2,24}$/.test(tld) || CLIENT_BLOCKED_TLDS.has(tld)) {
    return `Invalid email extension ".${tld}". Enter a real email address.`;
  }
  if (!sld || sld.length < 2) return 'Email domain name is too short or invalid.';
  if (CLIENT_TYPO_DOMAINS[domain]) return `Did you mean @${CLIENT_TYPO_DOMAINS[domain]}? Check your email spelling.`;
  if (CLIENT_FAKE_DOMAINS.has(domain)) return 'Placeholder or disposable email domains are not allowed. Use your real email address.';
  if (/^(.)\1+$/.test(sld) || /^(.)\1+$/.test(local)) return 'Random repeated characters are not allowed. Enter a real email address.';
  return '';
}

function toggleAuthPassVisibility() {
  const inp = $('#auth-pass');
  const inp2 = $('#auth-pass2');
  const btn = $('#auth-pass-toggle');
  if (!inp) return;
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  if (inp2) inp2.type = show ? 'text' : 'password';
  if (btn) btn.textContent = show ? 'Hide' : 'Show';
}

function showAuthModal(mode = 'login') {
  openModal(`
    <div class="between" style="margin-bottom:8px">
      <div>
        <h2 style="margin:0">${mode === 'login' ? 'Sign In to GATEPrep 2028' : 'Create Your Student Account'}</h2>
        <div class="mu" style="font-size:13px;margin-top:2px">${mode === 'login'
          ? 'Sign in with your username or registered email to restore your study plan, notes & test history.'
          : 'A real email address, valid username & password are required to create your GATEPrep account.'}</div>
      </div>
      <button class="btn g sm" onclick="closeModal()">✕</button>
    </div>
    <div class="seg" style="margin-bottom:14px">
      <button type="button" class="${mode === 'login' ? 'on' : ''}" onclick="showAuthModal('login')">Sign In</button>
      <button type="button" class="${mode === 'register' ? 'on' : ''}" onclick="showAuthModal('register')">Register New Account</button>
    </div>
    <form onsubmit="submitAuth(event,'${mode}')" novalidate>
      ${mode === 'register' ? `
        <label class="mu" style="display:block;margin-bottom:10px">Full Name <span class="bad">*</span>
          <input id="auth-name" required minlength="2" style="width:100%;margin-top:4px" placeholder="e.g. Sai Kumar" autocomplete="name">
        </label>
        <label class="mu" style="display:block;margin-bottom:10px">Username <span class="bad">*</span> <span style="font-size:11.5px">(short handle, 3–30 chars, no @)</span>
          <input id="auth-user" required minlength="3" maxlength="30" style="width:100%;margin-top:4px" placeholder="e.g. saikumar_cs28" autocomplete="off">
        </label>
        <label class="mu" style="display:block;margin-bottom:10px">Valid Email Address <span class="bad">*</span> <span style="font-size:11.5px">(exact personal or college email required)</span>
          <input id="auth-email" type="email" required style="width:100%;margin-top:4px" placeholder="e.g. yourname@gmail.com" autocomplete="email">
        </label>
      ` : `
        <label class="mu" style="display:block;margin-bottom:10px">Username or Registered Email <span class="bad">*</span>
          <input id="auth-login" required style="width:100%;margin-top:4px" placeholder="Enter your username or email" autocomplete="username">
        </label>
      `}
      <label class="mu" style="display:block;margin-bottom:10px">Password <span class="bad">*</span> <span style="font-size:11.5px">${mode === 'register' ? '(min 8 chars: letters + numbers + symbol like @, /, !, #)' : '(enter your account password)'}</span>
        <div class="row" style="gap:6px;margin-top:4px;flex-wrap:nowrap">
          <input id="auth-pass" type="password" required minlength="${mode === 'register' ? '8' : '6'}" style="flex:1" placeholder="${mode === 'register' ? 'e.g. Gate@2028/cs' : 'Enter password'}" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}">
          <button id="auth-pass-toggle" type="button" class="btn g sm" onclick="toggleAuthPassVisibility()">Show</button>
        </div>
      </label>
      ${mode === 'register' ? `
        <label class="mu" style="display:block;margin-bottom:10px">Confirm Password <span class="bad">*</span>
          <input id="auth-pass2" type="password" required minlength="8" style="width:100%;margin-top:4px" placeholder="Re-enter password" autocomplete="new-password">
        </label>
      ` : ''}
      <div id="auth-err" class="bad" style="font-size:13px;margin:8px 0;line-height:1.5"></div>
      <button id="auth-submit-btn" class="btn" type="submit" style="width:100%;margin-top:6px">${mode === 'login' ? 'Sign In →' : 'Verify Email & Create Account →'}</button>
    </form>
    <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--bd)">
      <div class="between" style="gap:10px">
        <span class="mu" style="font-size:12.5px">Just exploring without registering?</span>
        <button type="button" class="btn g sm" onclick="loginDemoStudent()">Quick Demo Sign In</button>
      </div>
    </div>
  `);
}

async function loginDemoStudent() {
  const errEl = $('#auth-err');
  if (errEl) errEl.textContent = '';
  try {
    const data = await api('/api/auth/demo', { method: 'POST' });
    if (data.token && typeof localStorage !== 'undefined') localStorage.setItem('gate26_token', data.token);
    APP.user = data.user;
    closeModal();
    await loadSyllabus();
    checkLegacyBanner();
    renderSidebar();
    navigate(APP.route);
    toast(`Signed in as ${APP.user.full_name || APP.user.username}!`);
  } catch (err) {
    if (errEl) errEl.textContent = err.message;
  }
}

async function submitAuth(e, mode) {
  e.preventDefault();
  const errEl = $('#auth-err');
  const btn = $('#auth-submit-btn');
  errEl.textContent = '';

  const password = $('#auth-pass').value;
  if (mode === 'register') {
    const fullName = $('#auth-name').value.trim();
    const username = $('#auth-user').value.trim();
    const email = $('#auth-email').value.trim();
    const pass2 = $('#auth-pass2') ? $('#auth-pass2').value : password;

    if (!fullName || fullName.replace(/[^a-zA-Z]/g, '').length < 2) {
      errEl.textContent = 'Please enter your full name (at least 2 alphabetic letters).';
      return;
    }
    if (username.includes('@')) {
      errEl.textContent = 'Username cannot contain @. Enter a short handle (e.g. yogeshwari09) here, and put your email in Valid Email Address below.';
      return;
    }
    if (username.length < 3 || username.length > 30 || !/^[a-zA-Z][a-zA-Z0-9_.-]{2,29}$/.test(username) || /\.\.|__/.test(username)) {
      errEl.textContent = 'Username must start with a letter and be 3–30 characters (letters, numbers, _, ., -).';
      return;
    }
    const emailErr = validateClientEmail(email);
    if (emailErr) {
      errEl.textContent = emailErr;
      return;
    }
    if (password.length < 8 || password.length > 128) {
      errEl.textContent = 'Password must be at least 8 characters long.';
      return;
    }
    if (/\s/.test(password)) {
      errEl.textContent = 'Password cannot contain spaces.';
      return;
    }
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password) || !/[^a-zA-Z0-9\s]/.test(password)) {
      errEl.textContent = 'Password must include letters, numbers, and at least one symbol (such as @, /, !, #, $, %, &).';
      return;
    }
    if (/^(.)\1+$/.test(password)) {
      errEl.textContent = 'Password cannot be a single repeated character.';
      return;
    }
    if (password.toLowerCase() === username.toLowerCase() || password.toLowerCase() === email.toLowerCase()) {
      errEl.textContent = 'Password cannot be identical to your username or email.';
      return;
    }
    if (password !== pass2) {
      errEl.textContent = 'Passwords do not match. Please re-enter carefully.';
      return;
    }
  } else {
    const login = $('#auth-login').value.trim();
    if (!login || !password) {
      errEl.textContent = 'Please enter both your username/email and password.';
      return;
    }
  }

  if (btn) btn.disabled = true;
  try {
    let data;
    if (mode === 'register') {
      data = await api('/api/auth/register', {
        method: 'POST',
        body: {
          full_name: $('#auth-name').value.trim(),
          username: $('#auth-user').value.trim(),
          email: $('#auth-email').value.trim().toLowerCase(),
          password
        }
      });
    } else {
      data = await api('/api/auth/login', {
        method: 'POST',
        body: { login: $('#auth-login').value.trim(), password }
      });
    }
    if (data.token && typeof localStorage !== 'undefined') {
      localStorage.setItem('gate26_token', data.token);
    }
    APP.user = data.user;
    closeModal();
    await loadSyllabus();
    checkLegacyBanner();
    renderSidebar();
    navigate(APP.route);
    toast(`Welcome, ${APP.user.full_name || APP.user.username}!`);
  } catch (err) {
    errEl.textContent = err.message;
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function logoutUser() {
  try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
  if (typeof localStorage !== 'undefined') localStorage.removeItem('gate26_token');
  APP.user = null;
  APP.plannerCache = null;
  renderSidebar();
  navigate(APP.route);
  toast('Signed out.');
}

/* Legacy gate26 localStorage Migration */
function checkLegacyBanner() {
  const banner = $('#legacy-banner');
  if (!APP.user) { banner.innerHTML = ''; return; }
  const raw = localStorage.getItem('gate26');
  const synced = localStorage.getItem('gate26_synced_' + APP.user.id);
  if (raw && !synced) {
    banner.innerHTML = `
      <div class="card compact" style="margin:12px 20px 0;border-left:4px solid var(--ac);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div><b>Previous GATEPrep browser data detected!</b> Import your saved notes, hours, roadmap, and mistakes into your account.</div>
        <div class="row">
          <button class="btn sm" onclick="syncLegacyData()">Import to Account</button>
          <button class="btn g sm" onclick="localStorage.setItem('gate26_synced_${APP.user.id}','skip');checkLegacyBanner()">Dismiss</button>
        </div>
      </div>
    `;
  } else {
    banner.innerHTML = '';
  }
}

async function syncLegacyData() {
  try {
    const raw = JSON.parse(localStorage.getItem('gate26') || '{}');
    const res = await api('/api/sync-legacy', { method: 'POST', body: raw });
    localStorage.setItem('gate26_synced_' + APP.user.id, '1');
    checkLegacyBanner();
    toast(`Imported ${res.imported.notes} notes, ${res.imported.sessions} study logs, ${res.imported.errors} mistakes.`);
    navigate(APP.route);
  } catch (err) {
    toast(err.message);
  }
}

/* Global Search */
async function runGlobalSearch() {
  const q = ($('#global-search').value || '').trim();
  if (!q) return toast('Type a keyword such as "Deadlock" to search.');
  try {
    const { results } = await api('/api/search?q=' + encodeURIComponent(q));
    APP.route = 'search';
    renderSidebar();
    const sec = (title, arr, fn) => arr && arr.length
      ? `<div class="card"><h2>${title} <span class="pill">${arr.length}</span></h2>${arr.map(fn).join('')}</div>`
      : '';
    const html = `
      <div class="between" style="margin-bottom:12px">
        <h1>Search Results for "${esc(q)}"</h1>
        <button class="btn g sm" onclick="navigate('dashboard')">Back to Dashboard</button>
      </div>
      ${sec('Syllabus Topics', results.topics, t => `<div class="list-row" onclick="APP.selectedTopicId=${t.id};navigate('subjects-topics')"><b>${esc(t.name)}</b> <span class="mu">· ${esc(t.subject_name)}</span><div class="mu">${esc(t.description)}</div></div>`)}
      ${sec('Questions & PYQs', results.questions, qx => `<div class="list-row" onclick="APP.selectedQuestionId=${qx.id};navigate('solutions')"><b>[${qx.q_type} · ${qx.marks}m${qx.is_pyq ? ' · PYQ ' + qx.year : ''}]</b> ${esc(qx.stem)} <div class="mu">${esc(qx.subject_name)}${qx.topic_name ? ' · ' + esc(qx.topic_name) : ''}</div></div>`)}
      ${sec('Question Papers', results.papers, p => `<div class="list-row" onclick="APP.selectedPaperId=${p.id};navigate('pyq-hub')"><b>${esc(p.title)}</b> <span class="pill">${esc(p.verification_status)}</span></div>`)}
      ${sec('Study Notes', results.notes, n => `<div class="list-row" onclick="navigate('notes')"><b>${esc(n.title)}</b> <span class="pill">${esc(n.category)}</span></div>`)}
      ${sec('Study Guides & Resource Library', results.study_resources, r => `<div class="list-row" onclick="navigate('resources')"><b>${esc(r.title)}</b> <span class="pill ac">${esc(r.resource_type)}</span> <span class="mu">· ${esc(r.original_repo)}</span></div>`)}
      ${sec('Video Lectures', results.videos, v => `<div class="list-row" onclick="if(typeof vidActiveId!=='undefined')vidActiveId=${v.id};navigate('videos')"><b>${esc(v.title)}</b> <span class="mu">· ${esc(v.channel)} · ${esc(v.subject_name)}</span></div>`)}
      ${sec('Formulas', results.formulas, f => `<div class="list-row" onclick="navigate('formulas')"><b>${esc(f.title)}</b>: <code>${esc(f.expression)}</code> <span class="mu">· ${esc(f.subject_name)}</span></div>`)}
      ${sec('Bookmarks', results.bookmarks, b => `<div class="list-row" onclick="navigate('bookmarks')"><b>${esc(b.title)}</b> <span class="pill">${esc(b.entity_type)}</span></div>`)}
    `;
    const isEmpty = Object.values(results).every(a => !a || !a.length);
    $('#app').innerHTML = isEmpty ? `<div class="card"><h2>No results found for "${esc(q)}"</h2><div class="mu">Try searching another GATE CS concept like "BCNF", "Master Theorem", "Paging", or "TCP".</div></div>` : html;
  } catch (err) {
    toast(err.message);
  }
}

async function toggleBookmark(entityType, entityId, title, meta = {}) {
  if (!APP.user) return showAuthModal('login');
  try {
    const res = await api('/api/bookmarks/toggle', {
      method: 'POST',
      body: { entity_type: entityType, entity_id: entityId, title, meta }
    });
    toast(res.bookmarked ? 'Added to Bookmarks.' : 'Removed from Bookmarks.');
    return res.bookmarked;
  } catch (err) {
    toast(err.message);
  }
}

async function loadSyllabus() {
  APP.syllabus = await api('/api/syllabus');
}

function getAllTopicsFlat() {
  if (!APP.syllabus) return [];
  return APP.syllabus.subjects.flatMap(s => s.units.flatMap(u => u.topics.map(t => ({ ...t, subject_name: s.name, unit_name: u.name }))));
}

function authRequiredCard(featureName) {
  return `
    <div class="card" style="text-align:center;padding:34px 20px">
      <h2>Sign in to access ${esc(featureName)}</h2>
      <div class="mu" style="max-width:460px;margin:6px auto 16px">Your study progress, notes, tests, error notebook, and analytics are stored privately per user in SQLite.</div>
      <button class="btn" onclick="showAuthModal('login')">Sign In or Create Free Student Account</button>
    </div>
  `;
}

function buildCurrentPath() {
  if (APP.route === 'dashboard') return '/';
  if (APP.route === 'subjects') {
    if (!APP.selectedSubjectId) return '/subjects';
    const subj = (APP.syllabus?.subjects || []).find(s => s.id === APP.selectedSubjectId);
    const slug = subj ? getSubjectMeta(subj).slug : APP.selectedSubjectId;
    const sec = typeof subjSection !== 'undefined' && subjSection && subjSection !== 'overview' ? '/' + subjSection : '';
    return `/subjects/${slug}${sec}`;
  }
  if (APP.route === 'subjects-topics' && APP.selectedTopicId) {
    const t = getAllTopicsFlat().find(x => x.id === APP.selectedTopicId);
    const subj = t ? (APP.syllabus?.subjects || []).find(s => s.id === t.subject_id) : null;
    const slug = subj ? getSubjectMeta(subj).slug : 'topic';
    const tab = typeof topicTab !== 'undefined' && topicTab !== 'learn' && topicTab !== 'reading' ? topicTab : 'videos';
    const tSlug = t ? slugifyText(t.name) : APP.selectedTopicId;
    return `/subjects/${slug}/${tab}/${tSlug}`;
  }
  return '/' + APP.route;
}

function parseLocationToState(pathname) {
  const parts = String(pathname || '/').replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  if (!parts.length || parts[0] === 'dashboard') return { route: 'dashboard' };
  if (parts[0] === 'subjects') {
    if (parts.length === 1) return { route: 'subjects', subjectId: null, section: 'overview' };
    const subj = findSubjectBySlug(parts[1]) || (APP.syllabus?.subjects || []).find(s => String(s.id) === parts[1]);
    if (!subj) return { route: 'subjects', subjectId: null, section: 'overview' };
    if (parts.length === 2) return { route: 'subjects', subjectId: subj.id, section: 'overview' };
    const sec = parts[2];
    if (parts.length >= 4) {
      const tSlug = parts[3];
      const topics = subj.units.flatMap(u => u.topics);
      const tObj = topics.find(t => slugifyText(t.name) === tSlug || String(t.id) === tSlug);
      if (tObj) return { route: 'subjects-topics', subjectId: subj.id, topicId: tObj.id, tab: (!sec || sec === 'reading' || sec === 'learn') ? 'videos' : sec };
    }
    if (VALID_SUBJ_SECTIONS.includes(sec)) return { route: 'subjects', subjectId: subj.id, section: sec };
    return { route: 'subjects', subjectId: subj.id, section: 'overview' };
  }
  return { route: parts[0] };
}

async function navigate(route, pushHistory = true, replaceHistory = false) {
  APP.route = route;
  if (pushHistory && typeof window !== 'undefined' && window.history?.pushState) {
    const nextUrl = buildCurrentPath();
    const stateObj = { route, subjectId: APP.selectedSubjectId, topicId: APP.selectedTopicId, subjSection: typeof subjSection !== 'undefined' ? subjSection : 'overview', topicTab: typeof topicTab !== 'undefined' ? topicTab : 'videos' };
    if (replaceHistory && window.history.replaceState) {
      window.history.replaceState(stateObj, '', nextUrl);
    } else if (window.location.pathname !== nextUrl) {
      window.history.pushState(stateObj, '', nextUrl);
    }
  }
  toggleSidebar(false);
  renderSidebar();
  const main = $('#app');
  main.innerHTML = '<div class="card mu">Loading...</div>';

  const routes = {
    'dashboard': renderDashboard,
    'study-plan': renderStudyPlan,
    'subjects': renderSubjectsHome,
    'syllabus': renderSubjectsHome,
    'subjects-topics': renderTopicWorkspace,
    'resources': renderLearningResources,
    'videos': renderVideoLibrary,
    'notes': renderNotesLibrary,
    'pyq-hub': renderPyqHub,
    'question-bank': renderQuestionBank,
    'practice-tests': renderMockAndPracticeHub,
    'mock-exams': renderMockAndPracticeHub,
    'test-result': renderTestResultView,
    'solutions': renderSolutionsView,
    'revision': renderRevisionAndPriorityHub,
    'priority': renderRevisionAndPriorityHub,
    'analytics': renderAnalyticsView,
    'bookmarks': renderBookmarksView,
    'formulas': renderFormulasView,
    'concepts': renderConceptsView,
    'downloads': renderDownloadsView,
    'settings': renderSettingsAndTools,
    'admin': renderAdminCMS
  };

  try {
    const fn = routes[route] || renderDashboard;
    await fn();
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      if (!(route === 'videos' && typeof vidActiveId !== 'undefined' && vidActiveId)) {
        window.scrollTo(0, 0);
      }
    }
  } catch (err) {
    main.innerHTML = `<div class="card"><h2 class="bad">Could not load view</h2><div class="mu">${esc(err.message)}</div></div>`;
  }
}

window.addEventListener('popstate', () => {
  const st = parseLocationToState(window.location.pathname);
  if (st.route !== 'test-result' && typeof lastTestReport !== 'undefined') lastTestReport = null;
  APP.selectedSubjectId = st.subjectId ?? null;
  if (st.topicId) APP.selectedTopicId = st.topicId;
  if (st.section && typeof subjSection !== 'undefined') subjSection = st.section;
  if (st.tab && typeof topicTab !== 'undefined') topicTab = st.tab;
  navigate(st.route, false);
});

async function bootApp() {
  applyScreenZoom();
  applyTheme();
  try {
    const me = await api('/api/auth/me');
    APP.user = me.user;
  } catch { APP.user = null; }
  renderSidebar();
  let bootError = null;
  try {
    await loadSyllabus();
  } catch (err) {
    bootError = err;
  }
  renderSidebar();
  checkLegacyBanner();
  renderGlobalTimer();
  if (bootError) {
    $('#app').innerHTML = `<div class="card"><h2 class="bad">Could not connect to GATEPrep 2028 API</h2><div class="mu" style="margin:6px 0 12px">${esc(bootError.message || 'Unknown startup error')}</div><button class="btn sm" onclick="bootApp()">Retry Connection</button></div>`;
    return;
  }
  const initSt = parseLocationToState(window.location.pathname);
  APP.selectedSubjectId = initSt.subjectId ?? null;
  if (initSt.topicId) APP.selectedTopicId = initSt.topicId;
  if (initSt.section && typeof subjSection !== 'undefined') subjSection = initSt.section;
  if (initSt.tab && typeof topicTab !== 'undefined') topicTab = initSt.tab;
  navigate(initSt.route, false);
}
