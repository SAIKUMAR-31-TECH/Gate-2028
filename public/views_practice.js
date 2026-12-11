/* 9. QUESTION BANK */
let qbFilter = {
  subject_id: '', topic_id: '', subtopic: '', year: '', q_type: '',
  marks: '', difficulty: '', has_answer: '', has_solution: '', q: '',
  offset: 0, limit: 40, view: 'single'
};
let qbList = [], qbTotal = 0, qbYears = [], qbIdx = 0, qbAnswers = {}, qbChecked = {}, qbStartTs = Date.now();

async function renderQuestionBank() {
  const params = new URLSearchParams();
  if (qbFilter.subject_id) params.set('subject_id', qbFilter.subject_id);
  if (qbFilter.topic_id) params.set('topic_id', qbFilter.topic_id);
  if (qbFilter.subtopic) params.set('subtopic', qbFilter.subtopic);
  if (qbFilter.year) params.set('year', qbFilter.year);
  if (qbFilter.q_type) params.set('q_type', qbFilter.q_type);
  if (qbFilter.marks) params.set('marks', qbFilter.marks);
  if (qbFilter.difficulty) params.set('difficulty', qbFilter.difficulty);
  if (qbFilter.has_answer) params.set('has_answer', qbFilter.has_answer);
  if (qbFilter.has_solution) params.set('has_solution', qbFilter.has_solution);
  if (qbFilter.q) params.set('q', qbFilter.q);
  params.set('limit', String(qbFilter.limit));
  params.set('offset', String(qbFilter.offset));

  const res = await api('/api/questions?' + params.toString());
  qbList = res.questions;
  qbTotal = res.total ?? qbList.length;
  qbYears = res.years || [];
  if (qbIdx >= qbList.length) qbIdx = 0;

  const subjects = APP.syllabus?.subjects || [];
  const selSubj = subjects.find(s => String(s.id) === String(qbFilter.subject_id));
  const subjTopics = selSubj ? selSubj.units.flatMap(u => u.topics) : [];

  let activeDetail = null;
  if (qbList.length && qbFilter.view === 'single') {
    activeDetail = await api(`/api/questions/${qbList[qbIdx].id}`);
  }

  $('#app').innerHTML = `
    <div class="between" style="margin-bottom:10px">
      <div>
        <h1 style="margin:0">Built-In Question Library</h1>
        <div class="mu">${qbTotal} canonical questions matching filters (showing ${qbTotal ? qbFilter.offset + 1 : 0}–${Math.min(qbTotal, qbFilter.offset + qbList.length)}) · Deduplicated across sources</div>
      </div>
      <div class="seg" style="margin:0">
        <button class="${qbFilter.view === 'single' ? 'on' : ''}" onclick="qbFilter.view='single';renderQuestionBank()">Practice Mode</button>
        <button class="${qbFilter.view === 'list' ? 'on' : ''}" onclick="qbFilter.view='list';renderQuestionBank()">List View</button>
      </div>
    </div>

    <div class="card compact">
      <div class="row" style="margin-bottom:8px">
        <input id="qb-q" value="${esc(qbFilter.q)}" placeholder="Search question text, topic, Q#..." style="flex:1;min-width:190px" onkeydown="if(event.key==='Enter'){qbFilter.q=this.value;qbFilter.offset=0;qbIdx=0;renderQuestionBank()}">
        <input id="qb-sub" value="${esc(qbFilter.subtopic)}" placeholder="Subtopic filter..." style="width:150px" onkeydown="if(event.key==='Enter'){qbFilter.subtopic=this.value;qbFilter.offset=0;qbIdx=0;renderQuestionBank()}">
        <button class="btn sm" onclick="qbFilter.q=$('#qb-q').value;qbFilter.subtopic=$('#qb-sub').value;qbFilter.offset=0;qbIdx=0;renderQuestionBank()">Apply</button>
        <button class="btn g sm" onclick="qbFilter={subject_id:'',topic_id:'',subtopic:'',year:'',q_type:'',marks:'',difficulty:'',has_answer:'',has_solution:'',q:'',offset:0,limit:40,view:qbFilter.view};qbIdx=0;renderQuestionBank()">Reset</button>
      </div>
      <div class="row">
        <select onchange="qbFilter.year=this.value;qbFilter.offset=0;qbIdx=0;renderQuestionBank()">
          <option value="">All Years</option>
          ${qbYears.map(y => `<option value="${y}" ${String(qbFilter.year) === String(y) ? 'selected' : ''}>${y}</option>`).join('')}
        </select>
        <select onchange="qbFilter.subject_id=this.value;qbFilter.topic_id='';qbFilter.offset=0;qbIdx=0;renderQuestionBank()">
          <option value="">All Subjects</option>
          ${subjects.map(s => `<option value="${s.id}" ${String(qbFilter.subject_id) === String(s.id) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
        </select>
        <select onchange="qbFilter.topic_id=this.value;qbFilter.offset=0;qbIdx=0;renderQuestionBank()" ${!subjTopics.length ? 'disabled' : ''}>
          <option value="">All Topics</option>
          ${subjTopics.map(t => `<option value="${t.id}" ${String(qbFilter.topic_id) === String(t.id) ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
        </select>
        <select onchange="qbFilter.q_type=this.value;qbFilter.offset=0;qbIdx=0;renderQuestionBank()">
          <option value="">All Types</option>
          <option ${qbFilter.q_type === 'MCQ' ? 'selected' : ''}>MCQ</option>
          <option ${qbFilter.q_type === 'MSQ' ? 'selected' : ''}>MSQ</option>
          <option ${qbFilter.q_type === 'NAT' ? 'selected' : ''}>NAT</option>
        </select>
        <select onchange="qbFilter.marks=this.value;qbFilter.offset=0;qbIdx=0;renderQuestionBank()">
          <option value="">All Marks</option>
          <option value="1" ${qbFilter.marks === '1' ? 'selected' : ''}>1 Mark</option>
          <option value="2" ${qbFilter.marks === '2' ? 'selected' : ''}>2 Marks</option>
        </select>
        <select onchange="qbFilter.difficulty=this.value;qbFilter.offset=0;qbIdx=0;renderQuestionBank()">
          <option value="">Difficulty</option>
          <option ${qbFilter.difficulty === 'Easy' ? 'selected' : ''}>Easy</option>
          <option ${qbFilter.difficulty === 'Medium' ? 'selected' : ''}>Medium</option>
          <option ${qbFilter.difficulty === 'Hard' ? 'selected' : ''}>Hard</option>
        </select>
        <select onchange="qbFilter.has_answer=this.value;qbFilter.offset=0;qbIdx=0;renderQuestionBank()">
          <option value="">Answer: Any</option>
          <option value="1" ${qbFilter.has_answer === '1' ? 'selected' : ''}>Has Answer</option>
          <option value="0" ${qbFilter.has_answer === '0' ? 'selected' : ''}>Missing Answer</option>
        </select>
        <select onchange="qbFilter.has_solution=this.value;qbFilter.offset=0;qbIdx=0;renderQuestionBank()">
          <option value="">Solution: Any</option>
          <option value="1" ${qbFilter.has_solution === '1' ? 'selected' : ''}>Has Solution</option>
          <option value="0" ${qbFilter.has_solution === '0' ? 'selected' : ''}>No Solution Yet</option>
        </select>
      </div>
      <div class="between" style="margin-top:8px">
        <div class="row">
          <button class="btn g sm" onclick="qbFilter.offset=Math.max(0,qbFilter.offset-qbFilter.limit);qbIdx=0;renderQuestionBank()" ${qbFilter.offset === 0 ? 'disabled' : ''}>← Prev Page</button>
          <button class="btn g sm" onclick="qbFilter.offset+=qbFilter.limit;qbIdx=0;renderQuestionBank()" ${qbFilter.offset + qbList.length >= qbTotal ? 'disabled' : ''}>Next Page →</button>
        </div>
        ${APP.user && Object.keys(qbAnswers).length ? `<button class="btn ok-btn sm" onclick="finishQbSession()">Finish & Save Session (${Object.keys(qbAnswers).length})</button>` : ''}
      </div>
    </div>

    ${!qbList.length ? `<div class="card mu">No questions match those filters.</div>` : ''}

    ${qbFilter.view === 'list' && qbList.length ? `
      <div class="card">
        ${qbList.map((q, i) => `
          <div class="list-row" onclick="qbIdx=${i};qbFilter.view='single';renderQuestionBank()">
            <div class="between">
              <div><b>${q.year ? 'GATE ' + q.year + (q.session_set ? ' ' + esc(q.session_set) : '') + ' ' + esc(q.question_number) + ' · ' : 'Q' + (qbFilter.offset + i + 1) + '. '}</b>${esc(q.stem.slice(0, 180))}${q.stem.length > 180 ? '…' : ''}</div>
              <div class="row">
                <span class="pill ac">${q.q_type}</span>
                <span class="pill">${q.marks}m</span>
                <span class="pill ${q.has_solution ? 'ok' : ''}">${q.has_solution ? 'Solution' : 'No Sol'}</span>
              </div>
            </div>
            <div class="mu">${esc(q.subject_name)}${q.topic_name ? ' · ' + esc(q.topic_name) : ''}${q.subtopic_name ? ' · ' + esc(q.subtopic_name) : ''} · Answer: ${esc(q.answer_status)}</div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    ${qbFilter.view === 'single' && activeDetail ? (() => {
      const q = activeDetail.question;
      const sol = activeDetail.solution;
      const ans = qbAnswers[q.id];
      const chk = qbChecked[q.id];
      return `
        <div class="card">
          <div class="between">
            <div class="row">
              ${q.year ? `<span class="pill ac">GATE ${q.year} ${esc(q.session_set)} ${esc(q.question_number)}</span>` : ''}
              <span class="pill ac">${esc(q.subject_name)}</span>
              ${q.topic_name ? `<span class="pill">${esc(q.topic_name)}</span>` : ''}
              <span class="pill">${q.q_type} · ${q.marks} mark${q.marks > 1 ? 's' : ''}</span>
              <span class="pill ${q.answer_status === 'official_verified' ? 'ok' : q.answer_status === 'missing' ? 'bad' : 'warn'}">${esc(q.answer_status)}</span>
              <span class="pill">${q.sources?.length || 1} source(s)</span>
            </div>
            <div class="row">
              <span class="mu">Item ${qbIdx + 1} of ${qbList.length}</span>
              <button class="btn g sm" onclick="toggleBookmark('question',${q.id},'${esc(q.stem.slice(0, 60))}')">🔖</button>
            </div>
          </div>
          <h3 style="margin:18px 0 14px;font-size:16px;line-height:1.7;white-space:pre-wrap">${esc(q.stem)}</h3>
          ${renderQuestionInputHtml(q, ans, 'setQbAnswer')}

          <div class="row" style="margin-top:18px;padding-top:14px;border-top:1px solid var(--bd)">
            <button class="btn g sm" onclick="qbIdx=Math.max(0,qbIdx-1);qbStartTs=Date.now();renderQuestionBank()" ${qbIdx === 0 ? 'disabled' : ''}>← Prev</button>
            <button class="btn sm" onclick="checkQbAnswer(${q.id})">Check Answer</button>
            <button class="btn g sm" onclick="qbChecked[${q.id}]=qbChecked[${q.id}]||{revealed:true};qbChecked[${q.id}].revealed=true;renderQuestionBank()">Show Solution</button>
            <button class="btn g sm" onclick="qbIdx=Math.min(qbList.length-1,qbIdx+1);qbStartTs=Date.now();renderQuestionBank()">Skip / Next →</button>
            <button class="btn g sm" style="margin-left:auto" onclick="APP.selectedQuestionId=${q.id};navigate('solutions')">Full Solution & Sources</button>
          </div>

          ${chk ? `
            <div class="card compact" style="margin-top:16px;padding:18px 20px;background:var(--surface-2);border-left:4px solid ${chk.correct === true ? 'var(--ok)' : chk.correct === false ? 'var(--bad)' : 'var(--ac)'}">
              ${chk.correct !== undefined ? `<div style="margin-bottom:8px"><b>${chk.correct ? '✔ Correct!' : '✘ Incorrect'}</b> · Expected Answer: <b>${esc(formatExpectedAnswer(q))}</b></div>` : ''}
              ${chk.revealed ? (sol ? `
                <div style="margin-top:10px">
                  <span class="pill">${esc(sol.source_type)}</span>
                  <div class="md-body" style="margin-top:10px;line-height:1.72">${formatRichContent(sol.steps_md || sol.why_correct)}</div>
                  ${sol.shortcut_method ? `<div class="mu" style="margin-top:8px"><b>Shortcut:</b> ${esc(sol.shortcut_method)}</div>` : ''}
                </div>
              ` : '<div class="mu" style="margin-top:8px">Solution not available yet.</div>') : ''}
            </div>
          ` : ''}
        </div>
      `;
    })() : ''}
  `;
}

function renderQuestionInputHtml(q, curVal, fnName) {
  if (q.q_type === 'MCQ') {
    return q.options.map((opt, idx) => `
      <label class="opt">
        <input type="radio" name="q_${q.id}" ${Number(curVal) === idx && curVal !== undefined && curVal !== null ? 'checked' : ''} onchange="${fnName}(${q.id},${idx})">
        <span><b>${String.fromCharCode(65 + idx)}.</b> ${esc(opt)}</span>
      </label>
    `).join('');
  }
  if (q.q_type === 'MSQ') {
    const arr = Array.isArray(curVal) ? curVal : [];
    return q.options.map((opt, idx) => `
      <label class="opt">
        <input type="checkbox" ${arr.includes(idx) ? 'checked' : ''} onchange="toggleMsqOption(${q.id},${idx},this.checked,'${fnName}')">
        <span><b>${String.fromCharCode(65 + idx)}.</b> ${esc(opt)}</span>
      </label>
    `).join('');
  }
  return `<input type="text" inputmode="decimal" value="${esc(curVal ?? '')}" placeholder="Enter numerical value" oninput="${fnName}(${q.id},this.value)" style="width:240px">`;
}

function toggleMsqOption(qId, optIdx, checked, fnName) {
  const cur = (fnName === 'setQbAnswer' ? qbAnswers[qId] : activeTest?.answers[qId]) || [];
  const next = new Set(Array.isArray(cur) ? cur : []);
  if (checked) next.add(optIdx); else next.delete(optIdx);
  window[fnName](qId, [...next].sort((a, b) => a - b));
}

function setQbAnswer(qId, val) {
  if (val === '' || val === null) delete qbAnswers[qId];
  else qbAnswers[qId] = val;
}

function formatExpectedAnswer(q) {
  const ek = q.answer_key;
  if (q.q_type === 'MCQ' && q.options[ek] !== undefined) return `${String.fromCharCode(65 + Number(ek))} (${q.options[ek]})`;
  if (q.q_type === 'MSQ' && Array.isArray(ek)) return ek.map(i => String.fromCharCode(65 + i)).join(', ');
  return String(ek);
}

function checkQbAnswer(qId) {
  const q = qbList.find(x => x.id === qId);
  if (!q) return;
  const val = qbAnswers[qId];
  if (val === undefined || val === '' || (Array.isArray(val) && !val.length)) {
    return toast('Select or enter an answer first.');
  }
  let correct = false;
  if (q.q_type === 'MCQ') correct = Number(val) === Number(q.answer_key);
  else if (q.q_type === 'MSQ') {
    const a = [...val].sort((x, y) => x - y), e = [...q.answer_key].sort((x, y) => x - y);
    correct = a.length === e.length && a.every((v, i) => v === e[i]);
  } else {
    correct = Number.isFinite(Number(val)) && Math.abs(Number(val) - Number(q.answer_key)) <= 0.01;
  }
  qbChecked[qId] = { correct, revealed: true };
  renderQuestionBank();
}

async function finishQbSession() {
  if (!APP.user) return showAuthModal('login');
  const answers = Object.entries(qbAnswers).map(([qid, selected]) => ({
    question_id: Number(qid), selected, time_spent_sec: 30
  }));
  const report = await api('/api/tests/submit', {
    method: 'POST',
    body: { mode: 'Question Bank Practice', title: 'Custom Question Bank Session', answers, duration_sec: answers.length * 30 }
  });
  qbAnswers = {};
  qbChecked = {};
  activeTest = null;
  captureReportReturnState();
  lastTestReport = report;
  reportFilter = 'all';
  navigate('test-result');
  toast('Practice session saved to analytics!');
}

/* 10 & 11. PRACTICE TEST CENTRE & FULL-LENGTH GATE MOCK EXAMS */
let activeTest = null, testTimerInt = null, lastTestReport = null, reportFilter = 'all', reportReturnState = null;

function captureReportReturnState() {
  if (typeof APP === 'undefined') return;
  if (['test-result', 'practice-tests'].includes(APP.route)) return;
  reportReturnState = {
    route: APP.route === 'mock-exams' ? 'mock-exams' : APP.route,
    subjectId: APP.selectedSubjectId ?? null,
    subjSection: typeof subjSection !== 'undefined' ? subjSection : 'overview',
    topicId: APP.selectedTopicId ?? null,
    topicTab: typeof topicTab !== 'undefined' ? topicTab : 'videos',
    mockHubTab: typeof mockHubTab !== 'undefined' ? mockHubTab : 'subjects'
  };
}

async function startTopicPractice(topicId, topicName) {
  if (!APP.user) return showAuthModal('login');
  await launchGeneratedTest({ mode: 'Topic Practice', title: `Topic Test: ${topicName}`, topic_ids: [topicId], count: 20 });
}

async function launchGeneratedTest(config) {
  if (!APP.user) return showAuthModal('login');
  try {
    const data = await api('/api/tests/generate', { method: 'POST', body: config });
    if (!data.questions.length) {
      return toast('No questions match this selection yet. Import or add questions first.');
    }
    captureReportReturnState();
    activeTest = {
      mode: config.mode,
      title: config.title || config.mode,
      config: config.config || {},
      questions: data.questions,
      idx: 0,
      answers: {},
      marked: {},
      visited: { 0: true },
      timeSpent: {},
      qTs: Date.now(),
      startedAt: Date.now(),
      endAt: Date.now() + data.time_limit_min * 60000,
      sectionFilter: 'ALL'
    };
    lastTestReport = null;
    clearInterval(testTimerInt);
    testTimerInt = setInterval(tickActiveTest, 1000);
    navigate(config.mode === 'Full-Length GATE Mock' ? 'mock-exams' : 'practice-tests');
  } catch (err) { toast(err.message); }
}

function tickActiveTest() {
  if (!activeTest) { clearInterval(testTimerInt); return; }
  const rem = Math.max(0, activeTest.endAt - Date.now());
  const el = $('#exam-clock');
  if (el) {
    const h = Math.floor(rem / 3600000), m = Math.floor((rem % 3600000) / 60000), s = Math.floor((rem % 60000) / 1000);
    el.textContent = (h > 0 ? String(h).padStart(2, '0') + ':' : '') + `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    if (rem < 120000) el.className = 'bad';
  }
  if (rem <= 0) submitActiveTest(true);
}

function recordCurrentQuestionTime() {
  if (!activeTest) return;
  const q = activeTest.questions[activeTest.idx];
  if (!q) return;
  const dt = Math.round((Date.now() - activeTest.qTs) / 1000);
  activeTest.timeSpent[q.id] = (activeTest.timeSpent[q.id] || 0) + dt;
  activeTest.qTs = Date.now();
}

let _quizAutosaveTimer = null;
function setTestAnswer(qId, val) {
  if (!activeTest) return;
  if (val === '' || val === null) delete activeTest.answers[qId];
  else activeTest.answers[qId] = val;
  localStorage.setItem('gateprep_autosave', JSON.stringify({ title: activeTest.title, answers: activeTest.answers }));
  if (APP.user && activeTest.config?.topic_id) {
    const cfg = activeTest.config;
    const remSec = Math.max(60, Math.round((activeTest.endAt - Date.now()) / 1000));
    const snapshot = {
      topic_id: cfg.topic_id,
      set_key: cfg.set_key,
      title: activeTest.title,
      question_ids: activeTest.questions.map(x => x.id),
      answers: activeTest.answers,
      idx: activeTest.idx,
      remaining_sec: remSec
    };
    clearTimeout(_quizAutosaveTimer);
    _quizAutosaveTimer = setTimeout(() => {
      api(`/api/topics/${cfg.topic_id}/progress`, { method: 'PATCH', body: { quiz_in_progress: snapshot } }).catch(() => {});
    }, 600);
  }
}

async function submitActiveTest(auto = false) {
  if (!activeTest) return;
  recordCurrentQuestionTime();
  clearInterval(testTimerInt);
  clearTimeout(_quizAutosaveTimer);
  const answers = activeTest.questions.map(q => ({
    question_id: q.id,
    selected: activeTest.answers[q.id] !== undefined ? activeTest.answers[q.id] : null,
    time_spent_sec: activeTest.timeSpent[q.id] || 0,
    marked_review: !!activeTest.marked[q.id]
  }));
  const durationSec = Math.round((Date.now() - activeTest.startedAt) / 1000);
  const mode = activeTest.mode;
  const title = activeTest.title;
  const cfg = activeTest.config || {};
  try {
    const report = await api('/api/tests/submit', { method: 'POST', body: { mode, title, config: cfg, answers, duration_sec: durationSec } });
    if (cfg.topic_id) {
      await api(`/api/topics/${cfg.topic_id}/progress`, { method: 'PATCH', body: { quiz_in_progress: null, add_time_sec: durationSec } }).catch(() => {});
    }
    localStorage.removeItem('gateprep_autosave');
    activeTest = null;
    report.title = report.title || title;
    report.mode = report.mode || mode;
    lastTestReport = report;
    reportFilter = 'all';
    if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0, 0);
    toast(auto ? 'Time expired — test auto-submitted.' : 'Test submitted and saved.');
    navigate('test-result', true, true);
  } catch (err) { toast(err.message); }
}

function renderActiveExamInterface() {
  const t = activeTest;
  const q = t.questions[t.idx];
  t.visited[t.idx] = true;
  const isMock = t.mode === 'Full-Length GATE Mock';
  const curAns = t.answers[q.id];

  return `
    <div class="card compact">
      <div class="between">
        <div>
          <b>${esc(t.title)}</b>
          ${isMock ? `<div class="row" style="margin-top:4px">
            <button class="btn ${t.sectionFilter === 'ALL' ? '' : 'g'} sm" onclick="activeTest.sectionFilter='ALL';navigate('mock-exams')">All (${t.questions.length})</button>
            <button class="btn ${t.sectionFilter === 'GA' ? '' : 'g'} sm" onclick="const i=activeTest.questions.findIndex(x=>x.subject_code==='GA');if(i>=0){recordCurrentQuestionTime();activeTest.idx=i;}activeTest.sectionFilter='GA';navigate('mock-exams')">General Aptitude</button>
            <button class="btn ${t.sectionFilter === 'TECH' ? '' : 'g'} sm" onclick="const i=activeTest.questions.findIndex(x=>x.subject_code!=='GA');if(i>=0){recordCurrentQuestionTime();activeTest.idx=i;}activeTest.sectionFilter='TECH';navigate('mock-exams')">Technical CS</button>
          </div>` : ''}
        </div>
        <div class="row">
          <span class="pill">Time Left: <b id="exam-clock" style="font-variant-numeric:tabular-nums">--:--</b></span>
          <button class="btn ok-btn sm" onclick="confirmAction('Submit Test?','${t.questions.length - Object.keys(t.answers).length} question(s) are unanswered. Submit now?','Submit Test',()=>submitActiveTest(false))">Submit Test</button>
        </div>
      </div>
    </div>

    <div class="split" style="grid-template-columns:2fr 1fr">
      <div class="card">
        <div class="between">
          <div class="row">
            <span class="pill ac">${esc(q.subject_name)}</span>
            <span class="pill">${q.q_type} · +${q.marks} / ${q.q_type === 'MCQ' ? '−' + (q.marks / 3).toFixed(2) : '0'}</span>
            <span class="pill ${q.is_pyq ? 'warn' : 'ok'}">${q.is_pyq ? 'Official PYQ' : 'Original GATE-Pattern'}</span>
            ${q.difficulty ? `<span class="pill">${esc(q.difficulty)}</span>` : ''}
          </div>
          <span class="mu">Q${t.idx + 1} of ${t.questions.length}</span>
        </div>
        <h3 style="margin:14px 0 12px;font-size:16px;white-space:pre-wrap">${formatMath(q.stem)}</h3>
        ${renderQuestionInputHtml(q, curAns, 'setTestAnswer')}
        <div class="row" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--bd)">
          <button class="btn g sm" onclick="recordCurrentQuestionTime();activeTest.idx=Math.max(0,activeTest.idx-1);navigate('${isMock ? 'mock-exams' : 'practice-tests'}')" ${t.idx === 0 ? 'disabled' : ''}>← Previous</button>
          <button class="btn g sm" onclick="delete activeTest.answers[${q.id}];navigate('${isMock ? 'mock-exams' : 'practice-tests'}')">Clear Response</button>
          <button class="btn g sm" onclick="activeTest.marked[${q.id}]=!activeTest.marked[${q.id}];recordCurrentQuestionTime();if(activeTest.idx<activeTest.questions.length-1)activeTest.idx++;navigate('${isMock ? 'mock-exams' : 'practice-tests'}')">Mark for Review & Next</button>
          <button class="btn sm" style="margin-left:auto" onclick="recordCurrentQuestionTime();if(activeTest.idx<activeTest.questions.length-1)activeTest.idx++;navigate('${isMock ? 'mock-exams' : 'practice-tests'}')">Save & Next →</button>
        </div>
      </div>

      <div class="card">
        <h3>Question Palette</h3>
        <div class="row mu" style="font-size:11.5px;margin-bottom:10px">
          <span class="pill ok">Answered</span>
          <span class="pill" style="background:var(--purp);color:#fff;border-color:transparent">Marked</span>
          <span class="pill">Unanswered</span>
        </div>
        <div class="row">
          ${t.questions.map((x, j) => {
            if (isMock && t.sectionFilter === 'GA' && x.subject_code !== 'GA') return '';
            if (isMock && t.sectionFilter === 'TECH' && x.subject_code === 'GA') return '';
            const ans = t.answers[x.id] !== undefined && t.answers[x.id] !== '';
            const rev = !!t.marked[x.id];
            return `<button class="pal ${j === t.idx ? 'cur' : ''} ${ans ? 'ans' : ''} ${rev ? 'rev' : ''}" onclick="recordCurrentQuestionTime();activeTest.idx=${j};navigate('${isMock ? 'mock-exams' : 'practice-tests'}')">${j + 1}</button>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function formatReportAnswerText(it, val, isUnattempted = false) {
  if (isUnattempted || val === null || val === undefined || val === '') return 'Not Attempted';
  if (val === 'MTA') return 'Marks to All (MTA)';
  const opts = Array.isArray(it.options) ? it.options : [];
  if (it.q_type === 'MCQ') {
    const idx = Number(val);
    if (Number.isInteger(idx) && opts[idx] !== undefined) {
      return `Option ${String.fromCharCode(65 + idx)} — ${opts[idx]}`;
    }
    return String(val);
  }
  if (it.q_type === 'MSQ' && Array.isArray(val)) {
    return val.map(i => (opts[i] !== undefined ? `${String.fromCharCode(65 + Number(i))} (${opts[i]})` : String.fromCharCode(65 + Number(i)))).join(', ') || 'None';
  }
  return Array.isArray(val) ? val.join(', ') : String(val);
}

function closeTestReportAndGoBack() {
  lastTestReport = null;
  reportFilter = 'all';
  const ret = reportReturnState || { route: 'mock-exams', mockHubTab: 'subjects' };
  reportReturnState = null;
  if (ret.subjectId !== undefined) APP.selectedSubjectId = ret.subjectId;
  if (ret.topicId) APP.selectedTopicId = ret.topicId;
  if (ret.subjSection && typeof subjSection !== 'undefined') subjSection = ret.subjSection;
  if (ret.topicTab && typeof topicTab !== 'undefined') topicTab = ret.topicTab;
  mockHubTab = ret.mockHubTab || 'subjects';
  if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0, 0);
  navigate(ret.route || 'mock-exams');
}

function formatStepByStepExplanationHtml(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return '';
  if (txt.includes('\n')) return `<div class="md-body">${formatRichContent(txt)}</div>`;
  const steps = txt
    .split(/(?<=[.!?])\s+(?=(?:[A-Z0-9(]|Step\s+\d|Since|Thus|Therefore|Hence|So,|Formula))/g)
    .map(s => s.trim())
    .filter(Boolean);
  if (steps.length > 1) {
    return `<ol class="report-step-list">${steps.map(s => `<li>${formatMath(s)}</li>`).join('')}</ol>`;
  }
  return `<div class="md-body">${formatRichContent(txt)}</div>`;
}

function renderTestResultView() {
  if (!APP.user) { $('#app').innerHTML = authRequiredCard('Mock Test Result'); return; }
  if (!lastTestReport) {
    mockHubTab = 'subjects';
    navigate('mock-exams', true, true);
    return;
  }
  $('#app').innerHTML = renderReportHtml(lastTestReport);
}

function renderReportHtml(r) {
  const byTopic = {};
  const byDiff = {};
  let sumTimeSec = Number(r.duration_sec || 0);
  const allItems = (r.items || []).map((it, origIdx) => ({ ...it, origIdx }));
  allItems.forEach(it => {
    const k = it.topic_name || it.subject_name || 'General';
    byTopic[k] = byTopic[k] || { name: k, topic_id: it.topic_id || null, total: 0, correct: 0 };
    byTopic[k].total++;
    if (it.is_correct) byTopic[k].correct++;

    const dkKey = it.difficulty || 'Medium';
    byDiff[dkKey] = byDiff[dkKey] || { name: dkKey, total: 0, correct: 0 };
    byDiff[dkKey].total++;
    if (it.is_correct) byDiff[dkKey].correct++;

    if (!r.duration_sec) sumTimeSec += Number(it.time_spent_sec || 0);
  });
  const weakTopics = Object.values(byTopic).filter(t => t.correct < t.total);
  const minsSpent = sumTimeSec >= 60 ? `${Math.floor(sumTimeSec / 60)}m ${sumTimeSec % 60}s` : `${sumTimeSec}s`;

  const incorrectItems = allItems.filter(it => !it.is_correct && !it.is_unattempted);
  const correctItems = allItems.filter(it => it.is_correct);
  const unattemptedItems = allItems.filter(it => it.is_unattempted);
  const shownItems = reportFilter === 'incorrect' ? incorrectItems
    : reportFilter === 'correct' ? correctItems
    : reportFilter === 'unattempted' ? unattemptedItems
    : allItems;
  const backLabel = reportReturnState?.route === 'subjects' ? '← Back to Subject Page'
    : reportReturnState?.route === 'subjects-topics' ? '← Back to Topic Activity'
    : '← Back to Subject Mock Tests';

  return `
    <div class="crumbs">
      <a onclick="navigate('dashboard')">Dashboard</a> ›
      <a onclick="closeTestReportAndGoBack()">Mock Tests</a> ›
      <span>Result &amp; Explanations</span>
    </div>

    <div class="between" style="margin-bottom:18px">
      <div>
        <h1 style="margin:0">${esc(r.title || r.mode || 'Mock Test Result & Explanations')}</h1>
        <div class="mu">${r.mode ? esc(r.mode) + ' · ' : ''}Neatly spaced question-by-question answer &amp; step-by-step explanation review</div>
      </div>
      <button class="btn" onclick="closeTestReportAndGoBack()">${backLabel}</button>
    </div>

    <div class="card" style="border-left:4px solid var(--ac);padding:22px 26px">
      <div class="between" style="margin-bottom:12px">
        <div>
          <h2 style="margin:0;font-size:21px">Score: ${r.total_marks} / ${r.max_marks} marks (${r.accuracy}% accuracy)</h2>
          <div class="row" style="margin-top:10px;gap:12px">
            <span class="pill ok">✔ Correct: ${r.correct_count}</span>
            <span class="pill bad">✘ Wrong: ${r.wrong_count}</span>
            <span class="pill">Unattempted: ${r.unattempted_count}</span>
            <span class="pill ac">⏱ Time Spent: ${minsSpent}</span>
          </div>
          <div class="mu" style="margin-top:8px">${esc(r.note || '')} Wrong answers were automatically added to your Error Notebook.</div>
        </div>
      </div>

      <div style="margin-top:14px">
        <div class="mu" style="font-weight:700;font-size:12px;margin-bottom:6px">TOPIC-WISE PERFORMANCE</div>
        <div class="row">
          ${Object.values(byTopic).map(t => `<span class="pill ${t.correct === t.total ? 'ok' : t.correct === 0 ? 'bad' : 'warn'}">${esc(t.name)}: ${t.correct}/${t.total}</span>`).join('')}
        </div>
      </div>

      <div style="margin-top:14px">
        <div class="mu" style="font-weight:700;font-size:12px;margin-bottom:6px">DIFFICULTY-WISE PERFORMANCE</div>
        <div class="row">
          ${['Easy', 'Medium', 'Hard'].filter(d => byDiff[d]).map(d => {
            const ds = byDiff[d];
            return `<span class="pill ${ds.correct === ds.total ? 'ok' : ds.correct === 0 ? 'bad' : 'warn'}">${d}: ${ds.correct}/${ds.total} (${Math.round((ds.correct / ds.total) * 100)}%)</span>`;
          }).join('')}
        </div>
      </div>

      ${weakTopics.length || r.wrong_count ? `
        <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--bd)">
          <b>Recommended Next Practice:</b>
          <div class="row" style="margin-top:8px">
            ${weakTopics.slice(0, 4).filter(w => w.topic_id).map(w => `<button class="btn g sm" onclick="lastTestReport=null;APP.selectedTopicId=${w.topic_id};topicTab='revision';navigate('subjects-topics')">Revise ${esc(w.name)} →</button>`).join('')}
            ${r.wrong_count ? `<button class="btn sm" onclick="lastTestReport=null;revTopTab='errors';navigate('revision')">Retry Mistakes in Error Notebook →</button>` : ''}
          </div>
        </div>
      ` : ''}
    </div>

    <div class="between" style="margin:24px 0 10px">
      <h2 style="margin:0">Detailed Answers &amp; Explanations (${shownItems.length})</h2>
      <div class="seg" style="margin:0">
        <button class="${reportFilter === 'all' ? 'on' : ''}" onclick="reportFilter='all';renderTestResultView()">All (${allItems.length})</button>
        <button class="${reportFilter === 'incorrect' ? 'on' : ''}" onclick="reportFilter='incorrect';renderTestResultView()">Incorrect (${incorrectItems.length})</button>
        <button class="${reportFilter === 'correct' ? 'on' : ''}" onclick="reportFilter='correct';renderTestResultView()">Correct (${correctItems.length})</button>
        <button class="${reportFilter === 'unattempted' ? 'on' : ''}" onclick="reportFilter='unattempted';renderTestResultView()">Unattempted (${unattemptedItems.length})</button>
      </div>
    </div>

    <div class="card" style="padding:10px 28px">
      ${shownItems.length ? shownItems.map(it => {
        const opts = Array.isArray(it.options) ? it.options : [];
        const isSelectedIdx = i => it.q_type === 'MCQ'
          ? (!it.is_unattempted && Number(it.selected) === i)
          : (it.q_type === 'MSQ' && Array.isArray(it.selected) && it.selected.map(Number).includes(i));
        const isExpectedIdx = i => it.q_type === 'MCQ'
          ? (it.expected !== 'MTA' && Number(it.expected) === i)
          : (it.q_type === 'MSQ' && Array.isArray(it.expected) && it.expected.map(Number).includes(i));
        const whyTxt = it.solution?.why_correct ? String(it.solution.why_correct).trim() : '';
        const stepsTxt = it.solution?.steps_md ? String(it.solution.steps_md).trim() : '';
        const showWhySeparately = whyTxt && stepsTxt && stepsTxt !== whyTxt && !stepsTxt.startsWith(whyTxt);
        const yourAnsTxt = formatReportAnswerText(it, it.selected, it.is_unattempted);
        const expAnsTxt = formatReportAnswerText(it, it.expected, false);

        return `
          <section class="report-q-block" style="border-left-color:${it.is_correct ? 'var(--ok)' : it.is_unattempted ? 'var(--mu)' : 'var(--bad)'}">
            <div class="between" style="gap:14px">
              <div class="row" style="gap:8px">
                <b style="font-size:15px;color:var(--ac)">Question ${it.origIdx + 1}</b>
                <span class="pill ${it.is_correct ? 'ok' : it.is_unattempted ? '' : 'bad'}">${it.is_correct ? '✔ Correct' : it.is_unattempted ? 'Unattempted' : '✘ Incorrect'} (${it.marks_awarded >= 0 ? '+' : ''}${it.marks_awarded}m)</span>
                <span class="pill">${esc(it.q_type || 'MCQ')} · ${it.marks || 1}m</span>
                <span class="pill">${it.is_pyq ? 'Official PYQ' : esc(it.answer_source || 'Independently Prepared')}</span>
                ${it.difficulty ? `<span class="pill">${esc(it.difficulty)}</span>` : ''}
              </div>
              <span class="mu">${esc(it.subject_name)}${it.topic_name ? ' · ' + esc(it.topic_name) : ''} · ${it.time_spent_sec || 0}s</span>
            </div>

            <div class="report-split-row">
              <div>
                <div class="report-q-stem md-body">${formatRichContent(it.stem)}</div>
                ${opts.length ? `
                  <div class="report-opt-list">
                    ${opts.map((opt, oIdx) => {
                      const exp = isExpectedIdx(oIdx);
                      const sel = isSelectedIdx(oIdx);
                      const cls = exp ? 'is-correct' : (sel ? 'is-wrong' : '');
                      return `
                        <div class="report-opt-item ${cls}">
                          <div><b>${String.fromCharCode(65 + oIdx)}.</b> ${formatMath(opt)}</div>
                          <div class="row" style="gap:6px;flex-shrink:0">
                            ${sel ? `<span class="pill ${exp ? 'ok' : 'bad'}">Your Choice</span>` : ''}
                            ${exp ? `<span class="pill ok">✔ Correct</span>` : ''}
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                ` : ''}
              </div>

              <div>
                <div class="report-ans-compare">
                  <div class="report-ans-pill ${it.is_correct ? 'ok' : it.is_unattempted ? '' : 'bad'}">
                    <div class="mu" style="font-size:11.5px;font-weight:700;text-transform:uppercase;margin-bottom:3px">Your Answer</div>
                    <b>${formatMath(yourAnsTxt)}</b>
                  </div>
                  <div class="report-ans-pill ok">
                    <div class="mu" style="font-size:11.5px;font-weight:700;text-transform:uppercase;margin-bottom:3px">Verified Answer</div>
                    <b class="ok">${formatMath(expAnsTxt)}</b>
                  </div>
                </div>

                <div class="report-expl-wrap">
                  ${it.solution ? `
                    ${showWhySeparately ? `
                      <div>
                        <div class="report-expl-label">Why This Answer Holds</div>
                        ${formatStepByStepExplanationHtml(whyTxt)}
                      </div>
                    ` : ''}
                    ${stepsTxt ? `
                      <div>
                        <div class="report-expl-label">Step-by-Step Explanation</div>
                        ${formatStepByStepExplanationHtml(stepsTxt)}
                      </div>
                    ` : (!showWhySeparately && whyTxt ? `
                      <div>
                        <div class="report-expl-label">Step-by-Step Explanation</div>
                        ${formatStepByStepExplanationHtml(whyTxt)}
                      </div>
                    ` : '')}
                    ${it.solution.shortcut_method ? `
                      <div class="callout-info" style="margin:4px 0 0">
                        <b>⚡ Exam Shortcut</b>
                        <div class="md-body" style="margin-top:4px">${formatRichContent(it.solution.shortcut_method)}</div>
                      </div>
                    ` : ''}
                  ` : '<div class="mu">Detailed written solution is not available for this question yet.</div>'}
                </div>
              </div>
            </div>
          </section>
        `;
      }).join('') : `<div class="mu" style="padding:20px 0">No questions match the selected filter (${esc(reportFilter)}).</div>`}
    </div>

    <div class="card compact between" style="margin-top:20px;padding:18px 24px">
      <span>Finished reviewing answers &amp; explanations?</span>
      <div class="row">
        <button class="btn g sm" onclick="lastTestReport=null;mockHubTab='history';navigate('mock-exams')">View Past Attempts</button>
        <button class="btn" onclick="closeTestReportAndGoBack()">${backLabel}</button>
      </div>
    </div>
  `;
}

let mockHubTab = 'subjects';
async function renderMockAndPracticeHub() {
  if (!APP.user) { $('#app').innerHTML = authRequiredCard('Practice & Mock Tests'); return; }
  if (activeTest) {
    $('#app').innerHTML = renderActiveExamInterface();
    tickActiveTest();
    return;
  }
  await loadSyllabus();
  const subjects = APP.syllabus?.subjects || [];
  const [{ attempts }, qMeta] = await Promise.all([api('/api/tests/attempts'), api('/api/questions?limit=1')]);
  const years = qMeta.years || [];

  $('#app').innerHTML = `
    <div class="between" style="margin-bottom:10px">
      <div>
        <h1 style="margin:0">Subject-Wise Mock Tests & Practice Exams</h1>
        <div class="mu">Dedicated subject mocks built from original GATE-pattern questions + full-length 3-hour GATE CS examinations</div>
      </div>
      <div class="seg" style="margin:0">
        <button class="${mockHubTab === 'subjects' ? 'on' : ''}" onclick="mockHubTab='subjects';renderMockAndPracticeHub()">Subject Mocks (11)</button>
        <button class="${mockHubTab === 'practice' ? 'on' : ''}" onclick="mockHubTab='practice';renderMockAndPracticeHub()">Custom & Topic Tests</button>
        <button class="${mockHubTab === 'full' ? 'on' : ''}" onclick="mockHubTab='full';renderMockAndPracticeHub()">3-Hr GATE Mock</button>
        <button class="${mockHubTab === 'history' ? 'on' : ''}" onclick="mockHubTab='history';renderMockAndPracticeHub()">Past Attempts (${attempts.length})</button>
      </div>
    </div>

    ${mockHubTab === 'subjects' ? `
      <div class="split">
        ${subjects.map(s => `
          <div class="card">
            <div class="between">
              <h2 style="margin:0">${esc(s.name)} Mock Test</h2>
              <span class="pill ac">${s.practice_count ?? 0} Original Qs</span>
            </div>
            <div class="mu" style="margin:6px 0 10px">
              Tests conceptual mastery with MCQ, MSQ & NAT questions (${s.pyq_count ?? 0} verified PYQs also available).
              ${s.test_accuracy !== null ? `<br>Your subject accuracy: <b>${s.test_accuracy}%</b>` : ''}
            </div>
            <div class="row">
              <button class="btn sm" onclick="launchGeneratedTest({mode:'Subject Mock Test',title:'${esc(s.name)} Original Mock Test',subject_ids:[${s.id}],exclude_pyq:true,count:15,time_limit_min:25})">Start Original Subject Mock</button>
              <button class="btn g sm" onclick="launchGeneratedTest({mode:'Mixed Subject Test',title:'${esc(s.name)} Mixed Mock',subject_ids:[${s.id}],count:20,time_limit_min:35})">Mixed (Original + PYQ)</button>
            </div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    ${mockHubTab === 'practice' ? `
      <div class="card">
        <h2>Configure Practice / Subject / Topic Test</h2>
        <div class="split">
          <div>
            <label class="mu">Test Mode
              <select id="pt-mode" style="width:100%">
                <option>Topic Practice</option>
                <option>Unit Test</option>
                <option>Subject Test</option>
                <option>Mixed Subject Test</option>
                <option>Previous Year Question Practice</option>
                <option>Custom Test</option>
              </select>
            </label>
            <label class="mu">Subject
              <select id="pt-subj" style="width:100%" onchange="const s=APP.syllabus.subjects.find(x=>String(x.id)===this.value);const ts=s?s.units.flatMap(u=>u.topics):[];$('#pt-topic').innerHTML='<option value=\"\">All Topics</option>'+ts.map(t=>'<option value=\"'+t.id+'\">'+esc(t.name)+'</option>').join('')">
                <option value="">All Subjects</option>
                ${subjects.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}
              </select>
            </label>
            <label class="mu">Topic
              <select id="pt-topic" style="width:100%"><option value="">All Topics</option></select>
            </label>
          </div>
          <div>
            <div class="row">
              <label class="mu" style="flex:1">Questions<input id="pt-cnt" type="number" min="1" max="65" value="15" style="width:100%"></label>
              <label class="mu" style="flex:1">Time (min)<input id="pt-time" type="number" min="1" max="180" value="25" style="width:100%"></label>
            </div>
            <div class="row">
              <label class="mu" style="flex:1">Difficulty<select id="pt-diff" style="width:100%"><option value="">Any</option><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
              <label class="mu" style="flex:1">Type<select id="pt-type" style="width:100%"><option value="">All</option><option>MCQ</option><option>MSQ</option><option>NAT</option></select></label>
              <label class="mu" style="flex:1">Marks<select id="pt-marks" style="width:100%"><option value="">Any</option><option value="1">1 Mark</option><option value="2">2 Marks</option></select></label>
            </div>
            <div class="row">
              <label class="mu" style="flex:1">Year<select id="pt-year" style="width:100%"><option value="">Any Year</option>${years.map(y => `<option value="${y}">${y}</option>`).join('')}</select></label>
              <label class="mu" style="flex:1">Attempt History<select id="pt-att" style="width:100%"><option value="all">All Questions</option><option value="unattempted">Unattempted Only</option><option value="incorrect">Previously Incorrect</option></select></label>
            </div>
          </div>
        </div>
        <button class="btn" style="margin-top:12px" onclick="launchGeneratedTest({
          mode:$('#pt-mode').value,
          title:$('#pt-mode').value,
          subject_ids:$('#pt-subj').value?[Number($('#pt-subj').value)]:[],
          topic_ids:$('#pt-topic').value?[Number($('#pt-topic').value)]:[],
          count:Number($('#pt-cnt').value),
          time_limit_min:Number($('#pt-time').value),
          difficulty:$('#pt-diff').value,
          q_type:$('#pt-type').value,
          marks:$('#pt-marks').value?Number($('#pt-marks').value):null,
          year:$('#pt-year').value?Number($('#pt-year').value):null,
          attempt_status:$('#pt-att').value
        })">Generate & Start Test →</button>
      </div>
    ` : ''}

    ${mockHubTab === 'full' ? `
      <div class="card">
        <h2>Full-Length 3-Hour GATE CS Mock Examination</h2>
        <div class="mu" style="margin-bottom:12px">
          • 180-minute CBT timer with General Aptitude + Technical CS sections<br>
          • Official negative marking: MCQ (−⅓), MSQ (0), NAT (0)<br>
          • Drawn from the central verified bank (${qMeta.total || qMeta.questions.length} questions)<br>
          • <i>Practice measurement only — never presented as an official GATE score or rank.</i>
        </div>
        <button class="btn" onclick="launchGeneratedTest({mode:'Full-Length GATE Mock',title:'Full-Length GATE CS Mock',count:65})">Start 3-Hour Mock Examination</button>
      </div>
    ` : ''}

    ${mockHubTab === 'history' ? `
      <div class="card">
        <h2>Attempt History (${attempts.length})</h2>
        ${attempts.length ? attempts.map(a => `
          <div class="list-row between" onclick="viewPastAttempt(${a.id})">
            <div><b>${esc(a.title)}</b><div class="mu">${esc(a.mode)} · ${esc(a.submitted_at.slice(0, 16))}</div></div>
            <span class="pill ac">${a.total_marks}/${a.max_marks}</span>
          </div>
        `).join('') : '<div class="mu">No test attempts recorded yet.</div>'}
      </div>
    ` : ''}
  `;
}

async function viewPastAttempt(id) {
  const data = await api(`/api/tests/attempts/${id}`);
  captureReportReturnState();
  lastTestReport = {
    title: data.attempt.title,
    mode: data.attempt.mode,
    duration_sec: data.attempt.duration_sec,
    total_marks: data.attempt.total_marks,
    max_marks: data.attempt.max_marks,
    correct_count: data.attempt.correct_count,
    wrong_count: data.attempt.wrong_count,
    unattempted_count: data.attempt.unattempted_count,
    accuracy: (data.attempt.correct_count + data.attempt.wrong_count)
      ? Math.round((data.attempt.correct_count / (data.attempt.correct_count + data.attempt.wrong_count)) * 100) : 0,
    note: `Recorded attempt from ${data.attempt.submitted_at}`,
    items: data.items.map(it => ({
      ...it,
      is_unattempted: it.selected === null || it.selected === '' || (Array.isArray(it.selected) && !it.selected.length)
    }))
  };
  reportFilter = 'all';
  if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0, 0);
  navigate('test-result');
}

/* 12. SOLUTIONS & EXPLANATIONS */
async function renderSolutionsView() {
  const { questions, total } = await api('/api/questions?limit=100');
  const qId = APP.selectedQuestionId || (questions[0] && questions[0].id);
  if (!qId) { $('#app').innerHTML = '<div class="card mu">No questions in repository yet.</div>'; return; }
  const { question: q, solution: sol, related } = await api(`/api/questions/${qId}`);
  APP.selectedQuestionId = q.id;

  $('#app').innerHTML = `
    <div class="between" style="margin-bottom:10px">
      <div>
        <h1 style="margin:0">Built-In Solutions & Explanations</h1>
        <div class="mu">Canonical question library (${total || questions.length} questions) · Official keys vs independently prepared solutions clearly distinguished</div>
      </div>
      <select onchange="APP.selectedQuestionId=Number(this.value);renderSolutionsView()" style="max-width:340px">
        ${questions.map((x, idx) => `<option value="${x.id}" ${x.id === q.id ? 'selected' : ''}>${x.year ? 'GATE ' + x.year + ' ' + x.question_number : '#' + (idx + 1)} [${x.q_type}] ${esc(x.stem.slice(0, 48))}</option>`).join('')}
      </select>
    </div>

    <div class="card">
      <div class="between">
        <div class="row">
          ${q.year ? `<span class="pill ac">GATE ${q.year} ${esc(q.session_set)} ${esc(q.question_number)}</span>` : ''}
          <span class="pill ac">${esc(q.subject_name)}</span>
          ${q.topic_name ? `<span class="pill">${esc(q.topic_name)}</span>` : ''}
          ${q.subtopic_name ? `<span class="pill">${esc(q.subtopic_name)}</span>` : ''}
          <span class="pill">${q.q_type} · ${q.marks} mark${q.marks > 1 ? 's' : ''}</span>
          <span class="pill ${q.verification_status === 'Verified Official Source' ? 'ok' : 'warn'}">${esc(q.verification_status)}</span>
        </div>
        <button class="btn g sm" onclick="toggleBookmark('question',${q.id},'${esc(q.stem.slice(0, 60))}')">${q.bookmarked ? '🔖 Bookmarked' : '🔖 Bookmark'}</button>
      </div>
      <h2 style="margin-top:12px;white-space:pre-wrap">${esc(q.stem)}</h2>
      ${q.options.length ? `<ul style="padding-left:20px">${q.options.map((o, i) => `<li><b>${String.fromCharCode(65 + i)}.</b> ${esc(o)}</li>`).join('')}</ul>` : ''}
      <div class="card compact" style="background:${q.answer_status === 'missing' ? 'var(--bad-soft)' : 'var(--ok-soft)'};margin-top:10px">
        <b>Correct Answer:</b> ${q.answer_status === 'missing' ? 'Answer not available yet' : esc(formatExpectedAnswer(q))}
        <span class="pill" style="margin-left:8px">Official Key Status: ${esc(q.answer_status)}</span>
        ${q.answer_source ? `<span class="mu" style="margin-left:6px">(${esc(q.answer_source)})</span>` : ''}
      </div>
    </div>

    <div class="card">
      <div class="between">
        <h2 style="margin:0">Detailed Step-by-Step Solution</h2>
        <span class="pill ${sol ? 'ac' : ''}">${sol ? esc(sol.source_type) : 'Unavailable'}</span>
      </div>
      ${sol ? `
        <div style="margin-top:10px;white-space:pre-wrap">${esc(sol.steps_md || sol.why_correct)}</div>
        ${sol.why_incorrect?.length ? `<div style="margin-top:10px"><b>Why Other Options Are Incorrect:</b><ul style="margin:4px 0 10px;padding-left:18px">${sol.why_incorrect.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
        ${sol.shortcut_method ? `<div style="margin-top:8px"><b>Exam-Oriented Shortcut:</b> ${esc(sol.shortcut_method)}</div>` : ''}
        ${sol.common_mistakes ? `<div style="margin-top:6px"><b>Common Mistakes:</b> ${esc(sol.common_mistakes)}</div>` : ''}
        ${sol.related_concepts ? `<div style="margin-top:6px"><b>Related Concept / Topic:</b> ${esc(sol.related_concepts)}</div>` : ''}
      ` : '<div class="mu" style="margin-top:10px">Solution not available yet. No fabricated explanation is shown.</div>'}
    </div>

    ${q.sources && q.sources.length ? `
      <div class="card">
        <h3>Provenance & Source References (${q.sources.length})</h3>
        ${q.sources.map(src => `
          <div style="padding:6px 0;border-bottom:1px solid var(--bd);font-size:13px">
            <b>${esc(src.repo_slug)}</b> · File: <code>${esc(src.original_file_path)}</code> · UID: <code>${esc(src.source_uid)}</code>
            <div class="mu">Licence: ${esc(src.licence)} · ${src.original_url ? `<a target="_blank" rel="noopener" href="${esc(src.original_url)}">Original Reference ↗</a>` : ''}</div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    ${related.length ? `<div class="card"><h3>Related Questions</h3>${related.map(r => `<div class="list-row" onclick="APP.selectedQuestionId=${r.id};renderSolutionsView()"><b>[${r.q_type} · ${r.marks}m${r.year ? ' · GATE ' + r.year : ''}]</b> ${esc(r.stem.slice(0, 140))}</div>`).join('')}</div>` : ''}
  `;
}

/* 13 & 14. REVISION, ERROR NOTEBOOK & SMART PRIORITY HUB */
let revTopTab = 'revision';
async function renderRevisionAndPriorityHub() {
  if (!APP.user) { $('#app').innerHTML = authRequiredCard('Revision, Error Notebook & Smart Priority'); return; }
  $('#app').innerHTML = `
    <div class="between" style="margin-bottom:10px">
      <h1 style="margin:0">Revision & Smart Priority</h1>
      <div class="seg" style="margin:0">
        <button class="${revTopTab === 'revision' ? 'on' : ''}" onclick="revTopTab='revision';renderRevisionAndPriorityHub()">Revision & Errors</button>
        <button class="${revTopTab === 'priority' ? 'on' : ''}" onclick="revTopTab='priority';renderRevisionAndPriorityHub()">Smart Priority</button>
      </div>
    </div>
    <div id="rev-hub-body"></div>
  `;
  if (revTopTab === 'priority') return renderPriorityInto($('#rev-hub-body'));
  return renderRevisionInto($('#rev-hub-body'));
}

let revSubTab = 'due';
async function renderRevisionInto(container) {
  const [rev, { errors }] = await Promise.all([api('/api/revision'), api('/api/errors')]);
  const subjects = APP.syllabus?.subjects || [];

  container.innerHTML = `
    <div class="between" style="margin-bottom:10px">
      <div class="seg" style="margin:0">
        <button class="${revSubTab === 'due' ? 'on' : ''}" onclick="revSubTab='due';renderRevisionAndPriorityHub()">Due Revisions (${rev.due_topics.length + rev.due_errors.length})</button>
        <button class="${revSubTab === 'errors' ? 'on' : ''}" onclick="revSubTab='errors';renderRevisionAndPriorityHub()">Error Notebook (${errors.length})</button>
        <button class="${revSubTab === 'intervals' ? 'on' : ''}" onclick="revSubTab='intervals';renderRevisionAndPriorityHub()">Spaced Intervals</button>
      </div>
      ${errors.length ? `<button class="btn sm" onclick="launchGeneratedTest({mode:'Error Notebook Practice',title:'Retry Incorrect Questions',attempt_status:'incorrect',count:20})">⚡ Practise My Incorrect Questions</button>` : ''}
    </div>

    ${revSubTab === 'due' ? `
      <div class="split">
        <div class="card">
          <h2>Topics Due for Revision (${rev.due_topics.length})</h2>
          ${rev.due_topics.map(t => `
            <div class="between" style="padding:8px 0;border-bottom:1px solid var(--bd)">
              <div><b>${esc(t.topic_name)}</b><div class="mu">${esc(t.subject_name)} · Stage ${t.stage + 1} · Due ${t.next_due_at}</div></div>
              <div class="row">
                <button class="btn sm" onclick="completeTopicRevision(${t.topic_id},90)">Revised Well</button>
                <button class="btn g sm" onclick="completeTopicRevision(${t.topic_id},40)">Struggled</button>
              </div>
            </div>
          `).join('') || '<div class="mu">No topics due today. Complete topics in Subjects to schedule spaced revisions.</div>'}
        </div>

        <div class="card">
          <h2>Incorrect Questions Due (${rev.due_errors.length})</h2>
          ${rev.due_errors.map(e => `
            <div style="padding:8px 0;border-bottom:1px solid var(--bd)">
              <b>${formatMath(e.question_text.slice(0, 150))}</b>
              <div class="mu">Your Answer: ${esc(e.selected_answer || '—')} · Correct: <b class="ok">${esc(e.correct_answer || '—')}</b></div>
              <button class="btn g sm" style="margin-top:6px" onclick="api('/api/errors/${e.id}',{method:'PATCH',body:{mark_reviewed:true}}).then(()=>renderRevisionAndPriorityHub())">Mark Reviewed</button>
            </div>
          `).join('') || '<div class="mu">No errors due today.</div>'}
        </div>
      </div>

      <div class="split">
        <div class="card">
          <h2>Difficult Topics (${rev.difficult_topics.length})</h2>
          ${rev.difficult_topics.map(d => `<div class="list-row" onclick="APP.selectedTopicId=${d.topic_id};topicTab='revision';navigate('subjects-topics')"><b>${esc(d.topic_name)}</b> <span class="mu">· ${esc(d.subject_name)}</span></div>`).join('') || '<div class="mu">No topics marked difficult.</div>'}
        </div>
        <div class="card">
          <h2>Quick Revision Short Notes (${rev.short_notes.length})</h2>
          ${rev.short_notes.map(n => `<div class="list-row" onclick="activeNoteId=${n.id};navigate('notes')"><b>${esc(n.title)}</b> <span class="pill">${esc(n.category)}</span></div>`).join('') || '<div class="mu">No short notes yet.</div>'}
        </div>
      </div>
    ` : ''}

    ${revSubTab === 'errors' ? `
      <div class="card">
        <h2>Add Entry to Error Notebook</h2>
        <div class="row" style="margin-bottom:8px">
          <select id="err-subj">${subjects.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
          <input id="err-q" placeholder="Question or missed concept" style="flex:1;min-width:220px">
        </div>
        <div class="split">
          <input id="err-why" placeholder="Why I made this mistake">
          <input id="err-con" placeholder="Correct concept / formula to remember">
        </div>
        <button class="btn sm" style="margin-top:8px" onclick="addManualError()">Save Error Entry</button>
      </div>

      ${errors.map(e => `
        <div class="card">
          <div class="between">
            <div class="row"><span class="pill ac">${esc(e.subject_name || 'General')}</span><span class="pill bad">Wrong ${e.wrong_count}×</span><span class="pill">Stage ${e.stage} · Next ${e.next_due_at}</span></div>
            <button class="btn danger sm" onclick="api('/api/errors/${e.id}',{method:'DELETE'}).then(()=>renderRevisionAndPriorityHub())">Delete</button>
          </div>
          <div style="margin:8px 0"><b>${formatMath(e.question_text)}</b></div>
          <div class="mu">Selected: ${esc(e.selected_answer || '—')} · Correct: <b class="ok">${esc(e.correct_answer || '—')}</b></div>
          <div class="split" style="margin-top:8px">
            <input id="er-why-${e.id}" value="${esc(e.mistake_reason)}" placeholder="Why I made this mistake">
            <input id="er-frm-${e.id}" value="${esc(e.formula_remember)}" placeholder="Formula / concept to remember">
          </div>
          <div class="row" style="margin-top:8px">
            <button class="btn g sm" onclick="api('/api/errors/${e.id}',{method:'PATCH',body:{mistake_reason:$('#er-why-${e.id}').value,formula_remember:$('#er-frm-${e.id}').value}}).then(()=>toast('Reflection saved'))">Save Notes</button>
            <button class="btn sm" onclick="api('/api/errors/${e.id}',{method:'PATCH',body:{mark_reviewed:true}}).then(()=>renderRevisionAndPriorityHub())">Mark Reviewed</button>
          </div>
        </div>
      `).join('') || '<div class="card mu">Your Error Notebook is empty. Wrong answers from lessons, practice, and mocks appear here automatically.</div>'}
    ` : ''}

    ${revSubTab === 'intervals' ? `
      <div class="card">
        <h2>Editable Spaced Repetition Intervals (Days)</h2>
        <div class="mu" style="margin-bottom:10px">Default schedule: 1, 3, 7, 15, 30 days.</div>
        <div class="row">
          ${rev.intervals.map((val, idx) => `<label style="font-size:12px">Rev ${idx + 1}<br><input id="iv-${idx}" type="number" min="1" max="180" value="${val}" style="width:78px"></label>`).join('')}
        </div>
        <button class="btn sm" style="margin-top:10px" onclick="saveRevisionIntervals(${rev.intervals.length})">Save Intervals</button>
      </div>
    ` : ''}
  `;
}

async function completeTopicRevision(topicId, score) {
  const res = await api('/api/revision/complete', { method: 'POST', body: { topic_id: topicId, performance_score: score } });
  toast(`Next revision scheduled in ${res.interval_days} day(s) (${res.next_due_at}).`);
  renderRevisionAndPriorityHub();
}
async function addManualError() {
  const q = ($('#err-q').value || '').trim();
  if (!q) return toast('Enter question or concept.');
  await api('/api/errors', { method: 'POST', body: { subject_id: Number($('#err-subj').value), question_text: q, mistake_reason: $('#err-why').value, correct_concept: $('#err-con').value } });
  toast('Saved to Error Notebook.');
  renderRevisionAndPriorityHub();
}
async function saveRevisionIntervals(count) {
  const intervals = Array.from({ length: count }, (_, idx) => Math.max(1, Number($(`#iv-${idx}`).value || 1)));
  await api('/api/planner', { method: 'PUT', body: { intervals } });
  toast('Intervals updated.');
  renderRevisionAndPriorityHub();
}

async function renderPriorityInto(container) {
  const p = await api('/api/priority');
  const bucketCard = (title, desc, list) => `
    <div class="card">
      <div class="between"><h2 style="margin:0">${title}</h2><span class="pill">${list.length}</span></div>
      <div class="mu" style="margin-bottom:8px">${desc}</div>
      ${list.slice(0, 6).map(x => `
        <div class="list-row between" onclick="APP.selectedTopicId=${x.topic_id};topicTab='videos';navigate('subjects-topics')">
          <div><b>${esc(x.topic_name)}</b> <span class="mu">· ${esc(x.subject_name)}</span></div>
          <div class="row"><span class="pill">${esc(x.exam_importance)}</span><span class="pill ac">${esc(x.personal_priority)}</span></div>
        </div>
      `).join('') || '<div class="mu">None in this bucket right now.</div>'}
    </div>
  `;

  container.innerHTML = `
    <div class="card compact" style="margin-bottom:12px">
      <div class="mu">${esc(p.disclaimer)} (${p.total_imported_pyqs} canonical PYQs across ${p.imported_pyq_years.length} year(s))</div>
    </div>
    ${p.recommended_next ? `
      <div class="hero">
        <div class="sm">Recommended Next Topic</div>
        <h2>${esc(p.recommended_next.topic_name)} · ${esc(p.recommended_next.subject_name)}</h2>
        <div class="sm">${esc(p.recommended_next.exam_importance)} · ${esc(p.recommended_next.personal_priority)}</div>
        <div class="sm" style="margin-top:4px">Why: ${esc(p.recommended_next.reason)}</div>
        <div class="row" style="margin-top:10px">
          <button onclick="APP.selectedTopicId=${p.recommended_next.topic_id};topicTab='videos';navigate('subjects-topics')">Study Topic →</button>
        </div>
      </div>
    ` : ''}
    <div class="split">
      ${bucketCard('High Importance + Weak Performance', 'Historically high-yield topics where your accuracy needs work.', p.buckets.high_weak)}
      ${bucketCard('High Importance + Strong Performance', 'Keep fresh with spaced revision.', p.buckets.high_strong)}
      ${bucketCard('Low Importance + Weak Performance', 'Kept in your syllabus — schedule after high-yield gaps.', p.buckets.low_weak)}
      ${bucketCard('Not Started & Revision Due', 'Topics requiring initial study or scheduled review.', [...p.buckets.needs_revision, ...p.buckets.not_started])}
    </div>
  `;
}
