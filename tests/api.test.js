const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const { createApp } = require('../server');

let server, db, baseUrl, tmpDir;
let studentToken = '';
let adminToken = '';

test.before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gateprep-test-'));
  const app = createApp({
    dbPath: path.join(tmpDir, 'test.db'),
    uploadsDir: path.join(tmpDir, 'uploads')
  });
  server = app.server;
  db = app.db;
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  if (db) db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

async function req(p, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  if (opts.token) headers['Authorization'] = `Bearer ${opts.token}`;
  if (opts.body && !(opts.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(baseUrl + p, {
    method: opts.method || 'GET',
    headers,
    body: opts.body && !(opts.body instanceof FormData) && typeof opts.body !== 'string'
      ? JSON.stringify(opts.body) : opts.body
  });
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, data, headers: res.headers };
}

test('1. Syllabus seeded with 10 Core CS subjects + General Aptitude and provisional label', async () => {
  const r = await req('/api/syllabus');
  assert.equal(r.status, 200);
  assert.equal(r.data.subjects.length, 11);
  assert.match(r.data.provisional_notice, /GATE 2026.*GATE 2028/i);
  assert.ok(r.data.total_topics >= 50);
});

test('2. Auth registration, login, strict email & strong password rejection, and RBAC enforcement', async () => {
  for (const badEmail of ['randomletters@', 'abc@xyz', 'a@b.c', 'user@gmal.com', 'user@mailinator.com', '123@123.123']) {
    const bad = await req('/api/auth/register', {
      method: 'POST',
      body: { username: 'baduser', email: badEmail, password: 'Password@123', full_name: 'Bad Email' }
    });
    assert.equal(bad.status, 400, `Should reject invalid email "${badEmail}"`);
  }

  for (const badPass of ['', '     ', '12345', 'abc@1']) {
    const weak = await req('/api/auth/register', {
      method: 'POST',
      body: { username: 'weakuser', email: 'weak@example.com', password: badPass, full_name: 'Weak Pass' }
    });
    assert.equal(weak.status, 400, `Should reject invalid password "${badPass}"`);
  }

  // Simple 6+ character passwords without forced symbols/digits should succeed smoothly
  const simpleReg = await req('/api/auth/register', {
    method: 'POST',
    body: { username: 'simpleuser', email: 'simple@example.com', password: 'simplepass', full_name: 'Simple Pass' }
  });
  assert.equal(simpleReg.status, 201);

  const reg = await req('/api/auth/register', {
    method: 'POST',
    body: { username: 'student1', email: 's1@example.com', password: 'Password@123', full_name: 'Student One' }
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.data.user.role, 'student');
  studentToken = reg.data.token;

  // Student cannot access admin routes
  const forbidden = await req('/api/admin/overview', { token: studentToken });
  assert.equal(forbidden.status, 403);

  // Admin login works
  const adm = await req('/api/auth/login', {
    method: 'POST',
    body: { login: 'admin', password: 'Admin@2028' }
  });
  assert.equal(adm.status, 200);
  assert.equal(adm.data.user.role, 'admin');
  adminToken = adm.data.token;

  const admOv = await req('/api/admin/overview', { token: adminToken });
  assert.equal(admOv.status, 200);
  assert.ok(admOv.data.users.length >= 2);
});

test('3. Topic progress & spaced revision schedule', async () => {
  const syl = await req('/api/syllabus', { token: studentToken });
  const firstTopicId = syl.data.subjects[0].units[0].topics[0].id;
  const upd = await req(`/api/topics/${firstTopicId}/progress`, {
    method: 'PATCH',
    token: studentToken,
    body: { status: 'Completed', is_difficult: true }
  });
  assert.equal(upd.status, 200);
  assert.equal(upd.data.status, 'Completed');

  const rev = await req('/api/revision', { token: studentToken });
  assert.equal(rev.status, 200);
  assert.deepEqual(rev.data.intervals, [1, 3, 7, 15, 30]);
  assert.ok(rev.data.difficult_topics.some(t => t.topic_id === firstTopicId));
});

test('4. Question bank, PYQ paper creation, duplicate prevention & missing solution handling', async () => {
  const paper = await req('/api/papers', {
    method: 'POST',
    token: adminToken,
    body: { year: 2024, paper_code: 'CS', session_set: 'Set 1', title: 'GATE CS 2024 Set 1', verification_status: 'Verified Official Source' }
  });
  assert.equal(paper.status, 201);

  const syl = await req('/api/syllabus');
  const osSubj = syl.data.subjects.find(s => s.code === 'OS');
  const dlTopic = osSubj.units[0].topics.find(t => t.name === 'Deadlocks');

  const qPayload = {
    paper_id: paper.data.paper.id,
    subject_id: osSubj.id,
    topic_id: dlTopic.id,
    q_type: 'MCQ',
    marks: 2,
    stem: 'Unique test question without solution yet?',
    options: ['A', 'B', 'C', 'D'],
    answer_key: 1,
    is_pyq: true,
    year: 2024,
    verification_status: 'Verified Official Source'
  };
  const q1 = await req('/api/questions', { method: 'POST', token: adminToken, body: qPayload });
  assert.equal(q1.status, 201);

  // Duplicate question prevented
  const qDup = await req('/api/questions', { method: 'POST', token: adminToken, body: qPayload });
  assert.equal(qDup.status, 409);

  // Question without solution returns solution: null cleanly
  const qDet = await req(`/api/questions/${q1.data.id}`, { token: studentToken });
  assert.equal(qDet.status, 200);
  assert.equal(qDet.data.solution, null);
});

test('5. Practice/Mock test scoring (MCQ, MSQ, NAT) & automatic Error Notebook logging', async () => {
  const qRes = await req('/api/questions', { token: studentToken });
  const mcq = qRes.data.questions.find(q => q.q_type === 'MCQ');
  const msq = qRes.data.questions.find(q => q.q_type === 'MSQ');
  const nat = qRes.data.questions.find(q => q.q_type === 'NAT');
  assert.ok(mcq && msq && nat);

  // Submit: MCQ wrong (negative -marks/3), MSQ exact right (+marks), NAT exact right (+marks)
  const wrongMcqOpt = (Number(mcq.answer_key) + 1) % mcq.options.length;
  const sub = await req('/api/tests/submit', {
    method: 'POST',
    token: studentToken,
    body: {
      mode: 'Mixed Subject Test',
      title: 'Scoring Verification Test',
      duration_sec: 120,
      answers: [
        { question_id: mcq.id, selected: wrongMcqOpt, time_spent_sec: 40 },
        { question_id: msq.id, selected: msq.answer_key, time_spent_sec: 50 },
        { question_id: nat.id, selected: nat.answer_key, time_spent_sec: 30 }
      ]
    }
  });
  assert.equal(sub.status, 201);
  assert.equal(sub.data.correct_count, 2);
  assert.equal(sub.data.wrong_count, 1);
  const expectedMarks = Math.round((msq.marks + nat.marks - mcq.marks / 3) * 100) / 100;
  assert.equal(sub.data.total_marks, expectedMarks);

  // Wrong MCQ should automatically be in error_notebook
  const errs = await req('/api/errors', { token: studentToken });
  assert.equal(errs.status, 200);
  assert.ok(errs.data.errors.some(e => e.question_id === mcq.id));
});

test('6. Smart Priority System never fabricates stats and computes Exam Importance from verified PYQs', async () => {
  // Initially insufficient data (<3 years)
  let p = await req('/api/priority', { token: studentToken });
  assert.equal(p.status, 200);
  assert.ok(p.data.topics.every(t => t.exam_importance === 'Insufficient PYQ Data'));

  // Import 3 years of verified PYQ rows for OS -> Deadlocks
  const imp = await req('/api/papers/import-pyqs', {
    method: 'POST',
    token: studentToken,
    body: {
      rows: [
        { year: 2022, subject: 'Operating Systems', topic: 'Deadlocks', marks: 2, source: 'GATE 2022' },
        { year: 2023, subject: 'Operating Systems', topic: 'Deadlocks', marks: 2, source: 'GATE 2023' },
        { year: 2024, subject: 'Operating Systems', topic: 'Deadlocks', marks: 2, source: 'GATE 2024' }
      ]
    }
  });
  assert.equal(imp.status, 200);
  assert.equal(imp.data.imported, 3);

  p = await req('/api/priority', { token: studentToken });
  const dl = p.data.topics.find(t => t.topic_name === 'Deadlocks');
  assert.equal(dl.exam_importance, 'High Exam Importance');
});

test('7. Notes, PDF upload, Global Search, Analytics, Weekly Reports & Legacy Sync', async () => {
  // Upload PDF
  const fd = new FormData();
  fd.append('title', 'Test Study PDF');
  fd.append('category', 'Short Notes');
  fd.append('file', new Blob(['%PDF-1.4\n%test'], { type: 'application/pdf' }), 'notes.pdf');
  const up = await req('/api/resources/upload', { method: 'POST', token: studentToken, body: fd });
  assert.equal(up.status, 201);
  assert.match(up.data.resource.file_path, /^\/uploads\//);

  // Download uploaded PDF
  const dl = await req(up.data.resource.file_path);
  assert.equal(dl.status, 200);

  // Global search for Deadlock
  const srch = await req('/api/search?q=Deadlock', { token: studentToken });
  assert.equal(srch.status, 200);
  assert.ok(srch.data.results.topics.length >= 1);
  assert.ok(srch.data.results.questions.length >= 1);

  // Analytics & Weekly Report
  const an = await req('/api/analytics', { token: studentToken });
  assert.equal(an.status, 200);
  assert.equal(an.data.total_questions, 3);

  const wk = await req('/api/reports/weekly', { token: studentToken });
  assert.equal(wk.status, 200);
  assert.equal(wk.data.current.questions_attempted, 3);

  // Legacy gate26 sync
  const sync = await req('/api/sync-legacy', {
    method: 'POST',
    token: studentToken,
    body: {
      hrs: { '2026-12-05': 4 },
      notes: { 'OS|0': 'Legacy process note' },
      mis: [{ s: 'OS', q: 'Legacy mistake item', r: 'Check formula', d: '2026-12-04', n: 1 }]
    }
  });
  assert.equal(sync.status, 200);
  assert.equal(sync.data.imported.notes, 1);
  assert.equal(sync.data.imported.errors, 1);
  assert.equal(sync.data.imported.sessions, 1);
});

test('8. Question Library filters, Resource Library, and Admin Content Import Dashboard', async () => {
  const qFiltered = await req('/api/questions?has_answer=1&has_solution=1&marks=2&limit=10', { token: studentToken });
  assert.equal(qFiltered.status, 200);
  assert.ok(qFiltered.data.total >= 1);
  assert.ok(qFiltered.data.questions.every(q => q.marks === 2 && q.has_solution));

  const resLib = await req('/api/resources/library', { token: studentToken });
  assert.equal(resLib.status, 200);
  assert.ok(Array.isArray(resLib.data.items));

  const impDash = await req('/api/admin/imports', { token: adminToken });
  assert.equal(impDash.status, 200);
  assert.ok(impDash.data.totals.questions >= 34);
  assert.ok(Array.isArray(impDash.data.imports));

  // Student blocked from admin import dashboard
  const impForb = await req('/api/admin/imports', { token: studentToken });
  assert.equal(impForb.status, 403);
});

test('9. Online Teacher lessons, Formula Library, interactive feedback & progress tracking', async () => {
  const syl = await req('/api/syllabus', { token: studentToken });
  const osSubj = syl.data.subjects.find(s => s.code === 'OS');
  const dlTopic = osSubj.units[0].topics.find(t => t.name === 'Deadlocks');
  assert.ok(dlTopic);

  const teach = await req(`/api/topics/${dlTopic.id}/teach`, { token: studentToken });
  assert.equal(teach.status, 200);
  assert.ok(teach.data.lesson && teach.data.lesson.lessons.length >= 2);
  assert.ok(teach.data.formulas.length >= 1);
  assert.ok(teach.data.understanding_check.length >= 1);
  // Must NOT leak answer_key before submission
  assert.equal(teach.data.understanding_check[0].answer_key, undefined);

  const checkQ = teach.data.understanding_check[0];
  // Wrong answer feedback
  const wrongSel = checkQ.q_type === 'MCQ' ? 0 : (checkQ.q_type === 'MSQ' ? [0] : 999999);
  const qFull = await req(`/api/questions/${checkQ.id}`, { token: studentToken });
  const isActuallyRight = JSON.stringify(wrongSel) === JSON.stringify(qFull.data.question.answer_key);
  const testSel = isActuallyRight && checkQ.q_type === 'MCQ' ? 1 : wrongSel;

  const fbWrong = await req(`/api/topics/${dlTopic.id}/check-answer`, {
    method: 'POST',
    token: studentToken,
    body: { question_id: checkQ.id, selected: testSel, time_spent_sec: 20 }
  });
  assert.equal(fbWrong.status, 200);
  assert.equal(fbWrong.data.is_correct, false);
  assert.ok(fbWrong.data.feedback.why_selected_incorrect);
  assert.ok(fbWrong.data.feedback.correct_concept);

  // Written-only answer feedback + pin-to-pin solution + attached solved_question on formulas
  const fbWritten = await req(`/api/topics/${dlTopic.id}/check-answer`, {
    method: 'POST',
    token: studentToken,
    body: { question_id: checkQ.id, written_answer: `Answer is ${qFull.data.question.answer_text} because Deadlock conditions hold in resource allocation`, time_spent_sec: 18 }
  });
  assert.equal(fbWritten.status, 200);
  assert.equal(fbWritten.data.written_mode, true);
  assert.ok(fbWritten.data.written_verdict && fbWritten.data.written_verdict.verdict);
  assert.ok(fbWritten.data.pin_to_pin && fbWritten.data.pin_to_pin.step_by_step);
  assert.ok(fbWritten.data.pin_to_pin.correct_answer_text);
  assert.ok(fbWritten.data.pin_to_pin.concept_applied);

  const fbReveal = await req(`/api/topics/${dlTopic.id}/check-answer`, {
    method: 'POST',
    token: studentToken,
    body: { question_id: checkQ.id, reveal: true }
  });
  assert.equal(fbReveal.status, 200);
  assert.equal(fbReveal.data.revealed, true);
  assert.ok(fbReveal.data.pin_to_pin && fbReveal.data.pin_to_pin.step_by_step);
  assert.ok(teach.data.formulas.some(f => f.solved_question && f.solved_question.stem && f.solved_question.steps_md));

  // Correct answer feedback
  const fbRight = await req(`/api/topics/${dlTopic.id}/check-answer`, {
    method: 'POST',
    token: studentToken,
    body: { question_id: checkQ.id, selected: qFull.data.question.answer_key, time_spent_sec: 15 }
  });
  assert.equal(fbRight.status, 200);
  assert.equal(fbRight.data.is_correct, true);
  assert.ok(fbRight.data.feedback.method_explanation);
  assert.ok(fbRight.data.pin_to_pin && fbRight.data.pin_to_pin.step_by_step);

  // Mark lesson completed & check next_topic
  const prog = await req(`/api/topics/${dlTopic.id}/progress`, {
    method: 'PATCH',
    token: studentToken,
    body: { status: 'Completed', lesson_completed: true, formula_revised: true, add_time_sec: 120 }
  });
  assert.equal(prog.status, 200);
  assert.equal(prog.data.lesson_completed, true);
  assert.ok(prog.data.next_topic);

  // Complete Formula Library & Coverage Matrix check
  const fRes = await req('/api/formulas', { token: studentToken });
  assert.equal(fRes.status, 200);
  assert.ok(fRes.data.formulas.length >= 45);
  assert.ok(fRes.data.formulas.every(f => f.units && f.verification_status));

  const cov = await req('/api/formulas/coverage', { token: studentToken });
  assert.equal(cov.status, 200);
  assert.equal(cov.data.subjects.length, 11);
  assert.ok(cov.data.subjects.every(s => s.topics_checked === s.total_topics && s.incomplete_topics.length === 0));
});

test('10. Algorithms beginner foundations, Paper-Question solution integration, PDF.js assets & page persistence', async () => {
  const syl = await req('/api/syllabus', { token: studentToken });
  const algSubj = syl.data.subjects.find(s => s.code === 'ALG');
  assert.ok(algSubj);
  const firstTopic = algSubj.units[0]?.topics[0];
  assert.equal(firstTopic?.name, 'Algorithm Foundations: Pseudocode, Flowcharts, Loops and Recursion');

  const teach = await req(`/api/topics/${firstTopic.id}/teach`, { token: studentToken });
  assert.equal(teach.status, 200);
  assert.ok(teach.data.lesson && teach.data.lesson.lessons.length >= 2);
  assert.ok(teach.data.formulas.length >= 1);

  const papersRes = await req('/api/papers', { token: studentToken });
  assert.equal(papersRes.status, 200);
  assert.ok(papersRes.data.papers.length >= 1);
  const pDetail = await req(`/api/papers/${papersRes.data.papers[0].id}`, { token: studentToken });
  assert.equal(pDetail.status, 200);
  assert.ok(Array.isArray(pDetail.data.questions));
  if (pDetail.data.questions.length > 0) {
    assert.ok('steps_md' in pDetail.data.questions[0]);
    assert.ok('why_correct' in pDetail.data.questions[0]);
  }

  const pdfJs = await req('/vendor/pdfjs/pdf.min.mjs');
  assert.equal(pdfJs.status, 200);
  assert.match(pdfJs.headers.get('content-type') || '', /application\/javascript/);

  const readerJs = await req('/paper_reader.js');
  assert.equal(readerJs.status, 200);
  assert.match(readerJs.headers.get('content-type') || '', /application\/javascript/);

  const prefSave = await req('/api/auth/preferences', {
    method: 'PATCH',
    token: studentToken,
    body: { preferences: { pdf_pages: { [papersRes.data.papers[0].id]: 4 } } }
  });
  assert.equal(prefSave.status, 200);
  assert.equal(prefSave.data.preferences.pdf_pages[papersRes.data.papers[0].id], 4);

  const me = await req('/api/auth/me', { token: studentToken });
  assert.equal(me.status, 200);
  assert.equal(me.data.user.preferences.pdf_pages[papersRes.data.papers[0].id], 4);
});

test('11. All-subject original mock bank, topic videos, KaTeX local bundle & difficulty report analytics', async () => {
  const syl = await req('/api/syllabus', { token: studentToken });
  assert.equal(syl.status, 200);
  assert.equal(syl.data.subjects.length, 11);
  for (const s of syl.data.subjects) {
    assert.ok(s.practice_count >= 5, `${s.name} should have >=5 original practice questions, got ${s.practice_count}`);
    assert.ok(s.video_count >= 1, `${s.name} should have >=1 video portal/lecture, got ${s.video_count}`);
    assert.ok(s.formula_count >= 1, `${s.name} should have >=1 formula, got ${s.formula_count}`);
    assert.ok(typeof s.notes_count === 'number');
  }

  const alg = syl.data.subjects.find(s => s.code === 'ALG');
  const firstTopicId = alg.units[0].topics[0].id;
  const teach = await req(`/api/topics/${firstTopicId}/teach`, { token: studentToken });
  assert.equal(teach.status, 200);
  assert.ok(Array.isArray(teach.data.videos) && teach.data.videos.length >= 1);

  const mockGen = await req('/api/tests/generate', {
    method: 'POST',
    token: studentToken,
    body: { mode: 'Subject Mock Test', subject_ids: [alg.id], exclude_pyq: true, count: 10 }
  });
  assert.equal(mockGen.status, 200);
  assert.ok(mockGen.data.questions.length >= 5);
  assert.ok(mockGen.data.questions.every(q => q.is_pyq === false && q.answer_source === 'Independently Prepared'));

  const submitRes = await req('/api/tests/submit', {
    method: 'POST',
    token: studentToken,
    body: {
      mode: 'Subject Mock Test',
      title: 'Algorithms Original Mock Test',
      duration_sec: 120,
      answers: mockGen.data.questions.slice(0, 2).map(q => ({ question_id: q.id, selected: q.q_type === 'NAT' ? 0 : 0, time_spent_sec: 30 }))
    }
  });
  assert.equal(submitRes.status, 201);
  assert.equal(submitRes.data.duration_sec, 120);
  assert.ok(submitRes.data.items[0].difficulty);

  const kxCss = await req('/vendor/katex/katex.min.css');
  assert.equal(kxCss.status, 200);
  const kxJs = await req('/vendor/katex/katex.min.js');
  assert.equal(kxJs.status, 200);
  const kxFont = await req('/vendor/katex/fonts/KaTeX_Main-Regular.woff2');
  assert.equal(kxFont.status, 200);
  assert.equal(kxFont.headers.get('content-type'), 'font/woff2');

  const studiedPref = await req('/api/auth/preferences', {
    method: 'PATCH',
    token: studentToken,
    body: { preferences: { studied_formulas: [1, 2] } }
  });
  assert.equal(studiedPref.status, 200);
  assert.deepEqual(studiedPref.data.preferences.studied_formulas, [1, 2]);
});

test('12. Subject-only isolated workspaces, GA comprehensive formulas & coverage verification matrix', async () => {
  const syl = await req('/api/syllabus', { token: studentToken });
  assert.equal(syl.status, 200);
  // Default continue_topic prioritizes Core Technical CS rather than Math/GA
  assert.ok(!['Engineering Mathematics', 'General Aptitude'].includes(syl.data.continue_topic?.subject_name));

  for (const s of syl.data.subjects) {
    const ws = await req(`/api/subjects/${s.id}/workspace`, { token: studentToken });
    assert.equal(ws.status, 200);
    assert.equal(ws.data.subject.id, s.id);
    assert.ok(ws.data.lessons.length === s.total_topics);
    // Strict subject isolation assertions
    assert.ok(ws.data.formulas.every(f => f.subject_id === s.id));
    assert.ok(ws.data.videos.every(v => v.subject_id === s.id));
    assert.ok(ws.data.practice_questions.every(q => q.topic_id === null || ws.data.subject.topics.some(t => t.id === q.topic_id)));
  }

  // General Aptitude complete syllabus & formula handbook verification
  const ga = syl.data.subjects.find(s => s.code === 'GA');
  const gaWs = await req(`/api/subjects/${ga.id}/workspace`, { token: studentToken });
  assert.ok(gaWs.data.subject.topics.length >= 12);
  assert.ok(gaWs.data.formulas.length >= 16);

  // Independent topic completion without prerequisite blocking
  const targetGaTopic = gaWs.data.subject.topics[4];
  const prog = await req(`/api/topics/${targetGaTopic.id}/progress`, {
    method: 'PATCH',
    token: studentToken,
    body: { status: 'Completed', lesson_completed: true }
  });
  assert.equal(prog.status, 200);

  // Coverage Matrix fields
  const cov = await req('/api/formulas/coverage', { token: studentToken });
  assert.equal(cov.status, 200);
  for (const s of cov.data.subjects) {
    assert.equal(typeof s.total_applicable_formulas, 'number');
    assert.equal(typeof s.verified_formulas, 'number');
    assert.equal(typeof s.missing_formulas, 'number');
    assert.equal(typeof s.pending_verification, 'number');
    assert.equal(s.coverage_pct, 100);
    assert.equal(s.missing_formulas, 0);
  }
  const gaCov = cov.data.subjects.find(s => s.code === 'GA');
  const spatialRow = gaCov.matrix.find(m => m.topic_name === 'Logical Reasoning and Spatial Aptitude');
  assert.equal(spatialRow?.verification_status, 'Verified');
  // Every topic across all subjects should now have verified formulas/conceptual rules (0 missing)
  assert.ok(gaCov.matrix.every(m => m.verification_status === 'Verified'));
});

test('13. Topic activity tracking, reading resume, practice sets table & independent quiz attempts', async () => {
  const syl = await req('/api/syllabus', { token: studentToken });
  const alg = syl.data.subjects.find(s => s.code === 'ALG');
  const pds = syl.data.subjects.find(s => s.code === 'PDS');
  const em = syl.data.subjects.find(s => s.code === 'EM');
  const algTopic = alg.units[1]?.topics[0] || alg.units[0].topics[0];
  const pdsTopic = pds.units[0].topics[0];
  const emTopic = em.units[0].topics[0];

  assert.ok(Array.isArray(algTopic.applicable_activities));
  assert.equal(pdsTopic.is_coding_topic, true);
  assert.equal(emTopic.is_coding_topic, false);

  // Reading resume + examples + video completion tracking
  const progUpd = await req(`/api/topics/${algTopic.id}/progress`, {
    method: 'PATCH',
    token: studentToken,
    body: {
      status: 'Currently Learning',
      reading_section_idx: 1,
      examples_completed: true,
      video_completed: true,
      quiz_in_progress: { topic_id: algTopic.id, set_key: `t${algTopic.id}_quiz`, answers: {}, idx: 0 }
    }
  });
  assert.equal(progUpd.status, 200);
  assert.equal(progUpd.data.reading_section_idx, 1);
  assert.equal(progUpd.data.examples_completed, true);
  assert.equal(progUpd.data.video_completed, true);
  assert.ok(progUpd.data.quiz_in_progress);

  const teach1 = await req(`/api/topics/${algTopic.id}/teach`, { token: studentToken });
  assert.equal(teach1.status, 200);
  assert.equal(teach1.data.progress.reading_section_idx, 1);
  assert.ok(Array.isArray(teach1.data.practice_sets) && teach1.data.practice_sets.length >= 1);
  assert.ok(teach1.data.quiz_meta.question_count >= 1);

  // Submit Quiz Attempt #1 and Attempt #2 independently (restart must not overwrite)
  const firstSet = teach1.data.practice_sets[0];
  const qIds = teach1.data.quiz_meta.question_ids.slice(0, 2);
  await req('/api/tests/submit', {
    method: 'POST',
    token: studentToken,
    body: {
      mode: 'Topic Quiz',
      title: `Topic Quiz: ${algTopic.name}`,
      config: { topic_id: algTopic.id, activity_type: 'quiz', set_key: teach1.data.quiz_meta.set_key },
      duration_sec: 45,
      answers: qIds.map(qid => ({ question_id: qid, selected: 0, time_spent_sec: 20 }))
    }
  });
  await req('/api/tests/submit', {
    method: 'POST',
    token: studentToken,
    body: {
      mode: 'Topic Quiz',
      title: `Topic Quiz: ${algTopic.name}`,
      config: { topic_id: algTopic.id, activity_type: 'quiz', set_key: teach1.data.quiz_meta.set_key },
      duration_sec: 60,
      answers: qIds.map(qid => ({ question_id: qid, selected: 1, time_spent_sec: 30 }))
    }
  });

  // Also submit first practice set
  await req('/api/tests/submit', {
    method: 'POST',
    token: studentToken,
    body: {
      mode: `${firstSet.q_type} Practice Set`,
      title: `${algTopic.name}: ${firstSet.title}`,
      config: { topic_id: algTopic.id, activity_type: firstSet.q_type.toLowerCase(), set_key: firstSet.set_key },
      duration_sec: 25,
      answers: firstSet.question_ids.slice(0, 1).map(qid => ({ question_id: qid, selected: 0, time_spent_sec: 25 }))
    }
  });

  const teach2 = await req(`/api/topics/${algTopic.id}/teach`, { token: studentToken });
  assert.equal(teach2.status, 200);
  assert.equal(teach2.data.quiz_attempts.length, 2);
  assert.equal(teach2.data.quiz_attempts[0].attempt_number, 1);
  assert.equal(teach2.data.quiz_attempts[1].attempt_number, 2);
  const updatedSet = teach2.data.practice_sets.find(s => s.set_key === firstSet.set_key);
  assert.ok(updatedSet.latest_score);
  assert.ok(['Completed', 'Needs Improvement'].includes(updatedSet.status));
});

test('14. Page-based subject navigation URLs, clean sidebar & subject workspace sub-resources', async () => {
  const syl = await req('/api/syllabus', { token: studentToken });
  assert.ok('last_studied_at' in syl.data.subjects[0]);

  const alg = syl.data.subjects.find(s => s.code === 'ALG');
  const ws = await req(`/api/subjects/${alg.id}/workspace`, { token: studentToken });
  assert.equal(ws.status, 200);
  assert.ok(Array.isArray(ws.data.practice_sets) && ws.data.practice_sets.length >= 1);
  assert.ok(ws.data.formula_coverage && ws.data.formula_coverage.coverage_pct === 100);
  assert.ok(Array.isArray(ws.data.papers));

  // Verify SPA routes serve index.html cleanly on direct GET
  for (const spaPath of [
    '/subjects',
    '/subjects/algorithms',
    '/subjects/algorithms/reading',
    '/subjects/algorithms/formulas',
    '/subjects/algorithms/videos',
    '/subjects/algorithms/examples',
    '/subjects/algorithms/practice',
    '/subjects/algorithms/mock-tests',
    '/subjects/algorithms/pyq',
    '/subjects/algorithms/notes',
    '/subjects/algorithms/revision',
    '/subjects/general-aptitude/formulas'
  ]) {
    const r = await req(spaPath);
    assert.equal(r.status, 200);
    assert.match(r.data, /GATEPrep 2028/);
  }

  // Verify expandable sidebar accordion functions were removed and rich Markdown/Reading UI exists
  const appJs = await req('/app.js');
  assert.equal(appJs.status, 200);
  assert.equal(appJs.data.includes('toggleSidebarSubject'), false);
  assert.ok(appJs.data.includes('parseLocationToState'));
  assert.ok(appJs.data.includes('formatRichContent'));
  assert.ok(appJs.data.includes('formatFormulaExpression'));

  const stylesRes = await req('/styles.css');
  assert.equal(stylesRes.status, 200);
  assert.ok(stylesRes.data.includes('.topic-shell-grid') && stylesRes.data.includes('.md-table') && stylesRes.data.includes('.formula-stack'));
  assert.ok(stylesRes.data.includes('max-width: none') && !stylesRes.data.includes('.lesson-intro-box b '));

  const viewsStudyRes = await req('/views_study.js');
  assert.equal(viewsStudyRes.status, 200);
  assert.ok(viewsStudyRes.data.includes('function buildFormulaThreeSentences('));
  assert.ok(viewsStudyRes.data.includes('checkWritten'));
  assert.ok(viewsStudyRes.data.includes('function renderPinToPinFeedbackHtml('));
  assert.ok(viewsStudyRes.data.includes('function renderFormulaAppliedNoteCard('));
  assert.ok(viewsStudyRes.data.includes('function extractYouTubeEmbedUrl('));
  assert.ok(viewsStudyRes.data.includes('topic-left-rail') && !viewsStudyRes.data.includes('renderReadingMaterialHtml'));
  assert.equal(viewsStudyRes.data.includes('var(--surface-1'), false);

  const viewsInsightsRes = await req('/views_insights.js');
  assert.equal(viewsInsightsRes.status, 200);
  assert.ok(viewsInsightsRes.data.includes('showSubjectPickerOnly'));
  assert.ok(viewsInsightsRes.data.includes('Formula Handbook by Subject'));

  // Verify every single subject & topic has full 4-lesson GATE reading material + YouTube playlists + formulas/rules with solved_question
  for (const subj of syl.data.subjects) {
    const sws = await req(`/api/subjects/${subj.id}/workspace`, { token: studentToken });
    assert.equal(sws.status, 200);
    assert.ok(sws.data.lessons.length === subj.total_topics, `Missing lessons in ${subj.name}`);
    assert.ok(sws.data.videos.some(v => /youtube\.com\/(playlist|watch)/.test(v.url)), `Missing YouTube playlist/video in ${subj.name}`);
    assert.ok(sws.data.formulas.every(f => f.solved_question && f.solved_question.stem && f.solved_question.steps_md), `Missing solved_question on formula in ${subj.name}`);
    for (const l of sws.data.lessons) {
      assert.ok(Array.isArray(l.lessons) && l.lessons.length >= 4, `Expected >=4 lessons in ${l.topic_name}`);
      const fullTxt = l.lessons.map(sec => `${sec.theory || ''}\n${sec.example_steps || ''}`).join('\n');
      assert.ok(fullTxt.length >= 1500, `Reading material too thin in ${l.topic_name}`);
      assert.equal(/(^|[\s(])(no wait:|Wait:\s)/.test(fullTxt), false, `Unpolished draft text in ${l.topic_name}`);
    }
  }
});

test('15. Subject-wise Reading Material Library, Resource Verification, Highlights, PDF Viewer & Honest Coverage Tracker', async () => {
  const resSpa = await req('/subjects/algorithms/resources');
  assert.equal(resSpa.status, 200);
  assert.match(resSpa.data, /GATEPrep 2028/);

  // Verify configurable syllabus version API (student forbidden from PATCH, admin allowed)
  const sylMetaGet = await req('/api/settings/syllabus-version');
  assert.equal(sylMetaGet.status, 200);
  assert.ok(sylMetaGet.data.syllabus_version.includes('GATE'));

  const forbidPatch = await req('/api/settings/syllabus-version', { method: 'PATCH', token: studentToken, body: { syllabus_version: 'hack' } });
  assert.equal(forbidPatch.status, 403);

  const admPatch = await req('/api/settings/syllabus-version', {
    method: 'PATCH',
    token: adminToken,
    body: { syllabus_version: 'GATE 2026 CS Syllabus (Configurable for GATE 2028)', target_exam_year: '2028' }
  });
  assert.equal(admPatch.status, 200);
  assert.equal(admPatch.data.target_exam_year, '2028');

  // Verify honest coverage audit across all 11 subjects & 67 topics
  const audit = await req('/api/coverage/audit');
  assert.equal(audit.status, 200);
  assert.equal(audit.data.subjects.length, 11);
  assert.equal(audit.data.totals.total_topics, 67);
  assert.equal(audit.data.totals.reading_pct, 100);
  assert.equal(audit.data.totals.formulas_pct, 100);
  assert.equal(audit.data.totals.examples_pct, 100);
  assert.equal(audit.data.totals.practice_pct, 100);
  assert.ok(audit.data.totals.pyqs_pct > 0 && audit.data.totals.pyqs_pct <= 100);

  // Verify the 6 requested resource platforms + textbook references in DB catalogue
  const libRes = await req('/api/resources/library');
  assert.equal(libRes.status, 200);
  const urls = new Set(libRes.data.items.map(i => i.original_url).filter(Boolean));
  for (const expectedUrl of [
    'https://github.com/manishtiwari2/GATE-CSE-2027-Resource-Hub',
    'https://tahagatecsehub.vercel.app/',
    'https://www.pw.live/gate/exams/gate-cse-notes',
    'https://gateoverflow.in/',
    'https://nptel.ac.in/',
    'https://gate2026.iitg.ac.in/'
  ]) {
    assert.ok(urls.has(expectedUrl), `Missing resource platform ${expectedUrl}`);
  }
  assert.ok(libRes.data.items.some(i => i.resource_category === 'Textbook Reference' && i.author_publisher));
  assert.ok(libRes.data.items.every(i => ['Verified and Accessible', 'External Resource', 'Pending Verification', 'Unavailable'].includes(i.resource_status)));

  // Verify reading highlights + resource bookmark persistence
  const syl = await req('/api/syllabus', { token: studentToken });
  const topicId = syl.data.subjects[0].units[0].topics[0].id;
  const crHl = await req('/api/highlights', {
    method: 'POST',
    token: studentToken,
    body: { topic_id: topicId, lesson_idx: 0, highlighted_text: 'Tautology is always true under every valuation.', note_text: 'Key logic check' }
  });
  assert.equal(crHl.status, 201);
  const hlId = crHl.data.highlight.id;

  const teachWithHl = await req(`/api/topics/${topicId}/teach`, { token: studentToken });
  assert.equal(teachWithHl.status, 200);
  assert.ok(teachWithHl.data.highlights.some(h => h.id === hlId));

  const resBm = await req('/api/bookmarks/toggle', {
    method: 'POST',
    token: studentToken,
    body: { entity_type: 'resource', entity_id: libRes.data.items[0].id, title: libRes.data.items[0].title }
  });
  assert.equal(resBm.status, 200);

  const delHl = await req(`/api/highlights/${hlId}`, { method: 'DELETE', token: studentToken });
  assert.equal(delHl.status, 200);

  // Verify frontend bundles expose Coverage Tracker, Built-in PDF Viewer, and no Reading Material sections
  const [studyJs, paperJs] = await Promise.all([req('/views_study.js'), req('/paper_reader.js')]);
  assert.ok(studyJs.data.includes('renderSubjectCoverageTrackerHtml'));
  assert.ok(!studyJs.data.includes('renderReadingMaterialHtml') && !studyJs.data.includes("title: 'Reading Material'"));
  assert.ok(paperJs.data.includes('openResourcePdfViewer'));
});

test('16. Reference Video 3-Part Workspace, Coding Practice Submissions, Smart Priority & Study Plan Auto-Sync', async () => {
  const syl = await req('/api/syllabus', { token: studentToken });
  const pds = syl.data.subjects.find(s => s.code === 'PDS');
  assert.ok(pds);
  const ws = await req(`/api/subjects/${pds.id}/workspace`, { token: studentToken });
  assert.equal(ws.status, 200);
  assert.ok(ws.data.subject.topics.every(t => t.priority && t.priority.exam_importance && t.priority.personal_priority));

  const codeTopic = pds.units.flatMap(u => u.topics).find(t => /C Fundamentals|Pointers/i.test(t.name));
  const teach = await req(`/api/topics/${codeTopic.id}/teach`, { token: studentToken });
  assert.equal(teach.status, 200);
  assert.ok(teach.data.priority && teach.data.priority.exam_importance);
  assert.ok(Array.isArray(teach.data.coding_challenges) && teach.data.coding_challenges.length >= 1);

  const sub = await req(`/api/topics/${codeTopic.id}/coding-submit`, {
    method: 'POST',
    token: studentToken,
    body: {
      problem_key: teach.data.coding_challenges[0].key,
      language: 'javascript',
      code_text: teach.data.coding_challenges[0].starter_code,
      passed_count: teach.data.coding_challenges[0].test_cases.length,
      total_count: teach.data.coding_challenges[0].test_cases.length,
      results: []
    }
  });
  assert.equal(sub.status, 201);
  assert.equal(sub.data.submission.status, 'Passed All Test Cases');

  // Verify completing a lesson automatically updates today's 4-hour daily study plan session
  await req(`/api/topics/${codeTopic.id}/progress`, {
    method: 'PATCH',
    token: studentToken,
    body: { status: 'Completed', lesson_completed: true, mark_revised: true, add_time_sec: 900 }
  });
  const plan = await req('/api/planner', { token: studentToken });
  const today = new Date().toISOString().slice(0, 10);
  const todaySess = plan.data.sessions.find(s => s.study_date === today);
  assert.ok(todaySess && todaySess.blocks[0] === true, 'Daily reading block should auto-check on lesson completion');

  const [studyJs, stylesCss] = await Promise.all([req('/views_study.js'), req('/styles.css')]);
  assert.ok(studyJs.data.includes('subjHomeMode') && studyJs.data.includes('openDailyTaskTarget'));
  assert.ok(studyJs.data.includes('lesson-bottom-bar') && studyJs.data.includes('handleTopicContinueAction'));
  assert.ok(studyJs.data.includes('runAndSubmitCodingChallenge') && stylesCss.data.includes('.code-editor-box'));
});

test('17. Built-in Topic & Subject Reading Material PDFs and In-App PDF Streaming (No GitHub Redirects)', async () => {
  const syl = await req('/api/syllabus', { token: studentToken });
  const dl = syl.data.subjects.find(s => s.code === 'DL');
  const firstTopic = dl.units[0].topics[0];

  const topicPdf = await fetch(`${baseUrl}/api/topics/${firstTopic.id}/pdf`);
  assert.equal(topicPdf.status, 200);
  assert.equal(topicPdf.headers.get('content-type'), 'application/pdf');
  const tBuf = Buffer.from(await topicPdf.arrayBuffer());
  assert.equal(tBuf.subarray(0, 5).toString('latin1'), '%PDF-');
  assert.ok(tBuf.toString('latin1').includes('%%EOF'));

  const subjPdf = await fetch(`${baseUrl}/api/subjects/${dl.id}/pdf`);
  assert.equal(subjPdf.status, 200);
  assert.equal(subjPdf.headers.get('content-type'), 'application/pdf');
  const sBuf = Buffer.from(await subjPdf.arrayBuffer());
  assert.equal(sBuf.subarray(0, 5).toString('latin1'), '%PDF-');
  assert.ok(sBuf.length > tBuf.length);

  const studyJs = await req('/views_study.js');
  assert.ok(studyJs.data.includes('function isResourcePdfViewable('));
  assert.ok(studyJs.data.includes('/api/study-resources/'));
  assert.ok(!studyJs.data.includes('renderReadingMaterialHtml') && !studyJs.data.includes('/api/topics/${topic.id}/pdf'));
});

test('18. Every Syllabus Topic & Subtopic Has Dedicated Topic-Specific YouTube Videos', async () => {
  const syl = await req('/api/syllabus', { token: studentToken });
  const allTopics = syl.data.subjects.flatMap(s => s.units.flatMap(u => u.topics));
  assert.equal(allTopics.length, 67);

  for (const t of allTopics) {
    const teach = await req(`/api/topics/${t.id}/teach`, { token: studentToken });
    assert.equal(teach.status, 200);
    assert.ok(teach.data.videos.length >= 2, `${t.name} should have >=2 topic-specific videos`);
    assert.ok(teach.data.videos.every(v => v.topic_id === t.id), `Videos in ${t.name} must bind strictly to topic_id=${t.id}`);
    assert.ok(teach.data.videos.every(v => v.url.includes('watch?v=') && !v.url.includes('&list=')), `Topic videos in ${t.name} must be individual single-video URLs`);
  }

  const pds = syl.data.subjects.find(s => s.code === 'PDS');
  const pdsTopics = pds.units.flatMap(u => u.topics);
  const treesTopic = pdsTopics.find(t => /AVL Trees/i.test(t.name));
  const llTopic = pdsTopics.find(t => /Linked Lists/i.test(t.name));
  const treesVids = (await req(`/api/topics/${treesTopic.id}/teach`, { token: studentToken })).data.videos;
  const llVids = (await req(`/api/topics/${llTopic.id}/teach`, { token: studentToken })).data.videos;
  assert.ok(treesVids.some(v => /AVL/i.test(v.title)) && treesVids.some(v => /Binary Tree/i.test(v.title)) && treesVids.some(v => /Binary Search Tree/i.test(v.title)));
  assert.ok(treesVids.every(v => v.subtopic_label), 'Subtopic labels must be populated on topic videos');
  assert.ok(llVids.some(v => /Linked List/i.test(v.title)) && llVids.some(v => /Stack/i.test(v.title)) && llVids.some(v => /Circular Queue/i.test(v.title)));
  const overlap = treesVids.filter(v => llVids.some(lv => lv.url === v.url));
  assert.equal(overlap.length, 0, 'Sibling topics in PDS must not dump the same shared videos');

  const studyJs = await req('/views_study.js');
  assert.ok(studyJs.data.includes('topicVideoSubfilter') && studyJs.data.includes('getVideoSubtopicLabel'));
});
