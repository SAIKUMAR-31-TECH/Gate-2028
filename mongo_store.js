const fs = require('node:fs');
const path = require('node:path');
const { Binary } = require('mongodb');
const { getMongoDb } = require('./mongo_auth');

const localRevByDb = new WeakMap();
const curriculumSyncedSet = new Set();

function getRevMap(db) {
  let m = localRevByDb.get(db);
  if (!m) {
    m = new Map();
    localRevByDb.set(db, m);
  }
  return m;
}

function serializeUserWorkspace(db, userId) {
  const attempts = db.prepare('SELECT * FROM test_attempts WHERE user_id = ? ORDER BY id').all(userId);
  const attemptIdxMap = new Map();
  attempts.forEach((a, idx) => attemptIdxMap.set(a.id, idx));

  const answers = db.prepare('SELECT * FROM user_answers WHERE user_id = ? ORDER BY id').all(userId)
    .map(ua => ({
      ...ua,
      attempt_idx: attemptIdxMap.has(ua.attempt_id) ? attemptIdxMap.get(ua.attempt_id) : null
    }));

  return {
    topic_progress: db.prepare('SELECT * FROM topic_progress WHERE user_id = ?').all(userId),
    notes: db.prepare('SELECT * FROM notes WHERE user_id = ? ORDER BY id').all(userId),
    uploaded_resources: db.prepare('SELECT * FROM uploaded_resources WHERE user_id = ? ORDER BY id').all(userId),
    practice_tests: db.prepare('SELECT * FROM practice_tests WHERE user_id = ? ORDER BY id').all(userId),
    test_attempts: attempts,
    user_answers: answers,
    error_notebook: db.prepare('SELECT * FROM error_notebook WHERE user_id = ? ORDER BY id').all(userId),
    bookmarks: db.prepare('SELECT * FROM bookmarks WHERE user_id = ? ORDER BY id').all(userId),
    revision_schedules: db.prepare('SELECT * FROM revision_schedules WHERE user_id = ?').all(userId),
    study_plans: db.prepare('SELECT * FROM study_plans WHERE user_id = ?').all(userId),
    study_sessions: db.prepare('SELECT * FROM study_sessions WHERE user_id = ?').all(userId),
    weekly_reports: db.prepare('SELECT * FROM weekly_reports WHERE user_id = ?').all(userId),
    user_video_progress: db.prepare('SELECT * FROM user_video_progress WHERE user_id = ?').all(userId),
    user_highlights: db.prepare('SELECT * FROM user_highlights WHERE user_id = ? ORDER BY id').all(userId),
    coding_submissions: db.prepare('SELECT * FROM coding_submissions WHERE user_id = ? ORDER BY id').all(userId),
    custom_formulas: db.prepare('SELECT * FROM formulas WHERE is_custom = 1 AND user_id = ? ORDER BY id').all(userId),
    custom_videos: db.prepare('SELECT * FROM videos WHERE is_shared = 0 AND added_by = ? ORDER BY id').all(userId),
    custom_concepts: db.prepare('SELECT * FROM concepts WHERE is_shared = 0 AND user_id = ? ORDER BY id').all(userId)
  };
}

