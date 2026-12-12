function getDayInfo(d) {
  const w = Math.floor(d / 7), dw = d % 7, wk = ROADMAP_WEEKS[w];
  if (!wk) return { t: 'Full syllabus mocks & revision', p: 'Final revision', w, dw, wk: '' };
  let t;
  if (w === 0) t = DAY1_TOPICS[dw];
  else if (dw === 6) t = 'Weekly revision and test: ' + wk.t;
  else {
    const it = wk.t.split(', '), n = it.length, a = Math.floor(dw * n / 6);
    t = it.slice(a, Math.max(Math.floor((dw + 1) * n / 6), a + 1)).join(', ');
  }
  return { t: t.charAt(0).toUpperCase() + t.slice(1), p: wk.p, w, dw, wk: wk.t };
}
function getRealDayIndex() {
  const n = new Date();
  return Math.floor((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - START_DATE) / 864e5);
}
function fmtDayLabel(d) {
  return new Date(2026, 11, 7 + d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

/* 1. CLEAN DASHBOARD */
async function renderDashboard() {
  const r = getRealDayIndex();
  const d = APP.dayOffset === null ? Math.max(0, r) : APP.dayOffset;
  const I = getDayInfo(d);
  const daysToExam = Math.max(0, Math.ceil((EXAM_DATE - new Date()) / 864e5));
  const todayDate = dk(new Date());

  let planner = { schedule: [90, 60, 30, 45, 15], day_completions: {}, sessions: [] };
  let analytics = null, revData = null;
  if (APP.user) {
    try {
      [planner, analytics, revData] = await Promise.all([
        api('/api/planner'),
        api('/api/analytics'),
        api('/api/revision')
      ]);
      APP.plannerCache = planner;
    } catch {
      planner = { schedule: [90, 60, 30, 45, 15], day_completions: {}, sessions: [] };
    }
  }

  const todaySession = (planner.sessions || []).find(s => s.study_date === todayDate) || { blocks: [false, false, false, false, false], hours_logged: 0 };
  const blocks = todaySession.blocks || [false, false, false, false, false];
  const syl = APP.syllabus;
  const allSubjects = syl?.subjects || [];
  const csSubjects = allSubjects.filter(s => !['EM', 'GA'].includes(s.code));
  const foundationSubjects = allSubjects.filter(s => ['EM', 'GA'].includes(s.code));

  const resState = getSavedResume();
  const flatTopics = getAllTopicsFlat();
  const resumeTopic = flatTopics.find(t => t.id === resState.last_topic_id) || syl?.continue_topic;
  const resumeStep = resState.last_topic_id && resState.last_lesson_step ? resState.last_lesson_step : 1;
  const resumeTab = resState.last_topic_id && resState.last_topic_tab && resState.last_topic_tab !== 'reading' && resState.last_topic_tab !== 'learn' ? resState.last_topic_tab : 'videos';
  const dueTopics = revData?.due_topics || [];
  const dueErrors = revData?.due_errors || [];
  const dueCount = dueTopics.length + dueErrors.length;
  const recentTopics = [...flatTopics].filter(t => t.last_studied_at).sort((a, b) => b.last_studied_at.localeCompare(a.last_studied_at)).slice(0, 5);
  const recentMocks = analytics?.mock_scores?.slice(0, 5) || [];

  const hr = new Date().getHours();
  const greet = hr < 12 ? 'Good Morning' : hr < 17 ? 'Good Afternoon' : 'Good Evening';
  const userName = APP.user ? (APP.user.full_name || APP.user.username) : 'GATE 2028 Aspirant';

  const continueList = [...csSubjects, ...foundationSubjects];
  const blockPills = [
    ['Core Study', 'ac'],
    ['Practice', 'ok'],
    ['Math / GA', 'purp'],
    ['Revision', 'warn'],
    ['Short Test', 'ac']
  ];

  const blocksDone = blocks.filter(Boolean).length;
  const upcomingMockSubj = csSubjects.find(s => s.completion_pct < 100) || csSubjects[0];
  $('#app').innerHTML = `
    <div class="between" style="margin-bottom:18px">
      <div>
        <h1 style="margin:0;font-size:24px">${esc(greet)}, ${esc(userName)}</h1>
        <div class="mu">${fmtDayLabel(d)} · ${daysToExam} days to GATE 2028 · Click any subject or daily task to study directly</div>
      </div>
      <div class="row">
        <button class="btn g sm" onclick="APP.selectedSubjectId=null;subjHomeMode='curriculum';navigate('subjects')">🗂 Curriculum</button>
        <button class="btn g sm" onclick="APP.selectedSubjectId=null;subjHomeMode='cards';navigate('subjects')">All ${allSubjects.length} Subjects →</button>
        ${resumeTopic ? `<button class="btn sm" onclick="openTopicLessonPage(${resumeTopic.subject_id || csSubjects[0]?.id},${resumeTopic.id},'${esc(resumeTab)}')">Continue: ${esc(resumeTopic.name)} →</button>` : ''}
      </div>
    </div>

    <div class="card">
      <div class="between" style="margin-bottom:12px">
        <h2 style="margin:0">Continue From Where You Left Off</h2>
        <span class="mu">Core CS Subjects first · Zero dropdowns</span>
      </div>
      <div class="continue-grid">
        ${continueList.slice(0, 6).map(s => {
          const cont = s.continue_topic;
          const m = getSubjectMeta(s);
          return `
            <div class="continue-card" onclick="openSubjectPage(${s.id},'overview')">
              <div>
                <div class="between" style="margin-bottom:4px">
                  <b style="font-size:14px">${m.icon} ${esc(s.name)}</b>
                </div>
                <div class="mu" style="font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${cont ? esc(cont.name) : esc(s.description)}</div>
              </div>
              <div>
                <div class="between" style="margin-bottom:6px">
                  <span class="pill ${s.completion_pct > 0 ? 'ok' : 'ac'}">${s.completion_pct > 0 ? 'In Progress' : 'Start'}</span>
                  <b style="font-size:12.5px">${s.completion_pct}%</b>
                </div>
                <div class="bar"><i style="width:${s.completion_pct}%"></i></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="row" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--bd)">
        <span class="mu">More Subjects:</span>
        ${continueList.slice(6).map(s => `<button class="btn g sm" onclick="openSubjectPage(${s.id},'overview')">${getSubjectMeta(s).icon} ${esc(s.name)} (${s.completion_pct}%)</button>`).join('')}
      </div>
    </div>

    <div class="dash-split">
      <div class="card">
        <div class="between" style="margin-bottom:8px">
          <div>
            <h2 style="margin:0">Today's Study Schedule (${blocksDone}/5 Complete)</h2>
            <div class="mu">Day ${d + 1} Focus: <b>${esc(I.t)}</b> · ${planner.schedule.reduce((a, b) => a + b, 0)} min daily target</div>
          </div>
          <div class="row" style="gap:6px">
            <button class="icon-btn" style="min-height:30px;padding:3px 10px" onclick="APP.dayOffset=(APP.dayOffset===null?Math.max(0,${r}):APP.dayOffset)-1;renderDashboard()">‹</button>
            <span class="mu"><b>${fmtDayLabel(d)}</b></span>
            <button class="icon-btn" style="min-height:30px;padding:3px 10px" onclick="APP.dayOffset=null;renderDashboard()">Today</button>
            <button class="icon-btn" style="min-height:30px;padding:3px 10px" onclick="APP.dayOffset=(APP.dayOffset===null?Math.max(0,${r}):APP.dayOffset)+1;renderDashboard()">›</button>
          </div>
        </div>
        <div class="bar" style="margin-bottom:14px"><i style="width:${Math.round((blocksDone / 5) * 100)}%"></i></div>

        ${DAILY_BLOCK_LABELS.map((b, idx) => {
          const [tagLabel, tagCls] = blockPills[idx] || ['Study', 'ac'];
          const mins = planner.schedule[idx] ?? b.defaultMin;
          return `
            <div class="sched-row ${blocks[idx] ? 'done' : ''}">
              <div class="row" style="gap:12px;flex:1;min-width:200px">
                <input type="checkbox" ${blocks[idx] ? 'checked' : ''} onchange="toggleDailyBlock('${todayDate}',${idx},this.checked,${d})">
                <div style="cursor:pointer" onclick="openDailyTaskTarget(${idx},'${esc(I.p).replace(/'/g, '')}')">
                  <div style="margin-bottom:3px"><span class="pill ${tagCls}">${esc(tagLabel)}</span></div>
                  <b>${esc(b.name)}</b>
                </div>
              </div>
              <div class="row" style="gap:8px">
                <span class="mu">${mins} min</span>
                <button class="btn g sm" onclick="startFocusTimer(${mins},'${esc(b.name)}')">⏱ Timer</button>
                <button class="btn sm" onclick="openDailyTaskTarget(${idx},'${esc(I.p).replace(/'/g, '')}')">Study →</button>
              </div>
            </div>
          `;
        }).join('')}
        <div class="between" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--bd)">
          <span class="mu">Completing any topic lesson automatically checks off your daily study block.</span>
          <button class="btn g sm" onclick="navigate('study-plan')">Edit Daily Schedule →</button>
        </div>
      </div>

      <div>
        <div class="card">
          <h2>Preparation Marker</h2>
          <div class="between" style="align-items:flex-end">
            <span class="mu">Overall Syllabus Progress</span>
            <b style="font-size:28px;color:var(--ok);line-height:1">${syl?.overall_pct || 0}%</b>
          </div>
          <div class="mu" style="margin-top:6px">${syl?.completed_topics || 0} of ${syl?.total_topics || 0} topics completed · ${analytics ? analytics.total_hours + 'h' : '0h'} studied · Accuracy: <b>${analytics && analytics.overall_accuracy !== null ? analytics.overall_accuracy + '%' : '—'}</b></div>
          <div class="att-banner">
            ${syl?.completed_topics ? 'Consistent daily progress! Keep completing topic modules.' : 'Start any subject module today to track your preparation.'}
          </div>
          ${APP.user ? `
            <div class="row" style="margin-top:12px">
              <input id="dash-hrs" type="number" min="0" max="16" step="0.5" value="${todaySession.hours_logged || ''}" placeholder="Log hours" style="flex:1;min-width:90px">
              <button class="btn sm" onclick="saveDailyHours('${todayDate}')">Save Hours</button>
            </div>
          ` : ''}
        </div>

        <div class="card">
          <div class="between" style="margin-bottom:8px">
            <h2 style="margin:0">Upcoming Mock Tests &amp; Revision</h2>
            <button class="btn g sm" onclick="navigate('revision')">Revision (${dueCount})</button>
          </div>
          ${upcomingMockSubj ? `<div class="list-row between" onclick="openSubjectPage(${upcomingMockSubj.id},'mock-tests')"><span><b>${esc(upcomingMockSubj.name)} Mock Test</b><div class="mu">15 Original GATE-Pattern Qs · 25 min</div></span><span class="pill ac">Start →</span></div>` : ''}
          ${recentTopics.length ? recentTopics.slice(0, 3).map(t => `<div class="list-row between" onclick="openTopicLessonPage(${t.subject_id},${t.id},'videos')"><span><b>${esc(t.name)}</b><div class="mu">${esc(t.subject_name)}</div></span><span class="pill">${esc(t.status)}</span></div>`).join('')
            : '<div class="mu" style="margin:6px 0">No recent topic activity yet.</div>'}
          ${recentMocks.length ? `<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--bd)"><div class="mu" style="font-weight:700;font-size:11.5px">RECENT MOCK SCORES</div>${recentMocks.slice(0, 3).map(m => `<div class="list-row between" onclick="navigate('analytics')"><span>${esc(m.title)}</span><span class="pill ${m.pct >= 60 ? 'ok' : m.pct >= 35 ? 'warn' : 'bad'}">${m.total_marks}/${m.max_marks}</span></div>`).join('')}</div>` : ''}
        </div>

        <div class="card compact">
          <h3 style="margin:0 0 6px">Syllabus &amp; Verified Resources</h3>
          <div class="mu" style="margin-bottom:8px">${esc(syl?.provisional_notice || 'GATE 2026 Syllabus Reference (Configurable for GATE 2028)')}</div>
          <div class="row">
            <button class="btn g sm" onclick="navigate('resources')">📚 Resource Hubs</button>
            <button class="btn g sm" onclick="navigate('pyq-hub')">📄 24 PYQ Papers</button>
            <button class="btn g sm" onclick="revTopTab='priority';navigate('revision')">🎯 Smart Priority</button>
          </div>
        </div>
      </div>
    </div>
  `;
  renderGlobalTimer();
}

function openDailyTaskTarget(blockIdx, phaseHint = '') {
  const subjects = APP.syllabus?.subjects || [];
  const pickFromCodes = codes => {
    const s = subjects.find(x => codes.includes(x.code) && x.continue_topic) || subjects.find(x => codes.includes(x.code)) || subjects[0];
    return s;
  };
  if (blockIdx === 2) {
    const s = pickFromCodes(['EM', 'GA']);
    if (s?.continue_topic) return openTopicLessonPage(s.id, s.continue_topic.id, 'formulas');
    if (s) return openSubjectPage(s.id, 'formulas');
  }
  if (blockIdx === 3) return navigate('revision');
  const lower = String(phaseHint || '').toLowerCase();
  let preferred = subjects.find(s => lower.includes('algorithm') && s.code === 'ALG')
    || subjects.find(s => lower.includes('math') && s.code === 'EM')
    || subjects.find(s => lower.includes('digital') && s.code === 'DL')
    || subjects.find(s => lower.includes('toc') && s.code === 'TOC')
    || subjects.find(s => lower.includes('operating') && s.code === 'OS')
    || subjects.find(s => lower.includes('dbms') && s.code === 'DB')
    || subjects.find(s => lower.includes('network') && s.code === 'CN')
    || subjects.find(s => s.code === 'PDS')
    || subjects[0];
  if (blockIdx === 4 && preferred?.continue_topic) return openTopicLessonPage(preferred.id, preferred.continue_topic.id, 'quiz');
  if (blockIdx === 1 && preferred?.continue_topic) return openTopicLessonPage(preferred.id, preferred.continue_topic.id, 'mcq');
  if (preferred?.continue_topic) return openTopicLessonPage(preferred.id, preferred.continue_topic.id, 'videos');
  if (preferred) return openSubjectPage(preferred.id, 'overview');
  navigate('subjects');
}

async function toggleDailyBlock(dateStr, idx, checked, dayIdx) {
  if (!APP.user) return showAuthModal('login');
  const cur = (APP.plannerCache?.sessions || []).find(s => s.study_date === dateStr)?.blocks || [false, false, false, false, false];
  const next = [...cur];
  next[idx] = checked;
  await api('/api/planner/session', { method: 'PUT', body: { study_date: dateStr, day_index: dayIdx, blocks: next } });
  renderDashboard();
}
async function saveDailyHours(dateStr) {
  if (!APP.user) return showAuthModal('login');
  const h = Number($('#dash-hrs').value || 0);
  await api('/api/planner/session', { method: 'PUT', body: { study_date: dateStr, hours_logged: h } });
  toast('Study hours saved.');
  renderDashboard();
}
async function toggleDayComplete(d, val) {
  if (!APP.user) return showAuthModal('login');
  const dc = { ...(APP.plannerCache?.day_completions || {}) };
  dc[d] = val;
  await api('/api/planner', { method: 'PUT', body: { day_completions: dc } });
  renderStudyPlan();
}

/* 2. MY LEARNING (DAILY SCHEDULE + 60-WEEK ROADMAP + CALENDAR) */
let planViewTab = 'daily';
async function renderStudyPlan() {
  if (!APP.user) { $('#app').innerHTML = authRequiredCard('My Learning Plan'); return; }
  const planner = await api('/api/planner');
  APP.plannerCache = planner;
  const r = Math.max(0, getRealDayIndex());
  const missed = [];
  for (let i = Math.max(0, r - 21); i < r; i++) {
    if (!planner.day_completions[i]) missed.push({ d: i, info: getDayInfo(i) });
  }

  $('#app').innerHTML = `
    <div class="between" style="margin-bottom:10px">
      <h1>My Learning Plan</h1>
      <div class="seg" style="margin:0">
        <button class="${planViewTab === 'daily' ? 'on' : ''}" onclick="planViewTab='daily';renderStudyPlan()">4-Hour Daily Plan</button>
        <button class="${planViewTab === 'weekly' ? 'on' : ''}" onclick="planViewTab='weekly';renderStudyPlan()">60-Week Roadmap</button>
        <button class="${planViewTab === 'monthly' ? 'on' : ''}" onclick="planViewTab='monthly';renderStudyPlan()">Calendar</button>
      </div>
    </div>

    ${planViewTab === 'daily' ? `
      <div class="card">
        <h2>Daily 4-Hour Schedule (${planner.schedule.reduce((a, b) => a + b, 0)} min total)</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Activity</th><th>Default</th><th>Your Minutes</th><th>Curriculum Action</th></tr></thead>
            <tbody>
              ${DAILY_BLOCK_LABELS.map((b, idx) => `
                <tr>
                  <td>${b.icon} <b>${esc(b.name)}</b></td>
                  <td>${b.defaultMin} min</td>
                  <td><input id="pl-min-${idx}" type="number" min="0" max="300" step="5" value="${planner.schedule[idx] ?? b.defaultMin}" style="width:90px"></td>
                  <td><button class="btn g sm" onclick="openDailyTaskTarget(${idx})">Open Topic / Study →</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="row" style="margin-top:12px">
          <button class="btn sm" onclick="saveScheduleSplit()">Save Schedule</button>
          <button class="btn g sm" onclick="resetScheduleSplit()">Reset Default (90/60/30/45/15)</button>
        </div>
      </div>

      <div class="card">
        <h2>Missed Tasks & Rescheduling</h2>
        ${missed.length ? missed.slice(0, 6).map(m => `
          <div class="between" style="padding:8px 0;border-bottom:1px solid var(--bd)">
            <div><b>Day ${m.d + 1} (${fmtDayLabel(m.d)})</b> · ${esc(m.info.t)}</div>
            <div class="row">
              <button class="btn g sm" onclick="rescheduleDay(${m.d},'${esc(m.info.t).replace(/'/g, '')}')">Reschedule</button>
              <button class="btn sm" onclick="toggleDayComplete(${m.d},true)">Done</button>
            </div>
          </div>
        `).join('') : '<div class="mu">No missed tasks recently.</div>'}
        ${planner.rescheduled?.length ? `<h3 style="margin-top:12px">Rescheduled Tasks</h3>${planner.rescheduled.map((x, idx) => `<div class="between" style="padding:5px 0"><span>📌 ${esc(x.title)} (Day ${x.day + 1})</span><button class="btn g sm" onclick="removeRescheduled(${idx})">Done</button></div>`).join('')}` : ''}
      </div>
    ` : ''}

    ${planViewTab === 'weekly' ? `
      <div class="card"><h2>60-Week GATE Roadmap (Starting 7 Dec 2026)</h2></div>
      ${(() => {
        let wIdx = 0;
        const cw = Math.floor(r / 7);
        return ROADMAP_PHASES.map(([phase, list]) => `
          <div class="card">
            <h3>${esc(phase)}</h3>
            ${list.map(x => {
              const k = wIdx++;
              const dt = new Date(START_DATE.getTime() + k * 7 * 864e5);
              return `<label class="wk ${k === cw ? 'now' : ''}">
                <input type="checkbox" ${planner.roadmap_weeks[k] ? 'checked' : ''} onchange="toggleRoadmapWeek(${k},this.checked)">
                <span><b>W${k + 1}</b> <span class="mu">(${dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })})</span> · ${esc(x)}</span>
              </label>`;
            }).join('')}
          </div>
        `).join('');
      })()}
    ` : ''}

    ${planViewTab === 'monthly' ? renderMonthlyCalendarHtml(planner) : ''}
  `;
}

function renderMonthlyCalendarHtml(planner) {
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const firstDay = new Date(y, m, 1);
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const startPad = (firstDay.getDay() + 6) % 7;
  const sessMap = Object.fromEntries((planner.sessions || []).map(s => [s.study_date, s]));
  const cells = [];
  for (let i = 0; i < startPad; i++) cells.push('<div class="cal-cell" style="opacity:.3"></div>');
  for (let day = 1; day <= daysInMonth; day++) {
    const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const s = sessMap[ds];
    const hrs = s ? s.hours_logged : 0;
    const blocksDone = s ? (s.blocks || []).filter(Boolean).length : 0;
    cells.push(`<div class="cal-cell ${hrs > 0 || blocksDone > 0 ? 'active' : ''}"><b>${day}</b>${hrs ? `<div class="ok">${hrs}h</div>` : ''}${blocksDone ? `<div class="mu">${blocksDone}/5</div>` : ''}</div>`);
  }
  return `<div class="card">
    <h2>${now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2>
    <div class="cal-grid" style="margin-top:10px">
      ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="mu" style="text-align:center;font-weight:700">${d}</div>`).join('')}
      ${cells.join('')}
    </div>
  </div>`;
}

async function saveScheduleSplit() {
  const schedule = DAILY_BLOCK_LABELS.map((_, idx) => Math.max(0, Number($(`#pl-min-${idx}`).value || 0)));
  await api('/api/planner', { method: 'PUT', body: { schedule } });
  toast('Daily schedule updated.');
  renderStudyPlan();
}
async function resetScheduleSplit() {
  await api('/api/planner', { method: 'PUT', body: { schedule: [90, 60, 30, 45, 15] } });
  toast('Reset to default 4-hour schedule.');
  renderStudyPlan();
}
async function toggleRoadmapWeek(k, checked) {
  const rw = { ...(APP.plannerCache?.roadmap_weeks || {}) };
  rw[k] = checked;
  APP.plannerCache.roadmap_weeks = rw;
  await api('/api/planner', { method: 'PUT', body: { roadmap_weeks: rw } });
}
async function rescheduleDay(d, title) {
  const list = [...(APP.plannerCache?.rescheduled || []), { day: d, title }];
  await api('/api/planner', { method: 'PUT', body: { rescheduled: list } });
  toast('Rescheduled.');
  renderStudyPlan();
}
async function removeRescheduled(idx) {
  const list = [...(APP.plannerCache?.rescheduled || [])];
  list.splice(idx, 1);
  await api('/api/planner', { method: 'PUT', body: { rescheduled: list } });
  renderStudyPlan();
}

