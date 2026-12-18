const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { URL } = require('node:url');

const { openDatabase } = require('./db');
const { seedDatabase } = require('./seed');
const { runFullImport } = require('./importer');
const {
  hashPassword,
  verifyPassword,
  createSession,
  getTokenFromReq,
  getSessionUser,
  setAuthCookie,
  clearAuthCookie,
  validateRegistrationPayload
} = require('./auth');
const {
  getMongoConfig,
  getMongoDb,
  mongoRegisterUser,
  mongoLoginUser,
  mongoDemoLogin,
  mongoGetSessionUser,
  mongoLogout,
  mongoUpdatePreferences
} = require('./mongo_auth');
const {
  hydrateUserWorkspaceFromMongo,
  flushUserWorkspaceToMongo,
  saveUploadedFileToMongo,
  restoreUploadedFileFromMongo,
  deleteUploadedFileFromMongo,
  syncCurriculumSnapshotToMongo
} = require('./mongo_store');
const { parseMultipart } = require('./multipart');
const { buildReadingMaterialPdfBuffer } = require('./pdf_gen');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

const MAX_JSON_BYTES = 2 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readBodyBuffer(req, maxBytes) {
  if (req.rawBody !== undefined) {
    const raw = Buffer.isBuffer(req.rawBody) ? req.rawBody : Buffer.from(String(req.rawBody));
    if (raw.length > maxBytes) {
      return Promise.reject(Object.assign(new Error('Payload too large'), { status: 413 }));
    }
    return Promise.resolve(raw);
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJson(req) {
  if (req.body !== undefined) {
    if (Buffer.isBuffer(req.body)) {
      if (!req.body.length) return {};
      try { return JSON.parse(req.body.toString('utf8')); } catch { throw Object.assign(new Error('Invalid JSON payload'), { status: 400 }); }
    }
    if (typeof req.body === 'string') {
      if (!req.body) return {};
      try { return JSON.parse(req.body); } catch { throw Object.assign(new Error('Invalid JSON payload'), { status: 400 }); }
    }
    if (typeof req.body === 'object' && req.body !== null) return req.body;
  }
  const buf = await readBodyBuffer(req, MAX_JSON_BYTES);
  if (!buf.length) return {};
  try {
    return JSON.parse(buf.toString('utf8'));
  } catch {
    throw Object.assign(new Error('Invalid JSON payload'), { status: 400 });
  }
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function addDaysStr(dateStr, days) {
  const dt = new Date(`${dateStr}T00:00:00`);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function safeJsonParse(str, fallback) {
  try { return JSON.parse(str); } catch { return fallback; }
}

function getCodingChallengesForTopic(topicName, subjectCode) {
  const name = String(topicName || '');
  const list = [];
  if (/C Fundamentals|Control Flow|Functions/i.test(name)) {
    list.push({
      key: 'c_recursion_static',
      title: 'Trace & Compute Recursive Function Return Value',
      prompt: 'Implement solve(n) matching the classic GATE C static-variable recurrence: if n <= 1 return 1; else return solve(n - 1) + n.',
      sample_input: 'n = 5',
      sample_output: '15',
      starter_code: 'function solve(n) {\n  // Write iterative or recursive solution for f(n)\n  if (n <= 1) return 1;\n  return solve(n - 1) + n;\n}',
      test_cases: [
        { input: [1], expected: '1', label: 'Base case n=1' },
        { input: [4], expected: '10', label: 'f(4) = 1+2+3+4' },
        { input: [5], expected: '15', label: 'f(5) = 15' }
      ]
    });
  } else if (/Pointers|Arrays|Strings/i.test(name)) {
    list.push({
      key: 'array_reverse_k',
      title: 'In-Place Array Prefix Reversal Trace',
      prompt: 'Implement solve(arr, k) that returns the array after reversing its first k elements (1-indexed count), simulating pointer swaps.',
      sample_input: 'arr = [10, 20, 30, 40, 50], k = 3',
      sample_output: '[30, 20, 10, 40, 50]',
      starter_code: 'function solve(arr, k) {\n  const a = [...arr];\n  let l = 0, r = Math.min(k, a.length) - 1;\n  while (l < r) { [a[l], a[r]] = [a[r], a[l]]; l++; r--; }\n  return JSON.stringify(a);\n}',
      test_cases: [
        { input: [[10, 20, 30, 40, 50], 3], expected: '[30,20,10,40,50]', label: 'Reverse first 3' },
        { input: [[1, 2, 3], 1], expected: '[1,2,3]', label: 'k=1 unchanged' }
      ]
    });
  } else if (/Linked Lists|Stacks|Queues/i.test(name)) {
    list.push({
      key: 'balanced_parens',
      title: 'Balanced Brackets Stack Validator',
      prompt: 'Implement solve(str) returning true if brackets (), [], {} are balanced using a stack, else false.',
      sample_input: '"({[]})"',
      sample_output: 'true',
      starter_code: 'function solve(str) {\n  const st = [], map = { ")": "(", "]": "[", "}": "{" };\n  for (const ch of str) {\n    if ("([{".includes(ch)) st.push(ch);\n    else if (map[ch] && st.pop() !== map[ch]) return "false";\n  }\n  return String(st.length === 0);\n}',
      test_cases: [
        { input: ['({[]})'], expected: 'true', label: 'Balanced nested' },
        { input: ['([)]'], expected: 'false', label: 'Mismatched order' },
        { input: ['(('], expected: 'false', label: 'Unclosed stack' }
      ]
    });
  } else if (/Trees|Heaps|Graphs/i.test(name)) {
    list.push({
      key: 'bst_inorder_kth',
      title: 'BST Level / Heap Parent-Child Index Helper',
      prompt: 'In a 0-indexed max-heap array arr, implement solve(arr) returning the sum of all leaf nodes (indices >= floor(n/2)).',
      sample_input: 'arr = [50, 30, 40, 10, 20, 15]',
      sample_output: '45',
      starter_code: 'function solve(arr) {\n  const start = Math.floor(arr.length / 2);\n  let sum = 0;\n  for (let i = start; i < arr.length; i++) sum += arr[i];\n  return String(sum);\n}',
      test_cases: [
        { input: [[50, 30, 40, 10, 20, 15]], expected: '45', label: 'Leaves 10+20+15 = 45' },
        { input: [[9]], expected: '9', label: 'Single root leaf' }
      ]
    });
  } else if (subjectCode === 'PDS' || /Algorithm Foundations|Searching and Sorting/i.test(name)) {
    list.push({
      key: 'binary_search_idx',
      title: 'Binary Search First Occurrence Index',
      prompt: 'Implement solve(sortedArr, target) returning the index of target (or -1 if absent) in O(log n) steps.',
      sample_input: 'sortedArr = [2, 5, 8, 12, 16, 23], target = 16',
      sample_output: '4',
      starter_code: 'function solve(arr, target) {\n  let l = 0, r = arr.length - 1;\n  while (l <= r) {\n    const mid = (l + r) >> 1;\n    if (arr[mid] === target) return String(mid);\n    if (arr[mid] < target) l = mid + 1; else r = mid - 1;\n  }\n  return "-1";\n}',
      test_cases: [
        { input: [[2, 5, 8, 12, 16, 23], 16], expected: '4', label: 'Found at index 4' },
        { input: [[2, 5, 8, 12], 7], expected: '-1', label: 'Not found returns -1' }
      ]
    });
  }
  return list;
}

function computePriorityMapForUser(db, user) {
  const topics = db.prepare('SELECT id, subject_id, name FROM topics ORDER BY order_idx, id').all();
  const pyqRows = db.prepare('SELECT subject_id, topic_id, year, marks FROM pyq_topic_mappings').all();
  const distinctYears = [...new Set(pyqRows.map(r => r.year))].sort();
  const yearCount = distinctYears.length;
  const progMap = user ? Object.fromEntries(db.prepare('SELECT * FROM topic_progress WHERE user_id = ?').all(user.id).map(r => [r.topic_id, r])) : {};
  const revMap = user ? Object.fromEntries(db.prepare('SELECT * FROM revision_schedules WHERE user_id = ?').all(user.id).map(r => [r.topic_id, r])) : {};
  const errCounts = {};
  const ansByTopic = {};
  if (user) {
    db.prepare('SELECT topic_id, SUM(wrong_count) AS w FROM error_notebook WHERE user_id = ? AND topic_id IS NOT NULL GROUP BY topic_id')
      .all(user.id).forEach(r => { errCounts[r.topic_id] = r.w; });
    db.prepare('SELECT ua.is_correct, ua.time_spent_sec, q.topic_id FROM user_answers ua JOIN questions q ON q.id = ua.question_id WHERE ua.user_id = ? AND q.topic_id IS NOT NULL ORDER BY ua.created_at ASC')
      .all(user.id).forEach(a => { ansByTopic[a.topic_id] = ansByTopic[a.topic_id] || []; ansByTopic[a.topic_id].push(a); });
  }
  const IMP_WEIGHT = { 'High Exam Importance': 3, 'Medium Exam Importance': 2, 'Low Exam Importance': 1, 'Insufficient PYQ Data': 2 };
  const PERS_WEIGHT = { 'Needs Immediate Attention': 4, 'Needs Practice': 3, 'Not Started': 3, 'Improving': 1.5, 'Strong Topic': 0.5 };
  const today = todayStr();
  const map = {};
  for (const t of topics) {
    const sPyqs = pyqRows.filter(r => r.subject_id === t.subject_id);
    const sYears = new Set(sPyqs.map(r => r.year));
    const tPyqs = sPyqs.filter(r => r.topic_id === t.id);
    const pyqMarks = tPyqs.reduce((a, r) => a + r.marks, 0);
    let examImportance = 'Insufficient PYQ Data';
    if (yearCount >= 3 && sYears.size >= 3) {
      const avgMarks = pyqMarks / yearCount;
      examImportance = avgMarks >= 2 ? 'High Exam Importance' : avgMarks >= 1 ? 'Medium Exam Importance' : 'Low Exam Importance';
    }
    const pr = progMap[t.id];
    const rv = revMap[t.id];
    const tAns = ansByTopic[t.id] || [];
    const attempted = tAns.length;
    const accuracy = attempted ? tAns.filter(x => x.is_correct).length / attempted : 0;
    const repeatedErrors = errCounts[t.id] || 0;
    const studied = pr && pr.status !== 'Not Started';
    const isDifficult = !!(pr && pr.is_difficult);
    let personalPriority = 'Not Started';
    let reason = user ? 'Not studied yet and no questions attempted.' : 'Sign in to track personal accuracy and study priority.';
    if (user) {
      if (!studied && attempted === 0) {
        personalPriority = 'Not Started';
      } else if (attempted < 3) {
        personalPriority = 'Needs Practice';
        reason = `Studied, with ${attempted} practice question(s) logged.`;
      } else if (accuracy < 0.5 || repeatedErrors >= 3) {
        personalPriority = 'Needs Immediate Attention';
        reason = `${Math.round(accuracy * 100)}% accuracy across ${attempted} questions${repeatedErrors ? ` (${repeatedErrors} mistakes logged)` : ''}.`;
      } else if (accuracy < 0.8) {
        personalPriority = 'Needs Practice';
        reason = `${Math.round(accuracy * 100)}% accuracy across ${attempted} questions.`;
      } else {
        personalPriority = isDifficult ? 'Improving' : 'Strong Topic';
        reason = `${Math.round(accuracy * 100)}% accuracy across ${attempted} questions.`;
      }
    }
    const needsRevision = !!(rv && rv.next_due_at <= today) || (pr && pr.status === 'Needs Revision');
    const score = IMP_WEIGHT[examImportance] * PERS_WEIGHT[personalPriority] + (isDifficult ? 1 : 0) + (needsRevision ? 0.8 : 0);
    map[t.id] = {
      exam_importance: examImportance,
      pyq_questions: tPyqs.length,
      pyq_marks: pyqMarks,
      personal_priority: personalPriority,
      priority_reason: reason,
      needs_revision: needsRevision,
      priority_score: Number(score.toFixed(2))
    };
  }
  return map;
}

function getSyllabusMeta(db) {
  const rows = db.prepare("SELECT key, value, updated_at FROM app_settings WHERE key IN ('syllabus_version','syllabus_year','target_exam_year')").all();
  const map = {};
  rows.forEach(r => { map[r.key] = r.value; });
  return {
    syllabus_version: map.syllabus_version || 'GATE 2026 Official CS Syllabus Reference (Configurable for GATE 2028)',
    syllabus_year: map.syllabus_year || '2026',
    target_exam_year: map.target_exam_year || '2028',
    updated_at: rows.map(r => r.updated_at).sort().pop() || ''
  };
}

function computeSubjectCoverage(db, subjectId) {
  const topics = db.prepare('SELECT id, name FROM topics WHERE subject_id = ? ORDER BY order_idx, id').all(subjectId);
  const total = topics.length;
  const missing = { reading: [], examples: [], formulas: [], pyqs: [], practice: [], diagrams: [] };
  let reading = 0, examples = 0, formulas = 0, pyqs = 0, practice = 0, diagrams = 0;

  for (const t of topics) {
    const tl = db.prepare('SELECT lessons_json FROM topic_lessons WHERE topic_id = ?').get(t.id);
    const secs = tl ? safeJsonParse(tl.lessons_json, []) : [];
    const totalTheory = secs.reduce((a, s) => a + (s.theory || '').length, 0);
    const hasReading = secs.length >= 2 && totalTheory >= 400;
    const hasDiag = secs.some(s => s.diagram_svg && s.diagram_svg.length > 20);
    const fCnt = db.prepare('SELECT COUNT(*) AS c FROM formulas WHERE topic_id = ? AND is_custom = 0').get(t.id).c;
    const exCnt = db.prepare("SELECT COUNT(*) AS c FROM questions q JOIN solutions sol ON sol.question_id = q.id WHERE q.topic_id = ? AND q.is_approved = 1 AND (sol.steps_md != '' OR sol.why_correct != '')").get(t.id).c;
    const pyqCnt = db.prepare('SELECT COUNT(*) AS c FROM questions WHERE topic_id = ? AND is_approved = 1 AND is_pyq = 1').get(t.id).c;
    const pracCnt = db.prepare('SELECT COUNT(*) AS c FROM questions WHERE topic_id = ? AND is_approved = 1 AND is_pyq = 0').get(t.id).c;

    if (hasReading) reading++; else missing.reading.push({ id: t.id, name: t.name });
    if (hasDiag) diagrams++; else missing.diagrams.push({ id: t.id, name: t.name });
    if (fCnt > 0) formulas++; else missing.formulas.push({ id: t.id, name: t.name });
    if (exCnt > 0) examples++; else missing.examples.push({ id: t.id, name: t.name });
    if (pyqCnt > 0) pyqs++; else missing.pyqs.push({ id: t.id, name: t.name });
    if (pracCnt > 0) practice++; else missing.practice.push({ id: t.id, name: t.name });
  }

  const p = n => (total ? Math.round((n / total) * 100) : 0);
  const coreSum = reading + examples + formulas + pyqs + practice;
  return {
    total_topics: total,
    topics_with_reading: reading,
    topics_with_examples: examples,
    topics_with_formulas: formulas,
    topics_with_pyqs: pyqs,
    topics_with_practice: practice,
    topics_with_diagrams: diagrams,
    reading_pct: p(reading),
    examples_pct: p(examples),
    formulas_pct: p(formulas),
    pyqs_pct: p(pyqs),
    practice_pct: p(practice),
    diagrams_pct: p(diagrams),
    overall_pct: total ? Math.round((coreSum / (total * 5)) * 100) : 0,
    topics_missing_any_count: new Set([
      ...missing.reading.map(x => x.id),
      ...missing.examples.map(x => x.id),
      ...missing.formulas.map(x => x.id),
      ...missing.pyqs.map(x => x.id),
      ...missing.practice.map(x => x.id)
    ]).size,
    missing_topics: missing,
    note: 'Coverage counts verified built-in lessons, formulas, solved examples, PYQs, and practice questions only (external links never mark a topic covered).'
  };
}

function attachFormulaSolvedQuestions(db, formulas, subjectId) {
  if (!formulas.length) return formulas;
  const rows = db.prepare(`
    SELECT q.id, q.topic_id, q.stem, q.q_type, q.marks, q.options_json, q.answer_key_json,
      q.is_pyq, q.year, sol.steps_md, sol.why_correct, sol.shortcut_method
    FROM questions q
    JOIN solutions sol ON sol.question_id = q.id
    WHERE q.subject_id = ? AND q.is_approved = 1 AND q.answer_status != 'missing'
      AND (sol.steps_md != '' OR sol.why_correct != '')
    ORDER BY q.is_pyq ASC, q.difficulty ASC, q.id ASC
  `).all(subjectId);

  const byTopic = {};
  for (const r of rows) {
    byTopic[r.topic_id || 0] = byTopic[r.topic_id || 0] || [];
    byTopic[r.topic_id || 0].push(r);
  }
  const usedTopicIdx = {};
  return formulas.map(f => {
    const pool = (f.topic_id && byTopic[f.topic_id]?.length) ? byTopic[f.topic_id] : rows;
    if (!pool.length) return { ...f, solved_question: null };
    const words = `${f.title} ${f.category}`.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4);
    const tid = f.topic_id || 0;
    const startIdx = usedTopicIdx[tid] || 0;
    let best = pool[startIdx % pool.length];
    let bestScore = -1;
    pool.forEach((cand, idx) => {
      const hay = `${cand.stem} ${cand.steps_md}`.toLowerCase();
      let score = words.reduce((acc, w) => acc + (hay.includes(w) ? 2 : 0), 0);
      if (idx === startIdx % pool.length) score += 0.5;
      if (score > bestScore) { bestScore = score; best = cand; }
    });
    usedTopicIdx[tid] = startIdx + 1;
    const opts = safeJsonParse(best.options_json, []);
    const ans = safeJsonParse(best.answer_key_json, null);
    let ansText = String(ans ?? '');
    if (best.q_type === 'MCQ' && opts[Number(ans)] !== undefined) {
      ansText = `Option ${String.fromCharCode(65 + Number(ans))}: ${opts[Number(ans)]}`;
    } else if (best.q_type === 'MSQ' && Array.isArray(ans)) {
      ansText = ans.map(i => `${String.fromCharCode(65 + Number(i))} (${opts[Number(i)] ?? i})`).join(', ');
    }
    return {
      ...f,
      solved_question: {
        id: best.id,
        stem: best.stem,
        q_type: best.q_type,
        marks: best.marks,
        is_pyq: !!best.is_pyq,
        year: best.year,
        answer_text: ansText,
        steps_md: best.steps_md || best.why_correct,
        shortcut_method: best.shortcut_method || ''
      }
    };
  });
}

function resolveWritableUploadsDir(customDir) {
  if (customDir) return customDir;
  if (process.env.UPLOADS_DIR) return process.env.UPLOADS_DIR;
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NOW_REGION) {
    return path.join(os.tmpdir(), 'gateprep-2028', 'uploads');
  }
  const localDir = path.join(__dirname, 'uploads');
  try {
    fs.mkdirSync(localDir, { recursive: true });
    fs.accessSync(localDir, fs.constants.W_OK);
    return localDir;
  } catch {
    return path.join(os.tmpdir(), 'gateprep-2028', 'uploads');
  }
}

function createApp(options = {}) {
  const db = openDatabase(options.dbPath);
  seedDatabase(db);
  const mongoConfig = getMongoConfig(options);

  const candidatePublic = options.publicDir || path.join(__dirname, 'public');
  const publicDir = fs.existsSync(candidatePublic) ? candidatePublic : path.join(process.cwd(), 'public');
  const uploadsDir = resolveWritableUploadsDir(options.uploadsDir);
  fs.mkdirSync(uploadsDir, { recursive: true });

  function getReqUser(req) {
    return req._resolvedUser !== undefined ? req._resolvedUser : getSessionUser(db, req);
  }

  function requireUser(req, res) {
    const user = getReqUser(req);
    if (!user) {
      sendJson(res, 401, { error: 'Authentication required. Please sign in.' });
      return null;
    }
    return user;
  }

  function requireAdmin(req, res) {
    const user = requireUser(req, res);
    if (!user) return null;
    if (user.role !== 'admin') {
      sendJson(res, 403, { error: 'Administrator access required.' });
      return null;
    }
    return user;
  }

  function servePdfStreamWithRange(req, res, filePath, forceDownloadName = null) {
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      return sendJson(res, 404, { error: 'PDF file not found' });
    }
    const stat = fs.statSync(filePath);
    const total = stat.size;
    const baseHeaders = {
      'Content-Type': 'application/pdf',
      'Accept-Ranges': 'bytes'
    };
    if (forceDownloadName) {
      baseHeaders['Content-Disposition'] = `attachment; filename="${path.basename(forceDownloadName).replace(/"/g, '')}"`;
    }
    const range = req.headers.range;
    if (range && /^bytes=(\d+)-(\d*)$/.test(range)) {
      const m = /^bytes=(\d+)-(\d*)$/.exec(range);
      const start = Number(m[1]);
      const end = m[2] ? Math.min(total - 1, Number(m[2])) : total - 1;
      if (start >= total || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${total}` });
        return res.end();
      }
      res.writeHead(206, {
        ...baseHeaders,
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Content-Length': (end - start) + 1
      });
      return fs.createReadStream(filePath, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...baseHeaders, 'Content-Length': total });
    return fs.createReadStream(filePath).pipe(res);
  }

  function sendPdfBuffer(req, res, pdfBuf, fileName, forceDownload = false) {
    const total = pdfBuf.length;
    const headers = {
      'Content-Type': 'application/pdf',
      'Accept-Ranges': 'bytes',
      'Content-Length': total
    };
    if (forceDownload && fileName) {
      headers['Content-Disposition'] = `attachment; filename="${path.basename(fileName).replace(/"/g, '')}"`;
    } else if (fileName) {
      headers['Content-Disposition'] = `inline; filename="${path.basename(fileName).replace(/"/g, '')}"`;
    }
    res.writeHead(200, headers);
    res.end(pdfBuf);
  }

  function serveStatic(res, filePath, forceDownloadName = null) {
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      sendJson(res, 404, { error: 'File not found' });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = { 'Content-Type': mime };
    if (['.html', '.js', '.css'].includes(ext)) {
      headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    }
    if (forceDownloadName) {
      headers['Content-Disposition'] = `attachment; filename="${path.basename(forceDownloadName).replace(/"/g, '')}"`;
    }
    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  }

  const requestHandler = async (req, res) => {
    try {
      const hostBase = `http://${req.headers.host || 'localhost'}`;
      const rawInitUrl = (req.originalUrl && !req.originalUrl.startsWith('/api/index.js'))
        ? req.originalUrl
        : (req.url || '/');
      let urlObj = new URL(rawInitUrl, hostBase);
      if (urlObj.searchParams.has('__vercel_path')) {
        const origSeg = urlObj.searchParams.get('__vercel_path') || '';
        urlObj.searchParams.delete('__vercel_path');
        const cleanPath = '/' + origSeg.replace(/^\/+/, '');
        const cleanSearch = urlObj.searchParams.toString();
        urlObj = new URL(cleanPath + (cleanSearch ? `?${cleanSearch}` : ''), hostBase);
      } else if (urlObj.pathname === '/api/index.js') {
        const hdrPath = req.headers['x-invoke-path'] || req.headers['x-vercel-original-path'] || req.headers['x-matched-path'];
        if (hdrPath && typeof hdrPath === 'string' && !hdrPath.startsWith('/api/index.js')) {
          urlObj = new URL((hdrPath.startsWith('/') ? hdrPath : '/' + hdrPath) + urlObj.search, hostBase);
        }
      }
      const pathname = decodeURIComponent(urlObj.pathname);
      const method = req.method.toUpperCase();

      if (pathname.startsWith('/api/') && !['/api/auth/login', '/api/auth/register', '/api/auth/demo', '/api/auth/status'].includes(pathname)) {
        let resolvedUser = null;
        if (mongoConfig) {
          syncCurriculumSnapshotToMongo(mongoConfig, db).catch(() => {});
          try {
            resolvedUser = await mongoGetSessionUser(mongoConfig, db, req);
            if (resolvedUser) {
              await hydrateUserWorkspaceFromMongo(mongoConfig, db, resolvedUser);
            }
          } catch {
            resolvedUser = null;
          }
        }
        if (!resolvedUser) {
          resolvedUser = getSessionUser(db, req);
        }
        req._resolvedUser = resolvedUser;

        // Flush any user-activity mutations (notes, test attempts, progress, bookmarks, etc.) directly to MongoDB JSON before completing HTTP response
        if (mongoConfig && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && pathname !== '/api/auth/logout') {
          const origEnd = res.end.bind(res);
          let ended = false;
          res.end = function (chunk, encoding, cb) {
            if (ended) return res;
            ended = true;
            const finish = () => origEnd(chunk, encoding, cb);
            const u = getReqUser(req);
            if (u && res.statusCode < 400) {
              flushUserWorkspaceToMongo(mongoConfig, db, u).then(finish, finish);
            } else {
              finish();
            }
            return res;
          };
        }
      }

      // Serve uploaded files safely (with on-demand official GATE paper caching if not yet downloaded locally)
      if (pathname.startsWith('/uploads/') && method === 'GET') {
        const rel = pathname.slice('/uploads/'.length);
        const target = path.resolve(uploadsDir, rel);
        if (!target.startsWith(path.resolve(uploadsDir))) {
          return sendJson(res, 403, { error: 'Forbidden path' });
        }
        const dl = urlObj.searchParams.get('download') === '1' ? path.basename(target) : null;
        if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
          const normRel = rel.replace(/\\/g, '/');
          let restoredFromMongo = false;
          if (mongoConfig) {
            try {
              restoredFromMongo = await restoreUploadedFileFromMongo(mongoConfig, '/uploads/' + normRel, target);
            } catch {}
          }
          const paperFileMatch = !restoredFromMongo ? /^papers\/(\d{4}_CS\d?\.pdf)$/i.exec(normRel) : null;
          if (paperFileMatch) {
            const pdfFile = paperFileMatch[1];
            const rawUrl = `https://raw.githubusercontent.com/Vikram2005-byte/gate-cs-previous-year-papers/main/${pdfFile}`;
            try {
              const r = await fetch(rawUrl);
              if (r.ok) {
                const buf = Buffer.from(await r.arrayBuffer());
                if (buf.length > 100 && buf.slice(0, 5).toString('utf8') === '%PDF-') {
                  fs.mkdirSync(path.dirname(target), { recursive: true });
                  fs.writeFileSync(target, buf);
                }
              }
            } catch {}
          }
        }
        if (target.toLowerCase().endsWith('.pdf') && !dl && fs.existsSync(target) && !fs.statSync(target).isDirectory()) {
          return servePdfStreamWithRange(req, res, target, null);
        }
        return serveStatic(res, target, dl);
      }

      // Serve static frontend files
      if (!pathname.startsWith('/api/')) {
        if (pathname === '/' || pathname === '/index.html') {
          return serveStatic(res, path.join(publicDir, 'index.html'));
        }
        const target = path.resolve(publicDir, pathname.replace(/^\/+/, ''));
        if (!target.startsWith(path.resolve(publicDir))) {
          return sendJson(res, 403, { error: 'Forbidden' });
        }
        if (fs.existsSync(target) && !fs.statSync(target).isDirectory()) {
          return serveStatic(res, target);
        }
        return serveStatic(res, path.join(publicDir, 'index.html'));
      }

      // ================= AUTH ROUTES =================
      if (pathname === '/api/auth/register' && method === 'POST') {
        const body = await readJson(req);
        const validation = await validateRegistrationPayload(body, {
          allowExampleDomain: Boolean(options.dbPath),
          checkDnsMx: !options.dbPath
        });
        if (!validation.ok) {
          return sendJson(res, 400, { error: validation.error });
        }
        const { username, email, password, fullName } = validation;

        if (mongoConfig) {
          const out = await mongoRegisterUser(mongoConfig, db, { username, email, password, fullName });
          setAuthCookie(res, out.token);
          return sendJson(res, 201, { user: out.user, token: out.token, auth_backend: 'mongodb' });
        }

        const exists = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
        if (exists) {
          return sendJson(res, 409, { error: 'Username or email is already registered.' });
        }

        const resUser = db.prepare(`
          INSERT INTO users (username, email, password_hash, role, full_name)
          VALUES (?, ?, ?, 'student', ?)
        `).run(username, email, hashPassword(password), fullName);
        const userId = Number(resUser.lastInsertRowid);
        db.prepare('INSERT OR IGNORE INTO study_plans (user_id) VALUES (?)').run(userId);
        const sess = createSession(db, userId);
        setAuthCookie(res, sess.token);
        const user = db.prepare('SELECT id, username, email, role, full_name, preferences_json, created_at FROM users WHERE id = ?').get(userId);
        return sendJson(res, 201, { user: { ...user, preferences: safeJsonParse(user.preferences_json, {}) }, token: sess.token, auth_backend: 'sqlite' });
      }

      if (pathname === '/api/auth/login' && method === 'POST') {
        const body = await readJson(req);
        const login = String(body.login || body.username || body.email || '').trim();
        const password = String(body.password || '');
        if (!login || !password) {
          return sendJson(res, 400, { error: 'Username/email and password are required.' });
        }
        if (mongoConfig) {
          const out = await mongoLoginUser(mongoConfig, db, { login, password });
          setAuthCookie(res, out.token);
          return sendJson(res, 200, { token: out.token, user: out.user, auth_backend: 'mongodb' });
        }
        const user = db.prepare('SELECT * FROM users WHERE username = ? OR email = ?').get(login, login.toLowerCase());
        if (!user) {
          const msg = process.env.VERCEL
            ? 'Account not found on this temporary serverless instance (Vercel /tmp storage resets when idle). Please click "Register" to create a workspace or use "Continue as Demo Student".'
            : 'No account found with that username or email. Please check your spelling or click Register.';
          return sendJson(res, 401, { error: msg });
        }
        if (!verifyPassword(password, user.password_hash)) {
          return sendJson(res, 401, { error: 'Incorrect password. Please try again.' });
        }
        const sess = createSession(db, user.id);
        setAuthCookie(res, sess.token);
        return sendJson(res, 200, {
          token: sess.token,
          auth_backend: 'sqlite',
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            full_name: user.full_name,
            preferences: safeJsonParse(user.preferences_json, {}),
            created_at: user.created_at
          }
        });
      }

      if (pathname === '/api/auth/demo' && method === 'POST') {
        if (mongoConfig) {
          const out = await mongoDemoLogin(mongoConfig, db);
          setAuthCookie(res, out.token);
          return sendJson(res, 200, { token: out.token, user: out.user, auth_backend: 'mongodb' });
        }
        let user = db.prepare('SELECT * FROM users WHERE username = ?').get('student_demo');
        if (!user) {
          const resDemo = db.prepare(`
            INSERT OR IGNORE INTO users (username, email, password_hash, role, full_name)
            VALUES (?, ?, ?, 'student', ?)
          `).run('student_demo', 'demo@gateprep.local', hashPassword('Student@2028'), 'GATE 2028 Student');
          user = db.prepare('SELECT * FROM users WHERE username = ?').get('student_demo');
          if (user) db.prepare('INSERT OR IGNORE INTO study_plans (user_id) VALUES (?)').run(user.id);
          void resDemo;
        }
        const sess = createSession(db, user.id);
        setAuthCookie(res, sess.token);
        return sendJson(res, 200, {
          token: sess.token,
          auth_backend: 'sqlite',
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            full_name: user.full_name,
            preferences: safeJsonParse(user.preferences_json, {}),
            created_at: user.created_at
          }
        });
      }

      if (pathname === '/api/auth/logout' && method === 'POST') {
        const tok = getTokenFromReq(req);
        const user = getReqUser(req);
        const tokenToClear = (user && user.token) || tok;
        if (tokenToClear) {
          db.prepare('DELETE FROM sessions WHERE token = ?').run(tokenToClear);
          if (mongoConfig) {
            try { await mongoLogout(mongoConfig, tokenToClear); } catch {}
          }
        }
        clearAuthCookie(res);
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/auth/status' && method === 'GET') {
        let mongoOk = false;
        let mongoError = null;
        if (mongoConfig) {
          try {
            const mdb = await getMongoDb(mongoConfig);
            await mdb.command({ ping: 1 });
            mongoOk = true;
          } catch (e) {
            mongoError = e && e.message ? e.message : String(e);
          }
        }
        return sendJson(res, 200, {
          auth_backend: mongoConfig ? 'mongodb' : 'sqlite',
          workspace_storage: mongoConfig ? 'mongodb_json' : 'sqlite',
          uploads_storage: mongoConfig ? 'mongodb_binary' : 'filesystem',
          mongo_configured: Boolean(mongoConfig),
          mongo_connected: mongoOk,
          mongo_db: mongoConfig ? mongoConfig.dbName : null,
          mongo_error: mongoError
        });
      }

      if (pathname === '/api/auth/me' && method === 'GET') {
        const user = getReqUser(req);
        if (!user) return sendJson(res, 200, { user: null, auth_backend: mongoConfig ? 'mongodb' : 'sqlite' });
        const { token, ...safeUser } = user;
        return sendJson(res, 200, { user: safeUser, auth_backend: mongoConfig ? 'mongodb' : 'sqlite' });
      }

      if (pathname === '/api/auth/preferences' && method === 'PATCH') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const nextPrefs = { ...user.preferences, ...(body.preferences || {}) };
        const fullName = body.full_name !== undefined ? String(body.full_name).trim() : user.full_name;
        db.prepare('UPDATE users SET preferences_json = ?, full_name = ? WHERE id = ?')
          .run(JSON.stringify(nextPrefs), fullName, user.id);
        if (mongoConfig) {
          try { await mongoUpdatePreferences(mongoConfig, user, nextPrefs); } catch {}
        }
        return sendJson(res, 200, { preferences: nextPrefs, full_name: fullName });
      }

      // ================= LEGACY GATE26 IMPORT =================
      if (pathname === '/api/sync-legacy' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const data = await readJson(req);
        let imported = { notes: 0, errors: 0, sessions: 0, topics: 0 };

        // Study plan & roadmap
        const planRow = db.prepare('SELECT * FROM study_plans WHERE user_id = ?').get(user.id);
        const curWeeks = safeJsonParse(planRow?.roadmap_weeks_json || '{}', {});
        const curDays = safeJsonParse(planRow?.day_completions_json || '{}', {});
        const mergedWeeks = { ...curWeeks, ...(data.wk || {}) };
        const mergedDays = { ...curDays, ...(data.dd || {}) };
        let schedule = safeJsonParse(planRow?.schedule_json || '[90,60,30,15,45]', [90, 60, 30, 15, 45]);
        if (Array.isArray(data.plan) && data.plan.length === 4) {
          schedule = [data.plan[0], data.plan[1], Math.round(data.plan[2] * 0.67), Math.round(data.plan[2] * 0.33), data.plan[3]];
        }
        db.prepare(`
          INSERT INTO study_plans (user_id, schedule_json, roadmap_weeks_json, day_completions_json, updated_at)
          VALUES (?, ?, ?, ?, datetime('now'))
          ON CONFLICT(user_id) DO UPDATE SET
            schedule_json = excluded.schedule_json,
            roadmap_weeks_json = excluded.roadmap_weeks_json,
            day_completions_json = excluded.day_completions_json,
            updated_at = datetime('now')
        `).run(user.id, JSON.stringify(schedule), JSON.stringify(mergedWeeks), JSON.stringify(mergedDays));

        // Study hours
        if (data.hrs && typeof data.hrs === 'object') {
          const insH = db.prepare(`
            INSERT INTO study_sessions (user_id, study_date, hours_logged)
            VALUES (?, ?, ?)
            ON CONFLICT(user_id, study_date) DO UPDATE SET hours_logged = MAX(study_sessions.hours_logged, excluded.hours_logged)
          `);
          for (const [d, h] of Object.entries(data.hrs)) {
            if (/^\d{4}-\d{2}-\d{2}$/.test(d) && Number(h) > 0) {
              insH.run(user.id, d, Number(h));
              imported.sessions++;
            }
          }
        }

        // Notes
        if (data.notes && typeof data.notes === 'object') {
          const insN = db.prepare('INSERT INTO notes (user_id, category, folder, title, content_md) VALUES (?, ?, ?, ?, ?)');
          for (const [key, content] of Object.entries(data.notes)) {
            if (String(content || '').trim()) {
              const [subj, idx] = key.split('|');
              const title = `Imported: ${subj} (${idx === 'g' ? 'General' : 'Topic ' + (Number(idx) + 1)})`;
              const exists = db.prepare('SELECT id FROM notes WHERE user_id = ? AND title = ?').get(user.id, title);
              if (!exists) {
                insN.run(user.id, 'Imported Notes', subj || 'General', title, String(content));
                imported.notes++;
              }
            }
          }
        }

        // Mistakes -> Error Notebook
        if (Array.isArray(data.mis)) {
          const insE = db.prepare(`
            INSERT INTO error_notebook (user_id, question_text, explanation, mistake_reason, stage, next_due_at)
            VALUES (?, ?, ?, ?, ?, ?)
          `);
          for (const m of data.mis) {
            if (!m || !m.q) continue;
            const exists = db.prepare('SELECT id FROM error_notebook WHERE user_id = ? AND question_text = ?').get(user.id, String(m.q));
            if (!exists) {
              const stage = Math.min(4, Number(m.n || 0));
              const intervals = [1, 3, 7, 15, 30];
              const due = addDaysStr(m.d || todayStr(), intervals[Math.min(stage, 4)]);
              insE.run(user.id, String(m.q), String(m.r || ''), String(m.r || ''), stage, due);
              imported.errors++;
            }
          }
        }

        return sendJson(res, 200, { ok: true, imported });
      }

      // ================= SYLLABUS & TOPICS =================
      if (pathname === '/api/syllabus' && method === 'GET') {
        const user = getReqUser(req);
        const subjects = db.prepare('SELECT * FROM subjects ORDER BY order_idx, id').all();
        const units = db.prepare('SELECT * FROM units ORDER BY order_idx, id').all();
        const topics = db.prepare('SELECT * FROM topics ORDER BY order_idx, id').all();

        const progMap = {};
        if (user) {
          db.prepare('SELECT * FROM topic_progress WHERE user_id = ?').all(user.id)
            .forEach(p => { progMap[p.topic_id] = p; });
        }

        const qCounts = {};
        db.prepare(`
          SELECT topic_id, COUNT(*) AS total, SUM(CASE WHEN is_pyq=1 THEN 1 ELSE 0 END) AS pyqs,
            SUM(CASE WHEN q_type='MCQ' THEN 1 ELSE 0 END) AS mcq,
            SUM(CASE WHEN q_type='MSQ' THEN 1 ELSE 0 END) AS msq,
            SUM(CASE WHEN q_type='NAT' THEN 1 ELSE 0 END) AS nat
          FROM questions WHERE is_approved = 1 GROUP BY topic_id
        `).all().forEach(r => { if (r.topic_id) qCounts[r.topic_id] = r; });

        const quizAttCounts = {};
        if (user) {
          db.prepare("SELECT config_json FROM test_attempts WHERE user_id = ? AND config_json != '{}'").all(user.id)
            .forEach(r => {
              const cfg = safeJsonParse(r.config_json, {});
              if (cfg.topic_id) quizAttCounts[cfg.topic_id] = (quizAttCounts[cfg.topic_id] || 0) + 1;
            });
        }

        const fCounts = {};
        db.prepare('SELECT topic_id, COUNT(*) AS c FROM formulas GROUP BY topic_id')
          .all().forEach(r => { if (r.topic_id) fCounts[r.topic_id] = r.c; });

        const subjFormulaCounts = {};
        db.prepare(`SELECT subject_id, COUNT(*) AS c FROM formulas WHERE is_custom = 0 ${user ? 'OR user_id = ?' : ''} GROUP BY subject_id`)
          .all(...(user ? [user.id] : [])).forEach(r => { subjFormulaCounts[r.subject_id] = r.c; });

        const subjVideoCounts = {};
        db.prepare(`SELECT subject_id, COUNT(*) AS c FROM videos WHERE is_shared = 1 ${user ? 'OR added_by = ?' : ''} GROUP BY subject_id`)
          .all(...(user ? [user.id] : [])).forEach(r => { subjVideoCounts[r.subject_id] = r.c; });

        const subjQCounts = {};
        db.prepare('SELECT subject_id, COUNT(*) AS total, SUM(CASE WHEN is_pyq=1 THEN 1 ELSE 0 END) AS pyqs FROM questions WHERE is_approved = 1 GROUP BY subject_id')
          .all().forEach(r => { subjQCounts[r.subject_id] = r; });

        const noteCounts = {};
        const subjNoteCounts = {};
        const subjPerf = {};
        if (user) {
          db.prepare('SELECT topic_id, COUNT(*) AS c FROM notes WHERE user_id = ? AND topic_id IS NOT NULL GROUP BY topic_id')
            .all(user.id).forEach(r => { noteCounts[r.topic_id] = r.c; });
          db.prepare('SELECT subject_id, COUNT(*) AS c FROM notes WHERE user_id = ? AND subject_id IS NOT NULL GROUP BY subject_id')
            .all(user.id).forEach(r => { subjNoteCounts[r.subject_id] = r.c; });
          db.prepare(`
            SELECT q.subject_id, COUNT(*) AS total, SUM(ua.is_correct) AS corr
            FROM user_answers ua JOIN questions q ON q.id = ua.question_id
            WHERE ua.user_id = ? GROUP BY q.subject_id
          `).all(user.id).forEach(r => {
            subjPerf[r.subject_id] = r.total ? Math.round(((r.corr || 0) / r.total) * 100) : null;
          });
        }

        const tree = subjects.map(s => {
          const sUnits = units.filter(u => u.subject_id === s.id).map(u => {
            const uTopics = topics.filter(t => t.unit_id === u.id).map(t => {
              const pr = progMap[t.id];
              const qc = qCounts[t.id] || { total: 0, pyqs: 0, mcq: 0, msq: 0, nat: 0 };
              const fCount = fCounts[t.id] || 0;
              const isCodingTopic = s.code === 'PDS' || t.name.includes('Algorithm Foundations');
              const applicable = ['reading'];
              if (fCount > 0 || t.formula_coverage_status !== 'Not applicable') applicable.push('formulas');
              else applicable.push('formulas'); // shows Conceptual Rules fallback cleanly
              applicable.push('videos', 'examples');
              if (qc.mcq > 0) applicable.push('mcq');
              if (qc.msq > 0) applicable.push('msq');
              if (qc.nat > 0) applicable.push('nat');
              if (isCodingTopic) applicable.push('coding');
              if (qc.total > 0) applicable.push('quiz');
              if (qc.pyqs > 0) applicable.push('pyqs');
              applicable.push('revision', 'notes');

              return {
                ...t,
                objectives: safeJsonParse(t.objectives_json, []),
                subtopics: safeJsonParse(t.subtopics_json, []),
                status: pr ? pr.status : 'Not Started',
                is_difficult: pr ? !!pr.is_difficult : false,
                lesson_completed: pr ? !!pr.lesson_completed : false,
                formula_revised: pr ? !!pr.formula_revised : false,
                examples_completed: pr ? !!pr.examples_completed : false,
                video_completed: pr ? !!pr.video_completed : false,
                reading_section_idx: pr ? (pr.reading_section_idx || 0) : 0,
                time_spent_sec: pr ? (pr.time_spent_sec || 0) : 0,
                last_revised_at: pr ? pr.last_revised_at : '',
                last_studied_at: pr ? (pr.last_studied_at || '') : '',
                question_count: qc.total,
                pyq_count: qc.pyqs,
                mcq_count: qc.mcq || 0,
                msq_count: qc.msq || 0,
                nat_count: qc.nat || 0,
                practice_count: Math.max(0, qc.total - qc.pyqs),
                formula_count: fCount,
                notes_count: noteCounts[t.id] || 0,
                quiz_attempts_count: quizAttCounts[t.id] || 0,
                is_coding_topic: isCodingTopic,
                applicable_activities: applicable
              };
            });
            return { ...u, topics: uTopics };
          });
          const allTopics = sUnits.flatMap(u => u.topics);
          const completedCount = allTopics.filter(t => t.status === 'Completed').length;
          const continueTopic = allTopics.find(t => t.status === 'Currently Learning')
            || allTopics.find(t => t.status === 'Needs Revision')
            || allTopics.find(t => t.status === 'Not Started')
            || allTopics[0] || null;
          const sq = subjQCounts[s.id] || { total: 0, pyqs: 0 };
          const lastStudied = allTopics.map(t => t.last_studied_at).filter(Boolean).sort().pop() || '';
          return {
            ...s,
            units: sUnits,
            total_topics: allTopics.length,
            completed_topics: completedCount,
            pending_topics: allTopics.length - completedCount,
            completion_pct: allTopics.length ? Math.round((completedCount / allTopics.length) * 100) : 0,
            formula_count: subjFormulaCounts[s.id] || 0,
            notes_count: subjNoteCounts[s.id] || 0,
            video_count: subjVideoCounts[s.id] || 0,
            question_count: sq.total,
            pyq_count: sq.pyqs || 0,
            practice_count: Math.max(0, sq.total - (sq.pyqs || 0)),
            last_studied_at: lastStudied,
            test_accuracy: subjPerf[s.id] !== undefined ? subjPerf[s.id] : null,
            continue_topic: continueTopic ? { id: continueTopic.id, name: continueTopic.name, status: continueTopic.status } : null
          };
        });

        const totalTopics = tree.reduce((a, s) => a + s.total_topics, 0);
        const completedTopics = tree.reduce((a, s) => a + s.completed_topics, 0);
        const flatAll = tree.flatMap(s => s.units.flatMap(u => u.topics.map(t => ({ ...t, subject_name: s.name }))));
        const techFirst = [
          ...flatAll.filter(t => !['Engineering Mathematics', 'General Aptitude'].includes(t.subject_name)),
          ...flatAll.filter(t => ['Engineering Mathematics', 'General Aptitude'].includes(t.subject_name))
        ];
        const globalContinue = techFirst.find(t => t.status === 'Currently Learning')
          || techFirst.find(t => t.status === 'Needs Revision')
          || techFirst.find(t => t.status === 'Not Started')
          || techFirst[0] || null;
        const syllMeta = getSyllabusMeta(db);
        return sendJson(res, 200, {
          provisional_notice: `${syllMeta.syllabus_version} (Target Exam: GATE ${syllMeta.target_exam_year}).`,
          syllabus_meta: syllMeta,
          overall_pct: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
          total_topics: totalTopics,
          completed_topics: completedTopics,
          continue_topic: globalContinue ? { id: globalContinue.id, name: globalContinue.name, subject_name: globalContinue.subject_name, status: globalContinue.status } : null,
          subjects: tree
        });
      }

      const subjWsMatch = /^\/api\/subjects\/(\d+)\/workspace$/.exec(pathname);
      if (subjWsMatch && method === 'GET') {
        const subjectId = Number(subjWsMatch[1]);
        const user = getReqUser(req);
        const subj = db.prepare('SELECT * FROM subjects WHERE id = ?').get(subjectId);
        if (!subj) return sendJson(res, 404, { error: 'Subject not found' });

        const units = db.prepare('SELECT * FROM units WHERE subject_id = ? ORDER BY order_idx, id').all(subjectId);
        const topics = db.prepare('SELECT * FROM topics WHERE subject_id = ? ORDER BY order_idx, id').all(subjectId);
        const lessonsRows = db.prepare(`
          SELECT tl.*, t.name AS topic_name, t.unit_id
          FROM topic_lessons tl JOIN topics t ON t.id = tl.topic_id
          WHERE t.subject_id = ?
          ORDER BY t.order_idx, t.id
        `).all(subjectId).map(l => ({ ...l, lessons: safeJsonParse(l.lessons_json, []) }));
        const lessonMap = Object.fromEntries(lessonsRows.map(l => [l.topic_id, l]));

        const formulas = attachFormulaSolvedQuestions(db, db.prepare(`
          SELECT f.*, t.name AS topic_name
          FROM formulas f LEFT JOIN topics t ON t.id = f.topic_id
          WHERE f.subject_id = ? AND (f.is_custom = 0 ${user ? 'OR f.user_id = ?' : ''})
          ORDER BY COALESCE(t.order_idx, 99), f.category, f.id
        `).all(...(user ? [subjectId, user.id] : [subjectId])).map(f => ({
          ...f,
          subject_name: subj.name,
          variables: safeJsonParse(f.variables_json, []),
          related_questions: f.topic_id
            ? db.prepare('SELECT id, stem, year, q_type, marks, is_pyq FROM questions WHERE subject_id = ? AND topic_id = ? AND is_approved = 1 ORDER BY is_pyq ASC, id DESC LIMIT 3').all(subjectId, f.topic_id)
            : []
        })), subjectId);

        const vidProgMap = {};
        if (user) {
          db.prepare('SELECT * FROM user_video_progress WHERE user_id = ?').all(user.id)
            .forEach(p => { vidProgMap[p.video_id] = p; });
        }
        const videos = db.prepare(`
          SELECT v.*, t.name AS topic_name FROM videos v
          LEFT JOIN topics t ON t.id = v.topic_id
          WHERE v.subject_id = ? AND (v.is_shared = 1 ${user ? 'OR v.added_by = ?' : ''})
          ORDER BY COALESCE(t.order_idx, 999) ASC, COALESCE(v.topic_id, 999999) ASC, v.sort_order ASC, v.id ASC
        `).all(...(user ? [subjectId, user.id] : [subjectId])).map(v => {
          const pr = vidProgMap[v.id];
          return { ...v, user_status: pr ? pr.status : 'unwatched', personal_note: pr ? pr.personal_note : '' };
        });

        const solvedExamples = db.prepare(`
          SELECT q.id, q.topic_id, t.name AS topic_name, q.stem, q.q_type, q.marks, q.difficulty, q.options_json,
            q.answer_key_json, q.is_pyq, q.year, q.answer_source, sol.steps_md, sol.why_correct, sol.shortcut_method, sol.source_type
          FROM questions q
          JOIN solutions sol ON sol.question_id = q.id
          LEFT JOIN topics t ON t.id = q.topic_id
          WHERE q.subject_id = ? AND q.is_approved = 1 AND q.answer_status != 'missing'
            AND (sol.steps_md != '' OR sol.why_correct != '')
          ORDER BY q.is_pyq ASC, q.difficulty ASC, q.id ASC
          LIMIT 30
        `).all(subjectId).map(e => ({
          ...e,
          options: safeJsonParse(e.options_json, []),
          answer_key: safeJsonParse(e.answer_key_json, null)
        }));

        const pyqs = db.prepare(`
          SELECT q.id, q.topic_id, t.name AS topic_name, q.q_type, q.marks, q.difficulty, q.stem,
            q.year, q.session_set, q.question_number, q.answer_status, q.verification_status, q.solution_available
          FROM questions q LEFT JOIN topics t ON t.id = q.topic_id
          WHERE q.subject_id = ? AND q.is_pyq = 1 AND q.is_approved = 1
          ORDER BY q.year DESC, q.id DESC
          LIMIT 80
        `).all(subjectId);

        const practiceQuestions = db.prepare(`
          SELECT q.id, q.topic_id, t.name AS topic_name, q.q_type, q.marks, q.difficulty, q.stem,
            q.options_json, q.answer_status, q.answer_source, q.verification_status, q.solution_available
          FROM questions q LEFT JOIN topics t ON t.id = q.topic_id
          WHERE q.subject_id = ? AND q.is_pyq = 0 AND q.is_approved = 1
          ORDER BY COALESCE(t.order_idx, 99), q.difficulty, q.id
        `).all(subjectId).map(q => ({ ...q, options: safeJsonParse(q.options_json, []) }));

        const resources = db.prepare('SELECT * FROM study_resources WHERE subject_id = ? AND is_approved = 1 ORDER BY resource_type, title').all(subjectId);

        const progMap = {};
        const noteList = user ? db.prepare('SELECT n.*, t.name AS topic_name FROM notes n LEFT JOIN topics t ON t.id = n.topic_id WHERE n.user_id = ? AND n.subject_id = ? ORDER BY n.updated_at DESC').all(user.id, subjectId) : [];
        const topicAttemptStats = {};
        let testAttempts = [];
        let revisionTopics = [];
        let errorItems = [];
        let subjAccuracy = null;

        if (user) {
          db.prepare('SELECT tp.* FROM topic_progress tp JOIN topics t ON t.id = tp.topic_id WHERE tp.user_id = ? AND t.subject_id = ?').all(user.id, subjectId)
            .forEach(p => { progMap[p.topic_id] = p; });
          db.prepare(`
            SELECT q.topic_id, COUNT(*) AS attempted, SUM(ua.is_correct) AS correct
            FROM user_answers ua JOIN questions q ON q.id = ua.question_id
            WHERE ua.user_id = ? AND q.subject_id = ?
            GROUP BY q.topic_id
          `).all(user.id, subjectId).forEach(r => { if (r.topic_id) topicAttemptStats[r.topic_id] = r; });

          const totStat = db.prepare(`
            SELECT COUNT(*) AS attempted, SUM(ua.is_correct) AS correct
            FROM user_answers ua JOIN questions q ON q.id = ua.question_id
            WHERE ua.user_id = ? AND q.subject_id = ?
          `).get(user.id, subjectId);
          subjAccuracy = totStat?.attempted ? Math.round(((totStat.correct || 0) / totStat.attempted) * 100) : null;

          testAttempts = db.prepare(`
            SELECT DISTINCT ta.*
            FROM test_attempts ta
            JOIN user_answers ua ON ua.attempt_id = ta.id
            JOIN questions q ON q.id = ua.question_id
            WHERE ta.user_id = ? AND q.subject_id = ?
            ORDER BY ta.submitted_at DESC, ta.id DESC
            LIMIT 15
          `).all(user.id, subjectId);

          revisionTopics = db.prepare(`
            SELECT tp.*, t.name AS topic_name, COALESCE(rs.next_due_at, '') AS next_due_at
            FROM topic_progress tp
            JOIN topics t ON t.id = tp.topic_id
            LEFT JOIN revision_schedules rs ON rs.user_id = tp.user_id AND rs.topic_id = tp.topic_id
            WHERE tp.user_id = ? AND t.subject_id = ? AND (tp.status = 'Needs Revision' OR (rs.next_due_at IS NOT NULL AND date(rs.next_due_at) <= date('now')))
            ORDER BY COALESCE(rs.next_due_at, tp.updated_at) ASC
          `).all(user.id, subjectId);

          errorItems = db.prepare(`
            SELECT en.*, t.name AS topic_name
            FROM error_notebook en LEFT JOIN topics t ON t.id = en.topic_id
            WHERE en.user_id = ? AND en.subject_id = ?
            ORDER BY en.wrong_count DESC, en.id DESC
          `).all(user.id, subjectId);
        }

        const topicQMap = {};
        db.prepare('SELECT topic_id, COUNT(*) AS total, SUM(CASE WHEN is_pyq=1 THEN 1 ELSE 0 END) AS pyqs FROM questions WHERE subject_id = ? AND is_approved = 1 GROUP BY topic_id')
          .all(subjectId).forEach(r => { if (r.topic_id) topicQMap[r.topic_id] = r; });

        const subjPriorityMap = computePriorityMapForUser(db, user);
        const enrichedTopics = topics.map(t => {
          const pr = progMap[t.id];
          const tq = topicQMap[t.id] || { total: 0, pyqs: 0 };
          const ta = topicAttemptStats[t.id] || { attempted: 0, correct: 0 };
          const tNotes = noteList.filter(n => n.topic_id === t.id).length;
          const tFormulas = formulas.filter(f => f.topic_id === t.id).length;
          const tVideos = videos.filter(v => v.topic_id === t.id || v.topic_id === null).length;
          const tPractice = Math.max(0, tq.total - (tq.pyqs || 0));
          const lessonCompleted = pr ? !!pr.lesson_completed : false;
          const formulaRevised = pr ? !!pr.formula_revised : false;
          const checksDone = [
            lessonCompleted,
            tNotes > 0,
            formulaRevised || t.formula_coverage_status === 'Not applicable',
            ta.attempted > 0,
            pr?.status === 'Completed'
          ].filter(Boolean).length;
          const topicPct = pr?.status === 'Completed' ? 100 : Math.round((checksDone / 5) * 100);
          return {
            ...t,
            objectives: safeJsonParse(t.objectives_json, []),
            subtopics: safeJsonParse(t.subtopics_json, []),
            status: pr ? pr.status : 'Not Started',
            lesson_completed: lessonCompleted,
            formula_revised: formulaRevised,
            time_spent_sec: pr ? (pr.time_spent_sec || 0) : 0,
            last_studied_at: pr ? (pr.last_studied_at || '') : '',
            has_reading: !!lessonMap[t.id],
            notes_count: tNotes,
            priority: subjPriorityMap[t.id] || null,
            formula_count: tFormulas,
            video_count: tVideos,
            practice_count: tPractice,
            pyq_count: tq.pyqs || 0,
            attempted_count: ta.attempted || 0,
            accuracy: ta.attempted ? Math.round(((ta.correct || 0) / ta.attempted) * 100) : null,
            progress_pct: topicPct
          };
        });

        const unitTree = units.map(u => ({ ...u, topics: enrichedTopics.filter(t => t.unit_id === u.id) }));
        const completedCount = enrichedTopics.filter(t => t.status === 'Completed').length;
        const totalTimeSec = enrichedTopics.reduce((a, t) => a + (t.time_spent_sec || 0), 0);
        const lastStudiedAt = enrichedTopics.map(t => t.last_studied_at).filter(Boolean).sort().pop() || '';
        const subjPapers = db.prepare(`
          SELECT DISTINCT qp.id, qp.year, qp.session_set, qp.title, qp.pdf_path, qp.verification_status
          FROM question_papers qp
          JOIN questions q ON q.paper_id = qp.id
          WHERE q.subject_id = ? AND qp.is_approved = 1
          ORDER BY qp.year DESC, qp.id DESC
        `).all(subjectId);

        const allSubjSets = [];
        const userSetMap = {};
        if (user) {
          db.prepare("SELECT * FROM test_attempts WHERE user_id = ? AND config_json != '{}' ORDER BY submitted_at ASC, id ASC")
            .all(user.id).forEach(a => {
              const cfg = safeJsonParse(a.config_json, {});
              if (cfg.set_key) {
                userSetMap[cfg.set_key] = userSetMap[cfg.set_key] || [];
                userSetMap[cfg.set_key].push(a);
              }
            });
        }
        const bkSetIds = new Set(user?.preferences?.bookmarked_sets || []);
        enrichedTopics.forEach(t => {
          const origTopicQs = practiceQuestions.filter(q => q.topic_id === t.id && q.answer_status !== 'missing');
          const diffOrder = [['Easy', 'Basic'], ['Medium', 'Intermediate'], ['Hard', 'Advanced']];
          diffOrder.forEach(([rawDiff, labelDiff]) => {
            const groupQs = origTopicQs.filter(q => q.difficulty === rawDiff);
            if (!groupQs.length) return;
            const sk = `s${subjectId}_t${t.id}_orig_${rawDiff}`;
            const hist = userSetMap[sk] || [];
            const latest = hist[hist.length - 1];
            const ansCnt = latest ? (latest.correct_count + latest.wrong_count) : 0;
            const acc = latest && ansCnt ? Math.round((latest.correct_count / ansCnt) * 100) : null;
            const st = latest ? (acc !== null && acc < 60 ? 'Needs Improvement' : 'Completed') : 'Not Started';
            allSubjSets.push({
              set_key: sk,
              topic_id: t.id,
              topic_name: t.name,
              title: `${t.name} — ${labelDiff}`,
              difficulty: labelDiff,
              types: [...new Set(groupQs.map(x => x.q_type))],
              is_pyq: false,
              question_count: groupQs.length,
              question_ids: groupQs.map(x => x.id),
              latest_score: latest ? `${latest.total_marks}/${latest.max_marks}` : null,
              accuracy: acc,
              status: st,
              bookmarked: bkSetIds.has(sk)
            });
          });
        });

        const topicsChecked = topics.filter(t => t.formula_checked).length;
        const formulaMissing = topics.filter(t => !t.formula_checked || (t.formula_coverage_status !== 'Not applicable' && !formulas.some(f => f.topic_id === t.id))).length;
        const formulaCoveragePct = topics.length ? Math.max(0, Math.round(((topicsChecked - formulaMissing) / topics.length) * 100)) : 0;

        const subjCoverage = computeSubjectCoverage(db, subjectId);
        const subjUploaded = db.prepare(`
          SELECT ur.*, t.name AS topic_name FROM uploaded_resources ur
          LEFT JOIN topics t ON t.id = ur.topic_id
          WHERE ur.subject_id = ? AND (ur.is_shared = 1 ${user ? 'OR ur.user_id = ?' : ''})
          ORDER BY ur.id DESC
        `).all(...(user ? [subjectId, user.id] : [subjectId])).map(r => ({
          ...r,
          file_available: Boolean(r.file_path && fs.existsSync(path.join(__dirname, r.file_path.replace(/^\//, ''))))
        }));

        return sendJson(res, 200, {
          subject: {
            ...subj,
            units: unitTree,
            topics: enrichedTopics,
            total_topics: enrichedTopics.length,
            completed_topics: completedCount,
            pending_topics: enrichedTopics.length - completedCount,
            completion_pct: enrichedTopics.length ? Math.round((completedCount / enrichedTopics.length) * 100) : 0,
            last_studied_at: lastStudiedAt,
            test_accuracy: subjAccuracy,
            total_time_sec: totalTimeSec
          },
          syllabus_meta: getSyllabusMeta(db),
          coverage: subjCoverage,
          lessons: lessonsRows,
          notes: noteList.map(n => ({ ...n, tags: safeJsonParse(n.tags_json, []) })),
          formulas,
          formula_coverage: {
            total_topics: topics.length,
            topics_checked: topicsChecked,
            verified_formulas: formulas.filter(f => f.verification_status === 'Verified').length,
            missing_topics: formulaMissing,
            coverage_pct: formulaCoveragePct
          },
          videos,
          solved_examples: solvedExamples,
          pyqs,
          papers: subjPapers,
          practice_questions: practiceQuestions,
          practice_sets: allSubjSets,
          resources,
          uploaded_resources: subjUploaded,
          test_attempts: testAttempts,
          revision: { due_topics: revisionTopics, errors: errorItems }
        });
      }

      const topicTeachMatch = /^\/api\/topics\/(\d+)\/teach$/.exec(pathname);
      if (topicTeachMatch && method === 'GET') {
        const topicId = Number(topicTeachMatch[1]);
        const user = getReqUser(req);
        const topic = db.prepare(`
          SELECT t.*, s.name AS subject_name, s.code AS subject_code, u.name AS unit_name
          FROM topics t
          JOIN subjects s ON s.id = t.subject_id
          JOIN units u ON u.id = t.unit_id
          WHERE t.id = ?
        `).get(topicId);
        if (!topic) return sendJson(res, 404, { error: 'Topic not found' });

        const lessonRow = db.prepare('SELECT * FROM topic_lessons WHERE topic_id = ?').get(topicId);
        const formulas = attachFormulaSolvedQuestions(db, db.prepare(`
          SELECT f.*, s.name AS subject_name, t.name AS topic_name
          FROM formulas f
          JOIN subjects s ON s.id = f.subject_id
          LEFT JOIN topics t ON t.id = f.topic_id
          WHERE (f.topic_id = ? OR (f.topic_id IS NULL AND f.subject_id = ?))
            AND (f.is_custom = 0 ${user ? 'OR f.user_id = ?' : ''})
          ORDER BY f.category, f.id
        `).all(...(user ? [topicId, topic.subject_id, user.id] : [topicId, topic.subject_id]))
          .map(f => ({ ...f, variables: safeJsonParse(f.variables_json, []) })), topic.subject_id);

        const allQuestions = db.prepare(`
          SELECT q.*, sol.steps_md, sol.why_correct, sol.shortcut_method, sol.common_mistakes, sol.source_type AS sol_source
          FROM questions q
          LEFT JOIN solutions sol ON sol.question_id = q.id
          WHERE q.topic_id = ? AND q.is_approved = 1
          ORDER BY q.is_pyq ASC, q.difficulty ASC, q.id ASC
        `).all(topicId).map(q => ({
          id: q.id,
          q_type: q.q_type,
          marks: q.marks,
          difficulty: q.difficulty,
          stem: q.stem,
          options: safeJsonParse(q.options_json, []),
          is_pyq: !!q.is_pyq,
          year: q.year,
          question_number: q.question_number,
          answer_status: q.answer_status,
          answer_source: q.answer_source,
          verification_status: q.verification_status,
          has_solution: !!(q.solution_available || q.steps_md || q.why_correct)
        }));

        const checkQuestions = allQuestions.filter(q => q.answer_status !== 'missing').slice(0, 5);
        const solvedExamples = db.prepare(`
          SELECT q.id, q.stem, q.q_type, q.marks, q.options_json, q.answer_key_json, q.is_pyq, q.year,
            sol.steps_md, sol.why_correct, sol.shortcut_method, sol.common_mistakes, sol.source_type
          FROM questions q
          JOIN solutions sol ON sol.question_id = q.id
          WHERE q.topic_id = ? AND q.answer_status != 'missing' AND (sol.steps_md != '' OR sol.why_correct != '')
          ORDER BY q.is_pyq ASC, q.id ASC
          LIMIT 8
        `).all(topicId).map(e => ({
          ...e,
          options: safeJsonParse(e.options_json, []),
          answer_key: safeJsonParse(e.answer_key_json, null)
        }));

        const prog = user
          ? db.prepare('SELECT * FROM topic_progress WHERE user_id = ? AND topic_id = ?').get(user.id, topicId)
          : null;
        const notes = user
          ? db.prepare('SELECT * FROM notes WHERE user_id = ? AND topic_id = ? ORDER BY updated_at DESC').all(user.id, topicId)
              .map(n => ({ ...n, tags: safeJsonParse(n.tags_json, []) }))
          : [];
        const resources = db.prepare('SELECT * FROM study_resources WHERE subject_id = ? AND is_approved = 1 ORDER BY resource_type, title LIMIT 20').all(topic.subject_id);

        const vidProgMap = {};
        if (user) {
          db.prepare('SELECT * FROM user_video_progress WHERE user_id = ?').all(user.id)
            .forEach(p => { vidProgMap[p.video_id] = p; });
        }
        let rawVideos = db.prepare(`
          SELECT v.*, t.name AS topic_name FROM videos v
          LEFT JOIN topics t ON t.id = v.topic_id
          WHERE v.topic_id = ?
            AND (v.is_shared = 1 ${user ? 'OR v.added_by = ?' : ''})
          ORDER BY v.sort_order ASC, v.id ASC
        `).all(...(user ? [topicId, user.id] : [topicId]));
        if (!rawVideos.length) {
          rawVideos = db.prepare(`
            SELECT v.*, NULL AS topic_name FROM videos v
            WHERE v.topic_id IS NULL AND v.subject_id = ?
              AND (v.is_shared = 1 ${user ? 'OR v.added_by = ?' : ''})
            ORDER BY v.sort_order ASC, v.id ASC
          `).all(...(user ? [topic.subject_id, user.id] : [topic.subject_id]));
        }
        const videos = rawVideos.map(v => {
          const pr = vidProgMap[v.id];
          return {
            ...v,
            user_status: pr ? pr.status : 'unwatched',
            timestamps: pr ? safeJsonParse(pr.timestamps_json, []) : [],
            personal_note: pr ? pr.personal_note : ''
          };
        });

        let accuracy = null, attemptedCount = 0;
        if (user) {
          const st = db.prepare(`
            SELECT COUNT(*) AS total, SUM(ua.is_correct) AS corr
            FROM user_answers ua JOIN questions q ON q.id = ua.question_id
            WHERE ua.user_id = ? AND q.topic_id = ?
          `).get(user.id, topicId);
          attemptedCount = st.total || 0;
          accuracy = attemptedCount ? Math.round(((st.corr || 0) / attemptedCount) * 100) : null;
        }

        const orderedTopics = db.prepare(`
          SELECT t.id, t.name, s.name AS subject_name
          FROM topics t JOIN subjects s ON s.id = t.subject_id
          ORDER BY s.order_idx, t.order_idx, t.id
        `).all();
        const curIdx = orderedTopics.findIndex(x => x.id === topicId);
        const nextTopic = curIdx >= 0 && curIdx + 1 < orderedTopics.length ? orderedTopics[curIdx + 1] : null;

        // Build per-type Practice Sets & Quiz Attempts History for this topic
        const playable = allQuestions.filter(q => q.answer_status !== 'missing');
        const userSetAttempts = {};
        const quizAttempts = [];
        if (user) {
          const attRows = db.prepare('SELECT * FROM test_attempts WHERE user_id = ? ORDER BY submitted_at ASC, id ASC').all(user.id);
          let qAttemptNum = 0;
          attRows.forEach(a => {
            const cfg = safeJsonParse(a.config_json, {});
            if (Number(cfg.topic_id) === topicId) {
              if (cfg.set_key) {
                userSetAttempts[cfg.set_key] = userSetAttempts[cfg.set_key] || [];
                userSetAttempts[cfg.set_key].push(a);
              }
              if (cfg.activity_type === 'quiz' || a.mode === 'Topic Quiz' || a.mode === 'Topic Practice') {
                qAttemptNum++;
                const totalAnswered = (a.correct_count || 0) + (a.wrong_count || 0);
                const acc = totalAnswered ? Math.round(((a.correct_count || 0) / totalAnswered) * 100) : 0;
                quizAttempts.push({
                  attempt_number: qAttemptNum,
                  id: a.id,
                  title: a.title,
                  date: a.submitted_at,
                  score: a.total_marks,
                  max_marks: a.max_marks,
                  accuracy: acc,
                  duration_sec: a.duration_sec,
                  correct_count: a.correct_count,
                  wrong_count: a.wrong_count,
                  unattempted_count: a.unattempted_count,
                  status: 'Completed'
                });
              }
            }
          });
        }

        const quizInProg = prog && prog.quiz_in_progress_json ? safeJsonParse(prog.quiz_in_progress_json, null) : null;
        const bookmarkedSets = new Set(user?.preferences?.bookmarked_sets || []);
        const practiceSets = [];
        const addSetsForType = (qTypeLabel) => {
          const ofType = playable.filter(q => q.q_type === qTypeLabel);
          const orig = ofType.filter(q => !q.is_pyq);
          const pyqType = ofType.filter(q => q.is_pyq);

          if (orig.length) {
            const diffs = ['Easy', 'Medium', 'Hard'];
            const byDiff = diffs.map(df => [df, orig.filter(q => q.difficulty === df)]).filter(([, arr]) => arr.length);
            const buckets = byDiff.length ? byDiff : [['Mixed', orig]];
            buckets.forEach(([df, arr], idx) => {
              const sk = `t${topicId}_${qTypeLabel}_orig_${df}`;
              const hist = userSetAttempts[sk] || [];
              const latest = hist[hist.length - 1];
              const ansTotal = latest ? (latest.correct_count + latest.wrong_count) : 0;
              const acc = latest && ansTotal ? Math.round((latest.correct_count / ansTotal) * 100) : null;
              let st = 'Not Started';
              if (quizInProg && quizInProg.set_key === sk) st = 'In Progress';
              else if (latest) st = acc !== null && acc < 60 ? 'Needs Improvement' : 'Completed';
              practiceSets.push({
                set_key: sk,
                title: `${qTypeLabel} Original Set ${idx + 1} (${df === 'Easy' ? 'Basic' : df === 'Medium' ? 'Intermediate' : df})`,
                q_type: qTypeLabel,
                difficulty: df === 'Easy' ? 'Basic' : df === 'Medium' ? 'Intermediate' : df,
                is_pyq: false,
                question_count: arr.length,
                question_ids: arr.map(x => x.id),
                latest_score: latest ? `${latest.total_marks}/${latest.max_marks}` : null,
                accuracy: acc,
                status: st,
                bookmarked: bookmarkedSets.has(sk),
                attempts_count: hist.length
              });
            });
          }

          for (let i = 0; i < pyqType.length; i += 12) {
            const chunk = pyqType.slice(i, i + 12);
            const setNum = Math.floor(i / 12) + 1;
            const sk = `t${topicId}_${qTypeLabel}_pyq_${setNum}`;
            const hist = userSetAttempts[sk] || [];
            const latest = hist[hist.length - 1];
            const ansTotal = latest ? (latest.correct_count + latest.wrong_count) : 0;
            const acc = latest && ansTotal ? Math.round((latest.correct_count / ansTotal) * 100) : null;
            let st = 'Not Started';
            if (quizInProg && quizInProg.set_key === sk) st = 'In Progress';
            else if (latest) st = acc !== null && acc < 60 ? 'Needs Improvement' : 'Completed';
            practiceSets.push({
              set_key: sk,
              title: `${qTypeLabel} Verified GATE PYQs · Set ${setNum}`,
              q_type: qTypeLabel,
              difficulty: 'GATE Level',
              is_pyq: true,
              question_count: chunk.length,
              question_ids: chunk.map(x => x.id),
              latest_score: latest ? `${latest.total_marks}/${latest.max_marks}` : null,
              accuracy: acc,
              status: st,
              bookmarked: bookmarkedSets.has(sk),
              attempts_count: hist.length
            });
          }
        };
        ['MCQ', 'MSQ', 'NAT'].forEach(addSetsForType);

        const quizQuestionPool = [
          ...playable.filter(q => !q.is_pyq),
          ...playable.filter(q => q.is_pyq)
        ].slice(0, 15);
        const quizMeta = {
          set_key: `t${topicId}_quiz`,
          question_count: quizQuestionPool.length,
          question_ids: quizQuestionPool.map(q => q.id),
          types: [...new Set(quizQuestionPool.map(q => q.q_type))],
          max_marks: quizQuestionPool.reduce((a, q) => a + q.marks, 0),
          duration_min: Math.max(10, Math.ceil(quizQuestionPool.length * 1.8))
        };

        const highlights = user
          ? db.prepare('SELECT * FROM user_highlights WHERE user_id = ? AND topic_id = ? ORDER BY lesson_idx ASC, id DESC').all(user.id, topicId)
          : [];
        const topicUploaded = db.prepare(`
          SELECT * FROM uploaded_resources
          WHERE (topic_id = ? OR (topic_id IS NULL AND subject_id = ?))
            AND (is_shared = 1 ${user ? 'OR user_id = ?' : ''})
          ORDER BY CASE WHEN topic_id = ? THEN 0 ELSE 1 END, id DESC
        `).all(...(user ? [topicId, topic.subject_id, user.id, topicId] : [topicId, topic.subject_id, topicId])).map(r => ({
          ...r,
          file_available: Boolean(r.file_path && fs.existsSync(path.join(__dirname, r.file_path.replace(/^\//, ''))))
        }));

        const priorityMap = computePriorityMapForUser(db, user);
        const codingChallenges = getCodingChallengesForTopic(topic.name, topic.subject_code);
        const codingSubmissions = user
          ? db.prepare('SELECT * FROM coding_submissions WHERE user_id = ? AND topic_id = ? ORDER BY id DESC LIMIT 10').all(user.id, topicId)
          : [];

        return sendJson(res, 200, {
          syllabus_meta: getSyllabusMeta(db),
          topic: {
            ...topic,
            objectives: safeJsonParse(topic.objectives_json, []),
            subtopics: safeJsonParse(topic.subtopics_json, []),
            is_coding_topic: topic.subject_code === 'PDS' || topic.name.includes('Algorithm Foundations') || codingChallenges.length > 0
          },
          priority: priorityMap[topicId] || null,
          coding_challenges: codingChallenges,
          coding_submissions: codingSubmissions,
          lesson: lessonRow ? {
            ...lessonRow,
            lessons: safeJsonParse(lessonRow.lessons_json, [])
          } : null,
          progress: {
            status: prog ? prog.status : 'Not Started',
            is_difficult: prog ? !!prog.is_difficult : false,
            lesson_completed: prog ? !!prog.lesson_completed : false,
            formula_revised: prog ? !!prog.formula_revised : false,
            examples_completed: prog ? !!prog.examples_completed : false,
            video_completed: prog ? !!prog.video_completed : false,
            reading_section_idx: prog ? (prog.reading_section_idx || 0) : 0,
            quiz_in_progress: quizInProg,
            time_spent_sec: prog ? (prog.time_spent_sec || 0) : 0,
            last_revised_at: prog ? prog.last_revised_at : '',
            attempted_count: attemptedCount,
            accuracy
          },
          formulas,
          understanding_check: checkQuestions,
          solved_examples: solvedExamples,
          practice: {
            basic: allQuestions.filter(q => !q.is_pyq && q.difficulty === 'Easy'),
            intermediate: allQuestions.filter(q => !q.is_pyq && q.difficulty === 'Medium'),
            advanced: allQuestions.filter(q => !q.is_pyq && q.difficulty === 'Hard'),
            pyqs: allQuestions.filter(q => q.is_pyq),
            all: allQuestions
          },
          practice_sets: practiceSets,
          quiz_meta: quizMeta,
          quiz_attempts: quizAttempts,
          notes,
          highlights,
          videos,
          resources,
          uploaded_resources: topicUploaded,
          next_topic: nextTopic
        });
      }

      const topicCheckMatch = /^\/api\/topics\/(\d+)\/check-answer$/.exec(pathname);
      if (topicCheckMatch && method === 'POST') {
        const topicId = Number(topicCheckMatch[1]);
        const user = getReqUser(req);
        const body = await readJson(req);
        const qId = Number(body.question_id);
        const revealOnly = !!body.reveal;

        const q = db.prepare(`
          SELECT q.*, s.name AS subject_name, t.name AS topic_name,
            sol.steps_md, sol.why_correct, sol.why_incorrect_json, sol.shortcut_method, sol.common_mistakes, sol.related_concepts, sol.source_type AS sol_source
          FROM questions q
          JOIN subjects s ON s.id = q.subject_id
          LEFT JOIN topics t ON t.id = q.topic_id
          LEFT JOIN solutions sol ON sol.question_id = q.id
          WHERE q.id = ?
        `).get(qId);
        if (!q) return sendJson(res, 404, { error: 'Question not found' });

        const expected = safeJsonParse(q.answer_key_json, null);
        const options = safeJsonParse(q.options_json, []);
        const sel = body.selected;
        const writtenAnswer = String(body.written_answer ?? '').trim();
        const hasSelected = !(sel === null || sel === undefined || sel === '' || (Array.isArray(sel) && !sel.length));
        const hasWritten = writtenAnswer.length > 0;
        const whyIncorrect = safeJsonParse(q.why_incorrect_json, []);
        const topicFormulas = db.prepare('SELECT title, expression, explanation, worked_example FROM formulas WHERE topic_id = ?').all(q.topic_id || topicId);
        const qSearchStr = `${q.stem || ''} ${q.related_concepts || ''} ${q.steps_md || ''}`.toLowerCase();
        const qWords = new Set(qSearchStr.split(/[^a-z0-9]+/).filter(w => w.length >= 4));
        let topicFormula = null;
        let bestFormulaScore = 0;
        for (const tf of topicFormulas) {
          const fWords = `${tf.title} ${tf.explanation}`.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4);
          const overlap = fWords.filter(w => qWords.has(w)).length;
          if (overlap > bestFormulaScore) {
            bestFormulaScore = overlap;
            topicFormula = tf;
          }
        }
        const lessonMeta = db.prepare('SELECT intro_meaning FROM topic_lessons WHERE topic_id = ?').get(q.topic_id || topicId);

        let correctAnswerText = String(expected ?? '');
        if (q.q_type === 'MCQ' && options[Number(expected)] !== undefined) {
          correctAnswerText = `Option ${String.fromCharCode(65 + Number(expected))}: ${options[Number(expected)]}`;
        } else if (q.q_type === 'MSQ' && Array.isArray(expected)) {
          correctAnswerText = expected.map(i => `${String.fromCharCode(65 + Number(i))} (${options[Number(i)] ?? i})`).join(', ');
        } else if (q.q_type === 'NAT') {
          const tol = safeJsonParse(q.tolerance_json, null);
          if (tol && tol.lower !== undefined && tol.upper !== undefined) {
            correctAnswerText = `${expected} (accepted range ${tol.lower} to ${tol.upper})`;
          }
        }

        const optionBreakdown = (q.q_type === 'MCQ' || q.q_type === 'MSQ')
          ? options.map((optText, idx) => {
              const isCorrOpt = q.q_type === 'MCQ'
                ? Number(expected) === idx
                : (Array.isArray(expected) && expected.map(Number).includes(idx));
              const isSelOpt = hasSelected && (q.q_type === 'MCQ'
                ? Number(sel) === idx
                : (Array.isArray(sel) && sel.map(Number).includes(idx)));
              const reason = isCorrOpt
                ? (q.why_correct || q.steps_md || 'Directly satisfies all problem conditions.')
                : (whyIncorrect[idx] || `Incorrect: does not match the derived condition/result (${correctAnswerText}).`);
              return { label: String.fromCharCode(65 + idx), text: optText, is_correct: isCorrOpt, is_selected: isSelOpt, reason };
            })
          : [];

        const rawSteps = String(q.steps_md || '').trim();
        const rawWhy = String(q.why_correct || '').trim();
        let stepByStepText = rawSteps || rawWhy || 'Verify the governing theorem/formula and trace inputs step-by-step.';
        if (stepByStepText.length < 180 || !/step\s*2|2\.|\n/i.test(stepByStepText)) {
          const stepsParts = [
            `1. **Understand What Is Asked:** Focus on **${q.related_concepts || q.topic_name || q.subject_name}** in the problem stem.`,
            `2. **Apply Key Reasoning / Working:** ${rawSteps || rawWhy || 'Evaluate the governing rule carefully on the given inputs.'}`,
            rawWhy && rawSteps && rawWhy !== rawSteps ? `3. **Verify Result:** ${rawWhy}` : null,
            `${rawWhy && rawSteps && rawWhy !== rawSteps ? '4' : '3'}. **Confirm Final Answer:** Therefore, the verified result is **${correctAnswerText}**.`
          ].filter(Boolean);
          stepByStepText = stepsParts.join('\n');
        }
        const pinToPin = {
          correct_answer_text: correctAnswerText,
          step_by_step: stepByStepText,
          why_correct: q.why_correct || q.steps_md || correctAnswerText,
          option_breakdown: optionBreakdown,
          concept_applied: q.related_concepts || (lessonMeta ? lessonMeta.intro_meaning : q.topic_name || q.subject_name),
          formula_applied: topicFormula ? `${topicFormula.title}: ${topicFormula.expression}` : '',
          formula_meaning: topicFormula ? topicFormula.explanation : '',
          worked_example: topicFormula ? topicFormula.worked_example : '',
          common_mistakes: q.common_mistakes || '',
          shortcut: q.shortcut_method || ''
        };

        if (revealOnly) {
          return sendJson(res, 200, {
            revealed: true,
            expected,
            explanation: stepByStepText,
            shortcut: q.shortcut_method || '',
            pin_to_pin: pinToPin
          });
        }

        if (!hasSelected && !hasWritten) {
          return sendJson(res, 400, { error: 'Please choose an option or type a written answer before submitting.' });
        }

        let isCorrect = false;
        let writtenVerdict = null;
        if (hasSelected) {
          if (expected === 'MTA') isCorrect = true;
          else if (q.q_type === 'MCQ') isCorrect = Number(sel) === Number(expected);
          else if (q.q_type === 'MSQ') {
            const aArr = Array.isArray(sel) ? sel.map(Number).sort((a, b) => a - b) : [];
            const eArr = Array.isArray(expected) ? expected.map(Number).sort((a, b) => a - b) : [];
            isCorrect = aArr.length === eArr.length && aArr.every((v, i) => v === eArr[i]);
          } else if (q.q_type === 'NAT') {
            const numVal = Number(sel);
            const tol = safeJsonParse(q.tolerance_json, null);
            if (Number.isFinite(numVal)) {
              if (tol && tol.lower !== undefined && tol.upper !== undefined) {
                isCorrect = numVal >= Number(tol.lower) && numVal <= Number(tol.upper);
              } else {
                const eps = (tol && tol.abs !== undefined) ? Math.max(0.01, Number(tol.abs)) : 0.01;
                isCorrect = Math.abs(numVal - Number(expected)) <= eps;
              }
            }
          }
        } else if (hasWritten) {
          // Pure written-answer attempt evaluation
          const wLow = writtenAnswer.toLowerCase();
          if (q.q_type === 'NAT') {
            const nums = writtenAnswer.match(/-?\d+(?:\.\d+)?/g) || [];
            const lastNum = nums.length ? Number(nums[nums.length - 1]) : NaN;
            if (Number.isFinite(lastNum) && Math.abs(lastNum - Number(expected)) <= 0.01) {
              isCorrect = true;
            }
          } else if (q.q_type === 'MCQ' && options[Number(expected)] !== undefined) {
            const optLetter = String.fromCharCode(65 + Number(expected)).toLowerCase();
            const optBody = String(options[Number(expected)]).toLowerCase();
            if (wLow.includes(optBody) || new RegExp(`\\boption\\s*${optLetter}\\b|^\\s*${optLetter}\\s*$`).test(wLow)) {
              isCorrect = true;
            }
          }
        }
        if (hasWritten) {
          const wLow = writtenAnswer.toLowerCase();
          const refTokens = `${correctAnswerText} ${stepByStepText}`.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4);
          const uniqTokens = [...new Set(refTokens)].slice(0, 12);
          const matchedTokens = uniqTokens.filter(t => wLow.includes(t));
          const coveragePct = uniqTokens.length ? Math.round((matchedTokens.length / uniqTokens.length) * 100) : 0;
          const verdictLabel = isCorrect
            ? 'Matches Answer'
            : (coveragePct >= 50 ? 'Good Coverage' : (coveragePct >= 20 ? 'Partial Match' : 'Needs Review'));
          writtenVerdict = {
            written_only: !hasSelected,
            verdict: verdictLabel,
            summary: `Matched ${matchedTokens.length}/${uniqTokens.length} key solution terms (${coveragePct}%). Compare step-by-step against the pin-to-pin solution below.`,
            matched_key_points: matchedTokens,
            coverage_pct: coveragePct
          };
        }

        // Log into user_answers & error_notebook if signed in (and objective or numeric match attempted)
        const recordedSel = hasSelected ? sel : writtenAnswer;
        if (user && hasSelected) {
          const attRes = db.prepare(`
            INSERT INTO test_attempts (user_id, mode, title, total_marks, max_marks, correct_count, wrong_count, unattempted_count, duration_sec)
            VALUES (?, 'Lesson Check', ?, ?, ?, ?, ?, 0, ?)
          `).run(user.id, `Check: ${q.topic_name || q.subject_name}`, isCorrect ? q.marks : 0, q.marks, isCorrect ? 1 : 0, isCorrect ? 0 : 1, Math.max(1, Number(body.time_spent_sec || 15)));
          db.prepare(`
            INSERT INTO user_answers (attempt_id, user_id, question_id, selected_json, is_correct, marks_awarded, time_spent_sec)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `).run(Number(attRes.lastInsertRowid), user.id, q.id, JSON.stringify(recordedSel), isCorrect ? 1 : 0, isCorrect ? q.marks : 0, Math.max(1, Number(body.time_spent_sec || 15)));

          if (!isCorrect) {
            const fmtAns = v => Array.isArray(v) ? v.map(i => options[i] ?? i).join(', ') : (q.q_type === 'MCQ' && options[v] !== undefined ? options[v] : String(v));
            const firstDue = addDaysStr(todayStr(), 1);
            const exErr = db.prepare('SELECT id FROM error_notebook WHERE user_id = ? AND question_id = ?').get(user.id, q.id);
            if (exErr) {
              db.prepare('UPDATE error_notebook SET wrong_count = wrong_count + 1, selected_answer = ?, stage = 0, next_due_at = ? WHERE id = ?')
                .run(fmtAns(sel), firstDue, exErr.id);
            } else {
              db.prepare(`
                INSERT INTO error_notebook (user_id, question_id, subject_id, topic_id, question_text, selected_answer, correct_answer, explanation, stage, next_due_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
              `).run(user.id, q.id, q.subject_id, q.topic_id, q.stem, fmtAns(sel), fmtAns(expected), stepByStepText, firstDue);
            }
          }
        }

        const similarQ = db.prepare("SELECT id, stem, difficulty FROM questions WHERE topic_id = ? AND id != ? AND answer_status != 'missing' ORDER BY difficulty ASC, id ASC LIMIT 1").get(q.topic_id || topicId, q.id);
        const harderQ = db.prepare("SELECT id, stem, difficulty FROM questions WHERE topic_id = ? AND id != ? AND answer_status != 'missing' ORDER BY (difficulty = 'Hard') DESC, marks DESC, id DESC LIMIT 1").get(q.topic_id || topicId, q.id);

        if (isCorrect) {
          return sendJson(res, 200, {
            is_correct: true,
            written_mode: !hasSelected && hasWritten,
            written_answer: writtenAnswer,
            written_verdict: writtenVerdict,
            expected,
            pin_to_pin: pinToPin,
            feedback: {
              headline: !hasSelected && hasWritten
                ? 'Written answer matches the verified solution!'
                : 'Well done — your answer is correct!',
              method_explanation: stepByStepText,
              shortcut: q.shortcut_method || (topicFormula ? `${topicFormula.title}: ${topicFormula.expression}` : ''),
              next_challenge: harderQ || null
            }
          });
        } else {
          const selText = hasSelected
            ? ((q.q_type === 'MCQ' && options[Number(sel)] !== undefined)
                ? `Option ${String.fromCharCode(65 + Number(sel))} (${options[Number(sel)]})`
                : JSON.stringify(sel))
            : 'Written Solution Review';
          const whyWrongSpecific = hasSelected
            ? ((q.q_type === 'MCQ' && whyIncorrect[Number(sel)])
                ? whyIncorrect[Number(sel)]
                : `${selText} does not satisfy the condition tested here.${q.common_mistakes ? ' Common pitfall: ' + q.common_mistakes : ''}`)
            : 'Compare every step of your written working against the Pin-to-Pin Verified Solution below.';

          return sendJson(res, 200, {
            is_correct: false,
            written_mode: !hasSelected && hasWritten,
            written_answer: writtenAnswer,
            written_verdict: writtenVerdict,
            expected,
            pin_to_pin: pinToPin,
            feedback: {
              headline: !hasSelected && hasWritten
                ? 'Written answer submitted — compare step by step below!'
                : 'Not quite — let’s trace the Pin-to-Pin solution step by step.',
              mistake_identified: hasSelected ? `You selected ${selText}.` : 'Open written response submitted for self-verification.',
              why_selected_incorrect: whyWrongSpecific,
              correct_concept: stepByStepText,
              simpler_example: topicFormula ? `${topicFormula.title} — ${topicFormula.worked_example}` : 'Compare against the worked example in Reading Material.',
              similar_question: similarQ || null,
              recommend_revision: hasSelected
            }
          });
        }
      }

      const topicProgMatch = /^\/api\/topics\/(\d+)\/progress$/.exec(pathname);
      if (topicProgMatch && method === 'PATCH') {
        const user = requireUser(req, res); if (!user) return;
        const topicId = Number(topicProgMatch[1]);
        const topic = db.prepare('SELECT id FROM topics WHERE id = ?').get(topicId);
        if (!topic) return sendJson(res, 404, { error: 'Topic not found' });

        const body = await readJson(req);
        const allowedStatuses = ['Not Started', 'Currently Learning', 'Completed', 'Needs Revision'];
        const existing = db.prepare('SELECT * FROM topic_progress WHERE user_id = ? AND topic_id = ?').get(user.id, topicId);

        let status = body.status !== undefined ? body.status : (existing ? existing.status : 'Not Started');
        if (status === 'Learning') status = 'Currently Learning';
        if (!allowedStatuses.includes(status)) {
          return sendJson(res, 400, { error: 'Invalid status' });
        }
        const isDifficult = body.is_difficult !== undefined ? (body.is_difficult ? 1 : 0) : (existing ? existing.is_difficult : 0);
        const lessonDone = body.lesson_completed !== undefined ? (body.lesson_completed ? 1 : 0) : (existing ? (existing.lesson_completed || 0) : (status === 'Completed' ? 1 : 0));
        const formulaRev = body.formula_revised !== undefined ? (body.formula_revised ? 1 : 0) : (existing ? (existing.formula_revised || 0) : 0);
        const examplesDone = body.examples_completed !== undefined ? (body.examples_completed ? 1 : 0) : (existing ? (existing.examples_completed || 0) : 0);
        const videoDone = body.video_completed !== undefined ? (body.video_completed ? 1 : 0) : (existing ? (existing.video_completed || 0) : 0);
        const readingIdx = body.reading_section_idx !== undefined ? Math.max(0, Number(body.reading_section_idx)) : (existing ? (existing.reading_section_idx || 0) : 0);
        const quizProgJson = body.quiz_in_progress !== undefined
          ? (body.quiz_in_progress ? JSON.stringify(body.quiz_in_progress) : '')
          : (existing ? (existing.quiz_in_progress_json || '') : '');
        const timeSpent = (existing ? (existing.time_spent_sec || 0) : 0) + Math.max(0, Number(body.add_time_sec || 0));
        const lastRevised = body.mark_revised ? todayStr() : (existing ? existing.last_revised_at : '');

        db.prepare(`
          INSERT INTO topic_progress (user_id, topic_id, status, is_difficult, lesson_completed, formula_revised, examples_completed, video_completed, reading_section_idx, quiz_in_progress_json, time_spent_sec, last_revised_at, last_studied_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
          ON CONFLICT(user_id, topic_id) DO UPDATE SET
            status = excluded.status,
            is_difficult = excluded.is_difficult,
            lesson_completed = excluded.lesson_completed,
            formula_revised = excluded.formula_revised,
            examples_completed = excluded.examples_completed,
            video_completed = excluded.video_completed,
            reading_section_idx = excluded.reading_section_idx,
            quiz_in_progress_json = excluded.quiz_in_progress_json,
            time_spent_sec = excluded.time_spent_sec,
            last_revised_at = excluded.last_revised_at,
            last_studied_at = datetime('now'),
            updated_at = datetime('now')
        `).run(user.id, topicId, status, isDifficult, lessonDone, formulaRev, examplesDone, videoDone, readingIdx, quizProgJson, timeSpent, lastRevised);

        if (status === 'Completed' || body.mark_revised || lessonDone) {
          const planRow = db.prepare('SELECT intervals_json FROM study_plans WHERE user_id = ?').get(user.id);
          const intervals = safeJsonParse(planRow?.intervals_json || '[1,3,7,15,30]', [1, 3, 7, 15, 30]);
          const revRow = db.prepare('SELECT * FROM revision_schedules WHERE user_id = ? AND topic_id = ?').get(user.id, topicId);
          if (!revRow) {
            const firstInt = intervals[0] || 1;
            db.prepare('INSERT INTO revision_schedules (user_id, topic_id, stage, interval_days, last_revised_at, next_due_at) VALUES (?, ?, 0, ?, ?, ?)')
              .run(user.id, topicId, firstInt, todayStr(), addDaysStr(todayStr(), firstInt));
          } else if (body.mark_revised) {
            const nextStage = Math.min(intervals.length - 1, revRow.stage + 1);
            const nextInt = intervals[nextStage] || 30;
            db.prepare('UPDATE revision_schedules SET stage = ?, interval_days = ?, last_revised_at = ?, next_due_at = ? WHERE id = ?')
              .run(nextStage, nextInt, todayStr(), addDaysStr(todayStr(), nextInt), revRow.id);
          }

          // Automatically synchronize today's 4-hour daily study plan session when a lesson is completed
          if (lessonDone || status === 'Completed') {
            const subjRow = db.prepare('SELECT s.code FROM topics t JOIN subjects s ON s.id = t.subject_id WHERE t.id = ?').get(topicId);
            const blockIdx = (subjRow && ['EM', 'GA'].includes(subjRow.code)) ? 2 : 0;
            const today = todayStr();
            const sessRow = db.prepare('SELECT * FROM study_sessions WHERE user_id = ? AND study_date = ?').get(user.id, today);
            const curBlocks = sessRow ? safeJsonParse(sessRow.blocks_json, [false, false, false, false, false]) : [false, false, false, false, false];
            curBlocks[blockIdx] = true;
            if (body.mark_revised) curBlocks[3] = true;
            const addHrs = Number(body.add_time_sec || 0) > 0 ? Math.max(0.25, Number((Number(body.add_time_sec) / 3600).toFixed(2))) : 0;
            const newHrs = Number(((sessRow ? Number(sessRow.hours_logged || 0) : 0) + addHrs).toFixed(2));
            db.prepare(`
              INSERT INTO study_sessions (user_id, study_date, day_index, blocks_json, hours_logged, updated_at)
              VALUES (?, ?, 0, ?, ?, datetime('now'))
              ON CONFLICT(user_id, study_date) DO UPDATE SET
                blocks_json = excluded.blocks_json,
                hours_logged = MAX(study_sessions.hours_logged, excluded.hours_logged),
                updated_at = datetime('now')
            `).run(user.id, today, JSON.stringify(curBlocks), newHrs);
          }
        }

        const orderedTopics = db.prepare('SELECT t.id, t.name, s.name AS subject_name FROM topics t JOIN subjects s ON s.id = t.subject_id ORDER BY s.order_idx, t.order_idx, t.id').all();
        const idx = orderedTopics.findIndex(x => x.id === topicId);
        const nextTopic = idx >= 0 && idx + 1 < orderedTopics.length ? orderedTopics[idx + 1] : null;

        return sendJson(res, 200, { ok: true, status, is_difficult: !!isDifficult, lesson_completed: !!lessonDone, formula_revised: !!formulaRev, examples_completed: !!examplesDone, video_completed: !!videoDone, reading_section_idx: readingIdx, quiz_in_progress: quizProgJson ? safeJsonParse(quizProgJson, null) : null, time_spent_sec: timeSpent, last_revised_at: lastRevised, next_topic: nextTopic });
      }

      const topicCodingSubmitMatch = /^\/api\/topics\/(\d+)\/coding-submit$/.exec(pathname);
      if (topicCodingSubmitMatch && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const topicId = Number(topicCodingSubmitMatch[1]);
        const body = await readJson(req);
        const problemKey = String(body.problem_key || '').trim();
        const codeText = String(body.code_text || '');
        const passed = Math.max(0, Number(body.passed_count || 0));
        const total = Math.max(1, Number(body.total_count || 1));
        const status = passed === total ? 'Passed All Test Cases' : `${passed}/${total} Test Cases Passed`;
        const ins = db.prepare(`
          INSERT INTO coding_submissions (user_id, topic_id, problem_key, language, code_text, passed_count, total_count, status, result_json)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(user.id, topicId, problemKey, String(body.language || 'javascript'), codeText, passed, total, status, JSON.stringify(body.results || []));
        const submission = db.prepare('SELECT * FROM coding_submissions WHERE id = ?').get(Number(ins.lastInsertRowid));
        return sendJson(res, 201, { submission });
      }

      // ================= QUESTION PAPERS (PYQ HUB) =================
      if (pathname === '/api/papers' && method === 'GET') {
        const cntPapers = db.prepare('SELECT COUNT(*) AS c FROM question_papers').get().c;
        if (cntPapers === 0) {
          const officialPaperFiles = [
            '2026_CS1.pdf', '2026_CS2.pdf', '2025_CS1.pdf', '2025_CS2.pdf',
            '2024_CS1.pdf', '2024_CS2.pdf', '2023_CS.pdf', '2022_CS.pdf',
            '2021_CS.pdf', '2020_CS.pdf', '2019_CS.pdf', '2018_CS.pdf',
            '2017_CS1.pdf', '2017_CS2.pdf', '2016_CS.pdf', '2015_CS.pdf',
            '2014_CS.pdf', '2013_CS.pdf', '2012_CS.pdf', '2011_CS.pdf',
            '2010_CS.pdf', '2009_CS.pdf', '2008_CS.pdf', '2007_CS.pdf'
          ];
          const adminRow = db.prepare("SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1").get();
          const admId = adminRow ? adminRow.id : null;
          const insCatalogPaper = db.prepare(`
            INSERT OR IGNORE INTO question_papers (
              year, paper_code, session_set, title, source_url, pdf_path,
              verification_status, original_repo, original_file_path, licence, redistribution_allowed, created_by
            ) VALUES (?, 'CS', ?, ?, ?, ?, 'Pending Verification', 'Vikram2005-byte/gate-cs-previous-year-papers', ?, 'Public IIT/IISc GATE Question Papers', 0, ?)
          `);
          for (const f of officialPaperFiles) {
            const pm = /^(\d{4})_CS(\d?)\.pdf$/i.exec(f);
            if (!pm) continue;
            const y = Number(pm[1]);
            const sess = pm[2] ? `Set ${pm[2]}` : 'Single';
            insCatalogPaper.run(
              y, sess, `GATE CS ${y} (${sess})`,
              `https://github.com/Vikram2005-byte/gate-cs-previous-year-papers/blob/main/${f}`,
              `/uploads/papers/${f}`, f, admId
            );
          }
        }
        const year = urlObj.searchParams.get('year');
        const status = urlObj.searchParams.get('status');
        let sql = `
          SELECT qp.*,
            (SELECT COUNT(*) FROM questions q WHERE q.paper_id = qp.id) AS question_count
          FROM question_papers qp WHERE 1=1
        `;
        const params = [];
        if (year) { sql += ' AND qp.year = ?'; params.push(Number(year)); }
        if (status) { sql += ' AND qp.verification_status = ?'; params.push(status); }
        sql += ' ORDER BY qp.year DESC, qp.session_set ASC';
        const papers = db.prepare(sql).all(...params);
        return sendJson(res, 200, { papers });
      }

      if (pathname === '/api/papers' && method === 'POST') {
        const user = requireAdmin(req, res); if (!user) return;
        let fields = {};
        let pdfPath = '';
        let keyPath = '';

        const ct = req.headers['content-type'] || '';
        if (ct.includes('multipart/form-data')) {
          const buf = await readBodyBuffer(req, MAX_UPLOAD_BYTES);
          const parsed = parseMultipart(buf, ct);
          fields = parsed.fields;
          for (const f of parsed.files) {
            const safeName = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}_${path.basename(f.filename).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
            const dest = path.join(uploadsDir, safeName);
            fs.writeFileSync(dest, f.data);
            if (f.fieldName === 'pdf') pdfPath = '/uploads/' + safeName;
            if (f.fieldName === 'answer_key_pdf') keyPath = '/uploads/' + safeName;
          }
        } else {
          fields = await readJson(req);
        }

        const year = Number(fields.year);
        const paperCode = String(fields.paper_code || 'CS').trim() || 'CS';
        const sessionSet = String(fields.session_set || 'Single').trim() || 'Single';
        const title = String(fields.title || `GATE ${paperCode} ${year} (${sessionSet})`).trim();
        const sourceUrl = String(fields.source_url || '').trim();
        const keySource = String(fields.answer_key_source || '').trim();
        const verStatus = fields.verification_status || 'Pending Verification';

        if (!Number.isInteger(year) || year < 1987 || year > 2028) {
          return sendJson(res, 400, { error: 'Year must be between 1987 and 2028.' });
        }
        try {
          const resP = db.prepare(`
            INSERT INTO question_papers (
              year, paper_code, session_set, title, source_url, pdf_path, answer_key_path,
              answer_key_source, verification_status, last_verified_date, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(year, paperCode, sessionSet, title, sourceUrl, pdfPath, keyPath, keySource, verStatus, verStatus === 'Verified Official Source' ? todayStr() : '', user.id);

          const paperId = Number(resP.lastInsertRowid);
          if (sourceUrl) {
            db.prepare('INSERT INTO question_paper_sources (paper_id, label, url, source_type) VALUES (?, ?, ?, ?)')
              .run(paperId, 'Official Source', sourceUrl, 'official');
          }
          db.prepare('INSERT INTO admin_verification_history (entity_type, entity_id, old_status, new_status, note, admin_user_id) VALUES (?, ?, ?, ?, ?, ?)')
            .run('paper', paperId, '', verStatus, 'Created question paper record', user.id);

          const paper = db.prepare('SELECT * FROM question_papers WHERE id = ?').get(paperId);
          return sendJson(res, 201, { paper });
        } catch (err) {
          if (String(err.message).includes('UNIQUE')) {
            return sendJson(res, 409, { error: `Paper for ${year} (${paperCode} - ${sessionSet}) already exists.` });
          }
          throw err;
        }
      }

      const paperDetailMatch = /^\/api\/papers\/(\d+)$/.exec(pathname);
      if (paperDetailMatch && method === 'GET') {
        const paperId = Number(paperDetailMatch[1]);
        const paper = db.prepare('SELECT * FROM question_papers WHERE id = ?').get(paperId);
        if (!paper) return sendJson(res, 404, { error: 'Question paper not found' });
        const sources = db.prepare('SELECT * FROM question_paper_sources WHERE paper_id = ?').all(paperId);
        const questions = db.prepare(`
          SELECT q.*, s.name AS subject_name, t.name AS topic_name,
            sol.steps_md, sol.why_correct, sol.shortcut_method, sol.common_mistakes, sol.source_type AS sol_source
          FROM questions q
          JOIN subjects s ON s.id = q.subject_id
          LEFT JOIN topics t ON t.id = q.topic_id
          LEFT JOIN solutions sol ON sol.question_id = q.id
          WHERE q.paper_id = ?
          ORDER BY q.id
        `).all(paperId).map(q => ({
          ...q,
          options: safeJsonParse(q.options_json, []),
          answer_key: safeJsonParse(q.answer_key_json, null),
          tolerance: safeJsonParse(q.tolerance_json, null),
          solution: (q.steps_md || q.why_correct) ? {
            steps_md: q.steps_md,
            why_correct: q.why_correct,
            shortcut_method: q.shortcut_method,
            common_mistakes: q.common_mistakes,
            source_type: q.sol_source
          } : null
        }));
        return sendJson(res, 200, { paper, sources, questions });
      }

      // Import verified PYQ mappings (preserves original PYQ import functionality)
      if (pathname === '/api/papers/import-pyqs' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const rows = Array.isArray(body.rows) ? body.rows : [];
        if (!rows.length) return sendJson(res, 400, { error: 'No PYQ rows provided.' });

        const subjects = db.prepare('SELECT id, name, code FROM subjects').all();
        const topics = db.prepare('SELECT id, subject_id, name FROM topics ORDER BY order_idx, id').all();
        let imported = 0;
        const errors = [];

        const insMap = db.prepare(`
          INSERT INTO pyq_topic_mappings (subject_id, topic_id, year, marks, source_label, created_by)
          VALUES (?, ?, ?, ?, ?, ?)
        `);

        rows.forEach((r, idx) => {
          const y = Number(r.year);
          const marks = Number(r.marks);
          const src = String(r.source || '').trim();
          const subjQuery = String(r.subject || '').trim().toLowerCase();
          const subj = subjects.find(s => s.name.toLowerCase() === subjQuery || s.code.toLowerCase() === subjQuery);
          if (!Number.isInteger(y) || y < 1987 || y > 2027) {
            errors.push(`Row ${idx + 1}: year must be 1987–2027`);
            return;
          }
          if (!subj) {
            errors.push(`Row ${idx + 1}: unknown subject "${r.subject}"`);
            return;
          }
          const sTopics = topics.filter(t => t.subject_id === subj.id);
          let topic = null;
          if (/^\d+$/.test(String(r.topic || '').trim())) {
            topic = sTopics[Number(r.topic) - 1];
          } else {
            const tq = String(r.topic || '').trim().toLowerCase();
            topic = sTopics.find(t => t.name.toLowerCase() === tq || t.name.toLowerCase().includes(tq));
          }
          if (!topic) {
            errors.push(`Row ${idx + 1}: unknown topic "${r.topic}" for ${subj.name}`);
            return;
          }
          if (!(marks > 0 && marks <= 2)) {
            errors.push(`Row ${idx + 1}: marks must be 1 or 2`);
            return;
          }
          if (!src) {
            errors.push(`Row ${idx + 1}: source is required`);
            return;
          }
          insMap.run(subj.id, topic.id, y, marks, src, user.id);
          imported++;
        });

        return sendJson(res, 200, { imported, errors });
      }

      if (pathname === '/api/pyq-mappings' && method === 'GET') {
        const rows = db.prepare(`
          SELECT m.*, s.name AS subject_name, t.name AS topic_name
          FROM pyq_topic_mappings m
          JOIN subjects s ON s.id = m.subject_id
          JOIN topics t ON t.id = m.topic_id
          ORDER BY m.year DESC, m.id DESC
        `).all();
        return sendJson(res, 200, { mappings: rows });
      }

      if (pathname === '/api/pyq-mappings' && method === 'DELETE') {
        const user = requireUser(req, res); if (!user) return;
        if (user.role === 'admin') {
          db.prepare('DELETE FROM pyq_topic_mappings').run();
        } else {
          db.prepare('DELETE FROM pyq_topic_mappings WHERE created_by = ?').run(user.id);
        }
        return sendJson(res, 200, { ok: true });
      }

      // ================= QUESTION BANK & SOLUTIONS =================
      if (pathname === '/api/questions' && method === 'GET') {
        const sp = urlObj.searchParams;
        const subjectId = sp.get('subject_id');
        const unitId = sp.get('unit_id');
        const topicId = sp.get('topic_id');
        const subtopic = (sp.get('subtopic') || '').trim().toLowerCase();
        const qType = sp.get('q_type');
        const difficulty = sp.get('difficulty');
        const marks = sp.get('marks');
        const isPyq = sp.get('is_pyq');
        const year = sp.get('year');
        const hasAnswer = sp.get('has_answer');
        const hasSolution = sp.get('has_solution');
        const limit = Math.min(200, Math.max(1, Number(sp.get('limit') || 60)));
        const offset = Math.max(0, Number(sp.get('offset') || 0));
        const q = (sp.get('q') || '').trim().toLowerCase();

        let whereSql = ' WHERE q.is_approved = 1';
        const params = [];
        if (subjectId) { whereSql += ' AND q.subject_id = ?'; params.push(Number(subjectId)); }
        if (unitId) { whereSql += ' AND q.unit_id = ?'; params.push(Number(unitId)); }
        if (topicId) { whereSql += ' AND q.topic_id = ?'; params.push(Number(topicId)); }
        if (subtopic) { whereSql += ' AND LOWER(q.subtopic_name) LIKE ?'; params.push(`%${subtopic}%`); }
        if (qType) { whereSql += ' AND q.q_type = ?'; params.push(qType); }
        if (difficulty) { whereSql += ' AND q.difficulty = ?'; params.push(difficulty); }
        if (marks) { whereSql += ' AND q.marks = ?'; params.push(Number(marks)); }
        if (isPyq !== null && isPyq !== '') { whereSql += ' AND q.is_pyq = ?'; params.push(Number(isPyq)); }
        if (year) { whereSql += ' AND q.year = ?'; params.push(Number(year)); }
        if (hasAnswer === '1') { whereSql += " AND q.answer_status != 'missing'"; }
        if (hasAnswer === '0') { whereSql += " AND q.answer_status = 'missing'"; }
        if (hasSolution === '1') { whereSql += ' AND q.solution_available = 1'; }
        if (hasSolution === '0') { whereSql += ' AND q.solution_available = 0'; }
        if (q) {
          whereSql += " AND (LOWER(q.stem) LIKE ? OR LOWER(s.name) LIKE ? OR LOWER(COALESCE(t.name,'')) LIKE ? OR LOWER(q.subtopic_name) LIKE ? OR LOWER(q.question_number) LIKE ?)";
          params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
        }

        const total = db.prepare(`
          SELECT COUNT(*) AS c FROM questions q
          JOIN subjects s ON s.id = q.subject_id
          LEFT JOIN topics t ON t.id = q.topic_id
          ${whereSql}
        `).get(...params).c;

        const rows = db.prepare(`
          SELECT q.*, s.name AS subject_name, u.name AS unit_name, t.name AS topic_name,
            sol.id AS solution_id, sol.source_type AS solution_source_type
          FROM questions q
          JOIN subjects s ON s.id = q.subject_id
          LEFT JOIN units u ON u.id = q.unit_id
          LEFT JOIN topics t ON t.id = q.topic_id
          LEFT JOIN solutions sol ON sol.question_id = q.id
          ${whereSql}
          ORDER BY COALESCE(q.year, 9999) DESC, q.id ASC
          LIMIT ? OFFSET ?
        `).all(...params, limit, offset).map(r => ({
          ...r,
          options: safeJsonParse(r.options_json, []),
          answer_key: safeJsonParse(r.answer_key_json, null),
          tolerance: safeJsonParse(r.tolerance_json, null),
          has_solution: !!(r.solution_available || r.solution_id)
        }));

        const years = db.prepare('SELECT DISTINCT year FROM questions WHERE year IS NOT NULL ORDER BY year DESC').all().map(y => y.year);
        return sendJson(res, 200, { questions: rows, total, limit, offset, years });
      }

      if (pathname === '/api/questions' && method === 'POST') {
        const user = requireAdmin(req, res); if (!user) return;
        const body = await readJson(req);
        const subjectId = Number(body.subject_id);
        const topicId = body.topic_id ? Number(body.topic_id) : null;
        const paperId = body.paper_id ? Number(body.paper_id) : null;
        const qType = body.q_type;
        const marks = Number(body.marks || 1);
        const difficulty = body.difficulty || 'Medium';
        const stem = String(body.stem || '').trim();
        const options = Array.isArray(body.options) ? body.options : [];
        const answerKey = body.answer_key;
        const isPyq = body.is_pyq ? 1 : 0;
        const year = body.year ? Number(body.year) : null;
        const sessionSet = String(body.session_set || '').trim();
        const sourceRef = String(body.source_ref || '').trim();
        const verStatus = body.verification_status || 'Pending Verification';

        if (!subjectId || !['MCQ', 'MSQ', 'NAT'].includes(qType) || !stem || answerKey === undefined || answerKey === null || answerKey === '') {
          return sendJson(res, 400, { error: 'Subject, valid question type, question stem, and answer are required.' });
        }
        const topicRow = topicId ? db.prepare('SELECT unit_id FROM topics WHERE id = ?').get(topicId) : null;
        const uniqueHash = crypto.createHash('sha256').update(`${subjectId}|${qType}|${stem}`).digest('hex').slice(0, 24);

        try {
          const resQ = db.prepare(`
            INSERT INTO questions (
              paper_id, subject_id, unit_id, topic_id, q_type, marks, difficulty, stem,
              options_json, answer_key_json, answer_source, verification_status, source_ref,
              is_pyq, year, session_set, unique_hash, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            paperId, subjectId, topicRow ? topicRow.unit_id : null, topicId, qType, marks, difficulty, stem,
            JSON.stringify(options), JSON.stringify(answerKey), body.answer_source || verStatus, verStatus,
            sourceRef, isPyq, year, sessionSet, uniqueHash, user.id
          );
          const qId = Number(resQ.lastInsertRowid);

          if (options.length) {
            const labels = ['A', 'B', 'C', 'D', 'E'];
            const insOpt = db.prepare('INSERT INTO options (question_id, opt_index, label, text_val, is_correct) VALUES (?, ?, ?, ?, ?)');
            options.forEach((optText, idx) => {
              const isCorr = Array.isArray(answerKey) ? answerKey.includes(idx) : Number(answerKey) === idx;
              insOpt.run(qId, idx, labels[idx] || String(idx + 1), String(optText), isCorr ? 1 : 0);
            });
          }

          if (isPyq && year && topicId) {
            db.prepare('INSERT INTO pyq_topic_mappings (question_id, subject_id, topic_id, year, marks, source_label, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)')
              .run(qId, subjectId, topicId, year, marks, sourceRef || `GATE ${year}`, user.id);
          }

          if (body.solution && (body.solution.steps_md || body.solution.why_correct)) {
            const sol = body.solution;
            db.prepare(`
              INSERT INTO solutions (question_id, steps_md, why_correct, why_incorrect_json, shortcut_method, common_mistakes, related_concepts, formula_ref, source_type, author_id)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
              qId, String(sol.steps_md || sol.why_correct || ''), String(sol.why_correct || ''),
              JSON.stringify(sol.why_incorrect || []), String(sol.shortcut_method || ''),
              String(sol.common_mistakes || ''), String(sol.related_concepts || ''),
              String(sol.formula_ref || ''), sol.source_type || verStatus, user.id
            );
          }

          return sendJson(res, 201, { id: qId });
        } catch (err) {
          if (String(err.message).includes('UNIQUE')) {
            return sendJson(res, 409, { error: 'Duplicate question detected (identical stem already exists).' });
          }
          throw err;
        }
      }

      const qDetailMatch = /^\/api\/questions\/(\d+)$/.exec(pathname);
      if (qDetailMatch && method === 'GET') {
        const qId = Number(qDetailMatch[1]);
        const user = getReqUser(req);
        const qRow = db.prepare(`
          SELECT q.*, s.name AS subject_name, u.name AS unit_name, t.name AS topic_name
          FROM questions q
          JOIN subjects s ON s.id = q.subject_id
          LEFT JOIN units u ON u.id = q.unit_id
          LEFT JOIN topics t ON t.id = q.topic_id
          WHERE q.id = ?
        `).get(qId);
        if (!qRow) return sendJson(res, 404, { error: 'Question not found' });

        const sol = db.prepare('SELECT * FROM solutions WHERE question_id = ?').get(qId);
        const related = db.prepare(`
          SELECT id, stem, q_type, marks, difficulty, is_pyq, year
          FROM questions
          WHERE subject_id = ? AND id != ?
          ORDER BY (topic_id = ?) DESC, id ASC
          LIMIT 5
        `).all(qRow.subject_id, qId, qRow.topic_id || 0);

        const bookmarked = user
          ? !!db.prepare("SELECT id FROM bookmarks WHERE user_id = ? AND entity_type = 'question' AND entity_id = ?").get(user.id, qId)
          : false;
        const sources = db.prepare('SELECT * FROM question_sources WHERE question_id = ? ORDER BY id ASC').all(qId);

        return sendJson(res, 200, {
          question: {
            ...qRow,
            options: safeJsonParse(qRow.options_json, []),
            answer_key: safeJsonParse(qRow.answer_key_json, null),
            tolerance: safeJsonParse(qRow.tolerance_json, null),
            bookmarked,
            sources
          },
          solution: sol ? {
            ...sol,
            why_incorrect: safeJsonParse(sol.why_incorrect_json, [])
          } : null,
          related
        });
      }

      const qSolMatch = /^\/api\/questions\/(\d+)\/solution$/.exec(pathname);
      if (qSolMatch && method === 'PUT') {
        const user = requireAdmin(req, res); if (!user) return;
        const qId = Number(qSolMatch[1]);
        const body = await readJson(req);
        db.prepare(`
          INSERT INTO solutions (question_id, steps_md, why_correct, why_incorrect_json, shortcut_method, common_mistakes, related_concepts, formula_ref, source_type, author_id, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
          ON CONFLICT(question_id) DO UPDATE SET
            steps_md = excluded.steps_md,
            why_correct = excluded.why_correct,
            why_incorrect_json = excluded.why_incorrect_json,
            shortcut_method = excluded.shortcut_method,
            common_mistakes = excluded.common_mistakes,
            related_concepts = excluded.related_concepts,
            formula_ref = excluded.formula_ref,
            source_type = excluded.source_type,
            author_id = excluded.author_id,
            updated_at = datetime('now')
        `).run(
          qId, String(body.steps_md || ''), String(body.why_correct || ''),
          JSON.stringify(body.why_incorrect || []), String(body.shortcut_method || ''),
          String(body.common_mistakes || ''), String(body.related_concepts || ''),
          String(body.formula_ref || ''), body.source_type || 'Independently Prepared', user.id
        );
        return sendJson(res, 200, { ok: true });
      }

      // ================= PRACTICE TESTS & MOCK EXAMS =================
      if (pathname === '/api/tests/generate' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const mode = String(body.mode || 'Custom Test');
        const count = Math.min(65, Math.max(1, Number(body.count || 15)));
        const subjectIds = Array.isArray(body.subject_ids) ? body.subject_ids.map(Number).filter(Boolean) : [];
        const topicIds = Array.isArray(body.topic_ids) ? body.topic_ids.map(Number).filter(Boolean) : [];
        const difficulty = body.difficulty || '';
        const qType = body.q_type || '';
        const marks = body.marks ? Number(body.marks) : null;
        const year = body.year ? Number(body.year) : null;
        const attemptStatus = body.attempt_status || 'all'; // all | unattempted | incorrect
        const onlyPyq = mode === 'Previous Year Question Practice' || !!body.only_pyq;
        const excludePyq = !!body.exclude_pyq;
        const explicitIds = Array.isArray(body.question_ids) ? body.question_ids.map(Number).filter(Boolean) : [];

        let sql = `
          SELECT q.*, s.name AS subject_name, s.code AS subject_code, t.name AS topic_name
          FROM questions q
          JOIN subjects s ON s.id = q.subject_id
          LEFT JOIN topics t ON t.id = q.topic_id
          WHERE q.is_approved = 1 AND q.answer_status != 'missing'
        `;
        const params = [];
        if (explicitIds.length) {
          sql += ` AND q.id IN (${explicitIds.map(() => '?').join(',')})`;
          params.push(...explicitIds);
        } else {
          if (subjectIds.length) {
            sql += ` AND q.subject_id IN (${subjectIds.map(() => '?').join(',')})`;
            params.push(...subjectIds);
          }
          if (topicIds.length) {
            sql += ` AND q.topic_id IN (${topicIds.map(() => '?').join(',')})`;
            params.push(...topicIds);
          }
          if (difficulty) { sql += ' AND q.difficulty = ?'; params.push(difficulty); }
          if (qType) { sql += ' AND q.q_type = ?'; params.push(qType); }
          if (marks) { sql += ' AND q.marks = ?'; params.push(marks); }
          if (year) { sql += ' AND q.year = ?'; params.push(year); }
          if (onlyPyq) { sql += ' AND q.is_pyq = 1'; }
          else if (excludePyq) { sql += ' AND q.is_pyq = 0'; }
          if (attemptStatus === 'unattempted') {
            sql += ' AND q.id NOT IN (SELECT question_id FROM user_answers WHERE user_id = ?)';
            params.push(user.id);
          } else if (attemptStatus === 'incorrect') {
            sql += ' AND q.id IN (SELECT question_id FROM error_notebook WHERE user_id = ? AND question_id IS NOT NULL)';
            params.push(user.id);
          }
        }

        let pool = db.prepare(sql).all(...params);
        if (mode === 'Full-Length GATE Mock') {
          const ga = pool.filter(x => x.subject_code === 'GA').sort(() => Math.random() - 0.5).slice(0, 10);
          const tech = pool.filter(x => x.subject_code !== 'GA').sort(() => Math.random() - 0.5).slice(0, 55);
          pool = [...ga, ...tech];
        } else {
          pool = pool.sort(() => Math.random() - 0.5).slice(0, count);
        }

        const questions = pool.map(q => ({
          id: q.id,
          subject_id: q.subject_id,
          subject_name: q.subject_name,
          subject_code: q.subject_code,
          topic_id: q.topic_id,
          topic_name: q.topic_name,
          q_type: q.q_type,
          marks: q.marks,
          difficulty: q.difficulty,
          stem: q.stem,
          options: safeJsonParse(q.options_json, []),
          is_pyq: !!q.is_pyq,
          year: q.year,
          answer_source: q.answer_source,
          verification_status: q.verification_status
        }));

        return sendJson(res, 200, {
          mode,
          questions,
          time_limit_min: mode === 'Full-Length GATE Mock' ? 180 : Number(body.time_limit_min || Math.ceil(questions.length * 1.5))
        });
      }

      if (pathname === '/api/tests/submit' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const mode = String(body.mode || 'Practice Test');
        const title = String(body.title || mode);
        const answers = Array.isArray(body.answers) ? body.answers : [];
        const durationSec = Math.max(0, Number(body.duration_sec || 0));

        if (!answers.length) return sendJson(res, 400, { error: 'No questions submitted.' });

        let totalMarks = 0;
        let maxMarks = 0;
        let correctCount = 0;
        let wrongCount = 0;
        let unattemptedCount = 0;

        const graded = [];
        const qStmt = db.prepare(`
          SELECT q.*, s.name AS subject_name, t.name AS topic_name, sol.steps_md, sol.why_correct, sol.shortcut_method, sol.source_type AS sol_source
          FROM questions q
          JOIN subjects s ON s.id = q.subject_id
          LEFT JOIN topics t ON t.id = q.topic_id
          LEFT JOIN solutions sol ON sol.question_id = q.id
          WHERE q.id = ?
        `);

        for (const ans of answers) {
          const q = qStmt.get(Number(ans.question_id));
          if (!q) continue;
          const expected = safeJsonParse(q.answer_key_json, null);
          const sel = ans.selected;
          const isUnattempted = sel === null || sel === undefined || sel === '' || (Array.isArray(sel) && sel.length === 0);

          maxMarks += q.marks;
          let isCorrect = false;
          let awarded = 0;

          if (isUnattempted) {
            unattemptedCount++;
          } else if (expected === 'MTA') {
            isCorrect = true;
            awarded = q.marks;
            correctCount++;
            totalMarks += awarded;
          } else {
            if (q.q_type === 'MCQ') {
              isCorrect = Number(sel) === Number(expected);
              awarded = isCorrect ? q.marks : -(q.marks / 3);
            } else if (q.q_type === 'MSQ') {
              const aArr = Array.isArray(sel) ? sel.map(Number).sort((a, b) => a - b) : [];
              const eArr = Array.isArray(expected) ? expected.map(Number).sort((a, b) => a - b) : [];
              isCorrect = aArr.length === eArr.length && aArr.every((v, idx) => v === eArr[idx]);
              awarded = isCorrect ? q.marks : 0; // No negative marking for MSQ in GATE
            } else if (q.q_type === 'NAT') {
              const numVal = Number(sel);
              const expVal = Number(expected);
              const tol = safeJsonParse(q.tolerance_json, null);
              if (Number.isFinite(numVal)) {
                if (tol && tol.lower !== undefined && tol.upper !== undefined) {
                  isCorrect = numVal >= Number(tol.lower) && numVal <= Number(tol.upper);
                } else {
                  const eps = (tol && tol.abs !== undefined) ? Math.max(0.01, Number(tol.abs)) : 0.01;
                  isCorrect = Math.abs(numVal - expVal) <= eps;
                }
              }
              awarded = isCorrect ? q.marks : 0; // No negative marking for NAT in GATE
            }

            if (isCorrect) correctCount++;
            else wrongCount++;
            totalMarks += awarded;
          }

          graded.push({
            q,
            expected,
            sel,
            isUnattempted,
            isCorrect,
            awarded: Math.round(awarded * 100) / 100,
            timeSpentSec: Math.max(0, Number(ans.time_spent_sec || 0)),
            markedReview: ans.marked_review ? 1 : 0
          });
        }

        totalMarks = Math.round(totalMarks * 100) / 100;
        const attRes = db.prepare(`
          INSERT INTO test_attempts (user_id, mode, title, config_json, total_marks, max_marks, correct_count, wrong_count, unattempted_count, duration_sec)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(user.id, mode, title, JSON.stringify(body.config || {}), totalMarks, maxMarks, correctCount, wrongCount, unattemptedCount, durationSec);

        const attemptId = Number(attRes.lastInsertRowid);
        const insAns = db.prepare(`
          INSERT INTO user_answers (attempt_id, user_id, question_id, selected_json, is_correct, marks_awarded, time_spent_sec, marked_review)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const planRow = db.prepare('SELECT intervals_json FROM study_plans WHERE user_id = ?').get(user.id);
        const intervals = safeJsonParse(planRow?.intervals_json || '[1,3,7,15,30]', [1, 3, 7, 15, 30]);
        const firstDue = addDaysStr(todayStr(), intervals[0] || 1);

        for (const g of graded) {
          insAns.run(attemptId, user.id, g.q.id, JSON.stringify(g.sel ?? null), g.isCorrect ? 1 : 0, g.awarded, g.timeSpentSec, g.markedReview);

          // Automatically record wrong answers into Error Notebook
          if (!g.isUnattempted && !g.isCorrect) {
            const existingErr = db.prepare('SELECT id, wrong_count FROM error_notebook WHERE user_id = ? AND question_id = ?').get(user.id, g.q.id);
            const opts = safeJsonParse(g.q.options_json, []);
            const fmtAns = val => {
              if (Array.isArray(val)) return val.map(i => opts[i] ?? i).join(', ');
              if (g.q.q_type === 'MCQ' && opts[val] !== undefined) return opts[val];
              return String(val);
            };
            if (existingErr) {
              db.prepare('UPDATE error_notebook SET wrong_count = wrong_count + 1, selected_answer = ?, stage = 0, next_due_at = ? WHERE id = ?')
                .run(fmtAns(g.sel), firstDue, existingErr.id);
            } else {
              db.prepare(`
                INSERT INTO error_notebook (user_id, question_id, subject_id, topic_id, question_text, selected_answer, correct_answer, explanation, stage, next_due_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
              `).run(
                user.id, g.q.id, g.q.subject_id, g.q.topic_id, g.q.stem,
                fmtAns(g.sel), fmtAns(g.expected),
                g.q.why_correct || g.q.steps_md || 'Solution not available yet',
                firstDue
              );
            }
          }
        }

        return sendJson(res, 201, {
          attempt_id: attemptId,
          mode,
          title,
          total_marks: totalMarks,
          max_marks: maxMarks,
          correct_count: correctCount,
          wrong_count: wrongCount,
          unattempted_count: unattemptedCount,
          duration_sec: durationSec,
          accuracy: (correctCount + wrongCount) ? Math.round((correctCount / (correctCount + wrongCount)) * 100) : 0,
          note: 'Calculated using standard GATE marking pattern. Not an official GATE score or rank prediction.',
          items: graded.map(g => ({
            question_id: g.q.id,
            subject_id: g.q.subject_id,
            topic_id: g.q.topic_id,
            subject_name: g.q.subject_name,
            topic_name: g.q.topic_name,
            q_type: g.q.q_type,
            difficulty: g.q.difficulty,
            is_pyq: !!g.q.is_pyq,
            answer_source: g.q.answer_source,
            marks: g.q.marks,
            stem: g.q.stem,
            options: safeJsonParse(g.q.options_json, []),
            selected: g.sel,
            expected: g.expected,
            is_unattempted: g.isUnattempted,
            is_correct: g.isCorrect,
            marks_awarded: g.awarded,
            time_spent_sec: g.timeSpentSec,
            solution: (g.q.steps_md || g.q.why_correct)
              ? { steps_md: g.q.steps_md, why_correct: g.q.why_correct, shortcut_method: g.q.shortcut_method, source_type: g.q.sol_source }
              : null
          }))
        });
      }

      if (pathname === '/api/tests/attempts' && method === 'GET') {
        const user = requireUser(req, res); if (!user) return;
        const attempts = db.prepare('SELECT * FROM test_attempts WHERE user_id = ? ORDER BY submitted_at DESC, id DESC').all(user.id);
        return sendJson(res, 200, { attempts });
      }

      const attemptMatch = /^\/api\/tests\/attempts\/(\d+)$/.exec(pathname);
      if (attemptMatch && method === 'GET') {
        const user = requireUser(req, res); if (!user) return;
        const att = db.prepare('SELECT * FROM test_attempts WHERE id = ? AND user_id = ?').get(Number(attemptMatch[1]), user.id);
        if (!att) return sendJson(res, 404, { error: 'Attempt not found' });
        const items = db.prepare(`
          SELECT ua.*, q.subject_id, q.topic_id, q.difficulty, q.is_pyq, q.answer_source, q.stem, q.q_type, q.marks, q.options_json, q.answer_key_json,
            s.name AS subject_name, t.name AS topic_name, sol.steps_md, sol.why_correct, sol.shortcut_method, sol.source_type AS sol_source
          FROM user_answers ua
          JOIN questions q ON q.id = ua.question_id
          JOIN subjects s ON s.id = q.subject_id
          LEFT JOIN topics t ON t.id = q.topic_id
          LEFT JOIN solutions sol ON sol.question_id = q.id
          WHERE ua.attempt_id = ?
          ORDER BY ua.id
        `).all(att.id).map(r => ({
          ...r,
          options: safeJsonParse(r.options_json, []),
          selected: safeJsonParse(r.selected_json, null),
          expected: safeJsonParse(r.answer_key_json, null),
          solution: (r.steps_md || r.why_correct) ? { steps_md: r.steps_md, why_correct: r.why_correct, shortcut_method: r.shortcut_method, source_type: r.sol_source } : null
        }));
        return sendJson(res, 200, { attempt: att, items });
      }

      // ================= VIDEO LECTURES =================
      if (pathname === '/api/videos' && method === 'GET') {
        const user = getReqUser(req);
        const videos = db.prepare(`
          SELECT v.*, s.name AS subject_name, t.name AS topic_name
          FROM videos v
          JOIN subjects s ON s.id = v.subject_id
          LEFT JOIN topics t ON t.id = v.topic_id
          WHERE v.is_shared = 1 ${user ? 'OR v.added_by = ?' : ''}
          ORDER BY s.order_idx ASC, COALESCE(t.order_idx, 999) ASC, v.sort_order ASC, v.id ASC
        `).all(...(user ? [user.id] : []));

        const progMap = {};
        if (user) {
          db.prepare('SELECT * FROM user_video_progress WHERE user_id = ?').all(user.id)
            .forEach(p => { progMap[p.video_id] = p; });
        }
        return sendJson(res, 200, {
          videos: videos.map(v => {
            const pr = progMap[v.id];
            return {
              ...v,
              user_status: pr ? pr.status : 'unwatched',
              timestamps: pr ? safeJsonParse(pr.timestamps_json, []) : [],
              personal_note: pr ? pr.personal_note : ''
            };
          })
        });
      }

      if (pathname === '/api/videos' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const subjectId = Number(body.subject_id);
        const topicId = body.topic_id ? Number(body.topic_id) : null;
        const title = String(body.title || '').trim();
        const url = String(body.url || '').trim();
        if (!subjectId || !title || !/^https?:\/\//i.test(url)) {
          return sendJson(res, 400, { error: 'Subject, title, and a valid http/https video URL are required.' });
        }
        const isShared = user.role === 'admin' && body.is_shared !== false ? 1 : 0;
        const verStatus = user.role === 'admin' ? (body.verification_status || 'Verified Official Source') : 'Unverified';
        const resV = db.prepare(`
          INSERT INTO videos (subject_id, topic_id, title, instructor, channel, url, duration_text, verification_status, is_shared, added_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(subjectId, topicId, title, String(body.instructor || ''), String(body.channel || ''), url, String(body.duration_text || ''), verStatus, isShared, user.id);
        return sendJson(res, 201, { id: Number(resV.lastInsertRowid) });
      }

      const vidProgMatch = /^\/api\/videos\/(\d+)\/progress$/.exec(pathname);
      if (vidProgMatch && method === 'PATCH') {
        const user = requireUser(req, res); if (!user) return;
        const videoId = Number(vidProgMatch[1]);
        const body = await readJson(req);
        const existing = db.prepare('SELECT * FROM user_video_progress WHERE user_id = ? AND video_id = ?').get(user.id, videoId);
        const status = body.status || (existing ? existing.status : 'unwatched');
        const timestamps = body.timestamps !== undefined ? body.timestamps : safeJsonParse(existing?.timestamps_json || '[]', []);
        const personalNote = body.personal_note !== undefined ? String(body.personal_note) : (existing ? existing.personal_note : '');
        db.prepare(`
          INSERT INTO user_video_progress (user_id, video_id, status, timestamps_json, personal_note, updated_at)
          VALUES (?, ?, ?, ?, ?, datetime('now'))
          ON CONFLICT(user_id, video_id) DO UPDATE SET
            status = excluded.status,
            timestamps_json = excluded.timestamps_json,
            personal_note = excluded.personal_note,
            updated_at = datetime('now')
        `).run(user.id, videoId, status, JSON.stringify(timestamps), personalNote);
        return sendJson(res, 200, { ok: true });
      }

      // ================= STUDY NOTES & UPLOADED PDFS =================
      if (pathname === '/api/notes' && method === 'GET') {
        const user = requireUser(req, res); if (!user) return;
        const notes = db.prepare(`
          SELECT n.*, s.name AS subject_name, t.name AS topic_name
          FROM notes n
          LEFT JOIN subjects s ON s.id = n.subject_id
          LEFT JOIN topics t ON t.id = n.topic_id
          WHERE n.user_id = ?
          ORDER BY n.updated_at DESC, n.id DESC
        `).all(user.id).map(n => ({ ...n, tags: safeJsonParse(n.tags_json, []) }));
        return sendJson(res, 200, { notes });
      }

      if (pathname === '/api/notes' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const title = String(body.title || '').trim();
        if (!title) return sendJson(res, 400, { error: 'Note title is required.' });
        const tags = Array.isArray(body.tags) ? body.tags : String(body.tags || '').split(',').map(x => x.trim()).filter(Boolean);
        const resN = db.prepare(`
          INSERT INTO notes (user_id, subject_id, topic_id, category, folder, title, content_md, tags_json, is_bookmarked)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          user.id, body.subject_id ? Number(body.subject_id) : null, body.topic_id ? Number(body.topic_id) : null,
          body.category || 'Personal Notes', String(body.folder || 'General'), title,
          String(body.content_md || ''), JSON.stringify(tags), body.is_bookmarked ? 1 : 0
        );
        const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(Number(resN.lastInsertRowid));
        return sendJson(res, 201, { note: { ...note, tags } });
      }

      const noteMatch = /^\/api\/notes\/(\d+)$/.exec(pathname);
      if (noteMatch && method === 'PUT') {
        const user = requireUser(req, res); if (!user) return;
        const noteId = Number(noteMatch[1]);
        const existing = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?').get(noteId, user.id);
        if (!existing) return sendJson(res, 404, { error: 'Note not found' });
        const body = await readJson(req);
        const tags = body.tags !== undefined
          ? (Array.isArray(body.tags) ? body.tags : String(body.tags).split(',').map(x => x.trim()).filter(Boolean))
          : safeJsonParse(existing.tags_json, []);
        db.prepare(`
          UPDATE notes SET
            subject_id = ?, topic_id = ?, category = ?, folder = ?, title = ?,
            content_md = ?, tags_json = ?, is_bookmarked = ?, updated_at = datetime('now')
          WHERE id = ? AND user_id = ?
        `).run(
          body.subject_id !== undefined ? (body.subject_id ? Number(body.subject_id) : null) : existing.subject_id,
          body.topic_id !== undefined ? (body.topic_id ? Number(body.topic_id) : null) : existing.topic_id,
          body.category || existing.category,
          body.folder !== undefined ? String(body.folder) : existing.folder,
          body.title !== undefined ? String(body.title).trim() : existing.title,
          body.content_md !== undefined ? String(body.content_md) : existing.content_md,
          JSON.stringify(tags),
          body.is_bookmarked !== undefined ? (body.is_bookmarked ? 1 : 0) : existing.is_bookmarked,
          noteId, user.id
        );
        return sendJson(res, 200, { ok: true });
      }
      if (noteMatch && method === 'DELETE') {
        const user = requireUser(req, res); if (!user) return;
        db.prepare('DELETE FROM notes WHERE id = ? AND user_id = ?').run(Number(noteMatch[1]), user.id);
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/resources' && method === 'GET') {
        const user = getReqUser(req);
        const resources = db.prepare(`
          SELECT r.*, s.name AS subject_name, t.name AS topic_name
          FROM uploaded_resources r
          LEFT JOIN subjects s ON s.id = r.subject_id
          LEFT JOIN topics t ON t.id = r.topic_id
          WHERE r.is_shared = 1 ${user ? 'OR r.user_id = ?' : ''}
          ORDER BY r.id DESC
        `).all(...(user ? [user.id] : []));
        return sendJson(res, 200, { resources });
      }

      if (pathname === '/api/resources/library' && method === 'GET') {
        const sp = urlObj.searchParams;
        const subjectId = sp.get('subject_id');
        const rType = sp.get('resource_type');
        const rCat = sp.get('resource_category');
        const rStatus = sp.get('resource_status');
        const q = (sp.get('q') || '').trim().toLowerCase();
        let sql = `
          SELECT sr.*, s.name AS subject_name, t.name AS topic_name
          FROM study_resources sr
          LEFT JOIN subjects s ON s.id = sr.subject_id
          LEFT JOIN topics t ON t.id = sr.topic_id
          WHERE sr.is_approved = 1
        `;
        const params = [];
        if (subjectId) { sql += ' AND sr.subject_id = ?'; params.push(Number(subjectId)); }
        if (rType) { sql += ' AND sr.resource_type = ?'; params.push(rType); }
        if (rCat) { sql += ' AND sr.resource_category = ?'; params.push(rCat); }
        if (rStatus) { sql += ' AND sr.resource_status = ?'; params.push(rStatus); }
        if (q) { sql += ' AND (LOWER(sr.title) LIKE ? OR LOWER(sr.content_md) LIKE ? OR LOWER(sr.author_publisher) LIKE ?)'; params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
        sql += ' ORDER BY COALESCE(s.order_idx, 99), sr.resource_category, sr.resource_type, sr.title';
        const items = db.prepare(sql).all(...params);
        return sendJson(res, 200, { items });
      }

      if (pathname === '/api/coverage/audit' && method === 'GET') {
        const subjects = db.prepare('SELECT id, code, name FROM subjects ORDER BY order_idx, id').all();
        const perSubject = subjects.map(s => ({
          subject_id: s.id,
          code: s.code,
          subject_name: s.name,
          ...computeSubjectCoverage(db, s.id)
        }));
        const totals = perSubject.reduce((acc, s) => ({
          total_topics: acc.total_topics + s.total_topics,
          topics_with_reading: acc.topics_with_reading + s.topics_with_reading,
          topics_with_examples: acc.topics_with_examples + s.topics_with_examples,
          topics_with_formulas: acc.topics_with_formulas + s.topics_with_formulas,
          topics_with_pyqs: acc.topics_with_pyqs + s.topics_with_pyqs,
          topics_with_practice: acc.topics_with_practice + s.topics_with_practice,
          topics_with_diagrams: acc.topics_with_diagrams + s.topics_with_diagrams
        }), { total_topics: 0, topics_with_reading: 0, topics_with_examples: 0, topics_with_formulas: 0, topics_with_pyqs: 0, topics_with_practice: 0, topics_with_diagrams: 0 });
        return sendJson(res, 200, {
          syllabus_meta: getSyllabusMeta(db),
          totals: {
            ...totals,
            reading_pct: totals.total_topics ? Math.round((totals.topics_with_reading / totals.total_topics) * 100) : 0,
            examples_pct: totals.total_topics ? Math.round((totals.topics_with_examples / totals.total_topics) * 100) : 0,
            formulas_pct: totals.total_topics ? Math.round((totals.topics_with_formulas / totals.total_topics) * 100) : 0,
            pyqs_pct: totals.total_topics ? Math.round((totals.topics_with_pyqs / totals.total_topics) * 100) : 0,
            practice_pct: totals.total_topics ? Math.round((totals.topics_with_practice / totals.total_topics) * 100) : 0
          },
          subjects: perSubject
        });
      }

      if (pathname === '/api/settings/syllabus-version' && method === 'GET') {
        return sendJson(res, 200, getSyllabusMeta(db));
      }

      if (pathname === '/api/settings/syllabus-version' && method === 'PATCH') {
        const user = requireAdmin(req, res); if (!user) return;
        const body = await readJson(req);
        const upsert = db.prepare("INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')");
        if (body.syllabus_version !== undefined) upsert.run('syllabus_version', String(body.syllabus_version).trim());
        if (body.syllabus_year !== undefined) upsert.run('syllabus_year', String(body.syllabus_year).trim());
        if (body.target_exam_year !== undefined) upsert.run('target_exam_year', String(body.target_exam_year).trim());
        return sendJson(res, 200, getSyllabusMeta(db));
      }

      if (pathname === '/api/highlights' && method === 'GET') {
        const user = requireUser(req, res); if (!user) return;
        const tid = urlObj.searchParams.get('topic_id');
        const rows = tid
          ? db.prepare('SELECT * FROM user_highlights WHERE user_id = ? AND topic_id = ? ORDER BY lesson_idx ASC, id DESC').all(user.id, Number(tid))
          : db.prepare('SELECT h.*, t.name AS topic_name FROM user_highlights h JOIN topics t ON t.id = h.topic_id WHERE h.user_id = ? ORDER BY h.id DESC').all(user.id);
        return sendJson(res, 200, { highlights: rows });
      }

      if (pathname === '/api/highlights' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const topicId = Number(body.topic_id);
        const text = String(body.highlighted_text || '').trim().slice(0, 800);
        if (!topicId || !text) return sendJson(res, 400, { error: 'topic_id and highlighted_text are required' });
        const resH = db.prepare('INSERT INTO user_highlights (user_id, topic_id, lesson_idx, highlighted_text, note_text, color) VALUES (?, ?, ?, ?, ?, ?)')
          .run(user.id, topicId, Number(body.lesson_idx || 0), text, String(body.note_text || '').trim(), String(body.color || 'yellow'));
        const item = db.prepare('SELECT * FROM user_highlights WHERE id = ?').get(Number(resH.lastInsertRowid));
        return sendJson(res, 201, { highlight: item });
      }

      const hlDelMatch = /^\/api\/highlights\/(\d+)$/.exec(pathname);
      if (hlDelMatch && method === 'DELETE') {
        const user = requireUser(req, res); if (!user) return;
        const hId = Number(hlDelMatch[1]);
        const row = db.prepare('SELECT * FROM user_highlights WHERE id = ?').get(hId);
        if (!row) return sendJson(res, 404, { error: 'Highlight not found' });
        if (row.user_id !== user.id && user.role !== 'admin') return sendJson(res, 403, { error: 'Forbidden' });
        db.prepare('DELETE FROM user_highlights WHERE id = ?').run(hId);
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/resources/catalogue' && method === 'POST') {
        const user = requireAdmin(req, res); if (!user) return;
        const body = await readJson(req);
        const title = String(body.title || '').trim();
        if (!title) return sendJson(res, 400, { error: 'Resource title is required' });
        const allowedStatuses = ['Verified and Accessible', 'External Resource', 'Pending Verification', 'Unavailable'];
        const rStatus = allowedStatuses.includes(body.resource_status) ? body.resource_status : 'External Resource';
        const rType = ['Note', 'Short Note', 'Formula Sheet', 'Study Plan', 'Revision Guide', 'External PDF Reference'].includes(body.resource_type)
          ? body.resource_type : 'Revision Guide';
        const today = todayStr();
        const ins = db.prepare(`
          INSERT INTO study_resources (
            subject_id, topic_id, resource_type, title, content_md, original_repo, original_file_path,
            author_publisher, licence, original_url, redistribution_allowed, verification_status, is_approved,
            resource_category, access_type, resource_status, last_checked_at, download_allowed, pdf_url, syllabus_coverage_note
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          body.subject_id ? Number(body.subject_id) : null,
          body.topic_id ? Number(body.topic_id) : null,
          rType,
          title,
          String(body.content_md || ''),
          String(body.original_repo || 'admin-catalogue'),
          String(body.original_file_path || `custom/${Date.now()}_${crypto.randomBytes(3).toString('hex')}`),
          String(body.author_publisher || 'Verified Contributor'),
          String(body.licence || 'Unspecified'),
          String(body.original_url || ''),
          body.download_allowed ? 1 : 0,
          rStatus === 'Verified and Accessible' ? 'Verified Official Source' : 'Pending Verification',
          String(body.resource_category || 'Study Material'),
          String(body.access_type || (body.pdf_url ? 'Local PDF' : 'External Link')),
          rStatus,
          today,
          body.download_allowed ? 1 : 0,
          String(body.pdf_url || ''),
          String(body.syllabus_coverage_note || 'Manual verification recorded')
        );
        const created = db.prepare('SELECT * FROM study_resources WHERE id = ?').get(Number(ins.lastInsertRowid));
        return sendJson(res, 201, { resource: created });
      }

      const topicPdfMatch = /^\/api\/topics\/(\d+)\/pdf$/.exec(pathname);
      if (topicPdfMatch && method === 'GET') {
        const topicId = Number(topicPdfMatch[1]);
        const topic = db.prepare('SELECT t.*, s.name AS subject_name, u.name AS unit_name FROM topics t JOIN subjects s ON s.id = t.subject_id JOIN units u ON u.id = t.unit_id WHERE t.id = ?').get(topicId);
        if (!topic) return sendJson(res, 404, { error: 'Topic not found' });
        const lessonRow = db.prepare('SELECT * FROM topic_lessons WHERE topic_id = ?').get(topicId);
        const lessonSecs = lessonRow ? safeJsonParse(lessonRow.lessons_json, []) : [];
        const formulas = db.prepare('SELECT * FROM formulas WHERE topic_id = ? AND is_custom = 0 ORDER BY id').all(topicId);
        const examples = db.prepare(`
          SELECT q.stem, q.q_type, q.marks, q.is_pyq, q.year, sol.steps_md, sol.why_correct
          FROM questions q JOIN solutions sol ON sol.question_id = q.id
          WHERE q.topic_id = ? AND q.is_approved = 1 AND q.answer_status != 'missing'
            AND (sol.steps_md != '' OR sol.why_correct != '')
          ORDER BY q.is_pyq ASC, q.id ASC LIMIT 6
        `).all(topicId);

        const pdfSections = [];
        if (lessonRow) {
          pdfSections.push({
            heading: 'Topic Overview & Foundations',
            blocks: [
              { label: 'Simple Definition:', text: lessonRow.intro_meaning },
              { label: 'Purpose & GATE Importance:', text: lessonRow.intro_importance },
              { label: 'Prerequisites:', text: lessonRow.intro_prereqs },
              { label: 'Real-Life Intuition:', text: lessonRow.intro_basics }
            ]
          });
        }
        lessonSecs.forEach((sec, idx) => {
          const defs = Array.isArray(sec.definitions) && sec.definitions.length ? sec.definitions.join('\n') : '';
          pdfSections.push({
            heading: sec.title || `Lesson ${idx + 1}`,
            blocks: [
              { label: 'Intuition:', text: sec.simple_explanation },
              { label: 'Detailed Explanation & Rules:', text: sec.theory },
              defs ? { label: 'Key Definitions & Properties:', text: defs } : null,
              { label: 'Worked Example:', text: sec.example_problem },
              { label: 'Step-by-Step Solution:', text: sec.example_steps },
              { label: 'Common Mistakes to Avoid:', text: sec.common_mistakes },
              { label: 'GATE Exam Focus:', text: sec.gate_relevance }
            ].filter(Boolean)
          });
        });
        if (formulas.length) {
          pdfSections.push({
            heading: `Important Formulas & Applications (${formulas.length})`,
            blocks: formulas.map(f => ({
              label: `${f.title} [${f.expression}]`,
              text: `${f.explanation}${f.worked_example ? '\nExample: ' + f.worked_example : ''}`
            }))
          });
        }
        if (examples.length) {
          pdfSections.push({
            heading: `Practice & GATE Solved Questions (${examples.length})`,
            blocks: examples.map((ex, i) => ({
              label: `Q${i + 1} (${ex.is_pyq ? `GATE ${ex.year}` : ex.q_type}, ${ex.marks}m)`,
              text: `${ex.stem}\nSolution: ${ex.steps_md || ex.why_correct}`
            }))
          });
        }

        const pdfBuf = buildReadingMaterialPdfBuffer(
          `${topic.name} — Complete Reading Material`,
          `${topic.subject_name} | ${topic.unit_name} | ${getSyllabusMeta(db).syllabus_version}`,
          pdfSections
        );
        const dl = urlObj.searchParams.get('download') === '1';
        const fname = `${topic.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_reading.pdf`;
        return sendPdfBuffer(req, res, pdfBuf, fname, dl);
      }

      const subjPdfMatch = /^\/api\/subjects\/(\d+)\/pdf$/.exec(pathname);
      if (subjPdfMatch && method === 'GET') {
        const subjectId = Number(subjPdfMatch[1]);
        const subj = db.prepare('SELECT * FROM subjects WHERE id = ?').get(subjectId);
        if (!subj) return sendJson(res, 404, { error: 'Subject not found' });
        const topics = db.prepare('SELECT t.*, u.name AS unit_name FROM topics t JOIN units u ON u.id = t.unit_id WHERE t.subject_id = ? ORDER BY u.order_idx, t.order_idx, t.id').all(subjectId);
        const pdfSections = [];
        for (const t of topics) {
          const lRow = db.prepare('SELECT * FROM topic_lessons WHERE topic_id = ?').get(t.id);
          const secs = lRow ? safeJsonParse(lRow.lessons_json, []) : [];
          const fList = db.prepare('SELECT title, expression, explanation FROM formulas WHERE topic_id = ? AND is_custom = 0').all(t.id);
          const blocks = [];
          if (lRow?.intro_meaning) blocks.push({ label: 'Overview & Definition:', text: `${lRow.intro_meaning}\nIntuition: ${lRow.intro_basics}` });
          secs.forEach(sec => {
            blocks.push({ label: sec.title, text: `${sec.simple_explanation}\n${sec.theory}\nExample: ${sec.example_problem}\nSolution: ${sec.example_steps}` });
          });
          if (fList.length) {
            blocks.push({ label: 'Formulas & Key Rules:', text: fList.map(f => `- ${f.title}: ${f.expression} (${f.explanation})`).join('\n') });
          }
          pdfSections.push({ heading: `${t.unit_name}: ${t.name}`, blocks });
        }
        const pdfBuf = buildReadingMaterialPdfBuffer(
          `${subj.name} — Complete Reading Notes PDF`,
          `${subj.description} | ${topics.length} Topics | ${getSyllabusMeta(db).syllabus_version}`,
          pdfSections
        );
        const dl = urlObj.searchParams.get('download') === '1';
        const fname = `${subj.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_complete_notes.pdf`;
        return sendPdfBuffer(req, res, pdfBuf, fname, dl);
      }

      const studyResPdfMatch = /^\/api\/study-resources\/(\d+)\/pdf$/.exec(pathname);
      if (studyResPdfMatch && method === 'GET') {
        const srId = Number(studyResPdfMatch[1]);
        const row = db.prepare('SELECT * FROM study_resources WHERE id = ?').get(srId);
        if (!row) return sendJson(res, 404, { error: 'Resource not found' });
        const dl = urlObj.searchParams.get('download') === '1';
        const dlName = dl ? `${row.title.replace(/[^a-zA-Z0-9._-]+/g, '_')}.pdf` : null;

        if (row.pdf_url && row.pdf_url.startsWith('/uploads/')) {
          const localPath = path.join(__dirname, row.pdf_url.replace(/^\//, ''));
          return servePdfStreamWithRange(req, res, localPath, dlName);
        }

        const ghMatch = /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+\.pdf)(?:\?.*)?$/i.exec(row.original_url || '');
        let rawPdfUrl = '';
        if (ghMatch) {
          rawPdfUrl = `https://raw.githubusercontent.com/${ghMatch[1]}/${ghMatch[2]}/${ghMatch[3]}/${ghMatch[4]}`;
        } else if (/\.pdf(?:\?.*)?$/i.test(row.original_url || '')) {
          rawPdfUrl = row.original_url;
        }
        if (!rawPdfUrl) {
          return sendJson(res, 404, { error: 'No direct PDF file is associated with this reference.' });
        }

        const cacheDir = path.join(uploadsDir, 'cache');
        fs.mkdirSync(cacheDir, { recursive: true });
        const cachedFile = path.join(cacheDir, `sr_${row.id}.pdf`);

        if (!fs.existsSync(cachedFile) || fs.statSync(cachedFile).size < 100) {
          try {
            const ac = new AbortController();
            const tm = setTimeout(() => ac.abort(), 25000);
            const resp = await fetch(rawPdfUrl, { signal: ac.signal, headers: { 'User-Agent': 'GATEPrep-2028-PDFReader/1.0' } });
            clearTimeout(tm);
            if (!resp.ok) {
              db.prepare("UPDATE study_resources SET resource_status = 'Unavailable', last_checked_at = ? WHERE id = ?").run(todayStr(), row.id);
              return sendJson(res, 502, { error: `External PDF source returned HTTP ${resp.status}.` });
            }
            const ab = await resp.arrayBuffer();
            const buf = Buffer.from(ab);
            if (buf.subarray(0, 5).toString('latin1') !== '%PDF-') {
              return sendJson(res, 502, { error: 'Upstream URL did not return a valid PDF document.' });
            }
            fs.writeFileSync(cachedFile, buf);
            db.prepare("UPDATE study_resources SET resource_status = 'Verified and Accessible', last_checked_at = ? WHERE id = ?").run(todayStr(), row.id);
          } catch (err) {
            return sendJson(res, 502, { error: 'Could not fetch PDF from upstream source: ' + err.message });
          }
        }
        return servePdfStreamWithRange(req, res, cachedFile, dlName);
      }

      if (pathname === '/api/admin/resources/verify' && method === 'POST') {
        const user = requireAdmin(req, res); if (!user) return;
        const body = await readJson(req);
        const rId = Number(body.id || 0);
        const targets = rId
          ? db.prepare('SELECT * FROM study_resources WHERE id = ?').all(rId)
          : db.prepare("SELECT * FROM study_resources WHERE original_url != '' GROUP BY original_url LIMIT 12").all();
        const today = todayStr();
        const results = [];
        for (const row of targets) {
          let newStatus = 'External Resource';
          if (row.pdf_url && row.pdf_url.startsWith('/uploads/')) {
            const fp = path.join(__dirname, row.pdf_url.replace(/^\//, ''));
            newStatus = fs.existsSync(fp) ? 'Verified and Accessible' : 'Unavailable';
          } else if (row.original_url) {
            try {
              const ac = new AbortController();
              const tm = setTimeout(() => ac.abort(), 5000);
              const resp = await fetch(row.original_url, { method: 'GET', signal: ac.signal, headers: { 'User-Agent': 'GATEPrep-2028-Verifier/1.0' } });
              clearTimeout(tm);
              if (resp.status >= 200 && resp.status < 400) newStatus = 'Verified and Accessible';
              else if (resp.status === 401 || resp.status === 403 || resp.status === 429) newStatus = 'External Resource';
              else newStatus = 'Unavailable';
            } catch {
              newStatus = 'Unavailable';
            }
          }
          db.prepare("UPDATE study_resources SET resource_status = ?, last_checked_at = ? WHERE original_url = ? AND original_url != ''")
            .run(newStatus, today, row.original_url);
          results.push({ id: row.id, title: row.title, url: row.original_url, resource_status: newStatus, last_checked_at: today });
        }
        return sendJson(res, 200, { checked: results.length, results });
      }

      if (pathname === '/api/resources/upload' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const ct = req.headers['content-type'] || '';
        if (!ct.includes('multipart/form-data')) return sendJson(res, 400, { error: 'Expected multipart/form-data' });
        const buf = await readBodyBuffer(req, MAX_UPLOAD_BYTES);
        const { fields, files } = parseMultipart(buf, ct);
        const file = files[0];
        if (!file) return sendJson(res, 400, { error: 'Please select a file to upload.' });

        const ext = path.extname(file.filename).toLowerCase();
        const allowedExts = ['.pdf', '.txt', '.md', '.png', '.jpg', '.jpeg'];
        if (!allowedExts.includes(ext)) {
          return sendJson(res, 400, { error: 'Supported file types: PDF, TXT, MD, PNG, JPG.' });
        }

        const safeName = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}_${path.basename(file.filename).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        fs.writeFileSync(path.join(uploadsDir, safeName), file.data);
        if (mongoConfig) {
          try {
            await saveUploadedFileToMongo(mongoConfig, {
              filePath: '/uploads/' + safeName,
              fileName: file.filename,
              mimeType: file.mimeType,
              fileSize: file.data.length,
              usernameLower: user.username.toLowerCase(),
              buffer: file.data
            });
          } catch {}
        }

        const isShared = user.role === 'admin' && fields.is_shared === '1' ? 1 : 0;
        const verStatus = user.role === 'admin' && isShared ? (fields.verification_status || 'Verified Official Source') : 'Pending Verification';
        const resR = db.prepare(`
          INSERT INTO uploaded_resources (user_id, subject_id, topic_id, category, title, file_name, mime_type, file_size, file_path, is_shared, verification_status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          user.id, fields.subject_id ? Number(fields.subject_id) : null, fields.topic_id ? Number(fields.topic_id) : null,
          fields.category || 'Imported Notes', String(fields.title || file.filename),
          file.filename, file.mimeType, file.data.length, '/uploads/' + safeName, isShared, verStatus
        );
        const resource = db.prepare('SELECT * FROM uploaded_resources WHERE id = ?').get(Number(resR.lastInsertRowid));
        return sendJson(res, 201, { resource });
      }

      const resDelMatch = /^\/api\/resources\/(\d+)$/.exec(pathname);
      if (resDelMatch && method === 'DELETE') {
        const user = requireUser(req, res); if (!user) return;
        const rId = Number(resDelMatch[1]);
        const row = db.prepare('SELECT * FROM uploaded_resources WHERE id = ?').get(rId);
        if (!row) return sendJson(res, 404, { error: 'Resource not found' });
        if (row.user_id !== user.id && user.role !== 'admin') return sendJson(res, 403, { error: 'Not allowed' });
        db.prepare('DELETE FROM uploaded_resources WHERE id = ?').run(rId);
        if (mongoConfig) {
          try { await deleteUploadedFileFromMongo(mongoConfig, row.file_path); } catch {}
        }
        return sendJson(res, 200, { ok: true });
      }

      // ================= FORMULAS & CONCEPTS =================
      if (pathname === '/api/formulas/coverage' && method === 'GET') {
        const subjects = db.prepare('SELECT id, code, name FROM subjects ORDER BY order_idx, id').all();
        const topics = db.prepare('SELECT id, subject_id, name, subtopics_json, formula_coverage_status, formula_checked FROM topics ORDER BY order_idx, id').all();
        const formulas = db.prepare('SELECT id, subject_id, topic_id, title, expression, verification_status FROM formulas WHERE is_custom = 0').all();

        const report = subjects.map(s => {
          const sTopics = topics.filter(t => t.subject_id === s.id);
          const sFormulas = formulas.filter(f => f.subject_id === s.id);
          const topicsChecked = sTopics.filter(t => t.formula_checked).length;
          const verifiedCount = sFormulas.filter(f => f.verification_status === 'Verified').length;
          const pendingCount = sFormulas.filter(f => f.verification_status === 'Needs review').length;
          const missingCount = sTopics.filter(t => !t.formula_checked || (t.formula_coverage_status !== 'Not applicable' && !sFormulas.some(f => f.topic_id === t.id))).length;
          const coveragePct = sTopics.length ? Math.round(((topicsChecked - missingCount) / sTopics.length) * 100) : 0;
          return {
            subject_id: s.id,
            code: s.code,
            subject_name: s.name,
            total_topics: sTopics.length,
            topics_checked: topicsChecked,
            total_applicable_formulas: sFormulas.length,
            verified_formulas: verifiedCount,
            needs_review_formulas: pendingCount,
            pending_verification: pendingCount,
            missing_formulas: missingCount,
            coverage_pct: Math.max(0, Math.min(100, coveragePct)),
            no_standalone_formula_topics: sTopics.filter(t => t.formula_coverage_status === 'Not applicable').length,
            incomplete_topics: sTopics.filter(t => !t.formula_checked).map(t => ({ id: t.id, name: t.name })),
            matrix: sTopics.map(t => ({
              topic_id: t.id,
              topic_name: t.name,
              subtopics: safeJsonParse(t.subtopics_json, []),
              applicable_formulas: sFormulas.filter(f => f.topic_id === t.id).map(f => ({ id: f.id, title: f.title, expression: f.expression, status: f.verification_status })),
              verification_status: t.formula_coverage_status
            }))
          };
        });
        return sendJson(res, 200, { subjects: report });
      }

      if (pathname === '/api/formulas' && method === 'GET') {
        const user = getReqUser(req);
        const rows = db.prepare(`
          SELECT f.*, s.name AS subject_name, t.name AS topic_name
          FROM formulas f
          JOIN subjects s ON s.id = f.subject_id
          LEFT JOIN topics t ON t.id = f.topic_id
          WHERE f.is_custom = 0 ${user ? 'OR f.user_id = ?' : ''}
          ORDER BY s.order_idx, COALESCE(t.order_idx, 99), f.category, f.id
        `).all(...(user ? [user.id] : [])).map(f => ({
          ...f,
          variables: safeJsonParse(f.variables_json, []),
          related_questions: f.topic_id
            ? db.prepare('SELECT id, stem, year, q_type, marks FROM questions WHERE topic_id = ? AND is_pyq = 1 ORDER BY year DESC LIMIT 3').all(f.topic_id)
            : []
        }));
        return sendJson(res, 200, { formulas: rows });
      }

      if (pathname === '/api/formulas' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        if (!body.subject_id || !body.title || !body.expression) {
          return sendJson(res, 400, { error: 'Subject, title, and formula expression are required.' });
        }
        const isCustom = user.role === 'admin' && body.is_shared ? 0 : 1;
        const r = db.prepare('INSERT INTO formulas (subject_id, topic_id, title, expression, explanation, is_custom, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .run(Number(body.subject_id), body.topic_id ? Number(body.topic_id) : null, String(body.title), String(body.expression), String(body.explanation || ''), isCustom, user.id);
        return sendJson(res, 201, { id: Number(r.lastInsertRowid) });
      }

      const formDelMatch = /^\/api\/formulas\/(\d+)$/.exec(pathname);
      if (formDelMatch && method === 'DELETE') {
        const user = requireUser(req, res); if (!user) return;
        db.prepare('DELETE FROM formulas WHERE id = ? AND (user_id = ? OR ? = \'admin\')').run(Number(formDelMatch[1]), user.id, user.role);
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/concepts' && method === 'GET') {
        const user = getReqUser(req);
        const rows = db.prepare(`
          SELECT c.*, s.name AS subject_name, t.name AS topic_name
          FROM concepts c
          JOIN subjects s ON s.id = c.subject_id
          LEFT JOIN topics t ON t.id = c.topic_id
          WHERE c.is_shared = 1 ${user ? 'OR c.user_id = ?' : ''}
          ORDER BY s.order_idx, c.id
        `).all(...(user ? [user.id] : []));
        return sendJson(res, 200, { concepts: rows });
      }

      if (pathname === '/api/concepts' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        if (!body.subject_id || !body.title || !body.summary) {
          return sendJson(res, 400, { error: 'Subject, title, and summary are required.' });
        }
        const isShared = user.role === 'admin' && body.is_shared !== false ? 1 : 0;
        const r = db.prepare('INSERT INTO concepts (subject_id, topic_id, title, summary, is_shared, user_id) VALUES (?, ?, ?, ?, ?, ?)')
          .run(Number(body.subject_id), body.topic_id ? Number(body.topic_id) : null, String(body.title), String(body.summary), isShared, user.id);
        return sendJson(res, 201, { id: Number(r.lastInsertRowid) });
      }

      // ================= SMART PRIORITY SYSTEM =================
      if (pathname === '/api/priority' && method === 'GET') {
        const user = requireUser(req, res); if (!user) return;
        const subjects = db.prepare('SELECT id, name, code FROM subjects ORDER BY order_idx').all();
        const topics = db.prepare('SELECT id, subject_id, name FROM topics ORDER BY order_idx, id').all();
        const pyqRows = db.prepare('SELECT * FROM pyq_topic_mappings').all();
        const distinctYears = [...new Set(pyqRows.map(r => r.year))].sort();
        const yearCount = distinctYears.length;

        const progRows = db.prepare('SELECT * FROM topic_progress WHERE user_id = ?').all(user.id);
        const progMap = Object.fromEntries(progRows.map(r => [r.topic_id, r]));

        const revRows = db.prepare('SELECT * FROM revision_schedules WHERE user_id = ?').all(user.id);
        const revMap = Object.fromEntries(revRows.map(r => [r.topic_id, r]));

        const errCounts = {};
        db.prepare('SELECT topic_id, SUM(wrong_count) AS w FROM error_notebook WHERE user_id = ? AND topic_id IS NOT NULL GROUP BY topic_id')
          .all(user.id).forEach(r => { errCounts[r.topic_id] = r.w; });

        const ansRows = db.prepare(`
          SELECT ua.is_correct, ua.time_spent_sec, ua.created_at, q.topic_id
          FROM user_answers ua
          JOIN questions q ON q.id = ua.question_id
          WHERE ua.user_id = ? AND q.topic_id IS NOT NULL
          ORDER BY ua.created_at ASC
        `).all(user.id);

        const ansByTopic = {};
        ansRows.forEach(a => {
          ansByTopic[a.topic_id] = ansByTopic[a.topic_id] || [];
          ansByTopic[a.topic_id].push(a);
        });

        const IMP_WEIGHT = { 'High Exam Importance': 3, 'Medium Exam Importance': 2, 'Low Exam Importance': 1, 'Insufficient PYQ Data': 2 };
        const PERS_WEIGHT = { 'Needs Immediate Attention': 4, 'Needs Practice': 3, 'Not Started': 3, 'Improving': 1.5, 'Strong Topic': 0.5 };
        const today = todayStr();

        const items = topics.map(t => {
          const subj = subjects.find(s => s.id === t.subject_id);
          const sPyqs = pyqRows.filter(r => r.subject_id === t.subject_id);
          const sYears = new Set(sPyqs.map(r => r.year));
          const tPyqs = sPyqs.filter(r => r.topic_id === t.id);
          const pyqMarks = tPyqs.reduce((a, r) => a + r.marks, 0);

          let examImportance = 'Insufficient PYQ Data';
          if (yearCount >= 3 && sYears.size >= 3) {
            const avgMarks = pyqMarks / yearCount;
            examImportance = avgMarks >= 2 ? 'High Exam Importance' : avgMarks >= 1 ? 'Medium Exam Importance' : 'Low Exam Importance';
          }

          const byYear = {};
          tPyqs.forEach(r => {
            byYear[r.year] = byYear[r.year] || { questions: 0, marks: 0 };
            byYear[r.year].questions++;
            byYear[r.year].marks += r.marks;
          });

          // Personal Priority
          const pr = progMap[t.id];
          const rv = revMap[t.id];
          const tAns = ansByTopic[t.id] || [];
          const attempted = tAns.length;
          const correct = tAns.filter(x => x.is_correct).length;
          const accuracy = attempted ? correct / attempted : 0;
          const avgTime = attempted ? tAns.reduce((a, x) => a + x.time_spent_sec, 0) / attempted : 0;
          const repeatedErrors = errCounts[t.id] || 0;
          const studied = pr && pr.status !== 'Not Started';
          const isDifficult = !!(pr && pr.is_difficult);

          let personalPriority = 'Not Started';
          let reason = 'Not studied yet and no questions attempted.';

          if (!studied && attempted === 0) {
            personalPriority = 'Not Started';
          } else if (attempted < 3) {
            personalPriority = 'Needs Practice';
            reason = `Studied, with ${attempted} practice question(s) logged. Attempt at least 3 to measure accuracy.`;
          } else {
            if (accuracy < 0.5 || repeatedErrors >= 3) {
              personalPriority = 'Needs Immediate Attention';
              reason = `${Math.round(accuracy * 100)}% accuracy across ${attempted} questions${repeatedErrors ? ` (${repeatedErrors} repeated errors)` : ''}.`;
            } else if (accuracy < 0.8) {
              personalPriority = 'Needs Practice';
              reason = `${Math.round(accuracy * 100)}% accuracy across ${attempted} questions.`;
              if (tAns.length >= 4) {
                const half = Math.floor(tAns.length / 2);
                const earlyAcc = tAns.slice(0, half).filter(x => x.is_correct).length / half;
                const recentAcc = tAns.slice(half).filter(x => x.is_correct).length / (tAns.length - half);
                if (recentAcc - earlyAcc >= 0.15) {
                  personalPriority = 'Improving';
                  reason += ` Improving: up from ${Math.round(earlyAcc * 100)}% to ${Math.round(recentAcc * 100)}%.`;
                }
              }
            } else {
              personalPriority = 'Strong Topic';
              reason = `${Math.round(accuracy * 100)}% accuracy across ${attempted} questions.`;
              if (isDifficult || avgTime > 180) {
                personalPriority = 'Improving';
                reason += isDifficult ? ' Marked difficult by you.' : ` Slow average pace (${Math.round(avgTime)}s/q).`;
              }
            }
          }

          const needsRevision = !!(rv && rv.next_due_at <= today) || (pr && pr.status === 'Needs Revision');
          const score = IMP_WEIGHT[examImportance] * PERS_WEIGHT[personalPriority] + (isDifficult ? 1 : 0) + (needsRevision ? 0.8 : 0);

          return {
            topic_id: t.id,
            topic_name: t.name,
            subject_id: t.subject_id,
            subject_name: subj ? subj.name : '',
            exam_importance: examImportance,
            pyq_questions: tPyqs.length,
            pyq_marks: pyqMarks,
            pyq_by_year: byYear,
            personal_priority: personalPriority,
            reason,
            attempted,
            correct,
            accuracy: Math.round(accuracy * 100),
            avg_time_sec: Math.round(avgTime),
            is_difficult: isDifficult,
            needs_revision: needsRevision,
            status: pr ? pr.status : 'Not Started',
            priority_score: Math.round(score * 100) / 100
          };
        });

        const sortedRecs = items.filter(x => x.personal_priority !== 'Strong Topic').sort((a, b) => b.priority_score - a.priority_score);
        return sendJson(res, 200, {
          imported_pyq_years: distinctYears,
          total_imported_pyqs: pyqRows.length,
          disclaimer: 'Exam Importance reflects historical imported PYQs only, not guaranteed future GATE 2028 weightage. No syllabus topic is removed.',
          recommended_next: sortedRecs[0] || null,
          buckets: {
            high_weak: items.filter(x => x.exam_importance === 'High Exam Importance' && (x.personal_priority === 'Needs Immediate Attention' || x.personal_priority === 'Needs Practice')),
            high_strong: items.filter(x => x.exam_importance === 'High Exam Importance' && x.personal_priority === 'Strong Topic'),
            low_weak: items.filter(x => x.exam_importance === 'Low Exam Importance' && (x.personal_priority === 'Needs Immediate Attention' || x.personal_priority === 'Needs Practice')),
            not_started: items.filter(x => x.personal_priority === 'Not Started'),
            needs_revision: items.filter(x => x.needs_revision)
          },
          topics: items
        });
      }

      // ================= STUDY PLANNER =================
      if (pathname === '/api/planner' && method === 'GET') {
        const user = requireUser(req, res); if (!user) return;
        let plan = db.prepare('SELECT * FROM study_plans WHERE user_id = ?').get(user.id);
        if (!plan) {
          db.prepare('INSERT INTO study_plans (user_id) VALUES (?)').run(user.id);
          plan = db.prepare('SELECT * FROM study_plans WHERE user_id = ?').get(user.id);
        }
        const sessions = db.prepare('SELECT * FROM study_sessions WHERE user_id = ? ORDER BY study_date DESC').all(user.id)
          .map(s => ({ ...s, blocks: safeJsonParse(s.blocks_json, [false, false, false, false, false]) }));
        return sendJson(res, 200, {
          schedule: safeJsonParse(plan.schedule_json, [90, 60, 30, 45, 15]),
          intervals: safeJsonParse(plan.intervals_json, [1, 3, 7, 15, 30]),
          roadmap_weeks: safeJsonParse(plan.roadmap_weeks_json, {}),
          day_completions: safeJsonParse(plan.day_completions_json, {}),
          rescheduled: safeJsonParse(plan.rescheduled_json, []),
          sessions
        });
      }

      if (pathname === '/api/planner' && method === 'PUT') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        let plan = db.prepare('SELECT * FROM study_plans WHERE user_id = ?').get(user.id);
        if (!plan) {
          db.prepare('INSERT INTO study_plans (user_id) VALUES (?)').run(user.id);
          plan = db.prepare('SELECT * FROM study_plans WHERE user_id = ?').get(user.id);
        }
        const schedule = Array.isArray(body.schedule) ? body.schedule.map(n => Math.max(0, Number(n) || 0)) : safeJsonParse(plan.schedule_json, [90, 60, 30, 45, 15]);
        const intervals = Array.isArray(body.intervals) ? body.intervals.map(n => Math.max(1, Number(n) || 1)) : safeJsonParse(plan.intervals_json, [1, 3, 7, 15, 30]);
        const roadmapWeeks = body.roadmap_weeks !== undefined ? body.roadmap_weeks : safeJsonParse(plan.roadmap_weeks_json, {});
        const dayComp = body.day_completions !== undefined ? body.day_completions : safeJsonParse(plan.day_completions_json, {});
        const rescheduled = body.rescheduled !== undefined ? body.rescheduled : safeJsonParse(plan.rescheduled_json, []);

        db.prepare(`
          UPDATE study_plans SET
            schedule_json = ?, intervals_json = ?, roadmap_weeks_json = ?,
            day_completions_json = ?, rescheduled_json = ?, updated_at = datetime('now')
          WHERE user_id = ?
        `).run(JSON.stringify(schedule), JSON.stringify(intervals), JSON.stringify(roadmapWeeks), JSON.stringify(dayComp), JSON.stringify(rescheduled), user.id);
        return sendJson(res, 200, { ok: true, schedule, intervals });
      }

      if (pathname === '/api/planner/session' && method === 'PUT') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const studyDate = String(body.study_date || todayStr());
        const existing = db.prepare('SELECT * FROM study_sessions WHERE user_id = ? AND study_date = ?').get(user.id, studyDate);
        const blocks = Array.isArray(body.blocks) ? body.blocks : safeJsonParse(existing?.blocks_json || '[false,false,false,false,false]', [false, false, false, false, false]);
        const hours = body.hours_logged !== undefined ? Math.max(0, Number(body.hours_logged) || 0) : (existing ? existing.hours_logged : 0);
        const dayIndex = body.day_index !== undefined ? Number(body.day_index) : (existing ? existing.day_index : null);
        const notes = body.notes !== undefined ? String(body.notes) : (existing ? existing.notes : '');

        db.prepare(`
          INSERT INTO study_sessions (user_id, study_date, day_index, blocks_json, hours_logged, notes, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
          ON CONFLICT(user_id, study_date) DO UPDATE SET
            day_index = excluded.day_index,
            blocks_json = excluded.blocks_json,
            hours_logged = excluded.hours_logged,
            notes = excluded.notes,
            updated_at = datetime('now')
        `).run(user.id, studyDate, dayIndex, JSON.stringify(blocks), hours, notes);
        return sendJson(res, 200, { ok: true });
      }

      // ================= REVISION CENTRE & ERROR NOTEBOOK =================
      if (pathname === '/api/revision' && method === 'GET') {
        const user = requireUser(req, res); if (!user) return;
        const today = todayStr();
        const planRow = db.prepare('SELECT intervals_json FROM study_plans WHERE user_id = ?').get(user.id);
        const intervals = safeJsonParse(planRow?.intervals_json || '[1,3,7,15,30]', [1, 3, 7, 15, 30]);

        const schedules = db.prepare(`
          SELECT r.*, t.name AS topic_name, s.name AS subject_name
          FROM revision_schedules r
          JOIN topics t ON t.id = r.topic_id
          JOIN subjects s ON s.id = t.subject_id
          WHERE r.user_id = ?
          ORDER BY r.next_due_at ASC
        `).all(user.id);

        const difficultTopics = db.prepare(`
          SELECT tp.*, t.name AS topic_name, s.name AS subject_name
          FROM topic_progress tp
          JOIN topics t ON t.id = tp.topic_id
          JOIN subjects s ON s.id = t.subject_id
          WHERE tp.user_id = ? AND (tp.is_difficult = 1 OR tp.status = 'Needs Revision')
        `).all(user.id);

        const dueErrors = db.prepare(`
          SELECT e.*, s.name AS subject_name, t.name AS topic_name
          FROM error_notebook e
          LEFT JOIN subjects s ON s.id = e.subject_id
          LEFT JOIN topics t ON t.id = e.topic_id
          WHERE e.user_id = ? AND e.next_due_at <= ? AND e.stage < ?
          ORDER BY e.next_due_at ASC
        `).all(user.id, today, intervals.length);

        const shortNotes = db.prepare(`
          SELECT id, title, category, updated_at FROM notes
          WHERE user_id = ? AND category IN ('Short Notes', 'Revision Notes', 'Formula Sheets')
          ORDER BY updated_at DESC LIMIT 10
        `).all(user.id);

        return sendJson(res, 200, {
          intervals,
          due_topics: schedules.filter(s => s.next_due_at <= today),
          upcoming_topics: schedules.filter(s => s.next_due_at > today),
          difficult_topics: difficultTopics,
          due_errors: dueErrors,
          short_notes: shortNotes
        });
      }

      if (pathname === '/api/revision/complete' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const topicId = Number(body.topic_id);
        const score = Number(body.performance_score ?? 80); // 0-100
        const planRow = db.prepare('SELECT intervals_json FROM study_plans WHERE user_id = ?').get(user.id);
        const intervals = safeJsonParse(planRow?.intervals_json || '[1,3,7,15,30]', [1, 3, 7, 15, 30]);
        const cur = db.prepare('SELECT * FROM revision_schedules WHERE user_id = ? AND topic_id = ?').get(user.id, topicId);

        let stage = cur ? cur.stage : 0;
        if (score < 50) stage = 0; // Reset interval if struggled
        else if (score >= 80) stage = Math.min(intervals.length - 1, stage + 1);
        const days = intervals[stage] || 1;
        const today = todayStr();
        const due = addDaysStr(today, days);

        db.prepare(`
          INSERT INTO revision_schedules (user_id, topic_id, stage, interval_days, last_revised_at, next_due_at, performance_score)
          VALUES (?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(user_id, topic_id) DO UPDATE SET
            stage = excluded.stage,
            interval_days = excluded.interval_days,
            last_revised_at = excluded.last_revised_at,
            next_due_at = excluded.next_due_at,
            performance_score = excluded.performance_score
        `).run(user.id, topicId, stage, days, today, due, score);
        db.prepare(`
          INSERT INTO topic_progress (user_id, topic_id, status, last_revised_at, updated_at)
          VALUES (?, ?, 'Completed', ?, datetime('now'))
          ON CONFLICT(user_id, topic_id) DO UPDATE SET last_revised_at = excluded.last_revised_at, updated_at = datetime('now')
        `).run(user.id, topicId, today);

        return sendJson(res, 200, { ok: true, stage, interval_days: days, next_due_at: due });
      }

      if (pathname === '/api/errors' && method === 'GET') {
        const user = requireUser(req, res); if (!user) return;
        const errors = db.prepare(`
          SELECT e.*, s.name AS subject_name, t.name AS topic_name
          FROM error_notebook e
          LEFT JOIN subjects s ON s.id = e.subject_id
          LEFT JOIN topics t ON t.id = e.topic_id
          WHERE e.user_id = ?
          ORDER BY e.next_due_at ASC, e.id DESC
        `).all(user.id);
        return sendJson(res, 200, { errors });
      }

      if (pathname === '/api/errors' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const qText = String(body.question_text || '').trim();
        if (!qText) return sendJson(res, 400, { error: 'Question or concept description is required.' });
        const planRow = db.prepare('SELECT intervals_json FROM study_plans WHERE user_id = ?').get(user.id);
        const intervals = safeJsonParse(planRow?.intervals_json || '[1,3,7,15,30]', [1, 3, 7, 15, 30]);
        const due = addDaysStr(todayStr(), intervals[0] || 1);
        const resE = db.prepare(`
          INSERT INTO error_notebook (user_id, subject_id, topic_id, question_text, selected_answer, correct_answer, explanation, mistake_reason, correct_concept, formula_remember, personal_note, stage, next_due_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
        `).run(
          user.id, body.subject_id ? Number(body.subject_id) : null, body.topic_id ? Number(body.topic_id) : null,
          qText, String(body.selected_answer || ''), String(body.correct_answer || ''),
          String(body.explanation || ''), String(body.mistake_reason || ''),
          String(body.correct_concept || ''), String(body.formula_remember || ''), String(body.personal_note || ''), due
        );
        return sendJson(res, 201, { id: Number(resE.lastInsertRowid) });
      }

      const errMatch = /^\/api\/errors\/(\d+)$/.exec(pathname);
      if (errMatch && method === 'PATCH') {
        const user = requireUser(req, res); if (!user) return;
        const eId = Number(errMatch[1]);
        const cur = db.prepare('SELECT * FROM error_notebook WHERE id = ? AND user_id = ?').get(eId, user.id);
        if (!cur) return sendJson(res, 404, { error: 'Error entry not found' });
        const body = await readJson(req);
        const planRow = db.prepare('SELECT intervals_json FROM study_plans WHERE user_id = ?').get(user.id);
        const intervals = safeJsonParse(planRow?.intervals_json || '[1,3,7,15,30]', [1, 3, 7, 15, 30]);

        let stage = cur.stage;
        let nextDue = cur.next_due_at;
        let lastRev = cur.last_reviewed_at;
        if (body.mark_reviewed) {
          stage = Math.min(intervals.length, stage + 1);
          lastRev = todayStr();
          nextDue = stage < intervals.length ? addDaysStr(lastRev, intervals[stage]) : '9999-12-31';
        }
        db.prepare(`
          UPDATE error_notebook SET
            mistake_reason = ?, correct_concept = ?, formula_remember = ?, personal_note = ?,
            stage = ?, last_reviewed_at = ?, next_due_at = ?
          WHERE id = ? AND user_id = ?
        `).run(
          body.mistake_reason !== undefined ? String(body.mistake_reason) : cur.mistake_reason,
          body.correct_concept !== undefined ? String(body.correct_concept) : cur.correct_concept,
          body.formula_remember !== undefined ? String(body.formula_remember) : cur.formula_remember,
          body.personal_note !== undefined ? String(body.personal_note) : cur.personal_note,
          stage, lastRev, nextDue, eId, user.id
        );
        return sendJson(res, 200, { ok: true, stage, next_due_at: nextDue });
      }
      if (errMatch && method === 'DELETE') {
        const user = requireUser(req, res); if (!user) return;
        db.prepare('DELETE FROM error_notebook WHERE id = ? AND user_id = ?').run(Number(errMatch[1]), user.id);
        return sendJson(res, 200, { ok: true });
      }

      // ================= ANALYTICS & WEEKLY REPORTS =================
      if (pathname === '/api/analytics' && method === 'GET') {
        const user = requireUser(req, res); if (!user) return;
        const sessions = db.prepare('SELECT study_date, hours_logged, blocks_json FROM study_sessions WHERE user_id = ? ORDER BY study_date ASC').all(user.id);
        const totalHours = sessions.reduce((a, s) => a + (s.hours_logged || 0), 0);

        const answers = db.prepare(`
          SELECT ua.is_correct, ua.time_spent_sec, ua.created_at, q.subject_id, s.name AS subject_name, q.topic_id, t.name AS topic_name
          FROM user_answers ua
          JOIN questions q ON q.id = ua.question_id
          JOIN subjects s ON s.id = q.subject_id
          LEFT JOIN topics t ON t.id = q.topic_id
          WHERE ua.user_id = ?
        `).all(user.id);

        const attempts = db.prepare('SELECT id, mode, title, total_marks, max_marks, correct_count, wrong_count, submitted_at FROM test_attempts WHERE user_id = ? ORDER BY submitted_at ASC').all(user.id);
        const subjStats = {};
        const topicStats = {};
        answers.forEach(a => {
          subjStats[a.subject_name] = subjStats[a.subject_name] || { name: a.subject_name, attempted: 0, correct: 0 };
          subjStats[a.subject_name].attempted++;
          if (a.is_correct) subjStats[a.subject_name].correct++;

          if (a.topic_name) {
            const k = `${a.topic_name} (${a.subject_name})`;
            topicStats[k] = topicStats[k] || { name: a.topic_name, subject: a.subject_name, attempted: 0, correct: 0 };
            topicStats[k].attempted++;
            if (a.is_correct) topicStats[k].correct++;
          }
        });

        const subjArr = Object.values(subjStats).map(s => ({ ...s, accuracy: Math.round((s.correct / s.attempted) * 100) }));
        const topicArr = Object.values(topicStats).map(t => ({ ...t, accuracy: Math.round((t.correct / t.attempted) * 100) })).sort((a, b) => b.accuracy - a.accuracy);
        const totalQ = answers.length;
        const totalCorrect = answers.filter(a => a.is_correct).length;
        const revDue = db.prepare('SELECT COUNT(*) AS c FROM revision_schedules WHERE user_id = ? AND next_due_at <= ?').get(user.id, todayStr()).c;

        return sendJson(res, 200, {
          total_hours: Math.round(totalHours * 10) / 10,
          total_questions: totalQ,
          overall_accuracy: totalQ ? Math.round((totalCorrect / totalQ) * 100) : null,
          subject_accuracy: subjArr,
          topic_accuracy: topicArr,
          strongest_topics: topicArr.filter(t => t.attempted >= 2).slice(0, 5),
          weakest_topics: topicArr.filter(t => t.attempted >= 2).slice(-5).reverse(),
          mock_scores: attempts.map(a => ({
            id: a.id, title: a.title, mode: a.mode,
            total_marks: a.total_marks, max_marks: a.max_marks,
            pct: a.max_marks ? Math.max(0, Math.round((a.total_marks / a.max_marks) * 100)) : 0,
            date: a.submitted_at
          })),
          study_consistency: sessions.slice(-30),
          topics_needing_revision: revDue
        });
      }

      if (pathname === '/api/reports/weekly' && method === 'GET') {
        const user = requireUser(req, res); if (!user) return;
        const end = todayStr();
        const start = addDaysStr(end, -6);
        const hours = db.prepare('SELECT SUM(hours_logged) AS h FROM study_sessions WHERE user_id = ? AND study_date >= ? AND study_date <= ?').get(user.id, start, end).h || 0;
        const completedTopics = db.prepare(`
          SELECT t.name, s.name AS subject_name
          FROM topic_progress tp
          JOIN topics t ON t.id = tp.topic_id
          JOIN subjects s ON s.id = t.subject_id
          WHERE tp.user_id = ? AND tp.status = 'Completed' AND date(tp.updated_at) >= ?
        `).all(user.id, start);
        const ans = db.prepare(`
          SELECT ua.is_correct, s.name AS subject_name
          FROM user_answers ua
          JOIN questions q ON q.id = ua.question_id
          JOIN subjects s ON s.id = q.subject_id
          WHERE ua.user_id = ? AND date(ua.created_at) >= ?
        `).all(user.id, start);
        const bySubj = {};
        ans.forEach(a => {
          bySubj[a.subject_name] = bySubj[a.subject_name] || { subject: a.subject_name, total: 0, correct: 0 };
          bySubj[a.subject_name].total++;
          if (a.is_correct) bySubj[a.subject_name].correct++;
        });
        const ranked = Object.values(bySubj).map(x => ({ ...x, accuracy: Math.round((x.correct / x.total) * 100) })).sort((a, b) => b.accuracy - a.accuracy);
        const mocks = db.prepare('SELECT title, total_marks, max_marks, submitted_at FROM test_attempts WHERE user_id = ? AND date(submitted_at) >= ?').all(user.id, start);
        const revNeed = db.prepare(`
          SELECT t.name, s.name AS subject_name, r.next_due_at
          FROM revision_schedules r
          JOIN topics t ON t.id = r.topic_id
          JOIN subjects s ON s.id = t.subject_id
          WHERE r.user_id = ? AND r.next_due_at <= ?
        `).all(user.id, end);

        const currentReport = {
          week_start: start,
          week_end: end,
          topics_completed: completedTopics,
          study_hours: Math.round(hours * 10) / 10,
          questions_attempted: ans.length,
          accuracy: ans.length ? Math.round((ans.filter(a => a.is_correct).length / ans.length) * 100) : null,
          strongest_subjects: ranked.slice(0, 2),
          weakest_subjects: ranked.slice(-2).reverse(),
          topics_needing_revision: revNeed,
          mock_performance: mocks
        };
        const previous = db.prepare('SELECT * FROM weekly_reports WHERE user_id = ? ORDER BY week_start DESC').all(user.id)
          .map(r => ({ ...r, summary: safeJsonParse(r.summary_json, {}) }));

        return sendJson(res, 200, { current: currentReport, previous });
      }

      if (pathname === '/api/reports/weekly/snapshot' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const start = body.week_start || addDaysStr(todayStr(), -6);
        const end = body.week_end || todayStr();
        db.prepare(`
          INSERT INTO weekly_reports (user_id, week_start, week_end, summary_json)
          VALUES (?, ?, ?, ?)
          ON CONFLICT(user_id, week_start) DO UPDATE SET summary_json = excluded.summary_json, week_end = excluded.week_end
        `).run(user.id, start, end, JSON.stringify(body.summary || {}));
        return sendJson(res, 201, { ok: true });
      }

      // ================= BOOKMARKS & GLOBAL SEARCH =================
      if (pathname === '/api/bookmarks' && method === 'GET') {
        const user = requireUser(req, res); if (!user) return;
        const bookmarks = db.prepare('SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC, id DESC').all(user.id)
          .map(b => ({ ...b, meta: safeJsonParse(b.meta_json, {}) }));
        return sendJson(res, 200, { bookmarks });
      }

      if (pathname === '/api/bookmarks/toggle' && method === 'POST') {
        const user = requireUser(req, res); if (!user) return;
        const body = await readJson(req);
        const { entity_type, entity_id, title, meta } = body;
        const existing = db.prepare('SELECT id FROM bookmarks WHERE user_id = ? AND entity_type = ? AND entity_id = ?').get(user.id, entity_type, Number(entity_id));
        if (existing) {
          db.prepare('DELETE FROM bookmarks WHERE id = ?').run(existing.id);
          return sendJson(res, 200, { bookmarked: false });
        }
        db.prepare('INSERT INTO bookmarks (user_id, entity_type, entity_id, title, meta_json) VALUES (?, ?, ?, ?, ?)')
          .run(user.id, entity_type, Number(entity_id), String(title || ''), JSON.stringify(meta || {}));
        return sendJson(res, 200, { bookmarked: true });
      }

      if (pathname === '/api/search' && method === 'GET') {
        const q = (urlObj.searchParams.get('q') || '').trim().toLowerCase();
        if (!q) return sendJson(res, 200, { results: {} });
        const like = `%${q}%`;
        const user = getReqUser(req);

        const topics = db.prepare(`
          SELECT t.id, t.name, t.description, s.name AS subject_name
          FROM topics t JOIN subjects s ON s.id = t.subject_id
          WHERE LOWER(t.name) LIKE ? OR LOWER(t.description) LIKE ? OR LOWER(t.subtopics_json) LIKE ?
          LIMIT 10
        `).all(like, like, like);

        const questions = db.prepare(`
          SELECT q.id, q.stem, q.q_type, q.marks, q.is_pyq, q.year, s.name AS subject_name, t.name AS topic_name
          FROM questions q
          JOIN subjects s ON s.id = q.subject_id
          LEFT JOIN topics t ON t.id = q.topic_id
          LEFT JOIN solutions sol ON sol.question_id = q.id
          WHERE LOWER(q.stem) LIKE ? OR LOWER(COALESCE(sol.steps_md,'')) LIKE ? OR LOWER(COALESCE(t.name,'')) LIKE ?
          LIMIT 12
        `).all(like, like, like);

        const papers = db.prepare('SELECT id, year, paper_code, session_set, title, verification_status FROM question_papers WHERE LOWER(title) LIKE ? OR CAST(year AS TEXT) LIKE ? LIMIT 8')
          .all(like, like);

        const videos = db.prepare(`
          SELECT v.id, v.title, v.channel, v.url, s.name AS subject_name
          FROM videos v JOIN subjects s ON s.id = v.subject_id
          WHERE (v.is_shared = 1 ${user ? 'OR v.added_by = ?' : ''}) AND (LOWER(v.title) LIKE ? OR LOWER(v.channel) LIKE ?)
          LIMIT 8
        `).all(...(user ? [user.id, like, like] : [like, like]));

        const formulas = db.prepare(`
          SELECT f.id, f.title, f.expression, s.name AS subject_name
          FROM formulas f JOIN subjects s ON s.id = f.subject_id
          WHERE LOWER(f.title) LIKE ? OR LOWER(f.explanation) LIKE ? OR LOWER(f.expression) LIKE ?
          LIMIT 8
        `).all(like, like, like);

        const notes = user ? db.prepare(`
          SELECT id, title, category, folder FROM notes
          WHERE user_id = ? AND (LOWER(title) LIKE ? OR LOWER(content_md) LIKE ? OR LOWER(tags_json) LIKE ?)
          LIMIT 8
        `).all(user.id, like, like, like) : [];

        const bookmarks = user ? db.prepare('SELECT * FROM bookmarks WHERE user_id = ? AND LOWER(title) LIKE ? LIMIT 8').all(user.id, like) : [];
        const studyResources = db.prepare(`
          SELECT sr.id, sr.title, sr.resource_type, sr.original_repo, sr.author_publisher, sr.redistribution_allowed, sr.original_url, s.name AS subject_name
          FROM study_resources sr LEFT JOIN subjects s ON s.id = sr.subject_id
          WHERE sr.is_approved = 1 AND (LOWER(sr.title) LIKE ? OR LOWER(sr.content_md) LIKE ?)
          LIMIT 10
        `).all(like, like);

        return sendJson(res, 200, {
          results: { topics, questions, papers, videos, formulas, notes, bookmarks, study_resources: studyResources }
        });
      }

      // ================= ADMIN CONTENT MANAGEMENT =================
      if (pathname === '/api/admin/imports' && method === 'GET') {
        const user = requireAdmin(req, res); if (!user) return;
        const imports = db.prepare('SELECT * FROM content_imports ORDER BY id ASC').all()
          .map(i => ({ ...i, summary: safeJsonParse(i.summary_json, {}) }));
        const totals = {
          papers: db.prepare('SELECT COUNT(*) AS c FROM question_papers').get().c,
          questions: db.prepare('SELECT COUNT(*) AS c FROM questions').get().c,
          pyq_questions: db.prepare('SELECT COUNT(*) AS c FROM questions WHERE is_pyq = 1').get().c,
          question_sources: db.prepare('SELECT COUNT(*) AS c FROM question_sources').get().c,
          study_resources: db.prepare('SELECT COUNT(*) AS c FROM study_resources').get().c,
          missing_answers: db.prepare("SELECT COUNT(*) AS c FROM questions WHERE answer_status = 'missing'").get().c,
          missing_solutions: db.prepare('SELECT COUNT(*) AS c FROM questions WHERE solution_available = 0').get().c,
          unapproved_questions: db.prepare('SELECT COUNT(*) AS c FROM questions WHERE is_approved = 0').get().c,
          unverified_papers: db.prepare("SELECT COUNT(*) AS c FROM question_papers WHERE verification_status != 'Verified Official Source'").get().c
        };
        return sendJson(res, 200, { imports, totals });
      }

      if (pathname === '/api/admin/import-repos' && method === 'POST') {
        const user = requireAdmin(req, res); if (!user) return;
        const body = await readJson(req);
        const report = await runFullImport({ db, uploadsDir, skipPdfDownload: !!body.skip_pdf_download });
        return sendJson(res, 200, { ok: true, report });
      }

      if (pathname === '/api/admin/approve' && method === 'PATCH') {
        const user = requireAdmin(req, res); if (!user) return;
        const body = await readJson(req);
        const { entity_type, entity_id, is_approved } = body;
        const tbl = { question: 'questions', paper: 'question_papers', resource: 'study_resources' }[entity_type];
        if (!tbl) return sendJson(res, 400, { error: 'Unknown entity_type' });
        db.prepare(`UPDATE ${tbl} SET is_approved = ? WHERE id = ?`).run(is_approved ? 1 : 0, Number(entity_id));
        return sendJson(res, 200, { ok: true });
      }
      if (pathname === '/api/admin/overview' && method === 'GET') {
        const user = requireAdmin(req, res); if (!user) return;
        const users = db.prepare('SELECT id, username, email, role, full_name, created_at FROM users ORDER BY id ASC').all();
        const history = db.prepare(`
          SELECT h.*, u.username AS admin_username
          FROM admin_verification_history h
          LEFT JOIN users u ON u.id = h.admin_user_id
          ORDER BY h.id DESC LIMIT 50
        `).all();
        const pending = {
          papers: db.prepare("SELECT id, title, year, verification_status FROM question_papers WHERE verification_status != 'Verified Official Source'").all(),
          questions: db.prepare("SELECT id, stem, q_type, verification_status FROM questions WHERE verification_status IN ('Pending Verification', 'Unverified') LIMIT 30").all(),
          videos: db.prepare("SELECT id, title, channel, verification_status FROM videos WHERE verification_status != 'Verified Official Source' LIMIT 30").all()
        };
        return sendJson(res, 200, { users, history, pending });
      }

      if (pathname === '/api/admin/verify' && method === 'PATCH') {
        const user = requireAdmin(req, res); if (!user) return;
        const body = await readJson(req);
        const { entity_type, entity_id, new_status, note } = body;
        const allowed = ['Verified Official Source', 'Independently Prepared', 'Pending Verification', 'Unverified'];
        if (!allowed.includes(new_status)) return sendJson(res, 400, { error: 'Invalid verification status' });

        const tableMap = {
          paper: 'question_papers',
          question: 'questions',
          video: 'videos',
          resource: 'uploaded_resources',
          solution: 'solutions'
        };
        const table = tableMap[entity_type];
        if (!table) return sendJson(res, 400, { error: 'Unknown entity type' });
        const statusCol = entity_type === 'solution' ? 'source_type' : 'verification_status';
        const row = db.prepare(`SELECT ${statusCol} AS cur FROM ${table} WHERE id = ?`).get(Number(entity_id));
        if (!row) return sendJson(res, 404, { error: 'Record not found' });

        db.prepare(`UPDATE ${table} SET ${statusCol} = ? WHERE id = ?`).run(new_status, Number(entity_id));
        if (entity_type === 'paper' && new_status === 'Verified Official Source') {
          db.prepare('UPDATE question_papers SET last_verified_date = ? WHERE id = ?').run(todayStr(), Number(entity_id));
        }
        db.prepare('INSERT INTO admin_verification_history (entity_type, entity_id, old_status, new_status, note, admin_user_id) VALUES (?, ?, ?, ?, ?, ?)')
          .run(entity_type, Number(entity_id), row.cur, new_status, String(note || ''), user.id);

        return sendJson(res, 200, { ok: true });
      }

      const userRoleMatch = /^\/api\/admin\/users\/(\d+)\/role$/.exec(pathname);
      if (userRoleMatch && method === 'PATCH') {
        const user = requireAdmin(req, res); if (!user) return;
        const targetId = Number(userRoleMatch[1]);
        const body = await readJson(req);
        if (!['student', 'admin'].includes(body.role)) return sendJson(res, 400, { error: 'Invalid role' });
        db.prepare('UPDATE users SET role = ? WHERE id = ?').run(body.role, targetId);
        return sendJson(res, 200, { ok: true });
      }

      return sendJson(res, 404, { error: `Unknown API route: ${method} ${pathname}` });
    } catch (err) {
      const status = err.status || 500;
      sendJson(res, status, { error: err.message || 'Internal server error' });
    }
  };

  const server = http.createServer(requestHandler);
  return { server, db, requestHandler };
}

let _sharedApp = null;
function getSharedApp() {
  if (!_sharedApp) {
    _sharedApp = createApp();
  }
  return _sharedApp;
}

function vercelHandler(req, res) {
  return getSharedApp().requestHandler(req, res);
}
vercelHandler.createApp = createApp;
vercelHandler.config = { api: { bodyParser: false } };

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const { server } = getSharedApp();
  server.listen(port, () => {
    console.log(`GATEPrep 2028 running at http://localhost:${port}`);
  });
}

module.exports = vercelHandler;