function insertWithOptionalId(db, table, idVal, cols, vals) {
  const placeholders = cols.map(() => '?').join(',');
  if (idVal !== undefined && idVal !== null) {
    const taken = db.prepare(`SELECT 1 FROM ${table} WHERE id = ?`).get(idVal);
    if (!taken) {
      const res = db.prepare(`INSERT INTO ${table} (id, ${cols.join(',')}) VALUES (?, ${placeholders})`).run(idVal, ...vals);
      return Number(res.lastInsertRowid || idVal);
    }
  }
  const res = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${placeholders})`).run(...vals);
  return Number(res.lastInsertRowid);
}

function applyWorkspaceDocToDb(db, userId, doc) {
  db.exec('BEGIN');
  try {
    // Clear existing user-scoped records cleanly in dependency order
    db.prepare('DELETE FROM user_answers WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM test_attempts WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM practice_tests WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM notes WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM uploaded_resources WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM topic_progress WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM error_notebook WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM bookmarks WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM revision_schedules WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM study_plans WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM study_sessions WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM weekly_reports WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_video_progress WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_highlights WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM coding_submissions WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM formulas WHERE is_custom = 1 AND user_id = ?').run(userId);
    db.prepare('DELETE FROM videos WHERE is_shared = 0 AND added_by = ?').run(userId);
    db.prepare('DELETE FROM concepts WHERE is_shared = 0 AND user_id = ?').run(userId);

    // 1. study_plans
    for (const r of (doc.study_plans || [])) {
      db.prepare(`
        INSERT OR IGNORE INTO study_plans (user_id, schedule_json, intervals_json, roadmap_weeks_json, day_completions_json, rescheduled_json, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(userId, r.schedule_json || '[90,60,30,45,15]', r.intervals_json || '[1,3,7,15,30]', r.roadmap_weeks_json || '{}', r.day_completions_json || '{}', r.rescheduled_json || '[]', r.updated_at || new Date().toISOString());
    }
    db.prepare('INSERT OR IGNORE INTO study_plans (user_id) VALUES (?)').run(userId);

    // 2. study_sessions
    const insSess = db.prepare(`
      INSERT OR REPLACE INTO study_sessions (user_id, study_date, day_index, blocks_json, hours_logged, notes, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of (doc.study_sessions || [])) {
      insSess.run(userId, r.study_date, r.day_index ?? null, r.blocks_json || '[false,false,false,false,false]', Number(r.hours_logged || 0), r.notes || '', r.updated_at || new Date().toISOString());
    }

    // 3. topic_progress
    const insTP = db.prepare(`
      INSERT OR REPLACE INTO topic_progress (user_id, topic_id, status, is_difficult, last_revised_at, updated_at, lesson_completed, formula_revised, time_spent_sec, last_studied_at, reading_section_idx, examples_completed, video_completed, quiz_in_progress_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of (doc.topic_progress || [])) {
      insTP.run(
        userId, r.topic_id, r.status || 'Not Started', Number(r.is_difficult || 0),
        r.last_revised_at || '', r.updated_at || new Date().toISOString(),
        Number(r.lesson_completed || 0), Number(r.formula_revised || 0),
        Number(r.time_spent_sec || 0), r.last_studied_at || '',
        Number(r.reading_section_idx || 0), Number(r.examples_completed || 0),
        Number(r.video_completed || 0), r.quiz_in_progress_json || ''
      );
    }

    // 4. notes
    for (const r of (doc.notes || [])) {
      insertWithOptionalId(
        db, 'notes', r.id,
        ['user_id', 'subject_id', 'topic_id', 'category', 'folder', 'title', 'content_md', 'tags_json', 'is_bookmarked', 'created_at', 'updated_at'],
        [userId, r.subject_id ?? null, r.topic_id ?? null, r.category || 'Personal Notes', r.folder || 'General', r.title || 'Note', r.content_md || '', r.tags_json || '[]', Number(r.is_bookmarked || 0), r.created_at || new Date().toISOString(), r.updated_at || new Date().toISOString()]
      );
    }

    // 5. uploaded_resources
    for (const r of (doc.uploaded_resources || [])) {
      insertWithOptionalId(
        db, 'uploaded_resources', r.id,
        ['user_id', 'subject_id', 'topic_id', 'paper_id', 'category', 'title', 'file_name', 'mime_type', 'file_size', 'file_path', 'is_shared', 'verification_status', 'created_at'],
        [userId, r.subject_id ?? null, r.topic_id ?? null, r.paper_id ?? null, r.category || 'Imported Notes', r.title || '', r.file_name || '', r.mime_type || 'application/pdf', Number(r.file_size || 0), r.file_path || '', Number(r.is_shared || 0), r.verification_status || 'Pending Verification', r.created_at || new Date().toISOString()]
      );
    }

    // 6. practice_tests
    for (const r of (doc.practice_tests || [])) {
      insertWithOptionalId(
        db, 'practice_tests', r.id,
        ['user_id', 'mode', 'title', 'config_json', 'question_ids_json', 'created_at'],
        [userId, r.mode || 'Practice', r.title || '', r.config_json || '{}', r.question_ids_json || '[]', r.created_at || new Date().toISOString()]
      );
    }

    // 7. test_attempts & user_answers
    const newAttemptIds = [];
    for (const r of (doc.test_attempts || [])) {
      const insertedId = insertWithOptionalId(
        db, 'test_attempts', r.id,
        ['user_id', 'mode', 'title', 'config_json', 'total_marks', 'max_marks', 'correct_count', 'wrong_count', 'unattempted_count', 'duration_sec', 'started_at', 'submitted_at'],
        [userId, r.mode || 'Practice', r.title || '', r.config_json || '{}', Number(r.total_marks || 0), Number(r.max_marks || 0), Number(r.correct_count || 0), Number(r.wrong_count || 0), Number(r.unattempted_count || 0), Number(r.duration_sec || 0), r.started_at || new Date().toISOString(), r.submitted_at || new Date().toISOString()]
      );
      newAttemptIds.push(insertedId);
    }

    const insAns = db.prepare(`
      INSERT INTO user_answers (attempt_id, user_id, question_id, selected_json, is_correct, marks_awarded, time_spent_sec, marked_review, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const ua of (doc.user_answers || [])) {
      const attId = (ua.attempt_idx !== null && ua.attempt_idx !== undefined && newAttemptIds[ua.attempt_idx])
        ? newAttemptIds[ua.attempt_idx]
        : ua.attempt_id;
      if (!attId) continue;
      try {
        insAns.run(attId, userId, ua.question_id, ua.selected_json || 'null', Number(ua.is_correct || 0), Number(ua.marks_awarded || 0), Number(ua.time_spent_sec || 0), Number(ua.marked_review || 0), ua.created_at || new Date().toISOString());
      } catch {}
    }

    // 8. error_notebook
    for (const r of (doc.error_notebook || [])) {
      insertWithOptionalId(
        db, 'error_notebook', r.id,
        ['user_id', 'question_id', 'subject_id', 'topic_id', 'question_text', 'selected_answer', 'correct_answer', 'explanation', 'mistake_reason', 'correct_concept', 'formula_remember', 'personal_note', 'wrong_count', 'stage', 'last_reviewed_at', 'next_due_at', 'created_at'],
        [userId, r.question_id ?? null, r.subject_id ?? null, r.topic_id ?? null, r.question_text || '', r.selected_answer || '', r.correct_answer || '', r.explanation || '', r.mistake_reason || '', r.correct_concept || '', r.formula_remember || '', r.personal_note || '', Number(r.wrong_count || 1), Number(r.stage || 0), r.last_reviewed_at || '', r.next_due_at || new Date().toISOString().slice(0, 10), r.created_at || new Date().toISOString()]
      );
    }

    // 9. bookmarks
    const insBm = db.prepare(`
      INSERT OR IGNORE INTO bookmarks (user_id, entity_type, entity_id, title, meta_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const r of (doc.bookmarks || [])) {
      insBm.run(userId, r.entity_type, r.entity_id, r.title || '', r.meta_json || '{}', r.created_at || new Date().toISOString());
    }

    // 10. revision_schedules
    const insRev = db.prepare(`
      INSERT OR REPLACE INTO revision_schedules (user_id, topic_id, stage, interval_days, last_revised_at, next_due_at, performance_score)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of (doc.revision_schedules || [])) {
      insRev.run(userId, r.topic_id, Number(r.stage || 0), Number(r.interval_days || 1), r.last_revised_at || '', r.next_due_at || '', Number(r.performance_score || 0));
    }

    // 11. weekly_reports
    const insWR = db.prepare(`
      INSERT OR REPLACE INTO weekly_reports (user_id, week_start, week_end, summary_json, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const r of (doc.weekly_reports || [])) {
      insWR.run(userId, r.week_start, r.week_end, r.summary_json || '{}', r.created_at || new Date().toISOString());
    }

    // 12. user_video_progress
    const insVP = db.prepare(`
      INSERT OR REPLACE INTO user_video_progress (user_id, video_id, status, timestamps_json, personal_note, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const r of (doc.user_video_progress || [])) {
      insVP.run(userId, r.video_id, r.status || 'unwatched', r.timestamps_json || '[]', r.personal_note || '', r.updated_at || new Date().toISOString());
    }

    // 13. user_highlights
    for (const r of (doc.user_highlights || [])) {
      insertWithOptionalId(
        db, 'user_highlights', r.id,
        ['user_id', 'topic_id', 'lesson_idx', 'highlighted_text', 'note_text', 'color', 'created_at'],
        [userId, r.topic_id, Number(r.lesson_idx || 0), r.highlighted_text || '', r.note_text || '', r.color || 'yellow', r.created_at || new Date().toISOString()]
      );
    }

    // 14. coding_submissions
    for (const r of (doc.coding_submissions || [])) {
      insertWithOptionalId(
        db, 'coding_submissions', r.id,
        ['user_id', 'topic_id', 'problem_key', 'language', 'code_text', 'passed_count', 'total_count', 'status', 'result_json', 'created_at'],
        [userId, r.topic_id, r.problem_key || '', r.language || 'javascript', r.code_text || '', Number(r.passed_count || 0), Number(r.total_count || 0), r.status || 'Attempted', r.result_json || '[]', r.created_at || new Date().toISOString()]
      );
    }

    // 15. custom formulas / videos / concepts
    for (const r of (doc.custom_formulas || [])) {
      insertWithOptionalId(
        db, 'formulas', r.id,
        ['subject_id', 'topic_id', 'title', 'expression', 'explanation', 'is_custom', 'user_id', 'created_at'],
        [r.subject_id, r.topic_id ?? null, r.title || '', r.expression || '', r.explanation || '', 1, userId, r.created_at || new Date().toISOString()]
      );
    }
    for (const r of (doc.custom_videos || [])) {
      insertWithOptionalId(
        db, 'videos', r.id,
        ['subject_id', 'topic_id', 'title', 'instructor', 'channel', 'url', 'duration_text', 'verification_status', 'subtopic_label', 'sort_order', 'is_shared', 'added_by', 'created_at'],
        [r.subject_id, r.topic_id ?? null, r.title || '', r.instructor || '', r.channel || '', r.url || '', r.duration_text || '', r.verification_status || 'Unverified', r.subtopic_label || '', Number(r.sort_order || 0), 0, userId, r.created_at || new Date().toISOString()]
      );
    }
    for (const r of (doc.custom_concepts || [])) {
      insertWithOptionalId(
        db, 'concepts', r.id,
        ['subject_id', 'topic_id', 'title', 'summary', 'is_shared', 'user_id', 'created_at'],
        [r.subject_id, r.topic_id ?? null, r.title || '', r.summary || '', 0, userId, r.created_at || new Date().toISOString()]
      );
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

async function hydrateUserWorkspaceFromMongo(config, db, user) {
  if (!config || !user || !user.username) return;
  const usernameLower = user.username.toLowerCase();
  const mdb = await getMongoDb(config);
  const col = mdb.collection('user_workspaces');
  const revMap = getRevMap(db);
  const localRev = revMap.get(usernameLower);

  if (localRev !== undefined) {
    const meta = await col.findOne({ username_lower: usernameLower }, { projection: { rev: 1 } });
    if (!meta || meta.rev === localRev) return;
  }

  const doc = await col.findOne({ username_lower: usernameLower });
  if (!doc) {
    revMap.set(usernameLower, 0);
    return;
  }
  applyWorkspaceDocToDb(db, user.id, doc);
  revMap.set(usernameLower, Number(doc.rev || 1));
}

async function flushUserWorkspaceToMongo(config, db, user) {
  if (!config || !user || !user.username) return;
  const usernameLower = user.username.toLowerCase();
  const mdb = await getMongoDb(config);
  const col = mdb.collection('user_workspaces');
  const payload = serializeUserWorkspace(db, user.id);
  const now = new Date().toISOString();

  const updated = await col.findOneAndUpdate(
    { username_lower: usernameLower },
    {
      $set: {
        username_lower: usernameLower,
        username: user.username,
        email: user.email || '',
        ...payload,
        updated_at: now
      },
      $inc: { rev: 1 }
    },
    { upsert: true, returnDocument: 'after', projection: { rev: 1 } }
  );
  const nextRev = Number((updated && updated.rev) || 1);
  getRevMap(db).set(usernameLower, nextRev);
}

async function saveUploadedFileToMongo(config, { filePath, fileName, mimeType, fileSize, usernameLower, buffer }) {
  if (!config) return;
  const mdb = await getMongoDb(config);
  await mdb.collection('uploaded_files').updateOne(
    { file_path: filePath },
    {
      $set: {
        file_path: filePath,
        file_name: fileName,
        mime_type: mimeType || 'application/pdf',
        file_size: Number(fileSize || buffer.length),
        username_lower: usernameLower || '',
        data: new Binary(buffer),
        created_at: new Date().toISOString()
      }
    },
    { upsert: true }
  );
}

async function restoreUploadedFileFromMongo(config, filePath, destPath) {
  if (!config) return false;
  const mdb = await getMongoDb(config);
  const doc = await mdb.collection('uploaded_files').findOne({ file_path: filePath });
  if (!doc || !doc.data) return false;
  const buf = Buffer.isBuffer(doc.data) ? doc.data : (doc.data.buffer ? Buffer.from(doc.data.buffer) : null);
  if (!buf || !buf.length) return false;
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, buf);
  return true;
}

async function deleteUploadedFileFromMongo(config, filePath) {
  if (!config || !filePath) return;
  const mdb = await getMongoDb(config);
  await mdb.collection('uploaded_files').deleteOne({ file_path: filePath });
}

async function syncCurriculumSnapshotToMongo(config, db) {
  if (!config) return;
  const key = `${config.uri}|${config.dbName}`;
  if (curriculumSyncedSet.has(key)) return;
  curriculumSyncedSet.add(key);
  try {
    const mdb = await getMongoDb(config);
    const col = mdb.collection('app_content');
    const existing = await col.findOne({ _id: 'curriculum_catalog' }, { projection: { version_tag: 1 } });
    const versionTag = '2028-v2';
    if (!existing || existing.version_tag !== versionTag) {
      await col.updateOne(
        { _id: 'curriculum_catalog' },
        {
          $set: {
            _id: 'curriculum_catalog',
            version_tag: versionTag,
            subjects: db.prepare('SELECT id, code, name, description, syllabus_label, order_idx FROM subjects ORDER BY order_idx').all(),
            topics: db.prepare('SELECT id, subject_id, unit_id, name, description, subtopics_json, book_ref, order_idx FROM topics ORDER BY order_idx').all(),
            topic_lessons: db.prepare('SELECT topic_id, intro_meaning, intro_importance, intro_prereqs, intro_basics, lessons_json FROM topic_lessons').all(),
            formulas: db.prepare('SELECT id, subject_id, topic_id, category, entry_type, title, expression, explanation FROM formulas WHERE is_custom = 0').all(),
            videos: db.prepare('SELECT id, subject_id, topic_id, title, instructor, channel, url, subtopic_label, sort_order FROM videos WHERE is_shared = 1').all(),
            study_resources: db.prepare('SELECT id, subject_id, topic_id, resource_type, resource_category, title, original_url, author_publisher, resource_status FROM study_resources').all(),
            updated_at: new Date().toISOString()
          }
        },
        { upsert: true }
      );
    }
  } catch {
    curriculumSyncedSet.delete(key);
  }
}

module.exports = {
  serializeUserWorkspace,
  applyWorkspaceDocToDb,
  hydrateUserWorkspaceFromMongo,
  flushUserWorkspaceToMongo,
  saveUploadedFileToMongo,
  restoreUploadedFileFromMongo,
  deleteUploadedFileFromMongo,
  syncCurriculumSnapshotToMongo
};
