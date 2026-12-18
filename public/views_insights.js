/* 15. PERFORMANCE ANALYTICS & WEEKLY REPORTS */
let analyticsTab = 'overview';
async function renderAnalyticsView() {
  if (!APP.user) { $('#app').innerHTML = authRequiredCard('Performance Analytics'); return; }
  const [an, wk] = await Promise.all([api('/api/analytics'), api('/api/reports/weekly')]);

  $('#app').innerHTML = `
    <div class="between" style="margin-bottom:10px">
      <div>
        <h1 style="margin:0">Performance Analytics</h1>
        <div class="mu">Calculated strictly from your actual recorded study logs, tests, and revisions.</div>
      </div>
      <div class="seg" style="margin:0">
        <button class="${analyticsTab === 'overview' ? 'on' : ''}" onclick="analyticsTab='overview';renderAnalyticsView()">Analytics Dashboard</button>
        <button class="${analyticsTab === 'weekly' ? 'on' : ''}" onclick="analyticsTab='weekly';renderAnalyticsView()">Weekly Report</button>
      </div>
    </div>

    ${analyticsTab === 'overview' ? `
      <div class="grid">
        <div class="card stat"><b>${an.total_hours}h</b><span>Total study hours</span></div>
        <div class="card stat"><b>${an.total_questions}</b><span>Questions attempted</span></div>
        <div class="card stat"><b>${an.overall_accuracy !== null ? an.overall_accuracy + '%' : '—'}</b><span>Overall accuracy</span></div>
        <div class="card stat"><b>${an.topics_needing_revision}</b><span>Topics due for revision</span></div>
      </div>

      <div class="split">
        <div class="card">
          <h2>Subject-wise Accuracy</h2>
          ${an.subject_accuracy.length ? an.subject_accuracy.map(s => `
            <div style="margin-bottom:14px">
              <div class="between"><b>${esc(s.name)}</b><span class="mu">${s.correct}/${s.attempted} (${s.accuracy}%)</span></div>
              <div class="bar" style="margin-top:6px"><i style="width:${s.accuracy}%"></i></div>
            </div>
          `).join('') : '<div class="mu">No question attempts recorded yet. Complete a practice set or mock test to see subject accuracy.</div>'}
        </div>

        <div class="card">
          <h2>Test & Mock Score Trend</h2>
          ${an.mock_scores.length ? an.mock_scores.map(m => `
            <div class="between" style="padding:12px 0;border-bottom:1px solid var(--bd)">
              <div><b>${esc(m.title)}</b><div class="mu" style="margin-top:4px">${esc(m.mode)} · ${esc(m.date.slice(0, 10))}</div></div>
              <span class="pill ${m.pct >= 60 ? 'ok' : m.pct >= 35 ? 'warn' : 'bad'}">${m.total_marks}/${m.max_marks} (${m.pct}%)</span>
            </div>
          `).join('') : '<div class="mu">No tests taken yet.</div>'}
        </div>
      </div>

      <div class="split">
        <div class="card">
          <h2>Strongest Topics</h2>
          ${an.strongest_topics.length ? an.strongest_topics.map(t => `<div class="between" style="padding:11px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(t.name)}</b> <span class="mu">(${esc(t.subject)})</span></span><span class="pill ok">${t.accuracy}% (${t.attempted}q)</span></div>`).join('') : '<div class="mu">Attempt at least 2 questions per topic to rank strengths.</div>'}
        </div>
        <div class="card">
          <h2>Weakest Topics</h2>
          ${an.weakest_topics.length ? an.weakest_topics.map(t => `<div class="between" style="padding:11px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(t.name)}</b> <span class="mu">(${esc(t.subject)})</span></span><span class="pill bad">${t.accuracy}% (${t.attempted}q)</span></div>`).join('') : '<div class="mu">Not enough attempts yet.</div>'}
        </div>
      </div>

      <div class="card">
        <h2>Recent Study Consistency (Last 30 Recorded Days)</h2>
        ${an.study_consistency.length ? `<div class="row">${an.study_consistency.map(s => `<span class="pill ${s.hours_logged > 0 ? 'ok' : ''}">${esc(s.study_date)}: ${s.hours_logged}h</span>`).join('')}</div>` : '<div class="mu">No study sessions logged yet.</div>'}
      </div>
    ` : `
      <div class="card">
        <div class="between">
          <div>
            <h2 style="margin:0">Weekly Performance Report (${esc(wk.current.week_start)} → ${esc(wk.current.week_end)})</h2>
            <div class="mu">Computed directly from your last 7 days of real activity.</div>
          </div>
          <button class="btn sm" onclick="saveWeeklySnapshot()">Save Report Snapshot</button>
        </div>
        <div class="grid" style="margin-top:12px">
          <div class="card stat"><b>${wk.current.topics_completed.length}</b><span>Topics completed</span></div>
          <div class="card stat"><b>${wk.current.study_hours}h</b><span>Study hours</span></div>
          <div class="card stat"><b>${wk.current.questions_attempted}</b><span>Questions attempted</span></div>
          <div class="card stat"><b>${wk.current.accuracy !== null ? wk.current.accuracy + '%' : '—'}</b><span>Weekly accuracy</span></div>
        </div>
        <div class="split">
          <div>
            <h3>Strongest Subjects</h3>
            <div class="mu">${wk.current.strongest_subjects.map(s => `${esc(s.subject)} (${s.accuracy}%)`).join(', ') || 'No attempts this week'}</div>
            <h3 style="margin-top:10px">Weakest Subjects</h3>
            <div class="mu">${wk.current.weakest_subjects.map(s => `${esc(s.subject)} (${s.accuracy}%)`).join(', ') || 'No attempts this week'}</div>
          </div>
          <div>
            <h3>Topics Needing Revision (${wk.current.topics_needing_revision.length})</h3>
            ${wk.current.topics_needing_revision.map(t => `<div class="mu">• ${esc(t.name)} (${esc(t.subject_name)})</div>`).join('') || '<div class="mu">None due right now.</div>'}
          </div>
        </div>
      </div>

      <div class="card">
        <h2>Previous Saved Weekly Reports (${wk.previous.length})</h2>
        ${wk.previous.length ? wk.previous.map(r => `<div class="list-row"><b>${esc(r.week_start)} → ${esc(r.week_end)}</b> · ${r.summary.study_hours || 0}h · ${r.summary.questions_attempted || 0} Qs · Accuracy: ${r.summary.accuracy ?? '—'}%</div>`).join('') : '<div class="mu">Click "Save Report Snapshot" above to archive weekly reports.</div>'}
      </div>
    `}
  `;
}