/* 3. MY SUBJECTS (DEDICATED PAGE-TO-PAGE SUBJECT WORKSPACES) */
let subjTopicSearch = '', subjTopicStatusFilter = '', subjSection = 'overview', subjHomeMode = 'cards', subjPracticeTopicFilter = '', subjPracticeDiffFilter = '', subjFormulaSearch = '', subjFormulaTopicFilter = '', subjPyqTopicFilter = '', subjPyqYearFilter = '';
async function renderSubjectsHome() {
  const [, audit] = await Promise.all([
    loadSyllabus(),
    api('/api/coverage/audit').catch(() => null)
  ]);
  const sData = APP.syllabus;

  if (APP.selectedSubjectId) {
    const subj = sData.subjects.find(s => s.id === APP.selectedSubjectId);
    if (subj) return renderSingleSubjectPage(subj);
    APP.selectedSubjectId = null;
  }

  const csTechnical = sData.subjects.filter(s => !['EM', 'GA'].includes(s.code));
  const emSubject = sData.subjects.find(s => s.code === 'EM');
  const gaSubject = sData.subjects.find(s => s.code === 'GA');

  const renderSubjectCard = s => {
    const cont = s.continue_topic;
    const meta = getSubjectMeta(s);
    const lastStudiedLabel = s.last_studied_at ? s.last_studied_at.slice(0, 10) : 'Not started yet';
    return `
      <div class="card">
        <div>
          <div class="between" style="align-items:flex-start;margin-bottom:10px">
            <div class="row" style="gap:12px;flex:1;min-width:0">
              <div class="subj-ico">${meta.icon}</div>
              <div style="min-width:0">
                <h2 style="margin:0;cursor:pointer" onclick="openSubjectPage(${s.id},'overview')">${esc(s.name)}</h2>
                <div class="mu">${s.completed_topics} of ${s.total_topics} topics completed</div>
              </div>
            </div>
            <span class="pill ${s.completion_pct === 100 ? 'ok' : 'ac'}">${s.completion_pct}%</span>
          </div>
          <div class="mu" style="margin-bottom:10px">${esc(s.description)}</div>
          <div class="row" style="margin-bottom:10px">
            <span class="pill">Last studied: ${esc(lastStudiedLabel)}</span>
            <span class="pill">Formulas: ${s.formula_count ?? 0}</span>
            <span class="pill">Practice Qs: ${s.practice_count ?? 0}</span>
          </div>
          <div class="bar" style="margin-bottom:14px"><i style="width:${s.completion_pct}%"></i></div>
        </div>
        <div class="row">
          <button class="btn sm" onclick="openSubjectPage(${s.id},'overview')">Open Subject →</button>
          ${cont ? `<button class="btn g sm" onclick="openTopicLessonPage(${s.id},${cont.id},'videos')">Continue Learning</button>` : ''}
        </div>
      </div>
    `;
  };

  $('#app').innerHTML = `
    <div class="crumbs">
      <a onclick="navigate('dashboard')">Dashboard</a> › <span>My Subjects</span>
    </div>

    <div class="between" style="margin-bottom:14px">
      <div>
        <h1 style="margin:0">GATE CS Curriculum &amp; My Subjects</h1>
        <div class="mu">${esc(sData.provisional_notice)} · Select any subject to open its dedicated learning workspace</div>
      </div>
      <div class="row">
        <div class="seg" style="margin:0">
          <button class="${subjHomeMode === 'cards' ? 'on' : ''}" onclick="subjHomeMode='cards';renderSubjectsHome()">📚 Subject Cards</button>
          <button class="${subjHomeMode === 'curriculum' ? 'on' : ''}" onclick="subjHomeMode='curriculum';renderSubjectsHome()">🗂 Curriculum Hierarchy</button>
        </div>
        <span class="pill ac">Overall: ${sData.completed_topics}/${sData.total_topics} (${sData.overall_pct}%)</span>
      </div>
    </div>

    ${subjHomeMode === 'curriculum' ? `
      <div class="card">
        <div class="between" style="margin-bottom:8px">
          <div>
            <h2 style="margin:0">GATE CS → Subject → Module → Topic → Subtopic</h2>
            <div class="mu">Expand any subject to inspect its syllabus modules &amp; subtopics, or click Open Learning Page to study</div>
          </div>
        </div>
        ${sData.subjects.map((s, sIdx) => {
          const m = getSubjectMeta(s);
          return `
            <details class="clean" ${sIdx === 0 ? 'open' : ''} style="margin-top:10px">
              <summary class="between" style="display:flex;justify-content:space-between;align-items:center">
                <span>${m.icon} <b>${esc(s.name)}</b> <span class="mu">(${s.units.length} Modules · ${s.total_topics} Topics · ${s.completion_pct}% done)</span></span>
                <button class="btn sm" onclick="event.stopPropagation();openSubjectPage(${s.id},'overview')">Open Learning Page →</button>
              </summary>
              <div style="margin-top:10px;display:grid;gap:10px">
                ${s.units.map(u => `
                  <div class="card compact" style="background:var(--surface-2);margin:0">
                    <div style="font-weight:700;margin-bottom:6px;color:var(--ac)">${esc(u.name)} (${u.topics.length} Topics)</div>
                    ${u.topics.map(t => `
                      <div class="list-row between" style="padding:7px 8px" onclick="openTopicLessonPage(${s.id},${t.id},'videos')">
                        <div>
                          <b>${esc(t.name)}</b>
                          <div class="mu" style="font-size:12px">${(t.subtopics || []).map(esc).join(' · ')}</div>
                        </div>
                        <div class="row">
                          <span class="pill ${t.lesson_completed ? 'ok' : ''}">${t.lesson_completed ? '✔ Done' : esc(t.status)}</span>
                          <span style="color:var(--ac);font-weight:600;font-size:12.5px">Open →</span>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                `).join('')}
              </div>
            </details>
          `;
        }).join('')}
      </div>
    ` : `
      <h2 style="margin:8px 0 10px">Core Technical Computer Science Subjects (${csTechnical.length})</h2>
      <div class="card-grid">
        ${csTechnical.map(renderSubjectCard).join('')}
      </div>

      <h2 style="margin:18px 0 10px">Engineering Mathematics & General Aptitude (Separate Workspaces)</h2>
      <div class="card-grid">
        ${emSubject ? renderSubjectCard(emSubject) : ''}
        ${gaSubject ? renderSubjectCard(gaSubject) : ''}
      </div>
    `}

    ${audit ? `
      <div class="card" style="margin-top:18px">
        <div class="between" style="margin-bottom:8px">
          <div>
            <h2 style="margin:0">Syllabus Content &amp; Resource Coverage Audit (${audit.totals.total_topics} Topics)</h2>
            <div class="mu">${esc(audit.syllabus_meta?.syllabus_version || '')} · External links do not mark topics covered</div>
          </div>
          <div class="row">
            <span class="pill ok">Formulas: ${audit.totals.formulas_pct}%</span>
            <span class="pill ok">Examples: ${audit.totals.examples_pct}%</span>
            <span class="pill ac">PYQs: ${audit.totals.pyqs_pct}%</span>
            <span class="pill ok">Practice: ${audit.totals.practice_pct}%</span>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Subject</th><th>Topics</th><th>Examples</th><th>Formulas</th><th>PYQs</th><th>Practice</th><th>Missing Items</th></tr>
            </thead>
            <tbody>
              ${audit.subjects.map(r => `
                <tr style="cursor:pointer" onclick="openSubjectPage(${r.subject_id},'tracker')">
                  <td><b>${esc(r.subject_name)}</b></td>
                  <td>${r.total_topics}</td>
                  <td><span class="pill ${r.examples_pct === 100 ? 'ok' : 'warn'}">${r.topics_with_examples}/${r.total_topics} (${r.examples_pct}%)</span></td>
                  <td><span class="pill ${r.formulas_pct === 100 ? 'ok' : 'warn'}">${r.topics_with_formulas}/${r.total_topics} (${r.formulas_pct}%)</span></td>
                  <td><span class="pill ${r.pyqs_pct === 100 ? 'ok' : 'ac'}">${r.topics_with_pyqs}/${r.total_topics} (${r.pyqs_pct}%)</span></td>
                  <td><span class="pill ${r.practice_pct === 100 ? 'ok' : 'warn'}">${r.topics_with_practice}/${r.total_topics} (${r.practice_pct}%)</span></td>
                  <td class="mu">${r.topics_missing_any_count ? `${r.topics_missing_any_count} topics missing PYQs/items` : 'All core items covered'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    ` : ''}
  `;
}

const SUBJECT_BEGINNER_PATHS = {
  EM: [
    '1. Prerequisites: High-school algebra, sets, functions, basic differentiation and integration.',
    '2. Basic Terminology: Truth tables, relations, sets, matrices, determinants, sample space.',
    '3. Foundational Concepts: Propositional & first-order logic, counting principles, eigenvalues.',
    '4. Intermediate Topics: Posets, lattices, graph theory, Bayes theorem, distributions.',
    '5. Advanced Concepts: Generating functions, recurrence relations, maxima/minima & numerical methods.',
    '6. GATE-Level Problems: Solve mixed multi-concept discrete math, probability & linear algebra PYQs.',
    '7. Revision & Tests: Formula drills + subject-wise timed quiz.'
  ],
  DL: [
    '1. Prerequisites: Binary numbers and elementary algebra.',
    '2. Basic Terminology: Bits, logic gates (AND, OR, NOT, XOR), minterms, maxterms, flip-flops.',
    '3. Foundational Concepts: Boolean algebra laws, number systems, 2\'s complement & IEEE-754 basics.',
    '4. Intermediate Topics: K-map minimization, adders, multiplexers, decoders, latches.',
    '5. Advanced Concepts: Synchronous sequential circuits, FSM state reduction, counters & registers.',
    '6. GATE-Level Problems: Practise hazard-free gate reductions, IEEE-754 edge cases & counter timing PYQs.',
    '7. Revision & Tests: Boolean identities + sequential circuit timed drills.'
  ],
  COA: [
    '1. Prerequisites: Digital Logic (gates, MUX, registers) and basic C variables.',
    '2. Basic Terminology: ALU, PC, IR, MAR, MDR, opcodes, operands, clock cycle, CPI.',
    '3. Foundational Concepts: Machine instructions, addressing modes & datapath control.',
    '4. Intermediate Topics: Instruction pipelining, data/control hazards, forwarding & stalls.',
    '5. Advanced Concepts: Cache mapping (direct, associative, set-associative), hit/miss & DMA.',
    '6. GATE-Level Problems: Compute CPI speedups, AMAT, cache tag bits & pipeline cycles on PYQs.',
    '7. Revision & Tests: Formula sheet check (Amdahl, AMAT, cache bits) + timed test.'
  ],
  PDS: [
    '1. Prerequisites: Basic logic and problem decomposition.',
    '2. Basic Terminology: Variables, types, pointers, arrays, nodes, stack frame, heap.',
    '3. Foundational Concepts: C control flow, functions, parameter passing & recursion.',
    '4. Intermediate Topics: Linked lists, stacks, queues, binary trees & BST operations.',
    '5. Advanced Concepts: AVL rotations, binary heaps, priority queues & graph representations.',
    '6. GATE-Level Problems: Trace tricky C pointer/recursion code snippets and tree/heap PYQs.',
    '7. Revision & Tests: Dry-run drills + DS complexity summary.'
  ],
  ALG: [
    '1. Prerequisites: Programming & Data Structures (variables, arrays, functions, recursion).',
    '2. Basic Terminology: Algorithm, Input, Output, Processing, Pseudocode, Flowchart, Loop, Recursion.',
    '3. Foundational Concepts: Loops & nested loops, functions, recursion, searching & sorting.',
    '4. Intermediate Topics: Hashing, asymptotic worst-case time & space complexity, divide and conquer.',
    '5. Advanced Concepts: Greedy algorithms, Dynamic Programming, Graph traversals (BFS/DFS), MST & Shortest Paths.',
    '6. GATE-Level Problems: Solve recurrence relations, DP state formulations & graph cut/path PYQs.',
    '7. Revision & Tests: Complexity table review + Algorithm Formula Library + timed PYQ tests.'
  ],
  TOC: [
    '1. Prerequisites: Sets, strings, languages and basic proof techniques (induction/contradiction).',
    '2. Basic Terminology: Alphabet, string, DFA, NFA, epsilon-closure, grammar, derivation.',
    '3. Foundational Concepts: Regular expressions, finite automata & closure properties.',
    '4. Intermediate Topics: Pumping lemma, Context-Free Grammars & Pushdown Automata (PDA).',
    '5. Advanced Concepts: Turing Machines, decidability, Rice\'s theorem & reduction proofs.',
    '6. GATE-Level Problems: Classify languages across Chomsky hierarchy & verify decidability on PYQs.',
    '7. Revision & Tests: Closure table drill + TOC timed practice.'
  ],
  CD: [
    '1. Prerequisites: Theory of Computation (DFA, CFG) and C/Data Structures.',
    '2. Basic Terminology: Token, lexeme, parse tree, FIRST, FOLLOW, handle, three-address code.',
    '3. Foundational Concepts: Lexical analysis & top-down parsing (LL(1)).',
    '4. Intermediate Topics: Bottom-up LR(0), SLR(1), LALR(1), CLR(1) tables & SDT.',
    '5. Advanced Concepts: Runtime environments, basic blocks, DAGs, liveness & dead-code elimination.',
    '6. GATE-Level Problems: Resolve shift-reduce conflicts, FIRST/FOLLOW sets & register allocation PYQs.',
    '7. Revision & Tests: Parser hierarchy comparison + compiler PYQ set.'
  ],
  OS: [
    '1. Prerequisites: C programming, basic Data Structures & Computer Organization.',
    '2. Basic Terminology: Process, thread, PCB, context switch, mutex, semaphore, page frame.',
    '3. Foundational Concepts: System calls, CPU scheduling algorithms (FCFS, SJF, RR, SRTF).',
    '4. Intermediate Topics: Process synchronization, deadlocks (Banker\'s) & memory allocation.',
    '5. Advanced Concepts: Virtual memory, multi-level paging, TLB, page replacement & disk scheduling.',
    '6. GATE-Level Problems: Solve Gantt charts, semaphore trace puzzles & EAT/page-fault PYQs.',
    '7. Revision & Tests: Scheduling + Paging formulas + OS PYQ practice.'
  ],
  DB: [
    '1. Prerequisites: Set theory, relations and basic discrete logic.',
    '2. Basic Terminology: Tuple, relation, candidate key, foreign key, B+ tree order, schedule.',
    '3. Foundational Concepts: ER model to relational schema, relational algebra & tuple calculus.',
    '4. Intermediate Topics: SQL queries (joins, nested subqueries, GROUP BY/HAVING) & functional dependencies.',
    '5. Advanced Concepts: Normal forms (1NF..BCNF), lossless decomposition, serializability & B+ trees.',
    '6. GATE-Level Problems: Trace complex SQL outputs, canonical covers & conflict-serializability graphs.',
    '7. Revision & Tests: Normalization checklist + SQL/transaction PYQ test.'
  ],
  CN: [
    '1. Prerequisites: Basic OS concepts, probability & modular arithmetic.',
    '2. Basic Terminology: Packet, frame, MAC, IP subnet, CIDR, RTT, window size, handshake.',
    '3. Foundational Concepts: OSI vs TCP/IP layers, framing, CRC error detection & MAC (CSMA/CD).',
    '4. Intermediate Topics: Sliding window (Stop-and-Wait, GBN, SR), IPv4 addressing & subnetting.',
    '5. Advanced Concepts: Routing (Distance Vector, Link State), TCP congestion control & DNS/HTTP.',
    '6. GATE-Level Problems: Compute throughput, subnet masks, seq/ack numbers & routing tables.',
    '7. Revision & Tests: Protocol header/formula sheet + CN PYQ drills.'
  ],
  GA: [
    '1. Prerequisites: Basic arithmetic, ratios and reading comprehension.',
    '2. Basic Terminology: Percentage, permutation/combination, syllogism, spatial symmetry.',
    '3. Foundational Concepts: Quantitative number properties, percentages, ratios & work-time.',
    '4. Intermediate Topics: Grammar, sentence completion, data interpretation tables & charts.',
    '5. Advanced Topics: Analytical deduction, spatial rotation/folding & conditional probability.',
    '6. GATE-Level Problems: Target 15/15 GA accuracy using past GATE CS Section-A papers.',
    '7. Revision & Tests: Quick formula + 25-minute GA timed drills.'
  ]
};

function renderPrepTableHtml(topics) {
  return `
    <div class="card">
      <div class="between" style="margin-bottom:8px">
        <div>
          <h2 style="margin:0">Subject-Wise Preparation Table</h2>
          <div class="mu">Click any topic to open its full learning workspace — start any topic in any order</div>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Topic</th><th>Notes</th><th>Formulas</th><th>Videos</th><th>Practice</th><th>Test</th><th>Progress</th>
            </tr>
          </thead>
          <tbody>
            ${topics.map(t => `
              <tr style="cursor:pointer" onclick="openTopicLessonPage(${t.subject_id},${t.id},'videos')">
                <td><b>${esc(t.name)}</b><div class="mu">${esc(t.status)}</div></td>
                <td>${t.notes_count ? `<span class="pill ok">${t.notes_count} saved</span>` : '<span class="mu">0</span>'}</td>
                <td>${t.formula_count ? `<span class="pill ${t.formula_revised ? 'ok' : 'ac'}">${t.formula_count}${t.formula_revised ? ' ✔' : ''}</span>` : '<span class="mu">Conceptual</span>'}</td>
                <td>${t.video_count ? `<span class="pill">${t.video_count}</span>` : '<span class="mu">0</span>'}</td>
                <td><span class="pill">${t.practice_count} + ${t.pyq_count} PYQ</span></td>
                <td>${t.accuracy !== null ? `<span class="pill ${t.accuracy >= 70 ? 'ok' : 'warn'}">${t.accuracy}%</span>` : '<span class="mu">—</span>'}</td>
                <td style="min-width:110px">
                  <div class="between" style="font-size:12px"><b>${t.progress_pct}%</b></div>
                  <div class="bar"><i style="width:${t.progress_pct}%"></i></div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

const SUBJ_COMPONENT_NAMES = {
  overview: 'Overview',
  resources: 'Notes PDFs, Textbooks & Resource Hubs',
  formulas: 'Formula Handbook',
  videos: 'Video Lessons',
  examples: 'Solved Examples',
  practice: 'Practice Questions',
  'mock-tests': 'Subject Mock Tests',
  pyq: 'Previous Year Questions',
  notes: 'My Notes',
  revision: 'Revision',
  tracker: 'Preparation Tracker'
};

function renderSubjectCoverageTrackerHtml(s, cov) {
  if (!cov) return '';
  const metrics = [
    ['Solved Examples', cov.topics_with_examples, cov.examples_pct, cov.missing_topics?.examples || []],
    ['Formulas & Rules', cov.topics_with_formulas, cov.formulas_pct, cov.missing_topics?.formulas || []],
    ['Previous Year Qs (PYQs)', cov.topics_with_pyqs, cov.pyqs_pct, cov.missing_topics?.pyqs || []],
    ['Practice Questions', cov.topics_with_practice, cov.practice_pct, cov.missing_topics?.practice || []],
    ['Visual Diagrams', cov.topics_with_diagrams, cov.diagrams_pct, cov.missing_topics?.diagrams || []]
  ];
  return `
    <div class="card">
      <div class="between" style="margin-bottom:8px">
        <div>
          <h2 style="margin:0">Verified Content Coverage Tracker (${esc(s.name)})</h2>
          <div class="mu">${esc(cov.note || '')}</div>
        </div>
        <span class="pill ${cov.overall_pct === 100 ? 'ok' : 'ac'}">Overall Content: ${cov.overall_pct}% (${cov.total_topics} syllabus topics)</span>
      </div>
      <div class="grid" style="margin-top:10px">
        ${metrics.map(([lbl, cnt, pctVal]) => `
          <div class="card compact" style="margin:0;background:var(--surface-2)">
            <div class="between"><b>${esc(lbl)}</b><span class="pill ${pctVal === 100 ? 'ok' : pctVal >= 60 ? 'ac' : 'warn'}">${pctVal}%</span></div>
            <div class="mu" style="margin:4px 0 6px">${cnt} of ${cov.total_topics} topics</div>
            <div class="bar"><i style="width:${pctVal}%"></i></div>
          </div>
        `).join('')}
      </div>
      ${metrics.some(([, , , miss]) => miss.length) ? `
        <details class="clean" style="margin-top:12px">
          <summary>Topics Still Missing Verified Items (Transparent Audit)</summary>
          <div style="margin-top:8px;display:grid;gap:6px">
            ${metrics.filter(([, , , miss]) => miss.length).map(([lbl, , , miss]) => `
              <div style="font-size:13px"><b>Missing ${esc(lbl)} (${miss.length}):</b> ${miss.map(m => `<a onclick="openTopicLessonPage(${s.id},${m.id},'videos')">${esc(m.name)}</a>`).join(' · ')}</div>
            `).join('')}
          </div>
        </details>
      ` : ''}
    </div>
  `;
}

function renderResourceStatusBadge(status) {
  const s = status || 'External Resource';
  const cls = s === 'Verified and Accessible' ? 'ok' : s === 'External Resource' ? 'ac' : s === 'Unavailable' ? 'bad' : 'warn';
  return `<span class="pill ${cls}">${esc(s)}</span>`;
}

function openSubjectResourceUploadModal(subjectId, topicId = null) {
  if (!APP.user) return showAuthModal('login');
  openModal(`
    <h3>Upload Study PDF / Notes File</h3>
    <div class="mu" style="margin-bottom:10px">Upload your own PDF, TXT, or Markdown notes for built-in reading inside GATEPrep 2028.</div>
    <form onsubmit="submitSubjectResourceUpload(event,${subjectId},${topicId ? topicId : 'null'})">
      <label class="mu">Title<input id="up-res-title" required style="width:100%" placeholder="e.g. Scheduling Handwritten Notes"></label>
      <label class="mu">Category<select id="up-res-cat" style="width:100%">
        <option>Imported Notes</option><option>Formula Sheets</option><option>Short Notes</option><option>Revision Notes</option>
      </select></label>
      <label class="mu">File (PDF, TXT, MD, PNG, JPG)<input id="up-res-file" type="file" accept=".pdf,.txt,.md,.png,.jpg,.jpeg" required style="width:100%"></label>
      <div class="row" style="margin-top:12px;justify-content:flex-end">
        <button type="button" class="btn g" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn">Upload &amp; Save</button>
      </div>
    </form>
  `);
}

async function submitSubjectResourceUpload(e, subjectId, topicId) {
  e.preventDefault();
  const file = $('#up-res-file')?.files?.[0];
  if (!file) return toast('Please choose a file.');
  const fd = new FormData();
  fd.append('subject_id', String(subjectId));
  if (topicId) fd.append('topic_id', String(topicId));
  fd.append('category', $('#up-res-cat').value);
  fd.append('title', $('#up-res-title').value.trim());
  fd.append('file', file);
  try {
    await api('/api/resources/upload', { method: 'POST', body: fd });
    closeModal();
    toast('Resource uploaded cleanly.');
    if (APP.route === 'subjects' && APP.selectedSubjectId) renderSubjectsHome();
    else renderTopicWorkspace();
  } catch (err) { toast(err.message); }
}

async function renderSingleSubjectPage(subj) {
  const ws = await api(`/api/subjects/${subj.id}/workspace`);
  const s = ws.subject;
  const meta = getSubjectMeta(s);
  const cont = subj.continue_topic;
  const sec = subjSection && VALID_SUBJ_SECTIONS.includes(subjSection) ? subjSection : 'overview';
  const secTitle = SUBJ_COMPONENT_NAMES[sec] || 'Overview';
  const recentSubjTopics = [...s.topics].filter(t => t.last_studied_at).sort((a, b) => b.last_studied_at.localeCompare(a.last_studied_at)).slice(0, 4);
  const validUploaded = (ws.uploaded_resources || []).filter(r => r.file_available);

  const componentCards = [
    { id: 'resources', icon: '📚', title: 'Notes PDFs, Books & Hubs', desc: `${(ws.resources || []).length} verified references & ${validUploaded.length} PDFs`, stat: `${(ws.resources || []).filter(r => r.resource_status === 'Verified and Accessible').length} accessible` },
    { id: 'formulas', icon: '📐', title: 'Formula Handbook', desc: `${ws.formulas.length} subject formulas & conceptual rules`, stat: `${ws.formula_coverage?.coverage_pct ?? 100}% verified` },
    { id: 'videos', icon: '🎥', title: 'Video Lessons', desc: `${ws.videos.length} curated YouTube GATE playlists`, stat: `${ws.videos.filter(v => v.user_status === 'completed').length} completed` },
    { id: 'examples', icon: '💡', title: 'Solved Examples', desc: `${ws.solved_examples.length} step-by-step worked problems`, stat: 'Beginner → GATE' },
    { id: 'practice', icon: '✍️', title: 'Practice Questions', desc: `${ws.practice_sets.length} MCQ / MSQ / NAT practice sets`, stat: `${ws.practice_questions.length} original Qs` },
    { id: 'mock-tests', icon: '⏱️', title: 'Subject Mock Tests', desc: `Timed ${esc(s.name)} mock tests & attempt history`, stat: `${ws.test_attempts.length} attempts` },
    { id: 'pyq', icon: '📄', title: 'Previous Year Questions', desc: `${ws.pyqs.length} historical GATE PYQs & PDF reader`, stat: `${ws.papers.length} papers` },
    { id: 'notes', icon: '📝', title: 'My Notes', desc: `${ws.notes.length} personal notes + formula walkthroughs`, stat: 'Editable notebook' },
    { id: 'revision', icon: '🔁', title: 'Revision', desc: `${ws.revision.due_topics.length} due topics · ${ws.revision.errors.length} logged errors`, stat: 'Spaced recall' },
    { id: 'tracker', icon: '📊', title: 'Preparation & Coverage Tracker', desc: 'Honest syllabus coverage & topic checklist', stat: `${ws.coverage?.overall_pct ?? s.completion_pct}% content` }
  ];

  // Filter helpers for subpages
  const fSearch = subjFormulaSearch.trim().toLowerCase();
  const filteredFormulas = ws.formulas.filter(f => {
    if (subjFormulaTopicFilter && String(f.topic_id) !== String(subjFormulaTopicFilter)) return false;
    if (fSearch && !(f.title + ' ' + f.expression + ' ' + f.explanation + ' ' + (f.topic_name || '')).toLowerCase().includes(fSearch)) return false;
    return true;
  });
  const formulasByTopic = {};
  filteredFormulas.forEach(f => {
    const tk = f.topic_name || 'General Subject Formulas';
    formulasByTopic[tk] = formulasByTopic[tk] || [];
    formulasByTopic[tk].push(f);
  });

  const filteredSets = (ws.practice_sets || []).filter(st => {
    if (subjPracticeTopicFilter && String(st.topic_id) !== String(subjPracticeTopicFilter)) return false;
    if (subjPracticeDiffFilter && st.difficulty !== subjPracticeDiffFilter) return false;
    return true;
  });

  const pyqYears = [...new Set(ws.pyqs.map(x => x.year).filter(Boolean))].sort((a, b) => b - a);
  const filteredPyqs = ws.pyqs.filter(pq => {
    if (subjPyqTopicFilter && String(pq.topic_id) !== String(subjPyqTopicFilter)) return false;
    if (subjPyqYearFilter && String(pq.year) !== String(subjPyqYearFilter)) return false;
    return true;
  });

  const qSearch = subjTopicSearch.trim().toLowerCase();
  const statusPill = st => st === 'Completed' ? 'ok' : st === 'In Progress' ? 'ac' : st === 'Needs Improvement' ? 'warn' : '';

  $('#app').innerHTML = `
    <div class="crumbs">
      <a onclick="navigate('dashboard')">Dashboard</a> ›
      <a onclick="APP.selectedSubjectId=null;navigate('subjects')">My Subjects</a> ›
      ${sec === 'overview'
        ? `<span>${esc(s.name)}</span>`
        : `<a onclick="openSubjectPage(${s.id},'overview')">${esc(s.name)}</a> › <span>${esc(secTitle)}</span>`}
    </div>

    ${sec === 'overview' ? `
      <div class="card">
        <div class="between" style="align-items:flex-start">
          <div class="row" style="gap:14px;flex:1;min-width:240px">
            <div class="subj-ico">${meta.icon}</div>
            <div>
              <h1 style="margin:0">${esc(s.name)}</h1>
              <div class="mu">${esc(s.description)}</div>
            </div>
          </div>
          <div class="row">
            <button class="btn g sm" onclick="APP.selectedSubjectId=null;navigate('subjects')">← All Subjects</button>
            ${cont ? `<button class="btn sm" onclick="openTopicLessonPage(${s.id},${cont.id},'videos')">Continue Learning →</button>` : ''}
          </div>
        </div>
        <div class="bar" style="margin:14px 0 8px"><i style="width:${s.completion_pct}%"></i></div>
        <div class="mu">${s.completed_topics} of ${s.total_topics} topics completed (${s.completion_pct}%) · ${s.pending_topics} remaining · Last studied: <b>${s.last_studied_at ? esc(s.last_studied_at.slice(0, 10)) : 'Not started yet'}</b></div>
      </div>

      <div class="grid">
        <div class="card stat"><b>${s.completion_pct}%</b><span>Overall Progress</span></div>
        <div class="card stat"><b>${s.completed_topics}</b><span>Topics Completed</span></div>
        <div class="card stat"><b>${s.pending_topics}</b><span>Topics Remaining</span></div>
        <div class="card stat"><b>${s.test_accuracy !== null ? s.test_accuracy + '%' : '—'}</b><span>Subject Accuracy</span></div>
      </div>

      <h2 style="margin:8px 0 10px">Preparation Sections (${esc(s.name)})</h2>
      <div class="card-grid">
        ${componentCards.map(c => `
          <div class="comp-card" onclick="openSubjectPage(${s.id},'${c.id}')">
            <div class="between">
              <div class="row" style="gap:10px">
                <div class="subj-ico" style="width:36px;height:36px;font-size:17px">${c.icon}</div>
                <b>${esc(c.title)}</b>
              </div>
              <span class="pill ac">${esc(c.stat)}</span>
            </div>
            <div class="mu">${esc(c.desc)}</div>
            <div style="font-size:13px;font-weight:600;color:var(--ac)">Open ${esc(c.title)} →</div>
          </div>
        `).join('')}
      </div>

      ${renderSubjectCoverageTrackerHtml(s, ws.coverage)}

      ${(() => {
        const rankedTopics = [...s.topics].filter(t => t.priority).sort((a, b) => (b.priority?.priority_score || 0) - (a.priority?.priority_score || 0));
        const topPick = rankedTopics[0];
        return topPick ? `
          <div class="card">
            <div class="between" style="margin-bottom:8px">
              <div>
                <h2 style="margin:0">Smart Priority Guidance (${esc(s.name)})</h2>
                <div class="mu">Combines verified GATE PYQ importance with your personal accuracy, mistakes &amp; revision status</div>
              </div>
              <button class="btn sm" onclick="openTopicLessonPage(${s.id},${topPick.id},'videos')">Study Top Priority: ${esc(topPick.name)} →</button>
            </div>
            <div style="display:grid;gap:6px">
              ${rankedTopics.slice(0, 4).map(t => `
                <div class="list-row between" onclick="openTopicLessonPage(${s.id},${t.id},'videos')">
                  <div><b>${esc(t.name)}</b> <span class="mu">· ${esc(t.priority.priority_reason)}</span></div>
                  <div class="row">
                    <span class="pill ${t.priority.exam_importance.startsWith('High') ? 'warn' : 'ac'}">${esc(t.priority.exam_importance)}</span>
                    <span class="pill ${t.priority.personal_priority === 'Needs Immediate Attention' ? 'bad' : t.priority.personal_priority === 'Strong Topic' ? 'ok' : ''}">${esc(t.priority.personal_priority)}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : '';
      })()}

      <div class="card">
        <div class="between" style="margin-bottom:8px">
          <h2 style="margin:0">Recent Activity in ${esc(s.name)}</h2>
          <button class="btn g sm" onclick="openSubjectPage(${s.id},'tracker')">View Full Preparation Tracker →</button>
        </div>
        ${recentSubjTopics.length ? recentSubjTopics.map(t => `
          <div class="list-row between" onclick="openTopicLessonPage(${s.id},${t.id},'videos')">
            <span><b>${esc(t.name)}</b> <span class="mu">· Studied ${esc(t.last_studied_at.slice(0, 10))}</span></span>
            <span class="pill ${t.status === 'Completed' ? 'ok' : 'ac'}">${esc(t.status)}</span>
          </div>
        `).join('') : '<div class="mu">No topics studied in this subject yet. Click any section or topic below to begin.</div>'}
      </div>
    ` : `
      <div class="card compact">
        <div class="between">
          <div class="row">
            <div class="subj-ico" style="width:36px;height:36px;font-size:17px">${meta.icon}</div>
            <div>
              <h1 style="margin:0;font-size:20px">${esc(s.name)} · ${esc(secTitle)}</h1>
              <div class="mu">${s.completed_topics}/${s.total_topics} topics completed (${s.completion_pct}%)</div>
            </div>
          </div>
          <button class="btn g sm" onclick="openSubjectPage(${s.id},'overview')">← Back to ${esc(s.name)} Workspace</button>
        </div>
      </div>
    `}

    ${sec === 'formulas' ? `
      <div class="card compact">
        <div class="between" style="margin-bottom:10px">
          <div>
            <b>Formula Coverage Verification:</b> ${ws.formula_coverage?.topics_checked ?? s.total_topics}/${s.total_topics} topics verified (${ws.formula_coverage?.coverage_pct ?? 100}% coverage · ${ws.formula_coverage?.verified_formulas ?? ws.formulas.length} verified formulas)
          </div>
          <button class="btn g sm" onclick="window.print()">🖨 Export Formulas</button>
        </div>
        <div class="row">
          <input value="${esc(subjFormulaSearch)}" placeholder="Search ${esc(s.name)} formulas, variables..." oninput="subjFormulaSearch=this.value;renderSubjectsHome()" style="flex:1;min-width:190px">
          <select onchange="subjFormulaTopicFilter=this.value;renderSubjectsHome()">
            <option value="">All Topics (${ws.formulas.length})</option>
            ${s.topics.map(t => `<option value="${t.id}" ${String(subjFormulaTopicFilter) === String(t.id) ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
          </select>
        </div>
      </div>
      ${Object.entries(formulasByTopic).map(([tName, list]) => `
        <div class="card">
          <h2>${esc(tName)}</h2>
          ${list.map(renderSingleFormulaCard).join('')}
        </div>
      `).join('') || '<div class="card mu">No formulas match your filter in this subject (conceptual topics use rules &amp; examples).</div>'}
    ` : ''}

    ${sec === 'videos' ? renderTopicVideosHtml({ id: null, subject_id: s.id, name: s.name }, ws.videos) : ''}

    ${sec === 'examples' ? `
      <div class="card">
        <h2>Solved Examples (${esc(s.name)} Only · ${ws.solved_examples.length})</h2>
        ${ws.solved_examples.map((e, i) => `
          <div class="card compact" style="margin-top:10px;background:var(--surface-2)">
            <div class="between">
              <b>Example ${i + 1} · ${esc(e.topic_name || s.name)}</b>
              <div class="row">
                <span class="pill">${e.is_pyq ? 'GATE ' + e.year : esc(e.difficulty)}</span>
                ${e.topic_id ? `<button class="btn g sm" onclick="openTopicLessonPage(${s.id},${e.topic_id},'examples')">Open Topic →</button>` : ''}
              </div>
            </div>
            <p style="margin:6px 0">${formatMath(e.stem)}</p>
            <div style="white-space:pre-wrap">${formatMath(e.steps_md || e.why_correct)}</div>
          </div>
        `).join('') || '<div class="mu">Open any topic to study its worked examples.</div>'}
      </div>
    ` : ''}

    ${sec === 'practice' ? `
      <div class="card">
        <div class="between" style="margin-bottom:10px">
          <div>
            <h2 style="margin:0">${esc(s.name)} Practice Sets (${filteredSets.length})</h2>
            <div class="mu">Original GATE-pattern practice organized by topic & difficulty (Basic, Intermediate, Advanced)</div>
          </div>
          <div class="row">
            <select onchange="subjPracticeTopicFilter=this.value;renderSubjectsHome()">
              <option value="">All Topics</option>
              ${s.topics.map(t => `<option value="${t.id}" ${String(subjPracticeTopicFilter) === String(t.id) ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
            </select>
            <select onchange="subjPracticeDiffFilter=this.value;renderSubjectsHome()">
              <option value="">All Difficulties</option>
              <option ${subjPracticeDiffFilter === 'Basic' ? 'selected' : ''}>Basic</option>
              <option ${subjPracticeDiffFilter === 'Intermediate' ? 'selected' : ''}>Intermediate</option>
              <option ${subjPracticeDiffFilter === 'Advanced' ? 'selected' : ''}>Advanced</option>
            </select>
          </div>
        </div>
        ${filteredSets.length ? `
          <div class="table-wrap">
            <table>
              <thead><tr><th>Set Name</th><th>Topic</th><th>Difficulty</th><th>Types</th><th>Questions</th><th>Previous Score</th><th>Accuracy</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${filteredSets.map(st => `
                  <tr>
                    <td><b>${esc(st.title)}</b></td>
                    <td>${esc(st.topic_name)}</td>
                    <td>${esc(st.difficulty)}</td>
                    <td>${st.types.map(tp => `<span class="pill">${tp}</span>`).join(' ')}</td>
                    <td>${st.question_count}</td>
                    <td>${st.latest_score ? `<b>${esc(st.latest_score)}</b>` : '<span class="mu">—</span>'}</td>
                    <td>${st.accuracy !== null ? `<b>${st.accuracy}%</b>` : '<span class="mu">—</span>'}</td>
                    <td><span class="pill ${statusPill(st.status)}">${esc(st.status)}</span></td>
                    <td><button class="btn sm" onclick='launchTopicPracticeSet(${JSON.stringify({ id: st.topic_id, name: st.topic_name })},${JSON.stringify({ ...st, q_type: st.types[0] || 'Mixed' })})'>${st.status === 'Not Started' ? 'Start' : 'Continue / Retry'} →</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<div class="mu">No practice sets match this filter.</div>'}
      </div>
    ` : ''}

    ${sec === 'mock-tests' ? `
      <div class="card" style="max-width:860px">
        <div class="card compact" style="background:var(--surface-2);border-color:var(--bd);margin-bottom:18px">
          <h3 style="margin:0 0 8px">Instructions:</h3>
          <ol style="margin:0;padding-left:20px;line-height:1.8;color:var(--tx-2)">
            <li><b>Number of Questions:</b> 15 Original GATE-Pattern Questions (or 20 Mixed with PYQs).</li>
            <li><b>Types of Questions:</b> MCQ, MSQ & NAT (Numerical Answer Type).</li>
            <li><b>Duration:</b> 25 minutes timed simulator (35 min for Mixed Mock).</li>
            <li><b>Marking Scheme:</b> MCQ carries <b>−1/3 negative marking</b> for wrong answers; MSQ and NAT have <b>no negative marking</b>.</li>
          </ol>
        </div>
        <div class="row" style="justify-content:center;margin-bottom:22px">
          <button class="btn" onclick="launchGeneratedTest({mode:'Subject Mock Test',title:'${esc(s.name)} Original Mock Test',subject_ids:[${s.id}],exclude_pyq:true,count:15,time_limit_min:25})">▶ Start ${esc(s.name)} Mock Test</button>
          <button class="btn g" onclick="launchGeneratedTest({mode:'Mixed Subject Test',title:'${esc(s.name)} Mixed (Original + PYQ) Mock',subject_ids:[${s.id}],count:20,time_limit_min:35})">Mixed Mock (Original + PYQ)</button>
        </div>
        <div style="border-top:1px solid var(--bd);padding-top:18px">
          <h2 style="margin:0 0 12px">Attempts</h2>
          ${ws.test_attempts.length ? `
            <div class="table-wrap">
              <table>
                <thead><tr><th>Attempt #</th><th>Test Title</th><th>Date</th><th>Score</th><th>Correct</th><th>Wrong</th><th>Time</th><th>Action</th></tr></thead>
                <tbody>
                  ${ws.test_attempts.map((a, idx) => `
                    <tr>
                      <td><b>#${idx + 1}</b></td>
                      <td>${esc(a.title)}</td>
                      <td>${esc((a.submitted_at || '').slice(0, 16))}</td>
                      <td><b>${a.total_marks}/${a.max_marks}</b></td>
                      <td class="ok">${a.correct_count}</td>
                      <td class="bad">${a.wrong_count}</td>
                      <td>${Math.floor((a.duration_sec || 0) / 60)}m ${(a.duration_sec || 0) % 60}s</td>
                      <td><button class="btn g sm" onclick="viewPastAttempt(${a.id})">Review →</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : `<div class="empty-box"><b>No attempts yet.</b><div class="mu" style="margin-top:4px">Complete a ${esc(s.name)} mock test above to see your score and detailed solutions.</div></div>`}
        </div>
      </div>
    ` : ''}

    ${sec === 'pyq' ? `
      ${ws.papers.length ? `
        <div class="card">
          <h3>Official Question Papers Containing ${esc(s.name)} (${ws.papers.length})</h3>
          <div class="row" style="margin-top:8px">
            ${ws.papers.slice(0, 10).map(p => `<button class="btn g sm" onclick="openPaperReader(${p.id})">📖 ${p.year} ${esc(p.session_set)} PDF</button>`).join('')}
            <button class="btn sm" onclick="navigate('pyq-hub')">All 24 Papers →</button>
          </div>
        </div>
      ` : ''}
      <div class="card">
        <div class="between" style="margin-bottom:10px">
          <div><h2 style="margin:0">${esc(s.name)} Previous Year Questions (${filteredPyqs.length})</h2><div class="mu">Verified historical GATE PYQs · Official answer keys distinguished from prepared solutions</div></div>
          <div class="row">
            <select onchange="subjPyqTopicFilter=this.value;renderSubjectsHome()">
              <option value="">All Topics</option>
              ${s.topics.map(t => `<option value="${t.id}" ${String(subjPyqTopicFilter) === String(t.id) ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
            </select>
            <select onchange="subjPyqYearFilter=this.value;renderSubjectsHome()">
              <option value="">All Years</option>
              ${pyqYears.map(y => `<option value="${y}" ${String(subjPyqYearFilter) === String(y) ? 'selected' : ''}>${y}</option>`).join('')}
            </select>
            <button class="btn sm" onclick="launchGeneratedTest({mode:'Previous Year Question Practice',title:'${esc(s.name)} PYQ Set',subject_ids:[${s.id}],only_pyq:true,count:20})">Timed PYQ Practice</button>
          </div>
        </div>
        ${filteredPyqs.slice(0, 50).map(pq => `<div class="list-row between" onclick="APP.selectedQuestionId=${pq.id};navigate('solutions')"><span><b>[GATE ${pq.year} ${esc(pq.question_number || '')}]</b> ${esc(pq.stem.slice(0, 140))}${pq.topic_name ? ` <span class="pill">${esc(pq.topic_name)}</span>` : ''}</span><span class="pill">${pq.q_type} · ${pq.marks}m · ${esc(pq.answer_status)}</span></div>`).join('') || '<div class="mu">No PYQs match those filters.</div>'}
      </div>
    ` : ''}

    ${sec === 'notes' ? (() => {
      const subjFormulas = ws.formulas || [];
      const byTopic = new Map();
      for (const f of subjFormulas) {
        const key = f.topic_name || 'General Subject Formulas';
        if (!byTopic.has(key)) byTopic.set(key, []);
        byTopic.get(key).push(f);
      }
      return `
      <div class="card">
        <div class="between" style="margin-bottom:8px">
          <div><h2 style="margin:0">My ${esc(s.name)} Notes (${ws.notes.length})</h2><div class="mu">Personal notes linked strictly to ${esc(s.name)} topics</div></div>
          ${APP.user ? `<button class="btn sm" onclick="openNewNoteModal(${s.id})">+ New ${esc(s.name)} Note</button>` : ''}
        </div>
        ${ws.notes.length ? ws.notes.map(n => `<div class="list-row between" onclick="activeNoteId=${n.id};navigate('notes')"><div><b>${esc(n.title)}</b><div class="mu">${n.topic_name ? esc(n.topic_name) + ' · ' : ''}Updated ${esc(n.updated_at.slice(0, 10))}</div></div><span class="pill ac">${esc(n.category)}</span></div>`).join('') : '<div class="mu">No personal notes saved for this subject yet.</div>'}
      </div>
      <div class="card">
        <div class="between" style="margin-bottom:8px">
          <div>
            <h3 style="margin:0">All ${esc(s.name)} Formulas Explained via Concepts, Examples &amp; Solved Questions (${subjFormulas.length})</h3>
            <div class="mu">Every syllabus formula paired with what it actually does, an intuitive example, and a solved GATE/practice question</div>
          </div>
          <button class="btn g sm" onclick="navigate('subject-section',{subjectId:${s.id},section:'formulas'})">Open Formula Handbook →</button>
        </div>
        ${subjFormulas.length ? Array.from(byTopic.entries()).map(([tName, flist], idx) => `
          <details class="clean" ${idx < 2 ? 'open' : ''}>
            <summary>${esc(tName)} — ${flist.length} Formula Walkthrough${flist.length === 1 ? '' : 's'}</summary>
            <div style="margin-top:8px">${flist.map(f => renderFormulaAppliedNoteCard(f)).join('')}</div>
          </details>
        `).join('') : '<div class="mu">No formulas linked to this subject yet.</div>'}
      </div>
      <div class="card">
        <h3>Key Definitions, Mistakes &amp; GATE Tips (${esc(s.name)})</h3>
        ${ws.lessons.map(l => `
          <div class="card compact" style="margin-top:8px">
            <div class="between"><b>${esc(l.topic_name)}</b><button class="btn g sm" onclick="openTopicLessonPage(${s.id},${l.topic_id},'notes')">Open Topic Notes →</button></div>
            ${(l.lessons || []).map(lsec => `
              ${lsec.common_mistakes ? `<div class="mu" style="margin-top:4px"><b>Avoid Mistake:</b> ${formatMath(lsec.common_mistakes)}</div>` : ''}
              ${lsec.gate_relevance ? `<div class="mu"><b>GATE Focus:</b> ${formatMath(lsec.gate_relevance)}</div>` : ''}
            `).join('')}
          </div>
        `).join('')}
      </div>
    `;
    })() : ''}

    ${sec === 'revision' ? `
      <div class="split">
        <div class="card">
          <h2>Due Topics in ${esc(s.name)} (${ws.revision.due_topics.length})</h2>
          ${ws.revision.due_topics.length ? ws.revision.due_topics.map(rt => `<div class="list-row between" onclick="openTopicLessonPage(${s.id},${rt.topic_id},'revision')"><span><b>${esc(rt.topic_name)}</b></span><span class="pill warn">${esc(rt.status)}</span></div>`).join('') : '<div class="mu">No overdue topics in this subject right now.</div>'}
        </div>
        <div class="card">
          <h2>${esc(s.name)} Error Notebook (${ws.revision.errors.length})</h2>
          ${ws.revision.errors.length ? ws.revision.errors.map(er => `<div class="card compact" style="margin-top:8px"><b>${esc(er.topic_name || s.name)}</b> <span class="pill bad">Wrong ×${er.wrong_count}</span><div class="mu" style="margin-top:4px">${esc(er.question_text.slice(0, 130))}</div></div>`).join('') : '<div class="mu">No mistakes logged in this subject yet.</div>'}
        </div>
      </div>
    ` : ''}

function isResourcePdfViewable(r) {
  return Boolean((r?.pdf_url && /\.pdf$/i.test(r.pdf_url)) || /\.pdf(?:\?.*)?$/i.test(r?.original_url || ''));
}

    ${sec === 'resources' ? (() => {
      const catGroups = ['Official Syllabus', 'Resource Hub', 'Official Course', 'Notes PDF', 'Practice & PYQs', 'Textbook Reference'];
      const extList = (ws.resources || []).filter(r => r.resource_status !== 'Unavailable');
      const hubs = extList.filter(r => catGroups.includes(r.resource_category));
      const others = extList.filter(r => !catGroups.includes(r.resource_category));
      return `
        <div class="card">
          <div class="between" style="margin-bottom:8px">
            <div>
              <h2 style="margin:0">Uploaded Study Notes &amp; PDFs (${validUploaded.length})</h2>
              <div class="mu">Read your uploaded ${esc(s.name)} study notes or PDFs directly inside GATEPrep 2028</div>
            </div>
            ${APP.user ? `<button class="btn sm" onclick="openSubjectResourceUploadModal(${s.id})">+ Upload Notes PDF</button>` : ''}
          </div>
          ${validUploaded.length ? validUploaded.map(u => `
            <div class="list-row between">
              <div>
                <b>${esc(u.title)}</b>
                <div class="mu">${u.topic_name ? esc(u.topic_name) + ' · ' : ''}${esc(u.category)} · ${Math.max(1, Math.round((u.file_size || 1024) / 1024))} KB · <span class="pill ok">Verified and Accessible</span></div>
              </div>
              <div class="row">
                ${/\.pdf$/i.test(u.file_name || u.file_path) ? `<button class="btn sm" onclick="openResourcePdfViewer('${esc(u.file_path)}','${esc(u.title)}','${esc(s.name)}',true,'up_${u.id}')">📖 View PDF</button>` : ''}
                <a class="btn g sm" href="${esc(u.file_path)}?download=1" download="${esc(u.file_name)}">⬇ Download</a>
              </div>
            </div>
          `).join('') : '<div class="mu">No personal study PDFs uploaded for this subject yet.</div>'}
        </div>

        <div class="card">
          <h2 style="margin:0 0 4px">Verified External Resource Catalogue &amp; Textbooks (${hubs.length})</h2>
          <div class="mu" style="margin-bottom:10px">Each entry records provider, licence, verification status, last checked date, and honest syllabus scope</div>
          ${hubs.map(r => {
            const pdfViewable = isResourcePdfViewable(r);
            return `
            <div class="card compact" style="margin-top:8px;background:var(--surface-2)">
              <div class="between" style="align-items:flex-start">
                <div style="flex:1;min-width:220px">
                  <div class="row" style="gap:6px;margin-bottom:4px">
                    <span class="pill purp">${esc(r.resource_category || r.resource_type)}</span>
                    ${renderResourceStatusBadge(r.resource_status)}
                    <span class="pill">${esc(r.access_type || 'External Link')}</span>
                    ${r.last_checked_at ? `<span class="pill">Checked: ${esc(r.last_checked_at)}</span>` : ''}
                  </div>
                  <b style="font-size:15px">${esc(r.title)}</b>
                  <div class="mu" style="margin-top:3px"><b>Provider:</b> ${esc(r.author_publisher || 'Community')} · <b>Licence:</b> ${esc(r.licence || 'Unspecified')}</div>
                  <div class="mu" style="margin-top:2px">${esc(r.syllabus_coverage_note || r.content_md || '')}</div>
                </div>
                <div class="row">
                  <button class="btn g sm" onclick="toggleBookmark('resource',${r.id},'${esc(r.title)}')">🔖 Bookmark</button>
                  ${pdfViewable
                    ? `<button class="btn sm" onclick="openResourcePdfViewer('/api/study-resources/${r.id}/pdf','${esc(r.title)}','${esc(s.name)}',true,'sr_${r.id}')">📖 View PDF</button><a class="btn g sm" href="/api/study-resources/${r.id}/pdf?download=1" download>⬇ Download</a>`
                    : (r.original_url ? `<a class="btn g sm" target="_blank" rel="noopener" href="${esc(r.original_url)}">Open Portal ↗</a>` : '')}
                </div>
              </div>
            </div>
          `;
          }).join('')}
          ${others.length ? `
            <details class="clean" style="margin-top:12px" open>
              <summary>Subject Notes &amp; PYQ PDFs (${others.length}) — Opens Directly in PDF Viewer</summary>
              ${others.map(r => {
                const pdfViewable = isResourcePdfViewable(r);
                return `
                <div class="list-row between">
                  <div>
                    <b>${esc(r.title)}</b>
                    <div class="mu">${esc(r.author_publisher || r.original_repo)} · ${esc(r.licence)} · ${renderResourceStatusBadge(r.resource_status)}</div>
                  </div>
                  <div class="row">
                    <button class="btn g sm" onclick="toggleBookmark('resource',${r.id},'${esc(r.title)}')">🔖</button>
                    ${pdfViewable
                      ? `<button class="btn sm" onclick="openResourcePdfViewer('/api/study-resources/${r.id}/pdf','${esc(r.title)}','${esc(s.name)}',true,'sr_${r.id}')">📖 View PDF</button><a class="btn g sm" href="/api/study-resources/${r.id}/pdf?download=1" download>⬇</a>`
                      : (r.original_url ? `<a class="btn g sm" target="_blank" rel="noopener" href="${esc(r.original_url)}">Open ↗</a>` : '')}
                  </div>
                </div>
              `;
              }).join('')}
            </details>
          ` : ''}
        </div>
      `;
    })() : ''}

    ${sec === 'tracker' ? `
      ${renderSubjectCoverageTrackerHtml(s, ws.coverage)}

      ${(() => {
        const rankedTopics = [...s.topics].filter(t => t.priority).sort((a, b) => (b.priority?.priority_score || 0) - (a.priority?.priority_score || 0));
        const topPick = rankedTopics[0];
        return topPick ? `
          <div class="card">
            <div class="between" style="margin-bottom:8px">
              <div>
                <h2 style="margin:0">Smart Priority Guidance (${esc(s.name)})</h2>
                <div class="mu">Combines verified GATE PYQ importance with your personal accuracy, mistakes &amp; revision status</div>
              </div>
              <button class="btn sm" onclick="openTopicLessonPage(${s.id},${topPick.id},'videos')">Study Top Priority: ${esc(topPick.name)} →</button>
            </div>
            <div style="display:grid;gap:6px">
              ${rankedTopics.slice(0, 4).map(t => `
                <div class="list-row between" onclick="openTopicLessonPage(${s.id},${t.id},'videos')">
                  <div><b>${esc(t.name)}</b> <span class="mu">· ${esc(t.priority.priority_reason)}</span></div>
                  <div class="row">
                    <span class="pill ${t.priority.exam_importance.startsWith('High') ? 'warn' : 'ac'}">${esc(t.priority.exam_importance)}</span>
                    <span class="pill ${t.priority.personal_priority === 'Needs Immediate Attention' ? 'bad' : t.priority.personal_priority === 'Strong Topic' ? 'ok' : ''}">${esc(t.priority.personal_priority)}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : '';
      })()}
      ${renderPrepTableHtml(s.topics)}
    ` : ''}
  `;
}

/* 4. TOPIC LEARNING WORKSPACE (DEDICATED TOPIC LESSON & ACTIVITY PAGES) */
const TOPIC_ACTIVITY_META = {
  videos: { title: 'Video Lessons', icon: '🎥' },
  formulas: { title: 'Formula Handbook', icon: '📐' },
  examples: { title: 'Solved Examples', icon: '💡' },
  mcq: { title: 'MCQ Practice', icon: '☑' },
  msq: { title: 'MSQ Practice', icon: '✅' },
  nat: { title: 'NAT Practice', icon: '🔢' },
  coding: { title: 'Coding & Trace Practice', icon: '💻' },
  quiz: { title: 'Topic Quiz', icon: '⏱' },
  pyqs: { title: 'Previous Year Questions', icon: '📄' },
  revision: { title: 'Revision', icon: '🔁' },
  notes: { title: 'My Notes', icon: '📝' }
};
let topicTab = 'videos';
let teachStep = 1;
let checkIdx = 0;
let checkSelection = {};
let checkWritten = {};
let checkFeedback = {};
let practiceFilterDiff = 'all';
let topicStartTs = Date.now();
let topicNoteAutosaveTimer = null;

async function toggleSetBookmark(setKey) {
  if (!APP.user) return showAuthModal('login');
  const cur = new Set(APP.user.preferences?.bookmarked_sets || []);
  if (cur.has(setKey)) cur.delete(setKey);
  else cur.add(setKey);
  const next = [...cur];
  APP.user.preferences = { ...(APP.user.preferences || {}), bookmarked_sets: next };
  await api('/api/auth/preferences', { method: 'PATCH', body: { preferences: { bookmarked_sets: next } } });
  toast(cur.has(setKey) ? 'Practice set bookmarked.' : 'Bookmark removed.');
  renderTopicWorkspace();
}

async function launchTopicPracticeSet(topic, setObj) {
  if (!APP.user) return showAuthModal('login');
  if (APP.user && activeTest === null) {
    api(`/api/topics/${topic.id}/progress`, {
      method: 'PATCH',
      body: { status: 'Currently Learning', quiz_in_progress: { topic_id: topic.id, set_key: setObj.set_key, title: setObj.title, question_ids: setObj.question_ids, answers: {}, idx: 0 } }
    }).catch(() => {});
  }
  await launchGeneratedTest({
    mode: `${setObj.q_type} Practice Set`,
    title: `${topic.name}: ${setObj.title}`,
    question_ids: setObj.question_ids,
    time_limit_min: Math.max(8, Math.ceil(setObj.question_ids.length * 2)),
    config: { topic_id: topic.id, activity_type: setObj.q_type.toLowerCase(), set_key: setObj.set_key }
  });
}

async function startTopicQuiz(topic, quizMeta, restart = false) {
  if (!APP.user) return showAuthModal('login');
  if (restart) {
    await api(`/api/topics/${topic.id}/progress`, { method: 'PATCH', body: { quiz_in_progress: null } });
  }
  const initialState = { topic_id: topic.id, set_key: quizMeta.set_key, title: `Topic Quiz: ${topic.name}`, question_ids: quizMeta.question_ids, answers: {}, idx: 0, remaining_sec: quizMeta.duration_min * 60 };
  await api(`/api/topics/${topic.id}/progress`, { method: 'PATCH', body: { status: 'Currently Learning', quiz_in_progress: initialState } });
  await launchGeneratedTest({
    mode: 'Topic Quiz',
    title: `Topic Quiz: ${topic.name}`,
    question_ids: quizMeta.question_ids,
    time_limit_min: quizMeta.duration_min,
    config: { topic_id: topic.id, activity_type: 'quiz', set_key: quizMeta.set_key }
  });
}

async function resumeTopicQuiz(topic, savedQuiz, quizMeta) {
  if (!APP.user) return showAuthModal('login');
  const qIds = savedQuiz?.question_ids?.length ? savedQuiz.question_ids : quizMeta.question_ids;
  const data = await api('/api/tests/generate', { method: 'POST', body: { mode: 'Topic Quiz', question_ids: qIds, time_limit_min: quizMeta.duration_min } });
  if (!data.questions.length) return toast('No questions found in saved quiz.');
  const remSec = savedQuiz?.remaining_sec ? Math.max(60, Number(savedQuiz.remaining_sec)) : data.time_limit_min * 60;
  activeTest = {
    mode: 'Topic Quiz',
    title: savedQuiz?.title || `Topic Quiz: ${topic.name}`,
    config: { topic_id: topic.id, activity_type: 'quiz', set_key: savedQuiz?.set_key || quizMeta.set_key },
    questions: data.questions,
    idx: Math.min(data.questions.length - 1, Number(savedQuiz?.idx || 0)),
    answers: savedQuiz?.answers || {},
    marked: {},
    visited: { 0: true },
    timeSpent: {},
    qTs: Date.now(),
    startedAt: Date.now(),
    endAt: Date.now() + remSec * 1000,
    sectionFilter: 'ALL'
  };
  if (typeof captureReportReturnState === 'function') captureReportReturnState();
  lastTestReport = null;
  clearInterval(testTimerInt);
  testTimerInt = setInterval(tickActiveTest, 1000);
  navigate('mock-exams');
}

async function renderTopicWorkspace() {
  const allTopics = getAllTopicsFlat();
  const targetId = APP.selectedTopicId || (allTopics[0] && allTopics[0].id);
  if (!targetId) { $('#app').innerHTML = '<div class="card mu">No topics found.</div>'; return; }
  APP.selectedTopicId = targetId;

  const data = await api(`/api/topics/${targetId}/teach`);
  const { topic, lesson, progress, priority: topicPriority = null, formulas, solved_examples: examples, practice, practice_sets: practiceSets = [], quiz_meta: quizMeta = { question_count: 0 }, quiz_attempts: quizAttempts = [], notes, videos = [], coding_challenges: codingChallenges = [], coding_submissions: codingSubmissions = [], next_topic: nextTopic } = data;
  APP.selectedSubjectId = topic.subject_id;
  await loadSyllabus();
  const subjObj = (APP.syllabus?.subjects || []).find(s => s.id === topic.subject_id);
  if (topicTab === 'learn' || topicTab === 'reading') topicTab = 'videos';
  renderSidebar();
  topicStartTs = Date.now();
  saveResumeState(topic.id, teachStep, topicTab);

  const actList = [
    ['videos', `🎥 Videos (${videos.length})`, !!progress.video_completed],
    ['formulas', `📐 Formulas (${formulas.length})`, !!progress.formula_revised],
    ['examples', `💡 Examples (${examples.length + (lesson?.lessons?.length || 0)})`, !!progress.examples_completed],
    ...(practiceSets.some(s => s.q_type === 'MCQ') ? [['mcq', `☑ MCQ Practice`, false]] : []),
    ...(practiceSets.some(s => s.q_type === 'MSQ') ? [['msq', `✅ MSQ Practice`, false]] : []),
    ...(practiceSets.some(s => s.q_type === 'NAT') ? [['nat', `🔢 NAT Practice`, false]] : []),
    ...(topic.is_coding_topic ? [['coding', `💻 Coding Practice (${codingChallenges.length})`, codingSubmissions.some(cs => cs.passed_count === cs.total_count)]] : []),
    ...(quizMeta.question_count ? [['quiz', `⏱ Topic Quiz (${quizAttempts.length})`, quizAttempts.length > 0]] : []),
    ...(practice.pyqs.length ? [['pyqs', `📄 PYQs (${practice.pyqs.length})`, false]] : []),
    ['revision', '🔁 Revision', progress.status === 'Completed'],
    ['notes', `📝 Notes (${notes.length})`, notes.length > 0]
  ];
  if (!actList.some(([id]) => id === topicTab)) topicTab = actList[0]?.[0] || 'videos';

  const curActMeta = TOPIC_ACTIVITY_META[topicTab] || { title: topicTab };
  const statusPillClass = progress.status === 'Completed' ? 'ok' : progress.status === 'Needs Revision' ? 'warn' : progress.status === 'Currently Learning' ? 'ac' : '';
  const topicCompletionPct = progress.status === 'Completed'
    ? 100
    : Math.min(95, Math.round((((progress.video_completed ? 0.5 : 0) + (progress.formula_revised ? 0.5 : 0) + (progress.examples_completed ? 0.5 : 0) + (quizAttempts.length ? 0.5 : 0) + (progress.lesson_completed ? 0.5 : 0)) / 2.5) * 100));

  $('#app').innerHTML = `
    <div class="crumbs">
      <a onclick="navigate('dashboard')">Dashboard</a> ›
      <a onclick="APP.selectedSubjectId=null;navigate('subjects')">My Subjects</a> ›
      <a onclick="openSubjectPage(${topic.subject_id},'overview')">${esc(topic.subject_name)}</a> ›
      <span>${esc(topic.unit_name)}</span> ›
      <span>${esc(topic.name)}</span>
    </div>

    <div class="card compact" style="margin-bottom:14px">
      <div class="between">
        <div>
          <h1 style="margin:0;font-size:21px">${esc(topic.name)}</h1>
          <div class="row" style="margin-top:4px;gap:6px">
            <span class="mu">${esc(topic.subject_name)} · ${esc(topic.unit_name)} · <b>${esc(curActMeta.title)}</b></span>
            ${topicPriority ? `<span class="pill ${topicPriority.exam_importance.startsWith('High') ? 'warn' : 'ac'}" title="Based on verified historical GATE PYQs">${esc(topicPriority.exam_importance)} (${topicPriority.pyq_questions} PYQs)</span>` : ''}
            ${topicPriority ? `<span class="pill ${topicPriority.personal_priority === 'Needs Immediate Attention' ? 'bad' : topicPriority.personal_priority === 'Strong Topic' ? 'ok' : ''}" title="${esc(topicPriority.priority_reason)}">Priority: ${esc(topicPriority.personal_priority)}</span>` : ''}
          </div>
        </div>
        <div class="row">
          <span class="pill ${statusPillClass}">${esc(progress.status)}</span>
          <span class="pill">Accuracy: ${progress.accuracy !== null ? progress.accuracy + '%' : '—'}</span>
          <select onchange="updateTopicProgressField(${topic.id},{status:this.value})">
            ${['Not Started', 'Currently Learning', 'Completed', 'Needs Revision'].map(st => `<option ${progress.status === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
          <button class="btn g sm" onclick="openSubjectPage(${topic.subject_id},'overview')">← ${esc(topic.subject_name)}</button>
          <button class="btn g sm" onclick="toggleBookmark('topic',${topic.id},'${esc(topic.name)}')">🔖</button>
        </div>
      </div>
    </div>

    <div class="topic-shell-grid">
      <aside class="topic-left-rail" aria-label="Subject modules, topics, and learning activities">
        ${subjObj ? `
          <div style="padding:4px 6px 8px;border-bottom:1px solid var(--bd);margin-bottom:6px">
            <div class="between" style="font-size:13px"><b>${esc(subjObj.name)}</b><span class="pill ac">${subjObj.completion_pct}%</span></div>
            <div class="bar" style="margin-top:6px"><i style="width:${subjObj.completion_pct}%"></i></div>
          </div>
        ` : ''}

        <div class="topic-rail-grp">Topic Activities &amp; Practice</div>
        ${actList.map(([id, label, doneFlag]) => `
          <button class="topic-rail-btn ${topicTab === id ? 'on' : ''}" onclick="topicTab='${id}';navigate('subjects-topics')">
            <span>${label}</span>
            <span style="font-size:11px;color:${doneFlag ? 'var(--ok)' : 'var(--mu)'}">${doneFlag ? '✔' : '○'}</span>
          </button>
        `).join('')}

        ${subjObj ? `
          <div class="topic-rail-grp">Subject Modules (${subjObj.units.length})</div>
          ${subjObj.units.map(u => `
            <details class="topic-rail-module" ${u.topics.some(t => t.id === topic.id) ? 'open' : ''}>
              <summary>${esc(u.name)}</summary>
              <div style="margin-top:4px;display:grid;gap:2px">
                ${u.topics.map(ut => `
                  <button class="topic-rail-btn ${ut.id === topic.id ? 'on' : ''}" style="padding:5px 7px;font-size:12.5px" onclick="openTopicLessonPage(${topic.subject_id},${ut.id},'videos')">
                    <span style="overflow:hidden;text-overflow:ellipsis">${esc(ut.name)}</span>
                    <span style="font-size:11px;color:${ut.lesson_completed ? 'var(--ok)' : 'var(--mu)'}">${ut.lesson_completed ? '✔' : '○'}</span>
                  </button>
                `).join('')}
              </div>
            </details>
          `).join('')}
        ` : ''}
      </aside>

      <div id="topic-tab-body" style="min-width:0">
        ${topicTab === 'formulas' ? renderTopicFormulasHtml(topic, formulas, progress) : ''}
        ${topicTab === 'notes' ? renderTopicNotesHtml(topic, notes, lesson, formulas) : ''}
        ${topicTab === 'videos' ? renderTopicVideosHtml(topic, videos, progress) : ''}
        ${topicTab === 'examples' ? renderTopicExamplesHtml(topic, lesson, examples, progress) : ''}
        ${topicTab === 'mcq' ? renderTypePracticeHtml(topic, 'MCQ', practiceSets, practice.all) : ''}
        ${topicTab === 'msq' ? renderTypePracticeHtml(topic, 'MSQ', practiceSets, practice.all) : ''}
        ${topicTab === 'nat' ? renderTypePracticeHtml(topic, 'NAT', practiceSets, practice.all) : ''}
        ${topicTab === 'coding' ? renderTopicCodingHtml(topic, practice.all, codingChallenges, codingSubmissions) : ''}
        ${topicTab === 'quiz' ? renderTopicQuizHtml(topic, quizMeta, quizAttempts, progress) : ''}
        ${topicTab === 'pyqs' ? renderTopicPyqsHtml(topic, practice.pyqs) : ''}
        ${topicTab === 'revision' ? renderTopicRevisionHtml(topic, progress) : ''}

        <div class="lesson-bottom-bar">
          <div style="flex:1;min-width:220px">
            <div class="between" style="font-size:12.5px;margin-bottom:5px">
              <b>${esc(topic.name)} · ${esc(curActMeta.title)}</b>
              <span><span class="pill ${statusPillClass}">${esc(progress.status)}</span> <b>${topicCompletionPct}%</b></span>
            </div>
            <div class="bar"><i style="width:${topicCompletionPct}%"></i></div>
          </div>
          <div class="row">
            ${!progress.lesson_completed ? `<button class="btn g sm" onclick="completeTopicLesson(${topic.id})">✔ Mark Completed</button>` : '<span class="pill ok">✔ Completed</span>'}
            <button class="btn sm" onclick="handleTopicContinueAction(${topic.id},${nextTopic ? nextTopic.id : 'null'})">Continue →</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function handleTopicContinueAction(topicId, nextTopicId) {
  const order = ['videos', 'formulas', 'examples', 'quiz'];
  const idx = order.indexOf(topicTab);
  if (idx >= 0 && idx < order.length - 1) {
    topicTab = order[idx + 1];
    return renderTopicWorkspace();
  }
  if (APP.user) {
    await updateTopicProgressField(topicId, { status: 'Completed', lesson_completed: true, mark_revised: true, quiet: true });
    toast('Topic completed & daily study plan updated!');
  }
  if (nextTopicId) {
    APP.selectedTopicId = nextTopicId;
    topicTab = 'videos';
    return navigate('subjects-topics');
  }
  topicTab = 'quiz';
  return renderTopicWorkspace();
}

function renderTypePracticeHtml(topic, qTypeLabel, practiceSets, allQuestions) {
  const sets = practiceSets.filter(s => s.q_type === qTypeLabel);
  const sampleQs = allQuestions.filter(q => q.q_type === qTypeLabel).slice(0, 6);
  const statusPill = st => st === 'Completed' ? 'ok' : st === 'In Progress' ? 'ac' : st === 'Needs Improvement' ? 'warn' : '';

  return `
    <div class="card">
      <div class="between" style="margin-bottom:10px">
        <div>
          <h2 style="margin:0">${qTypeLabel} Practice Sets: ${esc(topic.name)}</h2>
          <div class="mu">Structured question sets for ${esc(topic.name)} · Scores & statuses saved independently in SQLite</div>
        </div>
      </div>
      ${sets.length ? `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Practice Set</th><th>Difficulty</th><th>Questions</th><th>Latest Score</th><th>Accuracy</th><th>Status</th><th>Bookmark</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${sets.map(s => `
                <tr>
                  <td><b>${esc(s.title)}</b> <span class="pill ${s.is_pyq ? 'warn' : 'ok'}">${s.is_pyq ? 'PYQ' : 'Original'}</span></td>
                  <td>${esc(s.difficulty)}</td>
                  <td>${s.question_count}</td>
                  <td>${s.latest_score ? `<b>${esc(s.latest_score)}</b>` : '<span class="mu">—</span>'}</td>
                  <td>${s.accuracy !== null ? `<b>${s.accuracy}%</b>` : '<span class="mu">—</span>'}</td>
                  <td><span class="pill ${statusPill(s.status)}">${esc(s.status)}</span></td>
                  <td><button class="btn g sm" onclick="toggleSetBookmark('${esc(s.set_key)}')">${s.bookmarked ? '★' : '🔖'}</button></td>
                  <td><button class="btn sm" onclick='launchTopicPracticeSet(${JSON.stringify({ id: topic.id, name: topic.name })},${JSON.stringify(s)})'>${s.status === 'Not Started' ? 'Start' : 'Continue / Retry'} →</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : `<div class="mu">No ${qTypeLabel} questions available for this topic yet.</div>`}
    </div>

    ${sampleQs.length ? `
      <div class="card">
        <h3>Quick Inline Check (${sampleQs.length} ${qTypeLabel} Questions)</h3>
        ${sampleQs.map(q => `<div class="card compact" style="margin-top:8px">${renderTeacherCheckQuestion(topic.id, q)}</div>`).join('')}
      </div>
    ` : ''}
  `;
}

const _codingRunCache = {};
function renderTopicCodingHtml(topic, allQuestions, codingChallenges = [], codingSubmissions = []) {
  const codeQs = allQuestions.filter(q => !q.is_pyq).slice(0, 6);
  codingChallenges.forEach(c => { _codingRunCache[c.key] = c; });
  return `
    ${codingChallenges.length ? codingChallenges.map((c, cIdx) => {
      const latestSub = codingSubmissions.find(s => s.problem_key === c.key);
      return `
        <div class="card">
          <div class="between" style="margin-bottom:8px">
            <div>
              <h2 style="margin:0">💻 Coding Challenge ${cIdx + 1}: ${esc(c.title)}</h2>
              <div class="mu">${esc(topic.name)} · Write &amp; test logic against sample test cases</div>
            </div>
            ${latestSub ? `<span class="pill ${latestSub.passed_count === latestSub.total_count ? 'ok' : 'warn'}">${esc(latestSub.status)}</span>` : '<span class="pill ac">Not Submitted</span>'}
          </div>
          <p style="margin:6px 0 10px">${esc(c.prompt)}</p>
          <div class="split" style="margin-bottom:12px">
            <div class="card compact" style="margin:0;background:var(--surface-2)"><b>Sample Input</b><div class="mono" style="margin-top:4px;font-size:13px">${esc(c.sample_input)}</div></div>
            <div class="card compact" style="margin:0;background:var(--surface-2)"><b>Expected Output</b><div class="mono" style="margin-top:4px;font-size:13px">${esc(c.sample_output)}</div></div>
          </div>
          <label class="mu" style="font-weight:700">Code Editor (JavaScript Executable Function <code>solve(...)</code>):</label>
          <textarea id="code-ed-${esc(c.key)}" class="code-editor-box" spellcheck="false">${esc(latestSub ? latestSub.code_text : c.starter_code)}</textarea>
          <div class="row" style="margin-top:10px">
            <button class="btn sm" onclick="runAndSubmitCodingChallenge(${topic.id},'${esc(c.key)}')">▶ Run Test Cases &amp; Submit</button>
            <button class="btn g sm" onclick="$('#code-ed-${esc(c.key)}').value=_codingRunCache['${esc(c.key)}'].starter_code">↺ Reset Starter Code</button>
          </div>
          <div id="code-res-${esc(c.key)}" style="margin-top:10px"></div>
          <details class="clean" style="margin-top:10px">
            <summary>Test Cases (${c.test_cases.length}) &amp; Past Submissions (${codingSubmissions.filter(s => s.problem_key === c.key).length})</summary>
            <div class="table-wrap" style="margin-top:8px">
              <table>
                <thead><tr><th>Case</th><th>Input</th><th>Expected Output</th></tr></thead>
                <tbody>${c.test_cases.map(tc => `<tr><td>${esc(tc.label)}</td><td class="mono">${esc(JSON.stringify(tc.input))}</td><td class="mono">${esc(tc.expected)}</td></tr>`).join('')}</tbody>
              </table>
            </div>
          </details>
        </div>
      `;
    }).join('') : ''}

    <div class="card">
      <div class="between" style="margin-bottom:8px">
        <div>
          <h2 style="margin:0">C Code &amp; Algorithm Trace Practice: ${esc(topic.name)}</h2>
          <div class="mu">C output tracing, pointer arithmetic, recursion &amp; algorithm dry-run problems</div>
        </div>
      </div>
      ${codeQs.length ? codeQs.map(q => `<div class="card compact" style="margin-top:8px">${renderTeacherCheckQuestion(topic.id, q)}</div>`).join('')
        : '<div class="mu">Open Solved Examples or MCQ/NAT Practice for additional trace questions on this topic.</div>'}
    </div>
  `;
}

async function runAndSubmitCodingChallenge(topicId, key) {
  const ch = _codingRunCache[key];
  const ed = $(`#code-ed-${key}`);
  const outEl = $(`#code-res-${key}`);
  if (!ch || !ed || !outEl) return;
  const codeText = ed.value;
  const results = [];
  let passed = 0;
  try {
    const fn = new Function(`${codeText}; return typeof solve === 'function' ? solve : null;`)();
    if (!fn) throw new Error('Define function solve(...) in the editor.');
    for (const tc of ch.test_cases) {
      let actual = '';
      let ok = false;
      try {
        const res = fn(...JSON.parse(JSON.stringify(tc.input)));
        actual = String(res);
        ok = actual.trim() === String(tc.expected).trim();
      } catch (err) {
        actual = 'Runtime Error: ' + err.message;
      }
      if (ok) passed++;
      results.push({ label: tc.label, expected: tc.expected, actual, ok });
    }
  } catch (err) {
    outEl.innerHTML = `<div class="feedback-box bad"><b>Syntax / Compilation Error:</b> ${esc(err.message)}</div>`;
    return;
  }

  outEl.innerHTML = `
    <div class="feedback-box ${passed === ch.test_cases.length ? 'ok' : 'bad'}">
      <b>${passed === ch.test_cases.length ? '✔ Passed All Test Cases!' : `${passed}/${ch.test_cases.length} Test Cases Passed`}</b>
      <div style="margin-top:6px;display:grid;gap:4px">
        ${results.map(r => `<div style="font-size:13px">${r.ok ? '✔' : '✘'} <b>${esc(r.label)}:</b> expected <code>${esc(r.expected)}</code>, got <code>${esc(r.actual)}</code></div>`).join('')}
      </div>
    </div>
  `;

  if (APP.user) {
    try {
      await api(`/api/topics/${topicId}/coding-submit`, {
        method: 'POST',
        body: { problem_key: key, language: 'javascript', code_text: codeText, passed_count: passed, total_count: ch.test_cases.length, results }
      });
      toast(`Coding submission saved (${passed}/${ch.test_cases.length} passed).`);
    } catch (err) { toast(err.message); }
  }
}

function renderTopicQuizHtml(topic, quizMeta, quizAttempts, progress) {
  const savedQuiz = progress.quiz_in_progress && Number(progress.quiz_in_progress.topic_id) === topic.id && progress.quiz_in_progress.set_key === quizMeta.set_key
    ? progress.quiz_in_progress : null;

  return `
    <div class="card" style="max-width:860px">
      <div class="card compact" style="background:var(--surface-2);border-color:var(--bd);margin-bottom:18px">
        <h3 style="margin:0 0 8px">Instructions:</h3>
        <ol style="margin:0;padding-left:20px;line-height:1.8;color:var(--tx-2)">
          <li><b>Number of Questions:</b> ${quizMeta.question_count}</li>
          <li><b>Types of Questions:</b> ${quizMeta.types.join(', ') || 'MCQ'}</li>
          <li><b>Duration & Maximum Marks:</b> ${quizMeta.duration_min} minutes · ${quizMeta.max_marks} marks total.</li>
          <li><b>Marking Scheme:</b> MCQ carries <b>−1/3</b> negative marking; MSQ and NAT have <b>0 negative marking</b>. Every completed attempt is saved independently.</li>
        </ol>
      </div>
      <div class="row" style="justify-content:center;margin-bottom:22px">
        ${savedQuiz ? `
          <button class="btn g" onclick='startTopicQuiz(${JSON.stringify({ id: topic.id, name: topic.name })},${JSON.stringify(quizMeta)},true)'>↺ Restart</button>
          <button class="btn" onclick='resumeTopicQuiz(${JSON.stringify({ id: topic.id, name: topic.name })},${JSON.stringify(savedQuiz)},${JSON.stringify(quizMeta)})'>▶ Resume</button>
        ` : `
          <button class="btn" onclick='startTopicQuiz(${JSON.stringify({ id: topic.id, name: topic.name })},${JSON.stringify(quizMeta)},false)' ${quizMeta.question_count === 0 ? 'disabled' : ''}>▶ Start Quiz</button>
        `}
      </div>
      <div style="border-top:1px solid var(--bd);padding-top:18px">
        <h2 style="margin:0 0 12px">Attempts</h2>
        ${quizAttempts.length ? `
          <div class="table-wrap">
            <table>
              <thead><tr><th>Attempt #</th><th>Date</th><th>Score</th><th>Accuracy</th><th>Time Taken</th><th>Correct</th><th>Incorrect</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${quizAttempts.map(a => `
                  <tr>
                    <td><b>#${a.attempt_number}</b></td>
                    <td>${esc((a.date || '').slice(0, 16))}</td>
                    <td><b>${a.score}/${a.max_marks}</b></td>
                    <td>${a.accuracy}%</td>
                    <td>${Math.floor(a.duration_sec / 60)}m ${a.duration_sec % 60}s</td>
                    <td class="ok">${a.correct_count}</td>
                    <td class="bad">${a.wrong_count}</td>
                    <td><span class="pill ok">${esc(a.status)}</span></td>
                    <td><button class="btn g sm" onclick="viewPastAttempt(${a.id})">Review →</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div class="empty-box"><b>No attempts yet.</b><div class="mu" style="margin-top:4px">Complete a quiz to see your score.</div></div>`}
      </div>
    </div>
  `;
}

function renderTopicRevisionHtml(topic, progress) {
  return `
    <div class="card">
      <div class="between">
        <div>
          <h2 style="margin:0">Revision & Spaced Recall: ${esc(topic.name)}</h2>
          <div class="mu">Last revised: <b>${progress.last_revised_at || 'Not revised yet'}</b> · Status: <b>${esc(progress.status)}</b></div>
        </div>
        <div class="row">
          <button class="btn ok-btn sm" onclick="updateTopicProgressField(${topic.id},{mark_revised:true,status:'Completed'})">✔ Mark Topic Revised</button>
          <button class="btn g sm" onclick="updateTopicProgressField(${topic.id},{status:'Needs Revision',is_difficult:true})">Flag Needs Revision</button>
        </div>
      </div>
      <div class="row" style="margin-top:12px">
        <button class="btn g sm" onclick="topicTab='formulas';renderTopicWorkspace()">Review Formula Handbook →</button>
        <button class="btn g sm" onclick="revTopTab='errors';navigate('revision')">Open Error Notebook (All Mistakes) →</button>
      </div>
    </div>
  `;
}

function renderPinToPinFeedbackHtml(fb, topicId, qId) {
  const p = fb.pin_to_pin || {};
  const boxClass = fb.revealed ? 'feedback-box' : (fb.is_correct ? 'feedback-box ok' : (fb.written_mode && fb.written_verdict && fb.written_verdict.verdict === 'Good Coverage' ? 'feedback-box ok' : 'feedback-box bad'));
  const headline = fb.revealed
    ? 'Pin-to-Pin Verified Answer & Solution'
    : (fb.is_correct ? `✔ ${esc(fb.feedback?.headline || 'Correct!')}` : (fb.written_mode ? `📝 Written Response Evaluated: ${esc(fb.written_verdict?.verdict || 'Reviewed')}` : `✘ ${esc(fb.feedback?.headline || 'Let us inspect step by step')}`));
  const correctAnswerDisplay = p.correct_answer_text || (fb.expected !== undefined ? JSON.stringify(fb.expected) : '');
  const stepText = p.step_by_step || fb.explanation || fb.feedback?.method_explanation || '';
  const optionBreakdown = Array.isArray(p.option_breakdown) ? p.option_breakdown : [];

  return `
    <div class="${boxClass}" style="margin-top:16px">
      <div class="between" style="margin-bottom:10px">
        <b style="font-size:15.5px">${headline}</b>
        ${fb.written_verdict ? `<span class="pill ${fb.written_verdict.verdict === 'Matches Answer' || fb.written_verdict.verdict === 'Good Coverage' ? 'ok' : 'ac'}">Written Match: ${esc(fb.written_verdict.verdict)}</span>` : ''}
      </div>

      ${fb.written_answer ? `
        <div class="card compact" style="margin:12px 0;background:var(--surface);border-color:var(--bd);padding:14px 16px">
          <div style="font-size:13px;font-weight:700;color:var(--ac);margin-bottom:6px">✍️ Your Written Answer:</div>
          <div style="white-space:pre-wrap;font-size:14.5px;line-height:1.65;color:var(--tx)">${esc(fb.written_answer)}</div>
          ${fb.written_verdict?.summary ? `<div class="mu" style="margin-top:8px;font-size:13px">${esc(fb.written_verdict.summary)}</div>` : ''}
        </div>
      ` : ''}

      <div style="margin-top:10px;color:var(--tx)">
        <b>Verified Final Answer:</b> <span>${formatMath(correctAnswerDisplay)}</span>
      </div>

      ${(!fb.revealed && !fb.is_correct && fb.feedback && !fb.written_mode) ? `
        <div style="margin-top:12px;padding:14px 16px;border-left:3px solid var(--bad);background:var(--bad-soft);border-radius:8px;color:var(--tx);line-height:1.65">
          <div><b>Mistake Identified:</b> ${esc(fb.feedback.mistake_identified || '')}</div>
          <div style="margin-top:6px"><b>Why Your Selected Option Failed:</b> ${formatMath(fb.feedback.why_selected_incorrect || '')}</div>
        </div>
      ` : ''}

      ${p.why_correct ? `<div style="margin-top:12px;color:var(--tx);line-height:1.68"><b>Why This Answer Holds:</b> ${formatMath(p.why_correct)}</div>` : ''}

      ${stepText ? `
        <div style="margin-top:14px;padding:16px 20px;border-radius:10px;background:var(--surface);border:1px solid var(--bd);color:var(--tx)">
          <div style="font-weight:700;color:var(--ac);margin-bottom:8px">🔍 Pin-to-Pin Step-by-Step Solution</div>
          <div class="md-body" style="line-height:1.72">${formatRichContent(stepText)}</div>
        </div>
      ` : ''}

      ${(p.concept_applied || p.formula_applied) ? `
        <div style="margin-top:14px;padding:14px 18px;border-radius:10px;background:var(--surface);border:1px solid var(--bd);display:grid;gap:10px;color:var(--tx);line-height:1.65">
          ${p.concept_applied ? `<div><b>Core Concept Applied:</b> ${formatMath(p.concept_applied)}</div>` : ''}
          ${p.formula_applied ? `<div><b>Formula Used:</b> <code>${esc(p.formula_applied)}</code>${p.formula_meaning ? ` — ${formatMath(p.formula_meaning)}` : ''}</div>` : ''}
          ${p.worked_example ? `<div><b>Quick Concept Example:</b> ${formatMath(p.worked_example)}</div>` : ''}
        </div>
      ` : ''}

      ${optionBreakdown.length ? `
        <div style="margin-top:14px;color:var(--tx)">
          <b>Option-by-Option Breakdown:</b>
          <div style="margin-top:10px;display:grid;gap:10px">
            ${optionBreakdown.map(ob => `
              <div class="opt-breakdown-row ${ob.is_correct ? 'ok' : (ob.is_selected ? 'bad' : '')}" style="padding:12px 16px">
                <b>${ob.is_correct ? '✔' : '✘'} Option ${esc(ob.label)}:</b> ${formatMath(ob.text)}
                <div class="mu" style="margin-top:6px">${formatMath(ob.reason || ob.verdict || '')}</div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${p.shortcut ? `<div style="margin-top:12px;line-height:1.65"><b>⚡ Exam Shortcut:</b> ${formatMath(p.shortcut)}</div>` : ''}
      ${p.common_mistakes ? `<div style="margin-top:10px;line-height:1.65"><b>⚠️ Common Mistake to Avoid:</b> ${formatMath(p.common_mistakes)}</div>` : ''}

      <div class="row" style="margin-top:14px">
        <button class="btn g sm" onclick="delete checkSelection[${qId}];delete checkWritten[${qId}];delete checkFeedback[${qId}];renderTopicWorkspace()">Retry Question</button>
        ${fb.feedback?.next_challenge ? `<button class="btn sm" onclick="APP.selectedQuestionId=${fb.feedback.next_challenge.id};navigate('solutions')">Try Harder Challenge →</button>` : ''}
        ${fb.feedback?.similar_question ? `<button class="btn sm" onclick="APP.selectedQuestionId=${fb.feedback.similar_question.id};navigate('solutions')">Try Similar Question →</button>` : ''}
        ${(!fb.is_correct && !fb.revealed) ? `<button class="btn g sm" onclick="updateTopicProgressField(${topicId},{status:'Needs Revision'})">Flag for Revision</button>` : ''}
      </div>
    </div>
  `;
}

function renderTeacherCheckQuestion(topicId, q) {
  const curSel = checkSelection[q.id];
  const curWritten = checkWritten[q.id] || '';
  const fb = checkFeedback[q.id];
  return `
    <div style="margin-top:8px">
      <div class="row" style="margin-bottom:8px">
        <span class="pill ac">${q.q_type} · ${q.marks}m</span>
        <span class="pill">${esc(q.difficulty)}</span>
        ${q.is_pyq ? `<span class="pill">GATE ${q.year} ${esc(q.question_number)}</span>` : ''}
      </div>
      <div style="font-size:15.5px;font-weight:500;white-space:pre-wrap;margin-bottom:10px">${formatMath(q.stem)}</div>
      ${q.q_type === 'MCQ' ? q.options.map((opt, idx) => `
        <label class="opt">
          <input type="radio" name="tc_${q.id}" ${Number(curSel) === idx && curSel !== undefined ? 'checked' : ''} onchange="checkSelection[${q.id}]=${idx}">
          <span><b>${String.fromCharCode(65 + idx)}.</b> ${formatMath(opt)}</span>
        </label>
      `).join('') : q.q_type === 'MSQ' ? q.options.map((opt, idx) => {
        const arr = Array.isArray(curSel) ? curSel : [];
        return `<label class="opt"><input type="checkbox" ${arr.includes(idx) ? 'checked' : ''} onchange="toggleCheckMsq(${q.id},${idx},this.checked)"><span><b>${String.fromCharCode(65 + idx)}.</b> ${formatMath(opt)}</span></label>`;
      }).join('') : `<input type="text" inputmode="decimal" value="${esc(curSel ?? '')}" placeholder="Enter numerical answer" oninput="checkSelection[${q.id}]=this.value" style="width:230px">`}

      <div style="margin-top:12px">
        <label for="tc_written_${q.id}" style="display:block;font-size:13px;font-weight:600;margin-bottom:4px">
          ✍️ Written Answer / Step-by-Step Reasoning <span class="mu" style="font-weight:400">(submit written answer alone or together with your option above)</span>
        </label>
        <textarea id="tc_written_${q.id}" rows="3" placeholder="Write your final answer, formula, or step-by-step reasoning here..." oninput="checkWritten[${q.id}]=this.value" style="width:100%;padding:9px 11px;border:1px solid var(--bd);border-radius:8px;font:inherit;font-size:13.5px;resize:vertical;background:var(--surface);color:var(--tx)">${esc(curWritten)}</textarea>
      </div>

      <div class="row" style="margin-top:12px">
        <button class="btn sm" onclick="submitTeacherCheck(${topicId},${q.id})">Submit Answer</button>
        <button class="btn g sm" onclick="revealTeacherCheck(${topicId},${q.id})">Reveal Pin-to-Pin Answer</button>
        <button class="btn g sm" onclick="delete checkSelection[${q.id}];delete checkWritten[${q.id}];delete checkFeedback[${q.id}];renderTopicWorkspace()">Retry</button>
      </div>

      ${fb ? renderPinToPinFeedbackHtml(fb, topicId, q.id) : ''}
    </div>
  `;
}

function toggleCheckMsq(qId, optIdx, checked) {
  const s = new Set(Array.isArray(checkSelection[qId]) ? checkSelection[qId] : []);
  if (checked) s.add(optIdx); else s.delete(optIdx);
  checkSelection[qId] = [...s].sort((a, b) => a - b);
}

async function submitTeacherCheck(topicId, qId) {
  const selected = checkSelection[qId];
  const written_answer = (checkWritten[qId] || '').trim();
  const spent = Math.max(5, Math.round((Date.now() - topicStartTs) / 1000));
  try {
    const res = await api(`/api/topics/${topicId}/check-answer`, { method: 'POST', body: { question_id: qId, selected, written_answer, time_spent_sec: spent } });
    checkFeedback[qId] = res;
    renderTopicWorkspace();
  } catch (err) { toast(err.message); }
}

async function revealTeacherCheck(topicId, qId) {
  const written_answer = (checkWritten[qId] || '').trim();
  const res = await api(`/api/topics/${topicId}/check-answer`, { method: 'POST', body: { question_id: qId, written_answer, reveal: true } });
  checkFeedback[qId] = res;
  renderTopicWorkspace();
}

function renderFormulaAppliedNoteCard(f) {
  const sq = f.solved_question || null;
  const conceptBody = [f.explanation, f.when_to_use ? `When applied: ${f.when_to_use}` : ''].filter(Boolean).join(' ');
  const exampleText = f.worked_example || buildFormulaThreeSentences(f);
  return `
    <div class="card compact" style="margin-top:14px;padding:18px 22px;background:var(--surface-2);border:1px solid var(--bd);border-left:3px solid var(--ac);color:var(--tx)">
      <div class="between" style="margin-bottom:10px">
        <div>
          <b style="font-size:15.5px">${esc(f.title)}</b>
          ${f.topic_name ? `<span class="pill" style="margin-left:8px">${esc(f.topic_name)}</span>` : ''}
        </div>
        <span class="pill ac">${esc(f.category || f.entry_type || 'Formula')}</span>
      </div>
      <div class="mu" style="font-size:13.5px;margin-bottom:12px"><b>Formula Reference:</b> <code>${esc(f.expression)}</code></div>

      <div style="margin-bottom:12px">
        <div style="font-size:13.5px;font-weight:700;color:var(--ac)">1. Concept — What This Formula Actually Does</div>
        <div class="md-p" style="margin-top:6px;line-height:1.68">${formatMath(conceptBody || buildFormulaThreeSentences(f))}</div>
      </div>

      ${exampleText ? `
        <div style="margin-bottom:12px;padding:14px 16px;border-radius:10px;background:var(--surface);border:1px solid var(--bd);color:var(--tx)">
          <div style="font-size:13.5px;font-weight:700;color:var(--tx)">2. Concrete Concept Example</div>
          <div style="margin-top:6px;line-height:1.68">${formatRichContent(exampleText)}</div>
        </div>
      ` : ''}

      <div style="padding:14px 16px;border-radius:10px;background:var(--surface);border:1px solid var(--bd);color:var(--tx)">
        <div class="between" style="margin-bottom:8px">
          <div style="font-size:13.5px;font-weight:700;color:var(--tx)">3. Question Solved Using This Formula</div>
          ${sq ? `<span class="pill">${sq.is_pyq ? `GATE ${sq.year}` : esc(sq.q_type)} · ${sq.marks}m</span>` : ''}
        </div>
        ${sq ? `
          <div style="font-weight:500;margin-bottom:10px;line-height:1.68">${formatMath(sq.stem)}</div>
          <div style="font-size:14px;margin-bottom:8px"><b>Final Answer:</b> ${formatMath(sq.answer_text)}</div>
          <div style="font-size:14px;line-height:1.7"><b>Step-by-Step Formula Application:</b>${formatRichContent(sq.steps_md)}</div>
          ${sq.shortcut_method ? `<div class="mu" style="margin-top:8px;font-size:13px"><b>Exam Shortcut:</b> ${formatMath(sq.shortcut_method)}</div>` : ''}
          <div style="margin-top:12px"><button class="btn g sm" onclick="APP.selectedQuestionId=${sq.id};navigate('solutions')">Open Full Question &amp; Practice →</button></div>
        ` : `
          <div class="md-p" style="line-height:1.68">Apply <code>${esc(f.expression)}</code> directly by substituting the given parameters${f.worked_example ? ': ' + formatMath(f.worked_example) : '.'}</div>
        `}
      </div>
    </div>
  `;
}

const _formulaCopyMap = {};
function copyFormulaText(fId) {
  const txt = _formulaCopyMap[fId];
  if (!txt) return;
  navigator.clipboard?.writeText(txt).then(() => toast('Formula copied!')).catch(() => toast('Copied: ' + txt));
  trackStudiedFormula(fId);
}

function buildFormulaThreeSentences(f) {
  const sentences = [];
  const pushClean = txt => {
    if (!txt) return;
    const parts = String(txt).replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-Z0-9(`¬∀∃$])/);
    for (const p of parts) {
      const clean = p.trim().replace(/[.;,\s]+$/, '');
      if (clean.length > 3 && sentences.length < 3) sentences.push(clean + '.');
    }
  };
  pushClean(f.explanation);
  if (sentences.length < 2 && f.when_to_use) {
    const w = String(f.when_to_use).trim();
    pushClean('Used for ' + w.charAt(0).toLowerCase() + w.slice(1));
  }
  if (sentences.length < 2 && f.worked_example) pushClean('Example: ' + f.worked_example);
  return sentences.slice(0, 3).join(' ');
}

function renderSingleFormulaCard(f) {
  const vars = f.variables || [];
  _formulaCopyMap[f.id] = `${f.title}: ${f.expression}`;
  const conciseSummary = buildFormulaThreeSentences(f);
  return `
    <div class="card compact" style="margin-top:14px;padding:18px 22px">
      <div class="between" style="margin-bottom:8px">
        <div class="row">
          <span class="pill ac">${esc(f.category || 'Formula')}</span>
          <span class="pill">${esc(f.entry_type || 'Formula')}</span>
        </div>
        <div class="row no-print">
          <button class="btn g sm" onclick="copyFormulaText(${f.id})">📋 Copy</button>
          <button class="btn g sm" onclick="toggleBookmark('formula',${f.id},'${esc(f.title)}')">🔖 Bookmark</button>
          ${f.is_custom && APP.user ? `<button class="btn danger sm" onclick="api('/api/formulas/${f.id}',{method:'DELETE'}).then(()=>typeof renderFormulasView==='function'&&APP.route==='formulas'?renderFormulasView():renderTopicWorkspace())">✕</button>` : ''}
        </div>
      </div>
      <h3 style="margin:10px 0 8px">${esc(f.title)}</h3>
      <div class="math-block">${formatFormulaExpression(f.expression)}</div>
      ${vars.length ? `<div class="mu" style="margin:10px 0 6px;font-size:13px">${vars.map(v => `<code>${esc(v.sym)}</code> = ${esc(v.desc)}`).join(' · ')}</div>` : ''}
      <div class="md-p" style="margin-top:8px;line-height:1.68">${formatMath(conciseSummary)}</div>
    </div>
  `;
}

function renderTopicFormulasHtml(topic, formulas, progress) {
  return `
    <div class="card">
      <div class="between">
        <div>
          <h2 style="margin:0">Formulas for ${esc(topic.name)}</h2>
          <div class="mu">Only formulas relevant to this topic are shown here.</div>
        </div>
        <div class="row">
          <button class="btn g sm" onclick="updateTopicProgressField(${topic.id},{formula_revised:true})">${progress.formula_revised ? '✔ Revised' : 'Mark Revised'}</button>
          <button class="btn sm" onclick="formSubj='${topic.subject_id}';navigate('formulas')">Open Subject Formula Library →</button>
        </div>
      </div>
      ${formulas.length ? formulas.map(renderSingleFormulaCard).join('') : '<div class="card compact" style="margin-top:10px;background:var(--surface-2)"><b>Conceptual topic – no standalone formula.</b><div class="mu">This topic relies on conceptual definitions and trace rules rather than standalone equations.</div></div>'}
    </div>
  `;
}

function renderTopicExamplesHtml(topic, lesson, examples, progress = {}) {
  const lSections = lesson?.lessons || [];
  const easyEx = examples.filter(e => !e.is_pyq && (e.marks === 1));
  const interEx = examples.filter(e => !e.is_pyq && (e.marks === 2));
  const gateEx = examples.filter(e => e.is_pyq);
  const renderExList = (title, list) => list.length ? `
    <div class="card">
      <h2>${title} (${list.length})</h2>
      ${list.map((e, i) => `
        <div class="card compact" style="margin-top:8px">
          <b>${e.is_pyq ? `GATE ${e.year} · ` : ''}Example ${i + 1}</b>
          <p style="margin:6px 0">${formatMath(e.stem)}</p>
          <div style="white-space:pre-wrap;background:var(--surface-2);padding:10px;border-radius:8px">${formatMath(e.steps_md || e.why_correct)}</div>
        </div>
      `).join('')}
    </div>
  ` : '';

  return `
    <div class="card">
      <div class="between" style="margin-bottom:8px">
        <div>
          <h2 style="margin:0">Solved Examples: ${esc(topic.name)}</h2>
          <div class="mu">Step-by-step worked solutions across Beginner, Intermediate & GATE PYQ problems</div>
        </div>
        <button class="btn ${progress.examples_completed ? 'ok-btn' : 'g'} sm" onclick="updateTopicProgressField(${topic.id},{examples_completed:${!progress.examples_completed}})">${progress.examples_completed ? '✔ Examples Completed' : 'Mark Examples Completed'}</button>
      </div>
      ${lSections.map(s => `
        <div class="card compact" style="background:var(--surface-2);margin-top:8px">
          <b>${esc(s.title)}</b>
          <p style="margin:6px 0 4px"><b>Problem:</b> ${formatMath(s.example_problem)}</p>
          <div style="white-space:pre-wrap">${formatMath(s.example_steps)}</div>
        </div>
      `).join('')}
    </div>
    ${renderExList('Intermediate Practice Examples', interEx.length ? interEx : easyEx)}
    ${renderExList('GATE-Level PYQ Solved Examples', gateEx)}
  `;
}

function renderTopicPyqsHtml(topic, pyqs) {
  return `
    <div class="card">
      <div class="between">
        <div>
          <h2 style="margin:0">Verified PYQs: ${esc(topic.name)} (${pyqs.length})</h2>
          <div class="mu">Attempt questions inline with Online Teacher feedback.</div>
        </div>
        <button class="btn sm" onclick="launchGeneratedTest({mode:'Previous Year Question Practice',title:'PYQ Test: ${esc(topic.name)}',topic_ids:[${topic.id}],only_pyq:true,count:20})">Start Timed PYQ Set</button>
      </div>
      ${pyqs.length ? pyqs.slice(0, 15).map(q => `
        <div class="card compact" style="margin-top:10px">
          ${renderTeacherCheckQuestion(topic.id, q)}
        </div>
      `).join('') : '<div class="mu" style="margin-top:10px">No verified PYQs linked directly to this topic yet.</div>'}
    </div>
  `;
}

function renderTopicPracticeHtml(topic, practice, inLearn = false) {
  const map = { all: practice.all, basic: practice.basic, intermediate: practice.intermediate, advanced: practice.advanced, pyqs: practice.pyqs };
  const list = map[practiceFilterDiff] || practice.all;
  return `
    <div class="card">
      <div class="between" style="margin-bottom:10px">
        <div>
          <h2 style="margin:0">${inLearn ? 'Step 5: GATE Practice' : 'Practice Questions: ' + esc(topic.name)}</h2>
          <div class="mu">Original GATE-pattern practice problems (Basic / Intermediate / Advanced) separated from verified Official PYQs.</div>
        </div>
        <button class="btn sm" onclick="startTopicPractice(${topic.id},'${esc(topic.name)}')">⏱ Start Topic Test (${practice.all.length} Qs)</button>
      </div>
      <div class="seg">
        <button class="${practiceFilterDiff === 'all' ? 'on' : ''}" onclick="practiceFilterDiff='all';renderTopicWorkspace()">All (${practice.all.length})</button>
        <button class="${practiceFilterDiff === 'basic' ? 'on' : ''}" onclick="practiceFilterDiff='basic';renderTopicWorkspace()">Basic (${practice.basic.length})</button>
        <button class="${practiceFilterDiff === 'intermediate' ? 'on' : ''}" onclick="practiceFilterDiff='intermediate';renderTopicWorkspace()">Intermediate (${practice.intermediate.length})</button>
        <button class="${practiceFilterDiff === 'advanced' ? 'on' : ''}" onclick="practiceFilterDiff='advanced';renderTopicWorkspace()">Advanced (${practice.advanced.length})</button>
        <button class="${practiceFilterDiff === 'pyqs' ? 'on' : ''}" onclick="practiceFilterDiff='pyqs';renderTopicWorkspace()">PYQs (${practice.pyqs.length})</button>
      </div>
      ${list.length ? list.slice(0, 12).map(q => `
        <div class="card compact" style="margin-top:8px">
          <div class="row" style="margin-bottom:4px">
            <span class="pill ${q.is_pyq ? 'warn' : 'ok'}">${q.is_pyq ? 'Official PYQ' : 'Original Practice'}</span>
            <span class="pill">${esc(q.verification_status || 'Independently Prepared')}</span>
          </div>
          ${renderTeacherCheckQuestion(topic.id, q)}
        </div>
      `).join('')
        : '<div class="mu">No questions in this difficulty tier yet — try "All" or "PYQs".</div>'}
    </div>
  `;
}

let subjVideoTopicFilter = '';
let subjActiveVideoId = null;
let _lastSubjVideoSubjectId = null;
let _cachedSubjVideoCtx = null;
let topicVideoSubfilter = '';
let topicActiveVideoId = null;
let _lastVideoTopicId = null;
let _cachedTopicVideoCtx = null;

function getVideoSubtopicLabel(v, fallback = '') {
  if (v.subtopic_label) return v.subtopic_label;
  const d = String(v.duration_text || '').trim();
  if (/^Subtopic:/i.test(d)) return d.replace(/^Subtopic:\s*/i, '').trim();
  return v.topic_name || fallback || '';
}

function scrollVideoCardIntoView(domId) {
  if (typeof requestAnimationFrame === 'undefined') return;
  requestAnimationFrame(() => {
    const el = document.getElementById(domId);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
}

function updateInlineVideoHost(host, newHtml, domId, opening) {
  const beforeEl = document.getElementById(domId);
  const topBefore = beforeEl ? beforeEl.getBoundingClientRect().top : null;
  host.innerHTML = newHtml;
  const afterEl = document.getElementById(domId);
  if (afterEl && topBefore !== null && typeof window !== 'undefined' && typeof window.scrollBy === 'function') {
    const topAfter = afterEl.getBoundingClientRect().top;
    const delta = topAfter - topBefore;
    if (Math.abs(delta) > 1) window.scrollBy(0, delta);
  }
  if (opening && afterEl) scrollVideoCardIntoView(domId);
}

function renderExpandableVideoCard(v, opts = {}) {
  const {
    isActive = false,
    domId = `vid-${v.id}`,
    onToggle = '',
    inTopic = false,
    topicFallback = '',
    showSubjectPill = false,
    showTopicPill = true,
    showOpenTopicBtn = false,
    subjectId = v.subject_id
  } = opts;
  const done = v.user_status === 'completed';
  const subLbl = getVideoSubtopicLabel(v, topicFallback);
  const embedUrl = isActive ? extractYouTubeEmbedUrl(v.url) : null;

  return `
    <div id="${esc(domId)}" class="video-item-card ${isActive ? 'is-active' : ''}" onclick="${onToggle}">
      <div class="between" style="align-items:flex-start;gap:12px">
        <div style="flex:1;min-width:220px">
          <div class="row" style="gap:6px;margin-bottom:6px">
            ${showSubjectPill && v.subject_name ? `<span class="pill">${esc(v.subject_name)}</span>` : ''}
            ${showTopicPill && v.topic_name ? `<span class="pill ac">${esc(v.topic_name)}</span>` : ''}
            ${subLbl && subLbl !== v.topic_name ? `<span class="pill purp">${esc(subLbl)}</span>` : ''}
            ${done ? '<span class="pill ok">✔ Watched</span>' : ''}
          </div>
          <b style="font-size:15.5px;line-height:1.4;display:block">${esc(v.title)}</b>
          <div class="mu" style="margin-top:4px">${esc(v.channel || 'Recommended Channel')} ${v.instructor ? '· Instructor: ' + esc(v.instructor) : ''} · <span style="color:var(--ok)">${esc(v.verification_status || 'Verified YouTube Lecture')}</span></div>
        </div>
        <div class="row" onclick="event.stopPropagation()">
          <button class="btn ${isActive ? 'g' : ''} sm" onclick="${onToggle}">${isActive ? '▲ Close Video' : '▶ Watch Video'}</button>
          ${showOpenTopicBtn && v.topic_id ? `<button class="btn g sm" onclick="openTopicLessonPage(${subjectId},${v.topic_id},'videos')">Open Topic →</button>` : ''}
          <a class="btn g sm" target="_blank" rel="noopener" href="${esc(v.url)}">YouTube ↗</a>
          ${APP.user ? `<button class="btn ${done ? 'ok-btn' : 'g'} sm" onclick="toggleVideoCompletion(${v.id},'${done ? 'unwatched' : 'completed'}',${inTopic ? 'true' : 'false'})">${done ? '✔ Watched' : 'Mark Watched'}</button>` : ''}
          <button class="btn g sm" onclick="toggleBookmark('video',${v.id},${esc(JSON.stringify(v.title || ''))})">🔖</button>
        </div>
      </div>
      ${isActive ? `
        <div class="video-inline-player" onclick="event.stopPropagation()">
          ${embedUrl
            ? `<iframe class="video-inline-frame" src="${esc(embedUrl)}" title="${esc(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
            : `<div class="card compact" style="background:var(--surface-2)">External lecture link: <a target="_blank" rel="noopener" href="${esc(v.url)}"><b>${esc(v.url)} ↗</b></a></div>`}
        </div>
      ` : ''}
    </div>
  `;
}

function buildSubjVideoListInnerHtml(topic, videos) {
  const filtered = videos.filter(v => !subjVideoTopicFilter || v.topic_name === subjVideoTopicFilter);
  if (!filtered.length) return '<div class="mu">No videos linked for this selection yet.</div>';
  return filtered.map(v => renderExpandableVideoCard(v, {
    isActive: subjActiveVideoId === v.id,
    domId: `subj-vid-${v.id}`,
    onToggle: `selectSubjectVideo(${v.id})`,
    inTopic: false,
    showTopicPill: true,
    showOpenTopicBtn: true,
    subjectId: topic.subject_id
  })).join('');
}

function selectSubjectVideo(videoId) {
  const opening = subjActiveVideoId !== videoId;
  subjActiveVideoId = opening ? videoId : null;
  const host = document.getElementById('subj-video-list');
  if (host && _cachedSubjVideoCtx) {
    updateInlineVideoHost(host, buildSubjVideoListInnerHtml(_cachedSubjVideoCtx.topic, _cachedSubjVideoCtx.videos), `subj-vid-${videoId}`, opening);
    const cntEl = document.getElementById('subj-video-count');
    if (cntEl) {
      const n = _cachedSubjVideoCtx.videos.filter(v => !subjVideoTopicFilter || v.topic_name === subjVideoTopicFilter).length;
      cntEl.textContent = String(n);
    }
    return;
  }
  renderSubjectsHome();
}

function onChangeSubjVideoTopicFilter(val) {
  subjVideoTopicFilter = val;
  subjActiveVideoId = null;
  const host = document.getElementById('subj-video-list');
  if (host && _cachedSubjVideoCtx) {
    host.innerHTML = buildSubjVideoListInnerHtml(_cachedSubjVideoCtx.topic, _cachedSubjVideoCtx.videos);
    const cntEl = document.getElementById('subj-video-count');
    if (cntEl) {
      const n = _cachedSubjVideoCtx.videos.filter(v => !subjVideoTopicFilter || v.topic_name === subjVideoTopicFilter).length;
      cntEl.textContent = String(n);
    }
    return;
  }
  renderSubjectsHome();
}

function buildTopicVideoListInnerHtml(topic, videos) {
  const shownVideos = topicVideoSubfilter ? videos.filter(v => getVideoSubtopicLabel(v, topic.name) === topicVideoSubfilter) : videos;
  if (!shownVideos.length) return '<div class="mu">No videos linked yet. Use "+ Add Topic Video URL" to attach a YouTube video.</div>';
  return shownVideos.map(v => renderExpandableVideoCard(v, {
    isActive: topicActiveVideoId === v.id,
    domId: `topic-vid-${v.id}`,
    onToggle: `selectTopicVideo(${v.id})`,
    inTopic: true,
    topicFallback: topic.name,
    showTopicPill: false,
    showOpenTopicBtn: false,
    subjectId: topic.subject_id
  })).join('');
}

function selectTopicVideo(videoId) {
  const opening = topicActiveVideoId !== videoId;
  topicActiveVideoId = opening ? videoId : null;
  const host = document.getElementById('topic-video-list');
  if (host && _cachedTopicVideoCtx) {
    updateInlineVideoHost(host, buildTopicVideoListInnerHtml(_cachedTopicVideoCtx.topic, _cachedTopicVideoCtx.videos), `topic-vid-${videoId}`, opening);
    return;
  }
  renderTopicWorkspace();
}

function onSelectTopicSubfilter(subLabel) {
  topicVideoSubfilter = subLabel;
  if (_cachedTopicVideoCtx) {
    const shown = topicVideoSubfilter
      ? _cachedTopicVideoCtx.videos.filter(v => getVideoSubtopicLabel(v, _cachedTopicVideoCtx.topic.name) === topicVideoSubfilter)
      : _cachedTopicVideoCtx.videos;
    topicActiveVideoId = (subLabel && shown.length === 1) ? shown[0].id : null;
    renderTopicWorkspace();
    if (topicActiveVideoId) scrollVideoCardIntoView(`topic-vid-${topicActiveVideoId}`);
    return;
  }
  topicActiveVideoId = null;
  renderTopicWorkspace();
}

function renderTopicVideosHtml(topic, videos, progress = {}) {
  if (!topic.id) {
    if (_lastSubjVideoSubjectId !== topic.subject_id) {
      subjActiveVideoId = null;
      subjVideoTopicFilter = '';
      _lastSubjVideoSubjectId = topic.subject_id;
    }
    _cachedSubjVideoCtx = { topic, videos };
    const topicNames = [...new Set(videos.map(v => v.topic_name).filter(Boolean))];
    const filtered = videos.filter(v => !subjVideoTopicFilter || v.topic_name === subjVideoTopicFilter);
    return `
      <div class="card">
        <div class="between" style="margin-bottom:14px">
          <div>
            <h2 style="margin:0">Topic-Wise Video Lectures: ${esc(topic.name)} (<span id="subj-video-count">${filtered.length}</span>)</h2>
            <div class="mu">Click any lecture row below to play its video right in place without losing your scroll position.</div>
          </div>
          <div class="row">
            <select onchange="onChangeSubjVideoTopicFilter(this.value)">
              <option value="">All Topics (${videos.length})</option>
              ${topicNames.map(tn => `<option value="${esc(tn)}" ${subjVideoTopicFilter === tn ? 'selected' : ''}>${esc(tn)}</option>`).join('')}
            </select>
            ${APP.user ? `<button class="btn sm" onclick="openAddVideoModal(${topic.subject_id},null)">+ Add Video URL</button>` : ''}
          </div>
        </div>

        <div id="subj-video-list" class="video-list-grid">
          ${buildSubjVideoListInnerHtml(topic, videos)}
        </div>
      </div>
    `;
  }

  if (_lastVideoTopicId !== topic.id) {
    topicVideoSubfilter = '';
    topicActiveVideoId = null;
    _lastVideoTopicId = topic.id;
  }
  _cachedTopicVideoCtx = { topic, videos };
  const subLabels = [...new Set(videos.map(v => getVideoSubtopicLabel(v, topic.name)).filter(Boolean))];
  if (topicVideoSubfilter && !subLabels.includes(topicVideoSubfilter)) topicVideoSubfilter = '';
  const shownVideos = topicVideoSubfilter ? videos.filter(v => getVideoSubtopicLabel(v, topic.name) === topicVideoSubfilter) : videos;

  return `
    <div class="card">
      <div class="between" style="margin-bottom:10px">
        <div>
          <h2 style="margin:0">Topic &amp; Subtopic Video Lectures: ${esc(topic.name)} (${shownVideos.length})</h2>
          <div class="mu">Select any subtopic or click a lecture card below to open and watch the video directly at your current position.</div>
        </div>
        <div class="row">
          ${topic.id && APP.user ? `<button class="btn ${progress.video_completed ? 'ok-btn' : 'g'} sm" onclick="updateTopicProgressField(${topic.id},{video_completed:${!progress.video_completed}})">${progress.video_completed ? '✔ Topic Videos Done' : 'Mark Topic Videos Done'}</button>` : ''}
          ${APP.user ? `<button class="btn sm" onclick="openAddVideoModal(${topic.subject_id},${topic.id})">+ Add Topic Video URL</button>` : ''}
        </div>
      </div>

      ${subLabels.length > 1 ? `
        <div class="row" style="margin-bottom:14px;gap:8px;flex-wrap:wrap">
          <button class="btn ${!topicVideoSubfilter ? '' : 'g'} sm" onclick="onSelectTopicSubfilter('')">All Subtopics (${videos.length})</button>
          ${subLabels.map(sl => {
            const cnt = videos.filter(v => getVideoSubtopicLabel(v, topic.name) === sl).length;
            return `<button class="btn ${topicVideoSubfilter === sl ? '' : 'g'} sm" onclick="onSelectTopicSubfilter(${esc(JSON.stringify(sl))})">${esc(sl)}${cnt > 1 ? ` (${cnt})` : ''}</button>`;
          }).join('')}
        </div>
      ` : ''}

      <div id="topic-video-list" class="video-list-grid">
        ${buildTopicVideoListInnerHtml(topic, videos)}
      </div>
    </div>
  `;
}

async function toggleVideoCompletion(videoId, nextStatus, inTopic = false) {
  if (!APP.user) return showAuthModal('login');
  const prevY = typeof window !== 'undefined' ? window.scrollY : 0;
  await api(`/api/videos/${videoId}/progress`, { method: 'PATCH', body: { status: nextStatus } });
  toast(nextStatus === 'completed' ? 'Video marked completed.' : 'Video marked unwatched.');
  if (APP.route === 'subjects' && APP.selectedSubjectId) await renderSubjectsHome();
  else if (inTopic) await renderTopicWorkspace();
  else await renderVideoLibrary();
  if (typeof window !== 'undefined') window.scrollTo(0, prevY);
}

function renderTopicNotesHtml(topic, notes, lesson, formulas = []) {
  const sections = lesson?.lessons || [];
  const defs = sections.flatMap(s => s.definitions || []);
  const mistakes = sections.map(s => s.common_mistakes).filter(Boolean);
  const tips = sections.map(s => s.gate_relevance).filter(Boolean);
  const topicFormulas = formulas || [];

  return `
    <div class="card">
      <div class="between" style="margin-bottom:8px">
        <h2 style="margin:0">Structured Revision Notes: ${esc(topic.name)}</h2>
        ${topicFormulas.length ? `<button class="btn g sm" onclick="topicTab='formulas';renderTopicWorkspace()">Formula Handbook (${topicFormulas.length}) →</button>` : ''}
      </div>
      ${lesson ? `
        <div class="mu" style="margin-bottom:8px">${formatMath(lesson.intro_meaning)}</div>
        ${defs.length ? `<details class="clean" open><summary>Key Definitions &amp; Comparisons (${defs.length})</summary><ul style="margin:6px 0 0;padding-left:18px">${defs.map(d => `<li>${formatMath(d)}</li>`).join('')}</ul></details>` : ''}
        ${mistakes.length ? `<details class="clean"><summary>Common Mistakes to Avoid (${mistakes.length})</summary><ul style="margin:6px 0 0;padding-left:18px">${mistakes.map(m => `<li>${formatMath(m)}</li>`).join('')}</ul></details>` : ''}
        ${tips.length ? `<details class="clean"><summary>GATE Exam Tips &amp; Relevance (${tips.length})</summary><ul style="margin:6px 0 0;padding-left:18px">${tips.map(t => `<li>${formatMath(t)}</li>`).join('')}</ul></details>` : ''}
      ` : '<div class="mu">No built-in revision summary available.</div>'}
    </div>

    ${topicFormulas.length ? `
      <div class="card">
        <h2 style="margin:0 0 4px">All ${esc(topic.name)} Formulas in Notes — Concept, Example &amp; Solved Question (${topicFormulas.length})</h2>
        <div class="mu" style="margin-bottom:8px">Every formula in this topic explained through what it actually does, a concrete example, and a solved question</div>
        ${topicFormulas.map(f => renderFormulaAppliedNoteCard(f)).join('')}
      </div>
    ` : ''}

    ${!APP.user ? authRequiredCard('Personal Topic Notebook') : (() => {
      const note = notes[0] || null;
      return `
        <div class="card">
          <div class="between" style="margin-bottom:8px">
            <div>
              <h2 style="margin:0">My Personal Notes: ${esc(topic.name)}</h2>
              <div class="mu" id="tnote-status">${note ? 'Autosaved · Last modified ' + esc(note.updated_at) : 'Separate from built-in notes · Autosaves as you type'}</div>
            </div>
            <div class="row">
              <button class="btn g sm" onclick="window.print()">📄 Export PDF</button>
              ${note ? `<button class="btn g sm" onclick="toggleBookmark('note',${note.id},'${esc(note.title)}')">🔖 Bookmark</button>` : ''}
            </div>
          </div>
          <div class="rte-toolbar">
            <button type="button" class="btn g sm" onclick="document.execCommand('bold')"><b>B</b></button>
            <button type="button" class="btn g sm" onclick="document.execCommand('italic')"><i>I</i></button>
            <button type="button" class="btn g sm" onclick="document.execCommand('insertUnorderedList')">• List</button>
            <button type="button" class="btn g sm" onclick="document.execCommand('formatBlock',false,'h3')">Heading</button>
            ${['∑', '∫', 'Θ', 'Ω', 'λ', '⊕', '→', '≤', '≥', '²', 'ⁿ'].map(sym => `<button type="button" class="btn g sm" onclick="document.execCommand('insertText',false,'${sym}')">${sym}</button>`).join('')}
          </div>
          <div id="tnote-editor" class="rte-area" contenteditable="true" oninput="scheduleTopicNoteAutosave(${topic.id},${topic.subject_id},${note ? note.id : 'null'},'${esc(topic.name)}')">${note ? note.content_md : ''}</div>
          <div class="row" style="margin-top:10px">
            <button class="btn sm" onclick="saveTopicNoteNow(${topic.id},${topic.subject_id},${note ? note.id : 'null'},'${esc(topic.name)}')">Save Now</button>
            <button class="btn g sm" onclick="navigate('notes')">Open All Notes →</button>
          </div>
        </div>
      `;
    })()}
  `;
}

function scheduleTopicNoteAutosave(topicId, subjectId, noteId, topicName) {
  const st = $('#tnote-status');
  if (st) st.textContent = 'Saving...';
  clearTimeout(topicNoteAutosaveTimer);
  topicNoteAutosaveTimer = setTimeout(() => saveTopicNoteNow(topicId, subjectId, noteId, topicName, true), 900);
}

async function saveTopicNoteNow(topicId, subjectId, noteId, topicName, silent = false) {
  const el = $('#tnote-editor');
  if (!el) return;
  const html = el.innerHTML;
  if (noteId) {
    await api(`/api/notes/${noteId}`, { method: 'PUT', body: { content_md: html } });
  } else {
    const res = await api('/api/notes', {
      method: 'POST',
      body: { subject_id: subjectId, topic_id: topicId, category: 'Personal Notes', folder: topicName, title: `${topicName} — Personal Notes`, content_md: html }
    });
    if (!silent) renderTopicWorkspace();
  }
  const st = $('#tnote-status');
  if (st) st.textContent = 'Autosaved just now';
  if (!silent) toast('Personal note saved.');
}

async function updateTopicProgressField(topicId, patch) {
  if (!APP.user) return showAuthModal('login');
  const spent = Math.round((Date.now() - topicStartTs) / 1000);
  const res = await api(`/api/topics/${topicId}/progress`, { method: 'PATCH', body: { ...patch, add_time_sec: spent } });
  topicStartTs = Date.now();
  await loadSyllabus();
  if (!patch.quiet) {
    toast('Progress saved.');
    renderTopicWorkspace();
  }
  return res;
}

async function completeTopicLesson(topicId) {
  if (!APP.user) return showAuthModal('login');
  const res = await updateTopicProgressField(topicId, { status: 'Completed', lesson_completed: true, mark_revised: true, quiet: true });
  toast('Lesson marked completed! Spaced revision scheduled.');
  await renderTopicWorkspace();
}

/* 5. LEARNING RESOURCES */
let resSubjFilter = '', resTypeFilter = '', resSearch = '', resLibCache = [];
async function renderLearningResources() {
  const params = new URLSearchParams();
  if (resSubjFilter) params.set('subject_id', resSubjFilter);
  if (resTypeFilter) params.set('resource_type', resTypeFilter);
  if (resSearch) params.set('q', resSearch);
  const { items } = await api('/api/resources/library?' + params.toString());
  resLibCache = items;
  const subjects = APP.syllabus?.subjects || [];

  $('#app').innerHTML = `
    <h1>Learning Resource Library</h1>
    <div class="card compact">
      <div class="row">
        <input id="rl-q" value="${esc(resSearch)}" placeholder="Search study guides, notes, authors..." style="flex:1;min-width:180px" onkeydown="if(event.key==='Enter'){resSearch=this.value;renderLearningResources()}">
        <select onchange="resSubjFilter=this.value;renderLearningResources()">
          <option value="">All Subjects</option>
          ${subjects.map(s => `<option value="${s.id}" ${String(resSubjFilter) === String(s.id) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
        </select>
        <select onchange="resTypeFilter=this.value;renderLearningResources()">
          <option value="">All Resource Types</option>
          <option ${resTypeFilter === 'Study Plan' ? 'selected' : ''}>Study Plan</option>
          <option ${resTypeFilter === 'Note' ? 'selected' : ''}>Note</option>
          <option ${resTypeFilter === 'Revision Guide' ? 'selected' : ''}>Revision Guide</option>
          <option ${resTypeFilter === 'External PDF Reference' ? 'selected' : ''}>External PDF Reference</option>
        </select>
        <button class="btn sm" onclick="resSearch=$('#rl-q').value;renderLearningResources()">Filter</button>
      </div>
    </div>

    <div class="card">
      <h2>Study Guides & Attributed References (${items.length})</h2>
      ${items.length ? items.map(r => {
        const pdfViewable = isResourcePdfViewable(r);
        return `
        <div class="between" style="padding:9px 0;border-bottom:1px solid var(--bd)">
          <div style="flex:1;min-width:240px">
            <div class="row"><span class="pill ac">${esc(r.resource_type)}</span>${r.subject_name ? `<span class="pill">${esc(r.subject_name)}</span>` : ''}${renderResourceStatusBadge(r.resource_status)}</div>
            <div style="margin-top:4px"><b>${esc(r.title)}</b></div>
            <div class="mu">Provider: ${esc(r.author_publisher || r.original_repo || 'Unknown')} · Licence: ${esc(r.licence)}</div>
          </div>
          <div class="row">
            ${pdfViewable
              ? `<button class="btn sm" onclick="openResourcePdfViewer('/api/study-resources/${r.id}/pdf','${esc(r.title)}','${esc(r.subject_name || 'Study PDF')}',true,'sr_${r.id}')">📖 View PDF</button><a class="btn g sm" href="/api/study-resources/${r.id}/pdf?download=1" download>⬇ Download</a>`
              : `${r.content_md ? `<button class="btn sm" onclick="openResourceReader(${r.id})">Read Inside App</button>` : ''}${r.original_url ? `<a class="btn g sm" target="_blank" rel="noopener" href="${esc(r.original_url)}">Open Portal ↗</a>` : ''}`}
          </div>
        </div>
      `;
      }).join('') : '<div class="mu">No resources imported yet.</div>'}
    </div>
  `;
}

function openResourceReader(id) {
  const r = resLibCache.find(x => x.id === id);
  if (!r) return;
  openModal(`
    <div class="between" style="margin-bottom:8px">
      <h2 style="margin:0">${esc(r.title)}</h2>
      <button class="btn g sm" onclick="closeModal()">✕</button>
    </div>
    <div class="mu" style="margin-bottom:10px">Source: ${esc(r.original_repo)} · Licence: ${esc(r.licence)}</div>
    <div style="white-space:pre-wrap;font-size:13.5px;max-height:60vh;overflow-y:auto;padding:12px;background:var(--bg);border:1px solid var(--bd);border-radius:10px">${esc(r.content_md)}</div>
  `);
}

/* 6. VIDEO LECTURES */
let vidSubjFilter = '', vidTopicFilter = '', vidActiveId = null, _cachedLibVideos = [];
function extractYouTubeId(url) {
  const m = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/.exec(url || '');
  return m ? m[1] : null;
}
function extractYouTubeEmbedUrl(url) {
  const src = String(url || '');
  const vidId = extractYouTubeId(src);
  if (vidId) return `https://www.youtube.com/embed/${vidId}`;
  const listMatch = /[?&]list=([A-Za-z0-9_-]+)/.exec(src);
  if (listMatch) return `https://www.youtube.com/embed/videoseries?list=${listMatch[1]}`;
  return null;
}
function buildLibraryVideoListInnerHtml(filtered) {
  if (!filtered.length) return '<div class="mu">No videos match this filter.</div>';
  return filtered.map(v => renderExpandableVideoCard(v, {
    isActive: vidActiveId === v.id,
    domId: `lib-vid-${v.id}`,
    onToggle: `selectLibraryVideo(${v.id})`,
    inTopic: false,
    showSubjectPill: true,
    showTopicPill: true,
    showOpenTopicBtn: true,
    subjectId: v.subject_id
  })).join('');
}
function selectLibraryVideo(videoId) {
  const opening = vidActiveId !== videoId;
  vidActiveId = opening ? videoId : null;
  const host = document.getElementById('lib-video-list');
  if (host) {
    updateInlineVideoHost(host, buildLibraryVideoListInnerHtml(_cachedLibVideos), `lib-vid-${videoId}`, opening);
    return;
  }
  renderVideoLibrary();
}
async function renderVideoLibrary() {
  const { videos } = await api('/api/videos');
  const subjects = APP.syllabus?.subjects || [];
  const subjFiltered = videos.filter(v => !vidSubjFilter || String(v.subject_id) === String(vidSubjFilter));
  const topicOpts = [...new Set(subjFiltered.map(v => v.topic_name).filter(Boolean))];
  if (vidTopicFilter && !topicOpts.includes(vidTopicFilter)) vidTopicFilter = '';
  const filtered = subjFiltered.filter(v => !vidTopicFilter || v.topic_name === vidTopicFilter);
  _cachedLibVideos = filtered;
  const hasActiveMatch = vidActiveId && filtered.some(v => v.id === vidActiveId);

  $('#app').innerHTML = `
    <div class="between" style="margin-bottom:14px">
      <div>
        <h1 style="margin:0">Topic &amp; Subtopic Video Library (${filtered.length})</h1>
        <div class="mu">Click any lecture row below to open and watch the video right in place without scrolling back up.</div>
      </div>
      <div class="row">
        <select onchange="vidSubjFilter=this.value;vidTopicFilter='';vidActiveId=null;renderVideoLibrary()">
          <option value="">All Subjects</option>
          ${subjects.map(s => `<option value="${s.id}" ${String(vidSubjFilter) === String(s.id) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
        </select>
        ${topicOpts.length ? `
          <select onchange="vidTopicFilter=this.value;vidActiveId=null;renderVideoLibrary()">
            <option value="">All Topics (${subjFiltered.length})</option>
            ${topicOpts.map(t => `<option value="${esc(t)}" ${vidTopicFilter === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
          </select>
        ` : ''}
        ${APP.user ? `<button class="btn sm" onclick="openAddVideoModal()">+ Add Video URL</button>` : ''}
      </div>
    </div>

    <div class="card">
      <div id="lib-video-list" class="video-list-grid">
        ${buildLibraryVideoListInnerHtml(filtered)}
      </div>
    </div>
  `;
  if (hasActiveMatch) scrollVideoCardIntoView(`lib-vid-${vidActiveId}`);
}

let _vidModalTopicId = null;
function openAddVideoModal(defSubjId = '', defTopicId = null) {
  _vidModalTopicId = defTopicId || null;
  const subjects = APP.syllabus?.subjects || [];
  openModal(`
    <h3>Add Video Lecture URL</h3>
    <form onsubmit="submitNewVideo(event)">
      <label class="mu">Subject<select id="nv-s" style="width:100%">${subjects.map(s => `<option value="${s.id}" ${String(defSubjId) === String(s.id) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
      <label class="mu">Title<input id="nv-t" required style="width:100%" placeholder="e.g. Dynamic Programming Intro"></label>
      <label class="mu">Channel / Instructor<input id="nv-c" style="width:100%" placeholder="e.g. NPTEL / MIT OCW"></label>
      <label class="mu">Duration<input id="nv-d" style="width:100%" placeholder="e.g. 42 min"></label>
      <label class="mu">URL (YouTube URLs embed inline)<input id="nv-u" type="url" required style="width:100%" placeholder="https://www.youtube.com/watch?v=..."></label>
      <div class="row" style="margin-top:12px;justify-content:flex-end"><button type="button" class="btn g" onclick="closeModal()">Cancel</button><button type="submit" class="btn">Save</button></div>
    </form>
  `);
}
async function submitNewVideo(e) {
  e.preventDefault();
  await api('/api/videos', { method: 'POST', body: { subject_id: $('#nv-s').value, topic_id: _vidModalTopicId, title: $('#nv-t').value, channel: $('#nv-c').value, duration_text: $('#nv-d').value, url: $('#nv-u').value } });
  closeModal();
  toast('Video added.');
  if (APP.route === 'subjects' && APP.selectedSubjectId) renderSubjectsHome();
  else if (_vidModalTopicId && APP.route === 'subjects-topics') renderTopicWorkspace();
  else renderVideoLibrary();
}

/* 7. CENTRAL PERSONAL DIGITAL NOTEBOOK */
let noteCatFilter = 'All', activeNoteId = null, activePdfPath = '', noteSearchQ = '';
async function renderNotesLibrary() {
  if (!APP.user) { $('#app').innerHTML = authRequiredCard('My Personal Digital Notebook'); return; }
  const [{ notes }, { resources }] = await Promise.all([api('/api/notes'), api('/api/resources')]);
  const categories = ['All', 'Personal Notes', 'Imported Notes', 'Formula Sheets', 'Short Notes', 'Mind Maps', 'Revision Notes'];
  const q = noteSearchQ.trim().toLowerCase();
  const filtered = notes.filter(n => {
    if (noteCatFilter !== 'All' && n.category !== noteCatFilter) return false;
    if (q && !(n.title + ' ' + n.content_md + ' ' + (n.tags || []).join(' ') + ' ' + (n.subject_name || '')).toLowerCase().includes(q)) return false;
    return true;
  });
  const activeNote = filtered.find(n => n.id === activeNoteId) || filtered[0] || null;

  $('#app').innerHTML = `
    <div class="between no-print" style="margin-bottom:10px">
      <div>
        <h1 style="margin:0">My Personal Digital Notebook</h1>
        <div class="mu">Searchable across all subjects · Separate from built-in lessons</div>
      </div>
      <div class="row">
        <button class="btn sm" onclick="openNewNoteModal()">+ New Note</button>
        <button class="btn g sm" onclick="openUploadPdfModal()">⬆ Attach / Upload PDF</button>
      </div>
    </div>

    <div class="card compact no-print">
      <div class="row">
        <input value="${esc(noteSearchQ)}" placeholder="Search all your notes..." oninput="noteSearchQ=this.value;renderNotesLibrary()" style="flex:1;min-width:180px">
        <select onchange="noteCatFilter=this.value;renderNotesLibrary()">
          ${categories.map(c => `<option ${noteCatFilter === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="split">
      <div class="card no-print">
        <h2>Your Notes (${filtered.length})</h2>
        ${filtered.map(n => `
          <div class="list-row" onclick="activeNoteId=${n.id};renderNotesLibrary()">
            <div class="between"><b>${esc(n.title)}</b><span class="pill">${esc(n.category)}</span></div>
            <div class="mu">${n.subject_name ? esc(n.subject_name) + ' · ' : ''}Modified ${esc(n.updated_at.slice(0, 10))}</div>
          </div>
        `).join('') || '<div class="mu">No notes yet. Click "+ New Note" or write inside any topic’s My Notes tab.</div>'}
      </div>

      <div class="card">
        ${activeNote ? `
          <div class="between no-print" style="margin-bottom:8px">
            <h2 style="margin:0">${esc(activeNote.title)}</h2>
            <div class="row">
              <button class="btn g sm" onclick="window.print()">📄 PDF</button>
              <button class="btn g sm" onclick="toggleBookmark('note',${activeNote.id},'${esc(activeNote.title)}')">🔖</button>
              <button class="btn danger sm" onclick="confirmAction('Delete note?','Remove this note permanently?','Delete',()=>api('/api/notes/${activeNote.id}',{method:'DELETE'}).then(()=>{activeNoteId=null;renderNotesLibrary();}))">Delete</button>
            </div>
          </div>
          <div class="row no-print" style="margin-bottom:8px">
            <select id="en-cat">${categories.slice(1).map(c => `<option ${activeNote.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
            <input id="en-folder" value="${esc(activeNote.folder)}" placeholder="Folder" style="width:120px">
            <input id="en-tags" value="${esc((activeNote.tags || []).join(', '))}" placeholder="Tags" style="flex:1">
          </div>
          <div class="rte-toolbar no-print">
            <button type="button" class="btn g sm" onclick="document.execCommand('bold')"><b>B</b></button>
            <button type="button" class="btn g sm" onclick="document.execCommand('italic')"><i>I</i></button>
            <button type="button" class="btn g sm" onclick="document.execCommand('insertUnorderedList')">• List</button>
            <button type="button" class="btn g sm" onclick="document.execCommand('formatBlock',false,'h3')">H3</button>
            ${['∑', '∫', 'Θ', 'Ω', 'λ', '⊕', '→', '≤', '≥', '²', 'ⁿ'].map(sym => `<button type="button" class="btn g sm" onclick="document.execCommand('insertText',false,'${sym}')">${sym}</button>`).join('')}
          </div>
          <div id="en-body" class="rte-area" contenteditable="true">${activeNote.content_md}</div>
          <div class="between no-print" style="margin-top:10px">
            <span class="mu">Last modified: ${esc(activeNote.updated_at)}</span>
            <button class="btn sm" onclick="saveActiveNote(${activeNote.id})">Save Note</button>
          </div>
        ` : '<div class="mu">Select or create a note to start writing.</div>'}
      </div>
    </div>

    ${resources.length ? `<div class="card no-print">
      <h2>Uploaded Attachments & PDFs (${resources.length})</h2>
      ${resources.map(r => `<div class="between" style="padding:7px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(r.title)}</b> (${esc(r.file_name)})</span><div class="row"><button class="btn g sm" onclick="activePdfPath='${esc(r.file_path)}';renderNotesLibrary()">👁 View</button><a class="btn g sm" href="${esc(r.file_path)}?download=1">⬇</a></div></div>`).join('')}
      ${activePdfPath ? `<div style="margin-top:12px"><button class="btn g sm" style="margin-bottom:6px" onclick="activePdfPath='';renderNotesLibrary()">Close PDF</button><iframe class="pdf-frame" src="${esc(activePdfPath)}"></iframe></div>` : ''}
    </div>` : ''}
  `;
}

async function saveActiveNote(id) {
  await api(`/api/notes/${id}`, { method: 'PUT', body: { category: $('#en-cat').value, folder: $('#en-folder').value, tags: $('#en-tags').value, content_md: $('#en-body').innerHTML } });
  toast('Note saved.');
  renderNotesLibrary();
}
function openNewNoteModal(defaultSubjId = '') {
  const subjects = APP.syllabus?.subjects || [];
  openModal(`
    <h3>Create New Note</h3>
    <form onsubmit="createNewNote(event)">
      <label class="mu">Title<input id="nn-title" required style="width:100%" placeholder="e.g. Deadlock Notes"></label>
      <label class="mu">Category<select id="nn-cat" style="width:100%"><option>Personal Notes</option><option>Formula Sheets</option><option>Short Notes</option><option>Mind Maps</option><option>Revision Notes</option></select></label>
      <label class="mu">Subject<select id="nn-subj" style="width:100%"><option value="">General</option>${subjects.map(s => `<option value="${s.id}" ${String(defaultSubjId) === String(s.id) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
      <label class="mu">Folder<input id="nn-fold" value="General" style="width:100%"></label>
      <div class="row" style="margin-top:12px;justify-content:flex-end"><button type="button" class="btn g" onclick="closeModal()">Cancel</button><button type="submit" class="btn">Create</button></div>
    </form>
  `);
}
async function createNewNote(e) {
  e.preventDefault();
  const res = await api('/api/notes', { method: 'POST', body: { title: $('#nn-title').value, category: $('#nn-cat').value, subject_id: $('#nn-subj').value || null, folder: $('#nn-fold').value, content_md: '' } });
  activeNoteId = res.note.id;
  closeModal();
  renderNotesLibrary();
}
function openUploadPdfModal() {
  openModal(`
    <h3>Upload PDF or Attachment</h3>
    <form onsubmit="submitPdfUpload(event)">
      <label class="mu">Title<input id="up-title" required style="width:100%"></label>
      <label class="mu">Category<select id="up-cat" style="width:100%"><option>Imported Notes</option><option>Formula Sheets</option><option>Short Notes</option></select></label>
      <label class="mu">File (PDF, TXT, MD, PNG, JPG)<input id="up-file" type="file" required accept=".pdf,.txt,.md,.png,.jpg,.jpeg" style="width:100%"></label>
      <div class="row" style="margin-top:12px;justify-content:flex-end"><button type="button" class="btn g" onclick="closeModal()">Cancel</button><button type="submit" class="btn">Upload</button></div>
    </form>
  `);
}
async function submitPdfUpload(e) {
  e.preventDefault();
  const fd = new FormData();
  fd.append('title', $('#up-title').value);
  fd.append('category', $('#up-cat').value);
  fd.append('file', $('#up-file').files[0]);
  await api('/api/resources/upload', { method: 'POST', body: fd });
  closeModal();
  toast('Uploaded.');
  renderNotesLibrary();
}

/* 8. PYQ PAPER HUB */
let pyqViewerMode = 'paper', pyqZoom = 100;
async function renderPyqHub() {
  const [{ papers }, { mappings }] = await Promise.all([api('/api/papers'), api('/api/pyq-mappings')]);
  const activePaper = papers.find(p => p.id === APP.selectedPaperId) || papers[0] || null;
  let paperDetail = null;
  if (activePaper) paperDetail = await api(`/api/papers/${activePaper.id}`);
  const savedPg = paperDetail && typeof getSavedPdfPage === 'function' ? getSavedPdfPage(paperDetail.paper.id) : 1;

  $('#app').innerHTML = `
    <div class="between" style="margin-bottom:10px">
      <div><h1 style="margin:0">Previous Year Question Papers</h1><div class="mu">${papers.length} GATE CS papers stored locally · ${mappings.length} canonical PYQ topic mappings</div></div>
      <div class="row">
        <button class="btn g sm" onclick="navigate('resources')">Resource Library</button>
        ${APP.user?.role === 'admin' ? `<button class="btn sm" onclick="navigate('admin')">🛡️ Admin CMS</button>` : ''}
      </div>
    </div>

    <div class="card">
      <h2>Year-wise Papers (${papers.length})</h2>
      <div class="row">
        ${papers.map(p => {
          const lp = typeof getSavedPdfPage === 'function' ? getSavedPdfPage(p.id) : 1;
          return `<button class="btn ${activePaper && p.id === activePaper.id ? '' : 'g'} sm" onclick="APP.selectedPaperId=${p.id};renderPyqHub()">${p.year} ${esc(p.session_set)} (${p.question_count} Qs)${lp > 1 ? ' · p.' + lp : ''}</button>`;
        }).join('') || '<div class="mu">No papers yet.</div>'}
      </div>
    </div>

    ${paperDetail ? `
      <div class="card">
        <div class="between" style="margin-bottom:10px">
          <div>
            <h2 style="margin:0">${esc(paperDetail.paper.title)}</h2>
            <div class="mu">Year: <b>${paperDetail.paper.year}</b> · Session: <b>${esc(paperDetail.paper.session_set)}</b> · Status: <b>${esc(paperDetail.paper.verification_status)}</b>${savedPg > 1 ? ` · <span class="pill ac">Last viewed: p.${savedPg}</span>` : ''}</div>
          </div>
          <div class="row">
            ${paperDetail.paper.pdf_path ? `<button class="btn" onclick="openPaperReader(${paperDetail.paper.id})">📖 ${savedPg > 1 ? `Resume Full-Screen Reader (p.${savedPg})` : 'Open Full-Screen Paper Reader'}</button>` : ''}
            ${paperDetail.questions.length ? `<button class="btn ok-btn sm" onclick="startPaperTimedAttempt(${paperDetail.paper.id})">⏱ Timed Attempt (${paperDetail.questions.length} Qs)</button>` : ''}
            <button class="btn ${pyqViewerMode === 'paper' ? '' : 'g'} sm" onclick="pyqViewerMode='paper';renderPyqHub()">Reader Overview</button>
            <button class="btn ${pyqViewerMode === 'key' ? '' : 'g'} sm" onclick="pyqViewerMode='key';renderPyqHub()">Answer Key & Questions (${paperDetail.questions.length})</button>
            ${paperDetail.paper.pdf_path ? `<a class="btn g sm" href="${esc(paperDetail.paper.pdf_path)}?download=1">⬇ Download PDF</a>` : ''}
          </div>
        </div>
        ${pyqViewerMode === 'key' && paperDetail.questions.length ? `
          <div class="table-wrap" style="max-height:440px;overflow-y:auto"><table>
            <thead><tr><th>Q#</th><th>Subject & Topic</th><th>Type</th><th>Marks</th><th>Answer Key</th><th>Solution</th></tr></thead>
            <tbody>${paperDetail.questions.map(q => `<tr style="cursor:pointer" onclick="APP.selectedQuestionId=${q.id};navigate('solutions')"><td><b>${esc(q.question_number || q.id)}</b></td><td>${esc(q.subject_name)}${q.topic_name ? ' · ' + esc(q.topic_name) : ''}</td><td>${q.q_type}</td><td>${q.marks}</td><td><b>${q.answer_status === 'missing' ? 'Missing' : esc(formatExpectedAnswer(q))}</b> <span class="pill">${esc(q.answer_status)}</span></td><td>${q.steps_md || q.why_correct ? '<span class="pill ok">Available</span>' : '<span class="mu">Solution not available yet</span>'}</td></tr>`).join('')}</tbody>
          </table></div>
        ` : (paperDetail.paper.pdf_path ? `
          <div style="border:1px solid var(--bd);border-radius:12px;padding:24px;text-align:center;background:var(--surface-2)">
            <h3 style="margin:0 0 6px">Built-In Full-Screen PDF Paper Reader Ready</h3>
            <div class="mu" style="max-width:560px;margin:0 auto 14px">
              Read the complete official ${paperDetail.paper.year} ${esc(paperDetail.paper.session_set)} paper inside GATEPrep with Zoom, Fit Width/Page, Direct Page Jump, In-PDF Search, Answer Key Panel, Independently Prepared Solutions & Practice, and Automatic Page Resume.
            </div>
            <div class="row" style="justify-content:center">
              <button class="btn" onclick="openPaperReader(${paperDetail.paper.id})">📖 Open Full-Screen Paper Reader${savedPg > 1 ? ` (Resume p.${savedPg})` : ''}</button>
              ${paperDetail.questions.length
                ? `<button class="btn g" onclick="pyqViewerMode='key';renderPyqHub()">View ${paperDetail.questions.length} Linked Questions & Keys</button>`
                : `<button class="btn g" onclick="navigate('question-bank')">Browse PYQ Question Bank →</button>`}
            </div>
          </div>
        ` : '<div class="mu">No PDF stored yet.</div>')}
      </div>
    ` : ''}
  `;
}

async function startPaperTimedAttempt(paperId) {
  if (!APP.user) return showAuthModal('login');
  const detail = await api(`/api/papers/${paperId}`);
  if (!detail.questions?.length) return toast('No structured questions linked to this paper.');
  activeTest = {
    mode: 'Previous Year Paper Attempt',
    title: detail.paper.title,
    questions: detail.questions.map(q => ({ ...q, subject_code: /aptitude/i.test(q.subject_name) ? 'GA' : 'CS' })),
    idx: 0, answers: {}, marked: {}, visited: { 0: true }, timeSpent: {}, qTs: Date.now(), startedAt: Date.now(), endAt: Date.now() + 180 * 60000, sectionFilter: 'ALL'
  };
  if (typeof captureReportReturnState === 'function') captureReportReturnState();
  lastTestReport = null;
  clearInterval(testTimerInt);
  testTimerInt = setInterval(tickActiveTest, 1000);
  navigate('mock-exams');
}
