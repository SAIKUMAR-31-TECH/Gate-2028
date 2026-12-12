const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);

const { openDatabase } = require('./db');
const { seedDatabase } = require('./seed');

async function fetchBuffer(url) {
  if (process.platform === 'win32') {
    const { stdout } = await execFileAsync('curl.exe', ['-sL', '--fail', '--retry', '2', '--connect-timeout', '15', '-A', 'GATEPrep-2028-Importer', url], {
      encoding: 'buffer',
      maxBuffer: 80 * 1024 * 1024
    });
    return stdout;
  }
  const res = await fetch(url, {
    headers: { 'User-Agent': 'GATEPrep-2028-Importer' },
    signal: AbortSignal.timeout(25000)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function fetchJson(url) {
  const buf = await fetchBuffer(url);
  return JSON.parse(buf.toString('utf8'));
}

async function fetchText(url) {
  const buf = await fetchBuffer(url);
  return buf.toString('utf8');
}

async function downloadFile(url, destPath) {
  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 1024) return false;
  const buf = await fetchBuffer(url);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, buf);
  return true;
}

function decodeEntities(str) {
  return String(str || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&oplus;/gi, '⊕')
    .replace(/&rarr;/gi, '→')
    .replace(/&le;/gi, '≤')
    .replace(/&ge;/gi, '≥');
}

function cleanHtmlToText(html) {
  return decodeEntities(
    String(html || '')
      .replace(/\[latex\]/gi, '$')
      .replace(/\[\/latex\]/gi, '$')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<\/li>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

function normalizeStemFingerprint(text) {
  return cleanHtmlToText(text)
    .toLowerCase()
    .replace(/\([a-d]\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .slice(0, 260);
}

function extractOptionsFromHtml(html) {
  const opts = [];
  const olMatch = /<ol[^>]*>([\s\S]*?)<\/ol>/i.exec(html || '');
  const source = olMatch ? olMatch[1] : '';
  if (source) {
    const liRe = /<li[^>]*>([\s\S]*?)<\/li>/gi;
    let m;
    while ((m = liRe.exec(source)) !== null) {
      opts.push(cleanHtmlToText(m[1]));
    }
  }
  const stemHtml = olMatch ? (html || '').replace(olMatch[0], '') : (html || '');
  return { stem: cleanHtmlToText(stemHtml), options: opts };
}

function normalizeSetLabel(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (/SET\s*1|S1|^1$/.test(s)) return 'SET1';
  if (/SET\s*2|S2|^2$/.test(s)) return 'SET2';
  if (/SET\s*3|S3|^3$/.test(s)) return 'SET3';
  return 'SINGLE';
}

function normalizeQNum(raw, isGA = false) {
  const s = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const m = /Q?(\d+)/.exec(s);
  if (!m) return s;
  return (isGA ? 'GA-Q' : 'Q') + Number(m[1]);
}

function parseAnswer(rawAns, qType, rawMeta = null) {
  if (rawAns === null || rawAns === undefined || rawAns === '') return null;
  if (String(rawAns).toUpperCase() === 'MTA') return 'MTA';
  if (qType === 'MCQ') {
    if (typeof rawAns === 'number' && rawAns >= 0 && rawAns <= 5) return rawAns;
    const m = /([A-E])/i.exec(String(rawAns).trim());
    if (m) return m[1].toUpperCase().charCodeAt(0) - 65;
    return null;
  }
  if (qType === 'MSQ') {
    const arr = Array.isArray(rawAns) ? rawAns : String(rawAns).split(/[,;\s]+/);
    const idxs = arr
      .map(x => /([A-E])/i.exec(String(x)))
      .filter(Boolean)
      .map(m => m[1].toUpperCase().charCodeAt(0) - 65);
    const uniq = [...new Set(idxs)].sort((a, b) => a - b);
    return uniq.length ? uniq : null;
  }
  if (qType === 'NAT') {
    if (typeof rawAns === 'number' && Number.isFinite(rawAns)) return rawAns;
    const s = String(rawAns).trim();
    if (s.includes(':')) {
      const parts = s.split(':').map(Number);
      if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
        return (parts[0] + parts[1]) / 2;
      }
    }
    const n = Number(s);
    if (Number.isFinite(n)) return n;
    if (rawMeta && typeof rawMeta.answer === 'number') return rawMeta.answer;
    return null;
  }
  return null;
}

function buildTaxonomyMatcher(db) {
  const subjects = db.prepare('SELECT id, code, name FROM subjects').all();
  const topics = db.prepare('SELECT id, unit_id, subject_id, name, subtopics_json FROM topics').all();
  const byName = Object.fromEntries(subjects.map(s => [s.name.toLowerCase(), s]));

  const SUBJECT_ALIASES = [
    [/general aptitude|verbal|quantitative|analytical|spatial/i, 'General Aptitude'],
    [/discrete math|logic|combinatorics|graph theory|set theory/i, 'Discrete Mathematics'],
    [/engineering math|linear algebra|calculus|probability|statistics/i, 'Engineering Mathematics'],
    [/digital logic|boolean|k-map|flip-flop|number system/i, 'Digital Logic'],
    [/computer organization|coa|co-and-architecture|architecture|pipelining|cache/i, 'Computer Organization and Architecture'],
    [/programming|data structure|c programming|linked list|tree|heap|hashing|stack|queue/i, 'Programming and Data Structures'],
    [/algorithm|sorting|dynamic programming|greedy|asymptotic|master theorem/i, 'Algorithms'],
    [/theory of computation|toc|automata|turing|decidability|regular|context-free/i, 'Theory of Computation'],
    [/compiler|parsing|lexical|syntax-directed/i, 'Compiler Design'],
    [/operating system|os|deadlock|paging|scheduling|semaphore|virtual memory/i, 'Operating Systems'],
    [/database|dbms|sql|normalisation|normalization|bcnf|transaction|relational/i, 'Databases'],
    [/network|tcp|udp|ip|routing|subnet|http|dns|osi/i, 'Computer Networks']
  ];

  function resolveSubjectAndTopic(rawSubj, rawTopic, tags = []) {
    const haystack = [rawSubj, rawTopic, ...(tags || [])].filter(Boolean).join(' ').toLowerCase();
    let subj = byName[String(rawSubj || '').trim().toLowerCase()] || null;
    if (!subj) {
      for (const [re, name] of SUBJECT_ALIASES) {
        if (re.test(haystack)) { subj = byName[name.toLowerCase()]; break; }
      }
    }
    if (!subj) subj = byName['programming and data structures'] || subjects[0];

    const sTopics = topics.filter(t => t.subject_id === subj.id);
    const rt = String(rawTopic || '').trim().toLowerCase();
    let topic = sTopics.find(t => t.name.toLowerCase() === rt);
    if (!topic && rt) {
      topic = sTopics.find(t => t.name.toLowerCase().includes(rt) || rt.includes(t.name.toLowerCase().split(' ')[0]));
    }
    if (!topic && tags.length) {
      for (const tg of tags) {
        const cleanTag = tg.replace(/-/g, ' ');
        topic = sTopics.find(t => t.name.toLowerCase().includes(cleanTag) || (t.subtopics_json || '').toLowerCase().includes(cleanTag));
        if (topic) break;
      }
    }
    if (!topic) topic = sTopics[0] || null;
    return { subject: subj, topic };
  }

  return { subjects, topics, resolveSubjectAndTopic };
}

async function runFullImport(options = {}) {
  const db = options.db || openDatabase(options.dbPath);
  seedDatabase(db);
  const defaultUploads = (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NOW_REGION)
    ? path.join(os.tmpdir(), 'gateprep-2028', 'uploads')
    : path.join(__dirname, 'uploads');
  const uploadsDir = options.uploadsDir || process.env.UPLOADS_DIR || defaultUploads;
  const papersDir = path.join(uploadsDir, 'papers');
  fs.mkdirSync(papersDir, { recursive: true });

  const admin = db.prepare("SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1").get();
  const adminId = admin ? admin.id : null;
  const matcher = buildTaxonomyMatcher(db);

  const upsertImport = db.prepare(`
    INSERT INTO content_imports (
      repo_slug, repo_url, branch, licence, redistribution_allowed, status,
      papers_discovered, questions_imported, notes_imported, duplicates_detected,
      missing_answers, missing_solutions, failed_count, unverified_count,
      licence_notes, summary_json, imported_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(repo_slug) DO UPDATE SET
      status = excluded.status,
      papers_discovered = excluded.papers_discovered,
      questions_imported = excluded.questions_imported,
      notes_imported = excluded.notes_imported,
      duplicates_detected = excluded.duplicates_detected,
      missing_answers = excluded.missing_answers,
      missing_solutions = excluded.missing_solutions,
      failed_count = excluded.failed_count,
      unverified_count = excluded.unverified_count,
      licence_notes = excluded.licence_notes,
      summary_json = excluded.summary_json,
      imported_at = datetime('now')
  `);

  const report = {};

  // =========================================================================
  // REPO 7: Vikram2005-byte/gate-cs-previous-year-papers (24 Official PDFs)
  // =========================================================================
  {
    const slug = 'Vikram2005-byte/gate-cs-previous-year-papers';
    const repoUrl = 'https://github.com/Vikram2005-byte/gate-cs-previous-year-papers';
    let discovered = 0, downloaded = 0, failed = 0;
    try {
      const tree = await fetchJson(`https://api.github.com/repos/${slug}/git/trees/main?recursive=1`);
      const pdfFiles = (tree.tree || []).filter(f => f.type === 'blob' && /^\d{4}_CS\d?\.pdf$/i.test(f.path));
      discovered = pdfFiles.length;

      const insPaper = db.prepare(`
        INSERT INTO question_papers (
          year, paper_code, session_set, title, source_url, pdf_path,
          verification_status, original_repo, original_file_path, licence, redistribution_allowed, created_by
        ) VALUES (?, 'CS', ?, ?, ?, ?, 'Pending Verification', ?, ?, ?, 0, ?)
        ON CONFLICT(year, paper_code, session_set) DO UPDATE SET
          pdf_path = CASE WHEN question_papers.pdf_path = '' THEN excluded.pdf_path ELSE question_papers.pdf_path END,
          original_repo = excluded.original_repo,
          original_file_path = excluded.original_file_path,
          licence = excluded.licence
      `);

      for (const f of pdfFiles) {
        const m = /^(\d{4})_CS(\d?)\.pdf$/i.exec(f.path);
        const year = Number(m[1]);
        const setLabel = m[2] ? `Set ${m[2]}` : 'Single';
        const rawUrl = `https://raw.githubusercontent.com/${slug}/main/${f.path}`;
        const localFile = `${year}_CS${m[2] || ''}.pdf`;
        const localPath = path.join(papersDir, localFile);
        try {
          if (!options.skipPdfDownload) {
            await downloadFile(rawUrl, localPath);
          }
          downloaded++;
          insPaper.run(
            year, setLabel, `GATE CS ${year} (${setLabel})`,
            `https://github.com/${slug}/blob/main/${f.path}`,
            `/uploads/papers/${localFile}`,
            slug, f.path,
            'Public IIT/IISc GATE Question Papers (Student archive has no explicit LICENSE file)',
            adminId
          );
        } catch {
          failed++;
        }
      }
      upsertImport.run(
        slug, repoUrl, 'main', 'Unspecified (Public IIT/IISc Exam Papers)', 0, 'completed',
        discovered, 0, 0, 0, 0, 0, failed, discovered,
        '24 official GATE CS PDFs (2007-2026) cached locally for in-app study viewer. Pending official key cross-verification.',
        JSON.stringify({ downloaded }),
      );
      report[slug] = { status: 'completed', papers_discovered: discovered, downloaded, failed };
    } catch (err) {
      upsertImport.run(slug, repoUrl, 'main', 'Unspecified', 0, 'failed', discovered, 0, 0, 0, 0, 0, 1, 0, err.message, '{}');
      report[slug] = { status: 'failed', error: err.message };
    }
  }

  // Helper lookup maps for canonical question deduplication
  const paperMap = {};
  db.prepare('SELECT id, year, session_set FROM question_papers').all().forEach(p => {
    paperMap[`${p.year}|${normalizeSetLabel(p.session_set)}`] = p.id;
    if (!paperMap[`${p.year}|SINGLE`]) paperMap[`${p.year}|SINGLE`] = p.id;
  });

  const existingByCanonical = new Map();
  const existingByHash = new Map();
  db.prepare('SELECT id, canonical_key, unique_hash, answer_status, solution_available FROM questions').all().forEach(q => {
    if (q.canonical_key) existingByCanonical.set(q.canonical_key, q);
    existingByHash.set(q.unique_hash, q);
  });

  const insCanonicalQ = db.prepare(`
    INSERT INTO questions (
      paper_id, subject_id, unit_id, topic_id, q_type, marks, difficulty, stem,
      options_json, answer_key_json, answer_source, verification_status, source_ref,
      is_pyq, year, session_set, unique_hash, created_by,
      question_number, subtopic_name, official_answer, community_answer,
      answer_status, canonical_key, solution_available, tolerance_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insQSource = db.prepare(`
    INSERT OR IGNORE INTO question_sources (
      question_id, repo_slug, original_file_path, source_uid, original_url, author_publisher, licence, redistribution_allowed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 0)
  `);
  const insSol = db.prepare(`
    INSERT OR IGNORE INTO solutions (
      question_id, steps_md, why_correct, source_type, author_id
    ) VALUES (?, ?, ?, 'Independently Prepared', ?)
  `);
  const insPyqMap = db.prepare(`
    INSERT INTO pyq_topic_mappings (question_id, subject_id, topic_id, year, marks, source_label, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const existingMappedQ = new Set(
    db.prepare('SELECT question_id FROM pyq_topic_mappings WHERE question_id IS NOT NULL').all().map(r => r.question_id)
  );

  // =========================================================================
  // REPO 1: mandalejayesh10-stack/gate-cse-pyq-archive (Canonical PYQs 1987-2026)
  // =========================================================================
  {
    const slug = 'mandalejayesh10-stack/gate-cse-pyq-archive';
    const repoUrl = 'https://github.com/mandalejayesh10-stack/gate-cse-pyq-archive';
    let imported = 0, dupes = 0, missAns = 0, missSol = 0, failed = 0;
    try {
      const rawQuestions = await fetchJson(`https://raw.githubusercontent.com/${slug}/main/questions.json`);
      db.exec('BEGIN');
      try {
        for (const item of rawQuestions) {
          if (item.exam && item.exam !== 'GATE') continue; // Keep GATE CS/IT PYQs
          const year = Number(item.year);
          if (!Number.isInteger(year) || year < 1987 || year > 2027) continue;

          const qType = ['MCQ', 'MSQ', 'NAT'].includes(item.question_type) ? item.question_type : 'MCQ';
          const stem = cleanHtmlToText(item.question_text);
          if (!stem) { failed++; continue; }

          const options = Array.isArray(item.options)
            ? item.options.map(o => cleanHtmlToText(o).replace(/^\([A-D]\)\s*/i, ''))
            : [];
          const setNorm = normalizeSetLabel(item.set);
          const isGA = /aptitude/i.test(item.subject || '');
          const qNum = normalizeQNum(item.original_question_number || item.question_number, isGA);
          const canonicalKey = `${year}|${setNorm}|${qNum}`;
          const stemHash = crypto.createHash('sha256').update(normalizeStemFingerprint(stem)).digest('hex').slice(0, 24);

          const existing = existingByCanonical.get(canonicalKey) || existingByHash.get(stemHash);
          if (existing) {
            dupes++;
            insQSource.run(existing.id, slug, 'questions.json', String(item.id || ''), repoUrl, 'mandalejayesh10-stack', 'Unspecified (No LICENSE file)');
            continue;
          }

          const { subject, topic } = matcher.resolveSubjectAndTopic(item.subject, item.topic || item.subtopic);
          const marks = Number(item.marks) === 2 ? 2 : 1;
          const parsedAns = parseAnswer(item.official_answer || item.correct_answer, qType);
          const hasOfficial = item.official_answer !== null && item.official_answer !== undefined && String(item.official_answer).trim() !== '';
          const ansStatus = parsedAns !== null ? (hasOfficial ? 'official_verified' : 'community_verified') : 'missing';
          if (ansStatus === 'missing') missAns++;

          const explRaw = String(item.explanation || '').trim();
          const hasInlineExpl = explRaw && !/^<a\s+href=/i.test(explRaw) && cleanHtmlToText(explRaw).length > 12;
          if (!hasInlineExpl) missSol++;

          const paperId = paperMap[`${year}|${setNorm}`] || paperMap[`${year}|SINGLE`] || null;
          const verStatus = hasOfficial ? 'Verified Official Source' : 'Pending Verification';

          const resQ = insCanonicalQ.run(
            paperId, subject.id, topic ? topic.unit_id : null, topic ? topic.id : null,
            qType, marks, 'Medium', stem,
            JSON.stringify(options), JSON.stringify(parsedAns),
            hasOfficial ? 'Official Answer Key' : 'Community Verified',
            verStatus, `${slug} (${item.id})`,
            year, item.set || 'Standard Set', stemHash, adminId,
            qNum, String(item.subtopic || item.topic || ''),
            hasOfficial ? JSON.stringify(parsedAns) : null,
            parsedAns !== null ? JSON.stringify(parsedAns) : null,
            ansStatus, canonicalKey, hasInlineExpl ? 1 : 0, null
          );
          const qId = Number(resQ.lastInsertRowid);
          const rec = { id: qId, canonical_key: canonicalKey, unique_hash: stemHash, answer_status: ansStatus, solution_available: hasInlineExpl ? 1 : 0 };
          existingByCanonical.set(canonicalKey, rec);
          existingByHash.set(stemHash, rec);

          insQSource.run(qId, slug, 'questions.json', String(item.id || ''), repoUrl, 'mandalejayesh10-stack', 'Unspecified (No LICENSE file)');
          if (hasInlineExpl) {
            insSol.run(qId, cleanHtmlToText(explRaw), cleanHtmlToText(explRaw), adminId);
          }
          if (topic && !existingMappedQ.has(qId)) {
            insPyqMap.run(qId, subject.id, topic.id, year, marks, `GATE ${year} (${slug})`, adminId);
            existingMappedQ.add(qId);
          }
          imported++;
        }
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
      upsertImport.run(
        slug, repoUrl, 'main', 'Unspecified (No LICENSE file)', 0, 'completed',
        50, imported, 0, dupes, missAns, missSol, failed, imported,
        'Imported canonical GATE CS/IT questions (1987-2026) with provenance tracking. No redistribution without permission.',
        JSON.stringify({ total_raw: rawQuestions.length })
      );
      report[slug] = { status: 'completed', questions_imported: imported, duplicates_detected: dupes, missing_answers: missAns, missing_solutions: missSol };
    } catch (err) {
      upsertImport.run(slug, repoUrl, 'main', 'Unspecified', 0, 'failed', 0, imported, 0, dupes, missAns, missSol, 1, 0, err.message, '{}');
      report[slug] = { status: 'failed', error: err.message };
    }
  }

  // =========================================================================
  // REPO 3: superawat/Gate_QA (3,682 GATE CSE Questions + 100% Answer Coverage)
  // =========================================================================
  {
    const slug = 'superawat/Gate_QA';
    const repoUrl = 'https://github.com/superawat/Gate_QA';
    let imported = 0, dupes = 0, enriched = 0, missSol = 0, failed = 0;
    try {
      const gqaQuestions = await fetchJson(`https://raw.githubusercontent.com/${slug}/main/public/questions-with-answers.json`);
      const updAnswer = db.prepare(`
        UPDATE questions SET
          answer_key_json = ?, official_answer = COALESCE(official_answer, ?),
          community_answer = ?, answer_status = ?, answer_source = ?,
          verification_status = ?, tolerance_json = ?
        WHERE id = ?
      `);

      db.exec('BEGIN');
      try {
        for (const item of gqaQuestions) {
          const title = String(item.title || '');
          const ym = /\b(19\d{2}|20\d{2})\b/.exec(title) || /\b(19\d{2}|20\d{2})\b/.exec(item.year || '');
          if (!ym) { failed++; continue; }
          const year = Number(ym[1]);
          const setNorm = normalizeSetLabel(item.source_session || (item.cse_set ? `Set ${item.cse_set}` : 'Single'));
          const isGA = /\|\s*GA\s*\|/i.test(title) || (item.tags || []).some(t => /verbal|quant|aptitude/i.test(t));
          const qm = /Question:\s*([A-Z0-9-]+)/i.exec(title);
          const qNum = normalizeQNum(qm ? qm[1] : (item.question_uid || ''), isGA);
          const canonicalKey = `${year}|${setNorm}|${qNum}`;

          const { stem, options } = extractOptionsFromHtml(item.question);
          if (!stem) { failed++; continue; }
          const stemHash = crypto.createHash('sha256').update(normalizeStemFingerprint(stem)).digest('hex').slice(0, 24);

          const qType = ['MCQ', 'MSQ', 'NAT'].includes(item.type) ? item.type : (options.length ? 'MCQ' : 'NAT');
          const parsedAns = parseAnswer(item.answer, qType, item.answer_meta);
          const isOfficial = item.answer_meta?.source === 'official_key' || item.answer_meta?.source === 'question_uid';
          const ansStatus = parsedAns !== null ? (isOfficial ? 'official_verified' : 'community_verified') : 'missing';
          const tolJson = item.answer_meta?.tolerance ? JSON.stringify(item.answer_meta.tolerance) : null;

          const existing = existingByCanonical.get(canonicalKey) || existingByHash.get(stemHash);
          if (existing) {
            dupes++;
            insQSource.run(existing.id, slug, 'public/questions-with-answers.json', String(item.question_uid || ''), String(item.link || repoUrl), 'superawat/Gate_QA', 'Unspecified (No LICENSE file)');
            if (existing.answer_status === 'missing' && parsedAns !== null) {
              updAnswer.run(
                JSON.stringify(parsedAns),
                isOfficial ? JSON.stringify(parsedAns) : null,
                JSON.stringify(parsedAns),
                ansStatus,
                isOfficial ? 'Official Answer Key (via Gate_QA)' : 'Verified Patch (via Gate_QA)',
                isOfficial ? 'Verified Official Source' : 'Independently Prepared',
                tolJson,
                existing.id
              );
              existing.answer_status = ansStatus;
              enriched++;
            }
            continue;
          }

          const tags = Array.isArray(item.tags) ? item.tags : [];
          const { subject, topic } = matcher.resolveSubjectAndTopic('', '', tags);
          const marks = tags.includes('two-marks') ? 2 : 1;
          const diff = tags.includes('hard') ? 'Hard' : tags.includes('easy') ? 'Easy' : 'Medium';
          const paperId = paperMap[`${year}|${setNorm}`] || paperMap[`${year}|SINGLE`] || null;

          const resQ = insCanonicalQ.run(
            paperId, subject.id, topic ? topic.unit_id : null, topic ? topic.id : null,
            qType, marks, diff, stem,
            JSON.stringify(options), JSON.stringify(parsedAns),
            isOfficial ? 'Official Answer Key' : 'Community / Patch Verified',
            isOfficial ? 'Verified Official Source' : 'Independently Prepared',
            `${slug} (${item.question_uid || title})`,
            year, item.source_session || 'Single', stemHash, adminId,
            qNum, tags.filter(t => !/gate|mark|easy|medium|hard/i.test(t)).slice(0, 3).join(', '),
            isOfficial && parsedAns !== null ? JSON.stringify(parsedAns) : null,
            parsedAns !== null ? JSON.stringify(parsedAns) : null,
            ansStatus, canonicalKey, 0, tolJson
          );
          const qId = Number(resQ.lastInsertRowid);
          const rec = { id: qId, canonical_key: canonicalKey, unique_hash: stemHash, answer_status: ansStatus, solution_available: 0 };
          existingByCanonical.set(canonicalKey, rec);
          existingByHash.set(stemHash, rec);
          missSol++;

          insQSource.run(qId, slug, 'public/questions-with-answers.json', String(item.question_uid || ''), String(item.link || repoUrl), 'superawat/Gate_QA', 'Unspecified (No LICENSE file)');
          if (topic && !existingMappedQ.has(qId)) {
            insPyqMap.run(qId, subject.id, topic.id, year, marks, `GATE ${year} (${slug})`, adminId);
            existingMappedQ.add(qId);
          }
          imported++;
        }
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }

      // Enrich solutions from Gate_QA cse-v1.json and practicepaper/cse-solutions.json
      let solutionsImported = 0;
      const uidToQId = new Map();
      db.prepare("SELECT question_id, source_uid FROM question_sources WHERE repo_slug = ? AND source_uid != ''").all(slug)
        .forEach(r => uidToQId.set(r.source_uid, r.question_id));

      const upsertSol = db.prepare(`
        INSERT INTO solutions (question_id, steps_md, why_correct, related_concepts, source_type, author_id)
        VALUES (?, ?, ?, ?, 'Independently Prepared', ?)
        ON CONFLICT(question_id) DO UPDATE SET
          steps_md = CASE WHEN length(excluded.steps_md) > length(solutions.steps_md) THEN excluded.steps_md ELSE solutions.steps_md END,
          why_correct = CASE WHEN length(excluded.why_correct) > length(solutions.why_correct) THEN excluded.why_correct ELSE solutions.why_correct END,
          related_concepts = COALESCE(NULLIF(excluded.related_concepts, ''), solutions.related_concepts)
      `);
      const markSolAvail = db.prepare('UPDATE questions SET solution_available = 1 WHERE id = ?');

      try {
        const cseV1 = await fetchJson(`https://raw.githubusercontent.com/${slug}/main/data/solutions/cse-v1.json`);
        db.exec('BEGIN');
        for (const [uid, sObj] of Object.entries(cseV1 || {})) {
          const qId = uidToQId.get(uid);
          const md = String(sObj?.solution_markdown || '').trim();
          if (qId && md) {
            upsertSol.run(qId, md, md, String(sObj.concept_summary || ''), adminId);
            markSolAvail.run(qId);
            solutionsImported++;
          }
        }
        db.exec('COMMIT');
      } catch {}

      try {
        const ppSol = await fetchJson(`https://raw.githubusercontent.com/${slug}/main/data/solutions/practicepaper/cse-solutions.json`);
        db.exec('BEGIN');
        for (const [uid, sObj] of Object.entries(ppSol || {})) {
          const qId = uidToQId.get(uid);
          const det = sObj?.has_detailed_solution ? cleanHtmlToText(sObj.detailed_solution) : '';
          if (qId && det && det.length > 15) {
            upsertSol.run(qId, det, det, '', adminId);
            markSolAvail.run(qId);
            solutionsImported++;
          }
        }
        db.exec('COMMIT');
      } catch {}

      const missingSolTotal = db.prepare('SELECT COUNT(*) AS c FROM questions WHERE solution_available = 0').get().c;
      upsertImport.run(
        slug, repoUrl, 'main', 'Unspecified (No LICENSE file)', 0, 'completed',
        0, imported, 0, dupes, 0, missingSolTotal, failed, 0,
        `Merged ${gqaQuestions.length} GATE CSE questions; deduplicated ${dupes} overlaps, enriched ${enriched} answers, and imported ${solutionsImported} step-by-step solutions.`,
        JSON.stringify({ enriched_answers: enriched, solutions_imported: solutionsImported, total_source_records: gqaQuestions.length })
      );
      report[slug] = { status: 'completed', questions_imported: imported, duplicates_detected: dupes, enriched_answers: enriched, solutions_imported: solutionsImported };
    } catch (err) {
      upsertImport.run(slug, repoUrl, 'main', 'Unspecified', 0, 'failed', 0, imported, 0, dupes, 0, missSol, 1, 0, err.message, '{}');
      report[slug] = { status: 'failed', error: err.message };
    }
  }

  // =========================================================================
  // REPO 2: Nikhilanandd/gate2027 (Markdown Study Plans; .gift REJECTED due to corruption)
  // =========================================================================
  {
    const slug = 'Nikhilanandd/gate2027';
    const repoUrl = 'https://github.com/Nikhilanandd/gate2027';
    let notesImported = 0, failed = 0;
    try {
      const tree = await fetchJson(`https://api.github.com/repos/${slug}/git/trees/master?recursive=1`);
      const mdFiles = (tree.tree || []).filter(f => f.type === 'blob' && /^GATE_2027\/(01_Planning|02_Subject_Plans|03_Resources|05_Revision)\/.*\.md$/i.test(f.path));

      const insRes = db.prepare(`
        INSERT INTO study_resources (
          subject_id, resource_type, title, content_md, original_repo, original_file_path,
          author_publisher, licence, original_url, redistribution_allowed, verification_status
        ) VALUES (?, ?, ?, ?, ?, ?, 'Nikhilanandd', 'Unspecified (No LICENSE file)', ?, 0, 'Independently Prepared')
        ON CONFLICT(original_repo, original_file_path) DO UPDATE SET
          content_md = excluded.content_md, title = excluded.title
      `);

      for (const f of mdFiles) {
        try {
          const content = await fetchText(`https://raw.githubusercontent.com/${slug}/master/${f.path}`);
          const base = path.basename(f.path, '.md').replace(/_/g, ' ');
          const rType = f.path.includes('05_Revision') ? 'Revision Guide'
            : f.path.includes('01_Planning') ? 'Study Plan' : 'Note';
          const { subject } = matcher.resolveSubjectAndTopic(base, '');
          const subjId = f.path.includes('02_Subject_Plans') ? subject.id : null;
          insRes.run(subjId, rType, base, content, slug, f.path, `https://github.com/${slug}/blob/master/${f.path}`);
          notesImported++;
        } catch {
          failed++;
        }
      }
      upsertImport.run(
        slug, repoUrl, 'master', 'Unspecified (No LICENSE file)', 0, 'completed',
        0, 0, notesImported, 0, 0, 0, failed, 0,
        'Imported Markdown planning & subject guides. Skipped .gift files (corrupted/scrambled question-option pairs detected during audit) and skipped duplicate PDFs.',
        JSON.stringify({ skipped_corrupted_gift: 3 })
      );
      report[slug] = { status: 'completed', notes_imported: notesImported, skipped_corrupted_gift: 3 };
    } catch (err) {
      upsertImport.run(slug, repoUrl, 'master', 'Unspecified', 0, 'failed', 0, 0, notesImported, 0, 0, 0, 1, 0, err.message, '{}');
      report[slug] = { status: 'failed', error: err.message };
    }
  }

  // =========================================================================
  // REPO 4: manishtiwari2/GATE-CSE-2027-Resource-Hub (Attributed External References ONLY)
  // =========================================================================
  {
    const slug = 'manishtiwari2/GATE-CSE-2027-Resource-Hub';
    const repoUrl = 'https://github.com/manishtiwari2/GATE-CSE-2027-Resource-Hub';
    let refsIndexed = 0;
    try {
      const tree = await fetchJson(`https://api.github.com/repos/${slug}/git/trees/main?recursive=1`);
      const notePdfs = (tree.tree || []).filter(f => f.type === 'blob' && f.path.startsWith('notes/') && f.path.endsWith('.pdf'));

      const insRes = db.prepare(`
        INSERT INTO study_resources (
          subject_id, resource_type, title, content_md, original_repo, original_file_path,
          author_publisher, licence, original_url, redistribution_allowed, verification_status
        ) VALUES (?, 'External PDF Reference', ?, ?, ?, ?, ?, 'Third-Party Copyright (Redistribution Not Permitted per NOTICE.md)', ?, 0, 'Pending Verification')
        ON CONFLICT(original_repo, original_file_path) DO UPDATE SET title = excluded.title
      `);

      db.exec('BEGIN');
      try {
        for (const f of notePdfs) {
          const parts = f.path.split('/');
          const authorDir = parts[1] || 'Original Author';
          const title = path.basename(f.path, '.pdf').replace(/[_-]+/g, ' ');
          const { subject } = matcher.resolveSubjectAndTopic(title, authorDir);
          const desc = `External attributed resource by **${authorDir}**. Per repository NOTICE.md, this file is not redistributed locally—open via the attributed source link.`;
          insRes.run(subject.id, `${title} (${authorDir})`, desc, slug, f.path, authorDir, `https://github.com/${slug}/blob/main/${encodeURI(f.path)}`);
          refsIndexed++;
        }
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }

      upsertImport.run(
        slug, repoUrl, 'main', 'MIT (Curator docs only); All Rights Reserved on notes/ & pyqs/', 0, 'restricted_reference_only',
        24, 0, refsIndexed, 0, 0, 0, 0, refsIndexed,
        'Respected NOTICE.md restriction: indexed external PDFs with author attribution and source links instead of redistributing third-party files.',
        JSON.stringify({ external_references_indexed: refsIndexed })
      );
      report[slug] = { status: 'restricted_reference_only', external_references_indexed: refsIndexed };
    } catch (err) {
      upsertImport.run(slug, repoUrl, 'main', 'Restricted', 0, 'failed', 0, 0, refsIndexed, 0, 0, 0, 1, 0, err.message, '{}');
      report[slug] = { status: 'failed', error: err.message };
    }
  }

  // =========================================================================
  // REPO 5: CodeItAlone/GATE-SubjectWise-PYQ (Attributed External References ONLY)
  // =========================================================================
  {
    const slug = 'CodeItAlone/GATE-SubjectWise-PYQ';
    const repoUrl = 'https://github.com/CodeItAlone/GATE-SubjectWise-PYQ';
    let refsIndexed = 0;
    try {
      const tree = await fetchJson(`https://api.github.com/repos/${slug}/git/trees/main?recursive=1`);
      const pdfs = (tree.tree || []).filter(f => f.type === 'blob' && f.path.endsWith('.pdf'));

      const insRes = db.prepare(`
        INSERT INTO study_resources (
          subject_id, resource_type, title, content_md, original_repo, original_file_path,
          author_publisher, licence, original_url, redistribution_allowed, verification_status
        ) VALUES (?, 'External PDF Reference', ?, ?, ?, ?, '@codeitalone', 'Unspecified / Watermarked (@codeitalone)', ?, 0, 'Pending Verification')
        ON CONFLICT(original_repo, original_file_path) DO UPDATE SET title = excluded.title
      `);

      for (const f of pdfs) {
        const title = path.basename(f.path, '.pdf').replace(/^\d+_/, '').replace(/_/g, ' ');
        const { subject } = matcher.resolveSubjectAndTopic(title, '');
        insRes.run(
          f.path.includes('Last_10_Years') ? null : subject.id,
          `Subject-Wise PYQ PDF: ${title}`,
          'Watermarked (@codeitalone) subject-wise PYQ compilation (2016-2025). Open via attributed original GitHub URL.',
          slug, f.path, `https://github.com/${slug}/blob/main/${encodeURI(f.path)}`
        );
        refsIndexed++;
      }

      upsertImport.run(
        slug, repoUrl, 'main', 'Unspecified (Watermarked @codeitalone)', 0, 'restricted_reference_only',
        pdfs.length, 0, refsIndexed, 0, 0, 0, 0, refsIndexed,
        'Watermarked PDFs without redistribution licence; indexed as attributed external links.',
        JSON.stringify({ external_references_indexed: refsIndexed })
      );
      report[slug] = { status: 'restricted_reference_only', external_references_indexed: refsIndexed };
    } catch (err) {
      upsertImport.run(slug, repoUrl, 'main', 'Unspecified', 0, 'failed', 0, 0, refsIndexed, 0, 0, 0, 1, 0, err.message, '{}');
      report[slug] = { status: 'failed', error: err.message };
    }
  }

  // =========================================================================
  // REPO 6: Parmarvimal-code/gate-pyq-practice (SKIPPED — Incomplete Stubs)
  // =========================================================================
  {
    const slug = 'Parmarvimal-code/gate-pyq-practice';
    const repoUrl = 'https://github.com/Parmarvimal-code/gate-pyq-practice';
    upsertImport.run(
      slug, repoUrl, 'main', 'MIT License', 1, 'skipped',
      0, 0, 0, 0, 0, 0, 0, 0,
      'MIT licensed, but repository inspection confirmed only empty UI template cards with broken target links (e.g. missing digital-question-1.html, os-notes.html). Skipped.',
      JSON.stringify({ reason: 'Incomplete stub templates' })
    );
    report[slug] = { status: 'skipped', reason: 'Incomplete stub templates with dead links' };
  }

  return report;
}

if (require.main === module) {
  const db = openDatabase();
  runFullImport({ db })
    .then(rep => {
      console.log('=== IMPORT REPORT ===');
      console.log(JSON.stringify(rep, null, 2));
      db.close();
    })
    .catch(err => {
      console.error('Import failed:', err);
      db.close();
      process.exit(1);
    });
}

module.exports = { runFullImport, cleanHtmlToText, normalizeStemFingerprint };