async function saveWeeklySnapshot() {
  const wk = await api('/api/reports/weekly');
  await api('/api/reports/weekly/snapshot', { method: 'POST', body: { week_start: wk.current.week_start, week_end: wk.current.week_end, summary: wk.current } });
  toast('Weekly report snapshot archived.');
  renderAnalyticsView();
}

/* 16. MY BOOKMARKS */
async function renderBookmarksView() {
  if (!APP.user) { $('#app').innerHTML = authRequiredCard('My Bookmarks'); return; }
  const { bookmarks } = await api('/api/bookmarks');
  $('#app').innerHTML = `
    <h1>My Bookmarks (${bookmarks.length})</h1>
    <div class="card">
      ${bookmarks.length ? bookmarks.map(b => `
        <div class="between" style="padding:14px 0;border-bottom:1px solid var(--bd)">
          <div style="cursor:pointer" onclick="openBookmarkedEntity('${b.entity_type}',${b.entity_id})">
            <span class="pill ac">${esc(b.entity_type)}</span> <b style="margin-left:6px">${esc(b.title || 'Item #' + b.entity_id)}</b>
            <div class="mu" style="margin-top:4px">Saved ${esc(b.created_at.slice(0, 10))}</div>
          </div>
          <button class="btn g sm" onclick="toggleBookmark('${b.entity_type}',${b.entity_id},'').then(()=>renderBookmarksView())">Remove</button>
        </div>
      `).join('') : '<div class="mu">No bookmarks yet. Bookmark questions, formulas, notes, videos, or syllabus topics while studying.</div>'}
    </div>
  `;
}
function openBookmarkedEntity(type, id) {
  if (type === 'question') { APP.selectedQuestionId = id; navigate('solutions'); }
  else if (type === 'topic') { APP.selectedTopicId = id; navigate('subjects-topics'); }
  else if (type === 'note') { activeNoteId = id; navigate('notes'); }
  else if (type === 'formula') { navigate('formulas'); }
  else if (type === 'video') { vidActiveId = id; navigate('videos'); }
  else if (type === 'resource') { navigate('resources'); }
}

/* 17. COMPLETE FORMULA LIBRARY & COVERAGE DASHBOARD (Section 3 & 10) */
let formSearch = '', formSubj = '', formTopic = '', formCat = '', formType = '', formScope = 'all', formViewMode = 'library';
async function renderFormulasView() {
  if (formViewMode === 'coverage') {
    const cov = await api('/api/formulas/coverage');
    $('#app').innerHTML = `
      <div class="between no-print" style="margin-bottom:10px">
        <div>
          <h1 style="margin:0">Formula Coverage Dashboard</h1>
          <div class="mu">Calculated strictly from the SQLite formula inventory across all syllabus topics</div>
        </div>
        <div class="seg" style="margin:0">
          <button onclick="formViewMode='library';renderFormulasView()">Browse Formulas</button>
          <button class="on" onclick="formViewMode='coverage';renderFormulasView()">Coverage Dashboard</button>
        </div>
      </div>

      ${cov.subjects.map(s => `
        <div class="card">
          <div class="between">
            <h2 style="margin:0">${esc(s.subject_name)}</h2>
            <span class="pill ${s.coverage_pct === 100 && !s.incomplete_topics.length ? 'ok' : 'warn'}">${s.coverage_pct}% Coverage · ${s.topics_checked}/${s.total_topics} topics checked</span>
          </div>
          <div class="grid" style="margin-top:10px">
            <div class="card stat"><b>${s.total_applicable_formulas ?? s.verified_formulas}</b><span>Total applicable formulas</span></div>
            <div class="card stat"><b class="ok">${s.verified_formulas}</b><span>Verified formulas</span></div>
            <div class="card stat"><b class="${s.missing_formulas ? 'bad' : ''}">${s.missing_formulas ?? 0}</b><span>Missing formula topics</span></div>
            <div class="card stat"><b class="${s.pending_verification ? 'warn' : ''}">${s.pending_verification ?? s.needs_review_formulas}</b><span>Pending verification</span></div>
            <div class="card stat"><b>${s.coverage_pct ?? 100}%</b><span>Coverage percentage</span></div>
          </div>
          ${s.incomplete_topics.length ? `<div class="bad" style="margin-bottom:8px">Unchecked topics: ${s.incomplete_topics.map(t => esc(t.name)).join(', ')}</div>` : ''}
          <details class="clean">
            <summary>Formula Coverage Matrix (Subject → Topic → Subtopic → Applicable Formulas)</summary>
            <div class="table-wrap" style="margin-top:8px">
              <table>
                <thead><tr><th>Topic</th><th>Subtopics</th><th>Applicable Formulas</th><th>Status</th></tr></thead>
                <tbody>
                  ${s.matrix.map(row => `
                    <tr>
                      <td><a href="#" onclick="APP.selectedTopicId=${row.topic_id};topicTab='formulas';navigate('subjects-topics');return false"><b>${esc(row.topic_name)}</b></a></td>
                      <td class="mu">${row.subtopics.map(esc).join(', ')}</td>
                      <td>${row.applicable_formulas.length ? row.applicable_formulas.map(f => esc(f.title)).join(' · ') : '<span class="mu">Conceptual topic – no standalone formula</span>'}</td>
                      <td><span class="pill ${row.verification_status === 'Verified' ? 'ok' : row.verification_status === 'Needs review' ? 'warn' : ''}">${esc(row.verification_status)}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      `).join('')}
    `;
    return;
  }

  const [{ formulas }, bmData] = await Promise.all([
    api('/api/formulas'),
    APP.user ? api('/api/bookmarks').catch(() => ({ bookmarks: [] })) : Promise.resolve({ bookmarks: [] })
  ]);
  const subjects = APP.syllabus?.subjects || [];
  const selSubjObj = subjects.find(s => String(s.id) === String(formSubj));
  const topicOptions = selSubjObj ? selSubjObj.units.flatMap(u => u.topics) : [];
  const bookmarkedIds = new Set((bmData.bookmarks || []).filter(b => b.entity_type === 'formula').map(b => Number(b.entity_id)));
  const studiedIds = getStudiedFormulas();
  const dueTopicIds = new Set(getAllTopicsFlat().filter(t => t.status === 'Needs Revision' || !t.formula_revised).map(t => Number(t.id)));

  const q = formSearch.trim().toLowerCase();
  const showSubjectPickerOnly = !selSubjObj && !q && !formTopic && !formCat && !formType && formScope === 'all';

  const subjCounts = {};
  for (const f of formulas) {
    subjCounts[f.subject_id] = (subjCounts[f.subject_id] || 0) + 1;
  }

  const scopedFormulas = selSubjObj ? formulas.filter(f => String(f.subject_id) === String(selSubjObj.id)) : formulas;
  const categories = [...new Set(scopedFormulas.map(f => f.category).filter(Boolean))].sort();
  const topicSubMap = Object.fromEntries(getAllTopicsFlat().map(t => [t.id, (t.subtopics || []).join(' ')]));
  const filtered = showSubjectPickerOnly ? [] : scopedFormulas.filter(f => {
    if (formTopic && String(f.topic_id) !== String(formTopic)) return false;
    if (formCat && f.category !== formCat) return false;
    if (formType && f.entry_type !== formType) return false;
    if (formScope === 'bookmarked' && !bookmarkedIds.has(Number(f.id))) return false;
    if (formScope === 'recent' && !studiedIds.includes(Number(f.id))) return false;
    if (formScope === 'revision' && !(f.topic_id && dueTopicIds.has(Number(f.topic_id)))) return false;
    if (q) {
      const hay = `${f.title} ${f.expression} ${f.explanation} ${f.subject_name} ${f.topic_name || ''} ${f.category || ''} ${topicSubMap[f.topic_id] || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (formScope === 'recent') {
    filtered.sort((a, b) => studiedIds.indexOf(Number(a.id)) - studiedIds.indexOf(Number(b.id)));
  }

  const groupedByTopic = {};
  for (const f of filtered) {
    const tKey = selSubjObj ? (f.topic_name || 'Core Subject Formulas') : `${f.subject_name} · ${f.topic_name || 'Core Formulas'}`;
    groupedByTopic[tKey] = groupedByTopic[tKey] || [];
    groupedByTopic[tKey].push(f);
  }

  $('#app').innerHTML = `
    <div class="crumbs no-print">
      <a onclick="navigate('dashboard')">Dashboard</a> ›
      ${selSubjObj
        ? `<a onclick="formSubj='';formTopic='';formCat='';renderFormulasView()">Formula Library</a> › <span>${esc(selSubjObj.name)}</span>`
        : `<span>Formula Library</span>`}
    </div>

    <div class="between no-print" style="margin-bottom:12px">
      <div>
        <h1 style="margin:0">${selSubjObj ? `${esc(selSubjObj.name)} Formulas (${filtered.length})` : 'Formula Handbook by Subject'}</h1>
        <div class="mu">${selSubjObj ? 'Concise 3-sentence GATE formulas organized by topic — switch subjects cleanly without mixing content' : `Select an individual subject section below to study its GATE formulas (${formulas.length} total verified across 11 subjects)`}</div>
      </div>
      <div class="row">
        ${selSubjObj ? `<button class="btn g sm" onclick="formSubj='';formTopic='';formCat='';renderFormulasView()">← All Subject Sections</button>` : ''}
        <div class="seg" style="margin:0">
          <button class="on" onclick="formViewMode='library';renderFormulasView()">Browse by Subject</button>
          <button onclick="formViewMode='coverage';renderFormulasView()">Coverage Dashboard</button>
        </div>
        ${selSubjObj ? `<button class="btn g sm" onclick="window.print()">🖨 PDF</button>` : ''}
        ${APP.user ? `<button class="btn sm" onclick="openAddFormulaModal()">+ Custom</button>` : ''}
      </div>
    </div>

    <div class="seg no-print">
      <button class="${formScope === 'all' ? 'on' : ''}" onclick="formScope='all';renderFormulasView()">${selSubjObj ? esc(selSubjObj.code) + ' Formulas' : 'Individual Subjects (' + subjects.length + ')'}</button>
      <button class="${formScope === 'bookmarked' ? 'on' : ''}" onclick="formScope='bookmarked';renderFormulasView()">🔖 Bookmarked (${bookmarkedIds.size})</button>
      <button class="${formScope === 'recent' ? 'on' : ''}" onclick="formScope='recent';renderFormulasView()">🕒 Recently Studied (${studiedIds.length})</button>
      <button class="${formScope === 'revision' ? 'on' : ''}" onclick="formScope='revision';renderFormulasView()">🔁 Due for Revision</button>
    </div>

    <div class="card compact no-print">
      <div class="row">
        <input id="fm-q" value="${esc(formSearch)}" placeholder="Search formulas inside ${selSubjObj ? esc(selSubjObj.name) : 'any subject'}..." oninput="formSearch=this.value;renderFormulasView()" style="flex:1;min-width:190px">
        <select onchange="formSubj=this.value;formTopic='';formCat='';renderFormulasView()">
          <option value="">Select Subject Section...</option>
          ${subjects.map(s => `<option value="${s.id}" ${String(formSubj) === String(s.id) ? 'selected' : ''}>${esc(s.name)} (${subjCounts[s.id] || 0})</option>`).join('')}
        </select>
        ${selSubjObj ? `
          <select onchange="formTopic=this.value;renderFormulasView()">
            <option value="">All ${esc(selSubjObj.code)} Topics</option>
            ${topicOptions.map(t => `<option value="${t.id}" ${String(formTopic) === String(t.id) ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
          </select>
          <select onchange="formCat=this.value;renderFormulasView()">
            <option value="">All Categories</option>
            ${categories.map(c => `<option value="${esc(c)}" ${formCat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        ` : ''}
        <select onchange="formType=this.value;renderFormulasView()">
          <option value="">All Types</option>
          <option ${formType === 'Formula' ? 'selected' : ''}>Formula</option>
          <option ${formType === 'Conceptual Rule' ? 'selected' : ''}>Conceptual Rule</option>
          <option ${formType === 'Algorithmic Property' ? 'selected' : ''}>Algorithmic Property</option>
        </select>
        ${(q || formSubj || formTopic || formCat || formType || formScope !== 'all') ? `<button class="btn g sm" onclick="formSearch='';formSubj='';formTopic='';formCat='';formType='';formScope='all';renderFormulasView()">Reset</button>` : ''}
      </div>
    </div>

    ${showSubjectPickerOnly ? `
      <div class="card-grid" style="margin-top:12px">
        ${subjects.map(s => {
          const meta = getSubjectMeta(s);
          const fCount = subjCounts[s.id] || 0;
          return `
            <div class="comp-card" onclick="formSubj='${s.id}';formTopic='';formCat='';renderFormulasView()">
              <div>
                <div class="between" style="margin-bottom:8px">
                  <div class="row" style="gap:10px">
                    <div class="subj-ico" style="width:38px;height:38px;font-size:18px">${meta.icon}</div>
                    <b>${esc(s.name)}</b>
                  </div>
                  <span class="pill ac">${fCount} Formulas</span>
                </div>
                <div class="mu">${s.total_topics} syllabus topics · Verified GATE formulas & rules</div>
              </div>
              <div style="font-size:13px;font-weight:600;color:var(--ac)">Open ${esc(s.code)} Formulas →</div>
            </div>
          `;
        }).join('')}
      </div>
    ` : `
      ${selSubjObj ? `
        <div class="lesson-toc no-print">
          ${subjects.map(s => `<button class="lesson-pill ${String(s.id) === String(selSubjObj.id) ? 'on' : ''}" onclick="formSubj='${s.id}';formTopic='';formCat='';renderFormulasView()">${esc(s.code)} (${subjCounts[s.id] || 0})</button>`).join('')}
        </div>
      ` : ''}
      ${Object.entries(groupedByTopic).map(([tName, list]) => `
        <div class="card">
          <div class="between" style="margin-bottom:4px">
            <h2 style="margin:0">${esc(tName)}</h2>
            <span class="pill">${list.length} items</span>
          </div>
          ${list.map(renderSingleFormulaCard).join('')}
        </div>
      `).join('') || '<div class="card mu">No formulas match your current filters.</div>'}
    `}
  `;
}

function openAddFormulaModal() {
  const subjects = APP.syllabus?.subjects || [];
  openModal(`
    <h3>Add Custom Formula</h3>
    <form onsubmit="submitCustomFormula(event)">
      <label class="mu">Subject<select id="nf-s" style="width:100%">${subjects.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label>
      <label class="mu">Title<input id="nf-t" required style="width:100%" placeholder="e.g. Banker's Safety Complexity"></label>
      <label class="mu">Formula Expression<input id="nf-e" required style="width:100%" placeholder="O(m · n²)"></label>
      <label class="mu">Explanation<textarea id="nf-x" rows="3" placeholder="Explain variables and applicability..."></textarea></label>
      <div class="row" style="margin-top:12px;justify-content:flex-end">
        <button type="button" class="btn g" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn">Save Formula</button>
      </div>
    </form>
  `);
}
async function submitCustomFormula(e) {
  e.preventDefault();
  await api('/api/formulas', { method: 'POST', body: { subject_id: $('#nf-s').value, title: $('#nf-t').value, expression: $('#nf-e').value, explanation: $('#nf-x').value } });
  closeModal();
  toast('Custom formula saved.');
  renderFormulasView();
}

/* 18. IMPORTANT CONCEPTS */
async function renderConceptsView() {
  const { concepts } = await api('/api/concepts');
  const subjects = APP.syllabus?.subjects || [];
  $('#app').innerHTML = `
    <div class="between" style="margin-bottom:10px">
      <h1>Important Concepts</h1>
      ${APP.user ? `<button class="btn sm" onclick="openAddConceptModal()">+ Add Concept Summary</button>` : ''}
    </div>
    ${concepts.map(c => `
      <div class="card">
        <div class="between">
          <div><h3 style="margin:0">${esc(c.title)}</h3><span class="pill ac">${esc(c.subject_name)}</span>${c.topic_name ? ` <span class="pill">${esc(c.topic_name)}</span>` : ''}</div>
          <button class="btn g sm" onclick="toggleBookmark('concept',${c.id},'${esc(c.title)}')">🔖</button>
        </div>
        <p style="margin:8px 0 0">${esc(c.summary)}</p>
      </div>
    `).join('')}
  `;
}
function openAddConceptModal() {
  const subjects = APP.syllabus?.subjects || [];
  openModal(`
    <h3>Add Important Concept</h3>
    <form onsubmit="api('/api/concepts',{method:'POST',body:{subject_id:$('#nc-s').value,title:$('#nc-t').value,summary:$('#nc-x').value}}).then(()=>{closeModal();renderConceptsView();})">
      <label class="mu">Subject<select id="nc-s" style="width:100%">${subjects.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label>
      <label class="mu">Concept Title<input id="nc-t" required style="width:100%"></label>
      <label class="mu">Key Summary<textarea id="nc-x" rows="3" required></textarea></label>
      <div class="row" style="margin-top:12px;justify-content:flex-end">
        <button type="button" class="btn g" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn">Save</button>
      </div>
    </form>
  `);
}

/* 19. DOWNLOADS & RESOURCES */
async function renderDownloadsView() {
  const { resources } = await api('/api/resources');
  $('#app').innerHTML = `
    <h1>Downloads & Resources</h1>
    <div class="card">
      <h2>Printable Revision & Backups</h2>
      <div class="row">
        <button class="btn g sm" onclick="navigate('formulas')">📐 Open Printable Formula Sheets</button>
        <button class="btn g sm" onclick="navigate('notes')">📝 Upload / Manage Study PDFs</button>
      </div>
    </div>
    <div class="card">
      <h2>Available PDFs & Documents (${resources.length})</h2>
      ${resources.length ? resources.map(r => `
        <div class="between" style="padding:8px 0;border-bottom:1px solid var(--bd)">
          <div><b>${esc(r.title)}</b> <span class="pill">${esc(r.category)}</span><div class="mu">${esc(r.file_name)} · ${(r.file_size / 1024).toFixed(1)} KB</div></div>
          <a class="btn sm" href="${esc(r.file_path)}?download=1">⬇ Download</a>
        </div>
      `).join('') : '<div class="mu">No downloadable files uploaded yet.</div>'}
    </div>
  `;
}

/* 20. SETTINGS & TOOLS HUB */
async function renderSettingsAndTools() {
  $('#app').innerHTML = `
    <h1>Settings, Bookmarks & Tools</h1>
    <div class="card">
      <h2>Quick Access to Library Tools</h2>
      <div class="row">
        <button class="btn g sm" onclick="navigate('bookmarks')">🔖 My Bookmarks</button>
        <button class="btn g sm" onclick="navigate('resources')">🌐 Resource Library</button>
        <button class="btn g sm" onclick="navigate('videos')">▶️ Video Lectures</button>
        <button class="btn g sm" onclick="navigate('concepts')">💡 Important Concepts</button>
        <button class="btn g sm" onclick="navigate('downloads')">📥 Downloads</button>
        <button class="btn g sm" onclick="navigate('solutions')">✅ Solutions Library</button>
      </div>
    </div>
    <div class="split">
      <div class="card">
        <h2>Appearance &amp; Display Size</h2>
        <div class="mu" style="margin-bottom:8px">Choose Light, Dark, or follow system preference. Default screen size is 80%.</div>
        <div class="row" style="margin-bottom:14px">
          <button class="btn g sm" onclick="localStorage.setItem('gate26_theme','light');applyTheme()">☀️ Light</button>
          <button class="btn g sm" onclick="localStorage.setItem('gate26_theme','dark');applyTheme()">🌙 Dark</button>
          <button class="btn g sm" onclick="localStorage.setItem('gate26_theme','auto');applyTheme()">🌓 System Auto</button>
        </div>
        <div class="mu" style="margin-bottom:6px">Screen Sizing (Current: <b id="settings-zoom-lbl">${typeof getScreenZoom === 'function' ? getScreenZoom() : 80}%</b>)</div>
        <div class="row">
          <button class="btn g sm" onclick="adjustScreenZoom(-10);renderSettingsAndTools()">− Decrease</button>
          <button class="btn g sm" onclick="setScreenZoom(80);renderSettingsAndTools()">80% Default</button>
          <button class="btn g sm" onclick="setScreenZoom(100);renderSettingsAndTools()">100%</button>
          <button class="btn g sm" onclick="adjustScreenZoom(10);renderSettingsAndTools()">+ Increase</button>
        </div>
      </div>

      <div class="card">
        <h2>Account & Role</h2>
        ${APP.user ? `
          <div><b>${esc(APP.user.full_name || APP.user.username)}</b> <span class="pill ac">${esc(APP.user.role)}</span></div>
          <div class="mu" style="margin-bottom:10px">${esc(APP.user.email)}</div>
          <div class="row">
            <button class="btn g sm" onclick="logoutUser()">Sign Out</button>
            ${localStorage.getItem('gate26') ? `<button class="btn sm" onclick="syncLegacyData()">Re-sync Browser gate26 Data</button>` : ''}
          </div>
        ` : `<button class="btn" onclick="showAuthModal('login')">Sign In / Register</button>`}
      </div>
    </div>
  `;
}

/* ADMIN CMS & CONTENT IMPORT DASHBOARD */
async function renderAdminCMS() {
  if (!APP.user || APP.user.role !== 'admin') {
    $('#app').innerHTML = '<div class="card"><h2 class="bad">Administrator Access Required</h2><div class="mu">Only administrator accounts can modify shared educational content and verification states.</div></div>';
    return;
  }
  const [ov, impData, subjectsRes, syllMeta] = await Promise.all([
    api('/api/admin/overview'),
    api('/api/admin/imports'),
    Promise.resolve(APP.syllabus),
    api('/api/settings/syllabus-version').catch(() => ({ syllabus_version: 'GATE 2026 Official CS Syllabus Reference', syllabus_year: '2026', target_exam_year: '2028' }))
  ]);
  const subjects = subjectsRes?.subjects || [];
  const t = impData.totals;

  $('#app').innerHTML = `
    <div class="between" style="margin-bottom:10px">
      <div>
        <h1 style="margin:0">Admin Content Import & Verification Dashboard</h1>
        <div class="mu">Unified repository import status, provenance, licence controls, syllabus config, and approval queue</div>
      </div>
      <div class="row">
        <button class="btn g sm" onclick="verifyCatalogueLinks()">🔍 Verify External Resource Links</button>
        <button class="btn" id="run-imp-btn" onclick="runAdminRepoImport()">🔄 Run / Refresh Repository Import</button>
      </div>
    </div>

    <div class="card compact" style="margin-bottom:16px">
      <div class="between">
        <div>
          <h3 style="margin:0 0 4px">Configurable Syllabus Version (GATE 2026 → GATE 2028 Ready)</h3>
          <div class="mu">Update when the official GATE 2028 syllabus is published without overwriting topic records</div>
        </div>
        <div class="row">
          <input id="adm-syl-ver" value="${esc(syllMeta.syllabus_version || '')}" style="min-width:340px" placeholder="Syllabus label">
          <input id="adm-syl-yr" value="${esc(syllMeta.syllabus_year || '2026')}" style="width:80px" title="Reference Syllabus Year">
          <input id="adm-tgt-yr" value="${esc(syllMeta.target_exam_year || '2028')}" style="width:80px" title="Target Exam Year">
          <button class="btn sm" onclick="saveSyllabusConfig()">Save Version</button>
        </div>
      </div>
    </div>

    <div class="grid">
      <div class="card stat"><b>${t.pyq_questions}</b><span>Canonical PYQs (${t.question_sources} source refs)</span></div>
      <div class="card stat"><b>${t.papers}</b><span>Question Papers (${t.unverified_papers} pending review)</span></div>
      <div class="card stat"><b>${t.study_resources}</b><span>Notes & Resource Indexes</span></div>
      <div class="card stat"><b class="${t.missing_answers ? 'warn' : 'ok'}">${t.missing_answers}</b><span>Missing Answers</span></div>
      <div class="card stat"><b class="warn">${t.missing_solutions}</b><span>Missing Solutions</span></div>
    </div>

    <div class="card">
      <h2>GitHub Repository Import Status (${impData.imports.length} repositories)</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Repository</th>
              <th>Status</th>
              <th>Papers</th>
              <th>Questions</th>
              <th>Notes / Refs</th>
              <th>Duplicates</th>
              <th>Missing Ans / Sol</th>
              <th>Failed / Unverified</th>
              <th>Licence & Restrictions</th>
            </tr>
          </thead>
          <tbody>
            ${impData.imports.map(r => `
              <tr>
                <td><a target="_blank" rel="noopener" href="${esc(r.repo_url)}"><b>${esc(r.repo_slug)}</b></a><div class="mu">${esc(r.imported_at)}</div></td>
                <td><span class="pill ${r.status === 'completed' ? 'ok' : r.status === 'skipped' ? 'warn' : r.status === 'failed' ? 'bad' : 'ac'}">${esc(r.status)}</span></td>
                <td>${r.papers_discovered}</td>
                <td>${r.questions_imported}</td>
                <td>${r.notes_imported}</td>
                <td>${r.duplicates_detected}</td>
                <td>${r.missing_answers} / ${r.missing_solutions}</td>
                <td>${r.failed_count} / ${r.unverified_count}</td>
                <td style="min-width:210px"><div><b>${esc(r.licence)}</b></div><div class="mu">${esc(r.licence_notes)}</div></td>
              </tr>
            `).join('') || '<tr><td colspan="9" class="mu">No repository imports recorded yet. Click "Run / Refresh Repository Import" above.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <div class="split">
      <div class="card">
        <h2>Upload Question Paper & Answer Key</h2>
        <form onsubmit="adminUploadPaper(event)">
          <div class="row">
            <label class="mu" style="flex:1">Year<input id="ap-y" type="number" min="1987" max="2028" value="2025" required style="width:100%"></label>
            <label class="mu" style="flex:1">Set / Session<input id="ap-set" value="Set 1" required style="width:100%"></label>
          </div>
          <label class="mu">Title<input id="ap-title" required value="GATE CS 2025 Set 1" style="width:100%"></label>
          <label class="mu">Official Source URL<input id="ap-url" type="url" placeholder="https://gate2025.iitr.ac.in/..." style="width:100%"></label>
          <label class="mu">Verification Status<select id="ap-st" style="width:100%">
            <option>Verified Official Source</option><option>Pending Verification</option><option>Independently Prepared</option><option>Unverified</option>
          </select></label>
          <label class="mu">Question Paper PDF (optional)<input id="ap-pdf" type="file" accept=".pdf" style="width:100%"></label>
          <label class="mu">Official Answer Key PDF (optional)<input id="ap-key" type="file" accept=".pdf" style="width:100%"></label>
          <button class="btn" style="margin-top:10px" type="submit">Save Question Paper</button>
        </form>
      </div>

      <div class="card">
        <h2>Add Question + Solution</h2>
        <form onsubmit="adminAddQuestion(event)">
          <div class="row">
            <label class="mu" style="flex:1">Subject<select id="aq-subj" style="width:100%">${subjects.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label>
            <label class="mu">Type<select id="aq-type"><option>MCQ</option><option>MSQ</option><option>NAT</option></select></label>
            <label class="mu">Marks<select id="aq-marks"><option>1</option><option>2</option></select></label>
          </div>
          <label class="mu">Question Stem<textarea id="aq-stem" rows="2" required></textarea></label>
          <label class="mu">Options (comma separated, leave empty for NAT)<input id="aq-opts" placeholder="Opt A, Opt B, Opt C, Opt D" style="width:100%"></label>
          <div class="row">
            <label class="mu" style="flex:1">Answer Key (0-based index for MCQ, JSON array for MSQ, number for NAT)<input id="aq-ans" required style="width:100%"></label>
            <label class="mu">Year (if PYQ)<input id="aq-yr" type="number" style="width:90px"></label>
          </div>
          <label class="mu">Step-by-step Explanation<textarea id="aq-sol" rows="2"></textarea></label>
          <button class="btn" style="margin-top:8px" type="submit">Add Question</button>
        </form>
      </div>
    </div>

    <div class="split">
      <div class="card">
        <h2>Pending Verification Queue</h2>
        ${ov.pending.papers.map(p => `<div class="between" style="padding:6px 0;border-bottom:1px solid var(--bd)"><span><b>Paper:</b> ${esc(p.title)} (${esc(p.verification_status)})</span><button class="btn sm" onclick="adminVerify('paper',${p.id},'Verified Official Source')">Verify</button></div>`).join('')}
        ${ov.pending.videos.map(v => `<div class="between" style="padding:6px 0;border-bottom:1px solid var(--bd)"><span><b>Video:</b> ${esc(v.title)}</span><button class="btn sm" onclick="adminVerify('video',${v.id},'Verified Official Source')">Verify</button></div>`).join('')}
        ${(!ov.pending.papers.length && !ov.pending.videos.length) ? '<div class="mu">No pending items.</div>' : ''}
      </div>

      <div class="card">
        <h2>Users (${ov.users.length})</h2>
        ${ov.users.map(u => `
          <div class="between" style="padding:6px 0;border-bottom:1px solid var(--bd)">
            <div><b>${esc(u.username)}</b> <span class="mu">(${esc(u.email)})</span></div>
            <select onchange="api('/api/admin/users/${u.id}/role',{method:'PATCH',body:{role:this.value}}).then(()=>toast('Role updated'))">
              <option value="student" ${u.role === 'student' ? 'selected' : ''}>student</option>
              <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>admin</option>
            </select>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <h2>Verification Audit History</h2>
      ${ov.history.map(h => `<div style="padding:5px 0;border-bottom:1px solid var(--bd);font-size:13px"><b>${esc(h.entity_type)} #${h.entity_id}</b>: ${esc(h.old_status || 'new')} → <b>${esc(h.new_status)}</b> by ${esc(h.admin_username || 'admin')} <span class="mu">(${esc(h.created_at)})</span></div>`).join('') || '<div class="mu">No history yet.</div>'}
    </div>
  `;
}

async function adminUploadPaper(e) {
  e.preventDefault();
  const fd = new FormData();
  fd.append('year', $('#ap-y').value);
  fd.append('session_set', $('#ap-set').value);
  fd.append('title', $('#ap-title').value);
  fd.append('source_url', $('#ap-url').value);
  fd.append('verification_status', $('#ap-st').value);
  if ($('#ap-pdf').files[0]) fd.append('pdf', $('#ap-pdf').files[0]);
  if ($('#ap-key').files[0]) fd.append('answer_key_pdf', $('#ap-key').files[0]);
  try {
    await api('/api/papers', { method: 'POST', body: fd });
    toast('Question paper saved.');
    renderAdminCMS();
  } catch (err) { toast(err.message); }
}

async function adminAddQuestion(e) {
  e.preventDefault();
  const qType = $('#aq-type').value;
  const optsRaw = ($('#aq-opts').value || '').trim();
  const options = optsRaw ? optsRaw.split(',').map(x => x.trim()) : [];
  let ans = $('#aq-ans').value.trim();
  if (qType === 'MSQ') ans = JSON.parse(ans);
  else ans = Number(ans);
  const yr = $('#aq-yr').value ? Number($('#aq-yr').value) : null;
  try {
    await api('/api/questions', {
      method: 'POST',
      body: {
        subject_id: Number($('#aq-subj').value),
        q_type: qType,
        marks: Number($('#aq-marks').value),
        stem: $('#aq-stem').value,
        options,
        answer_key: ans,
        is_pyq: !!yr,
        year: yr,
        verification_status: yr ? 'Verified Official Source' : 'Independently Prepared',
        solution: $('#aq-sol').value.trim() ? { steps_md: $('#aq-sol').value.trim(), why_correct: $('#aq-sol').value.trim() } : null
      }
    });
    toast('Question added to repository.');
    renderAdminCMS();
  } catch (err) { toast(err.message); }
}

async function adminVerify(entityType, entityId, newStatus) {
  await api('/api/admin/verify', { method: 'PATCH', body: { entity_type: entityType, entity_id: entityId, new_status: newStatus } });
  toast('Verification status updated.');
  renderAdminCMS();
}

async function runAdminRepoImport() {
  const btn = $('#run-imp-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Importing repositories...'; }
  try {
    await api('/api/admin/import-repos', { method: 'POST', body: {} });
    toast('Repository import & deduplication completed.');
    renderAdminCMS();
  } catch (err) {
    toast(err.message);
    if (btn) { btn.disabled = false; btn.textContent = '🔄 Run / Refresh Repository Import'; }
  }
}

async function saveSyllabusConfig() {
  try {
    await api('/api/settings/syllabus-version', {
      method: 'PATCH',
      body: {
        syllabus_version: $('#adm-syl-ver').value.trim(),
        syllabus_year: $('#adm-syl-yr').value.trim(),
        target_exam_year: $('#adm-tgt-yr').value.trim()
      }
    });
    await loadSyllabus(true);
    toast('Syllabus version updated.');
    renderAdminCMS();
  } catch (err) { toast(err.message); }
}

async function verifyCatalogueLinks() {
  try {
    toast('Checking external resource URLs...');
    const res = await api('/api/admin/resources/verify', { method: 'POST', body: {} });
    toast(`Verified ${res.checked} resource sources.`);
    renderAdminCMS();
  } catch (err) { toast(err.message); }
}
