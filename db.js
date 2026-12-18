const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

function resolveWritableDbPath(dbPath) {
  if (dbPath) return dbPath;
  if (process.env.DB_PATH) return process.env.DB_PATH;
  if (process.env.MONGODB_URI && (process.env.VERCEL || process.env.DB_STORAGE === 'memory')) {
    return ':memory:';
  }
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NOW_REGION) {
    return path.join(os.tmpdir(), 'gateprep-2028', 'gateprep.db');
  }
  const localDir = path.join(__dirname, 'data');
  try {
    fs.mkdirSync(localDir, { recursive: true });
    fs.accessSync(localDir, fs.constants.W_OK);
    return path.join(localDir, 'gateprep.db');
  } catch {
    return path.join(os.tmpdir(), 'gateprep-2028', 'gateprep.db');
  }
}

function openDatabase(dbPath) {
  const resolved = resolveWritableDbPath(dbPath);
  if (resolved !== ':memory:') {
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
  }
  const db = new DatabaseSync(resolved);
  if (resolved !== ':memory:') {
    try { db.exec('PRAGMA journal_mode = WAL;'); } catch {}
  }
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  return db;
}

function ensureColumn(db, table, col, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name);
  if (!cols.includes(col)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${definition};`);
  }
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
      full_name TEXT NOT NULL DEFAULT '',
      preferences_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      is_provisional INTEGER NOT NULL DEFAULT 1,
      syllabus_label TEXT NOT NULL DEFAULT 'Provisional (GATE 2027 Official CS Syllabus)',
      order_idx INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS units (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      order_idx INTEGER NOT NULL DEFAULT 0,
      UNIQUE(subject_id, name)
    );

    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      unit_id INTEGER NOT NULL REFERENCES units(id) ON DELETE CASCADE,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      objectives_json TEXT NOT NULL DEFAULT '[]',
      subtopics_json TEXT NOT NULL DEFAULT '[]',
      book_ref TEXT NOT NULL DEFAULT '',
      channel_ref TEXT NOT NULL DEFAULT '',
      order_idx INTEGER NOT NULL DEFAULT 0,
      UNIQUE(subject_id, name)
    );

    CREATE TABLE IF NOT EXISTS subtopics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      order_idx INTEGER NOT NULL DEFAULT 0,
      UNIQUE(topic_id, name)
    );

    CREATE TABLE IF NOT EXISTS question_papers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year INTEGER NOT NULL,
      paper_code TEXT NOT NULL DEFAULT 'CS',
      session_set TEXT NOT NULL DEFAULT 'Single',
      title TEXT NOT NULL,
      source_url TEXT NOT NULL DEFAULT '',
      pdf_path TEXT NOT NULL DEFAULT '',
      answer_key_path TEXT NOT NULL DEFAULT '',
      answer_key_source TEXT NOT NULL DEFAULT '',
      verification_status TEXT NOT NULL DEFAULT 'Pending Verification'
        CHECK (verification_status IN ('Verified Official Source', 'Independently Prepared', 'Pending Verification', 'Unverified')),
      last_verified_date TEXT NOT NULL DEFAULT '',
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(year, paper_code, session_set)
    );

    CREATE TABLE IF NOT EXISTS question_paper_sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paper_id INTEGER NOT NULL REFERENCES question_papers(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      url TEXT NOT NULL,
      source_type TEXT NOT NULL DEFAULT 'official'
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paper_id INTEGER REFERENCES question_papers(id) ON DELETE SET NULL,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      unit_id INTEGER REFERENCES units(id) ON DELETE SET NULL,
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      subtopic_id INTEGER REFERENCES subtopics(id) ON DELETE SET NULL,
      q_type TEXT NOT NULL CHECK (q_type IN ('MCQ', 'MSQ', 'NAT')),
      marks REAL NOT NULL DEFAULT 1,
      difficulty TEXT NOT NULL DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
      stem TEXT NOT NULL,
      options_json TEXT NOT NULL DEFAULT '[]',
      answer_key_json TEXT NOT NULL,
      answer_source TEXT NOT NULL DEFAULT 'Independently Prepared',
      verification_status TEXT NOT NULL DEFAULT 'Independently Prepared'
        CHECK (verification_status IN ('Verified Official Source', 'Independently Prepared', 'Pending Verification', 'Unverified')),
      source_ref TEXT NOT NULL DEFAULT '',
      is_pyq INTEGER NOT NULL DEFAULT 0,
      year INTEGER,
      session_set TEXT NOT NULL DEFAULT '',
      unique_hash TEXT NOT NULL UNIQUE,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      opt_index INTEGER NOT NULL,
      label TEXT NOT NULL,
      text_val TEXT NOT NULL,
      is_correct INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS answer_keys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paper_id INTEGER REFERENCES question_papers(id) ON DELETE CASCADE,
      question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
      official_answer TEXT NOT NULL,
      source_url TEXT NOT NULL DEFAULT '',
      verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      verified_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS solutions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL UNIQUE REFERENCES questions(id) ON DELETE CASCADE,
      steps_md TEXT NOT NULL DEFAULT '',
      why_correct TEXT NOT NULL DEFAULT '',
      why_incorrect_json TEXT NOT NULL DEFAULT '[]',
      shortcut_method TEXT NOT NULL DEFAULT '',
      common_mistakes TEXT NOT NULL DEFAULT '',
      related_concepts TEXT NOT NULL DEFAULT '',
      formula_ref TEXT NOT NULL DEFAULT '',
      source_type TEXT NOT NULL DEFAULT 'Independently Prepared'
        CHECK (source_type IN ('Verified Official Source', 'Independently Prepared', 'Pending Verification', 'Unverified')),
      author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS pyq_topic_mappings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      year INTEGER NOT NULL,
      marks REAL NOT NULL DEFAULT 1,
      source_label TEXT NOT NULL,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      instructor TEXT NOT NULL DEFAULT '',
      channel TEXT NOT NULL DEFAULT '',
      url TEXT NOT NULL,
      duration_text TEXT NOT NULL DEFAULT '',
      verification_status TEXT NOT NULL DEFAULT 'Verified Official Source',
      is_shared INTEGER NOT NULL DEFAULT 1,
      added_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_video_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      video_id INTEGER NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'unwatched' CHECK (status IN ('unwatched', 'watch_later', 'completed')),
      timestamps_json TEXT NOT NULL DEFAULT '[]',
      personal_note TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, video_id)
    );

    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      category TEXT NOT NULL DEFAULT 'Personal Notes'
        CHECK (category IN ('Personal Notes', 'Imported Notes', 'Formula Sheets', 'Short Notes', 'Mind Maps', 'Revision Notes')),
      folder TEXT NOT NULL DEFAULT 'General',
      title TEXT NOT NULL,
      content_md TEXT NOT NULL DEFAULT '',
      tags_json TEXT NOT NULL DEFAULT '[]',
      is_bookmarked INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS uploaded_resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      paper_id INTEGER REFERENCES question_papers(id) ON DELETE SET NULL,
      category TEXT NOT NULL DEFAULT 'Imported Notes',
      title TEXT NOT NULL,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL DEFAULT 'application/pdf',
      file_size INTEGER NOT NULL DEFAULT 0,
      file_path TEXT NOT NULL,
      is_shared INTEGER NOT NULL DEFAULT 0,
      verification_status TEXT NOT NULL DEFAULT 'Pending Verification',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS formulas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      expression TEXT NOT NULL,
      explanation TEXT NOT NULL DEFAULT '',
      is_custom INTEGER NOT NULL DEFAULT 0,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS concepts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      is_shared INTEGER NOT NULL DEFAULT 1,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS practice_tests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mode TEXT NOT NULL,
      title TEXT NOT NULL,
      config_json TEXT NOT NULL DEFAULT '{}',
      question_ids_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS mock_examinations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      pattern_year INTEGER NOT NULL DEFAULT 2027,
      duration_min INTEGER NOT NULL DEFAULT 180,
      total_marks REAL NOT NULL DEFAULT 100,
      config_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS test_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mode TEXT NOT NULL,
      title TEXT NOT NULL,
      config_json TEXT NOT NULL DEFAULT '{}',
      total_marks REAL NOT NULL DEFAULT 0,
      max_marks REAL NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      unattempted_count INTEGER NOT NULL DEFAULT 0,
      duration_sec INTEGER NOT NULL DEFAULT 0,
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      submitted_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attempt_id INTEGER NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      selected_json TEXT NOT NULL DEFAULT 'null',
      is_correct INTEGER NOT NULL DEFAULT 0,
      marks_awarded REAL NOT NULL DEFAULT 0,
      time_spent_sec INTEGER NOT NULL DEFAULT 0,
      marked_review INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      entity_type TEXT NOT NULL CHECK (entity_type IN ('question', 'paper', 'note', 'formula', 'video', 'topic', 'concept')),
      entity_id INTEGER NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      meta_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, entity_type, entity_id)
    );

    CREATE TABLE IF NOT EXISTS revision_schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      stage INTEGER NOT NULL DEFAULT 0,
      interval_days INTEGER NOT NULL DEFAULT 1,
      last_revised_at TEXT NOT NULL,
      next_due_at TEXT NOT NULL,
      performance_score REAL NOT NULL DEFAULT 0,
      UNIQUE(user_id, topic_id)
    );

    CREATE TABLE IF NOT EXISTS error_notebook (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id INTEGER REFERENCES questions(id) ON DELETE SET NULL,
      subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      question_text TEXT NOT NULL,
      selected_answer TEXT NOT NULL DEFAULT '',
      correct_answer TEXT NOT NULL DEFAULT '',
      explanation TEXT NOT NULL DEFAULT '',
      mistake_reason TEXT NOT NULL DEFAULT '',
      correct_concept TEXT NOT NULL DEFAULT '',
      formula_remember TEXT NOT NULL DEFAULT '',
      personal_note TEXT NOT NULL DEFAULT '',
      wrong_count INTEGER NOT NULL DEFAULT 1,
      stage INTEGER NOT NULL DEFAULT 0,
      last_reviewed_at TEXT NOT NULL DEFAULT '',
      next_due_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS study_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      schedule_json TEXT NOT NULL DEFAULT '[90,60,30,45,15]',
      intervals_json TEXT NOT NULL DEFAULT '[1,3,7,15,30]',
      roadmap_weeks_json TEXT NOT NULL DEFAULT '{}',
      day_completions_json TEXT NOT NULL DEFAULT '{}',
      rescheduled_json TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS study_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      study_date TEXT NOT NULL,
      day_index INTEGER,
      blocks_json TEXT NOT NULL DEFAULT '[false,false,false,false,false]',
      hours_logged REAL NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, study_date)
    );

    CREATE TABLE IF NOT EXISTS topic_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'Not Started'
        CHECK (status IN ('Not Started', 'Currently Learning', 'Completed', 'Needs Revision')),
      is_difficult INTEGER NOT NULL DEFAULT 0,
      last_revised_at TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, topic_id)
    );

    CREATE TABLE IF NOT EXISTS weekly_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      week_start TEXT NOT NULL,
      week_end TEXT NOT NULL,
      summary_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, week_start)
    );

    CREATE TABLE IF NOT EXISTS admin_verification_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_type TEXT NOT NULL,
      entity_id INTEGER NOT NULL,
      old_status TEXT NOT NULL DEFAULT '',
      new_status TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      admin_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS content_imports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      repo_slug TEXT NOT NULL UNIQUE,
      repo_url TEXT NOT NULL,
      branch TEXT NOT NULL DEFAULT 'main',
      licence TEXT NOT NULL DEFAULT 'Unspecified',
      redistribution_allowed INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      papers_discovered INTEGER NOT NULL DEFAULT 0,
      questions_imported INTEGER NOT NULL DEFAULT 0,
      notes_imported INTEGER NOT NULL DEFAULT 0,
      duplicates_detected INTEGER NOT NULL DEFAULT 0,
      missing_answers INTEGER NOT NULL DEFAULT 0,
      missing_solutions INTEGER NOT NULL DEFAULT 0,
      failed_count INTEGER NOT NULL DEFAULT 0,
      unverified_count INTEGER NOT NULL DEFAULT 0,
      licence_notes TEXT NOT NULL DEFAULT '',
      summary_json TEXT NOT NULL DEFAULT '{}',
      imported_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS question_sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      repo_slug TEXT NOT NULL,
      original_file_path TEXT NOT NULL DEFAULT '',
      source_uid TEXT NOT NULL DEFAULT '',
      original_url TEXT NOT NULL DEFAULT '',
      author_publisher TEXT NOT NULL DEFAULT '',
      licence TEXT NOT NULL DEFAULT 'Unspecified',
      redistribution_allowed INTEGER NOT NULL DEFAULT 0,
      imported_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(question_id, repo_slug, source_uid)
    );

    CREATE TABLE IF NOT EXISTS study_resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      resource_type TEXT NOT NULL DEFAULT 'Note'
        CHECK (resource_type IN ('Note', 'Short Note', 'Formula Sheet', 'Study Plan', 'Revision Guide', 'External PDF Reference')),
      title TEXT NOT NULL,
      content_md TEXT NOT NULL DEFAULT '',
      original_repo TEXT NOT NULL DEFAULT '',
      original_file_path TEXT NOT NULL DEFAULT '',
      author_publisher TEXT NOT NULL DEFAULT '',
      licence TEXT NOT NULL DEFAULT 'Unspecified',
      original_url TEXT NOT NULL DEFAULT '',
      redistribution_allowed INTEGER NOT NULL DEFAULT 0,
      verification_status TEXT NOT NULL DEFAULT 'Pending Verification'
        CHECK (verification_status IN ('Verified Official Source', 'Independently Prepared', 'Pending Verification', 'Unverified')),
      is_approved INTEGER NOT NULL DEFAULT 1,
      imported_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(original_repo, original_file_path)
    );

    CREATE TABLE IF NOT EXISTS topic_lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER NOT NULL UNIQUE REFERENCES topics(id) ON DELETE CASCADE,
      intro_meaning TEXT NOT NULL DEFAULT '',
      intro_importance TEXT NOT NULL DEFAULT '',
      intro_prereqs TEXT NOT NULL DEFAULT '',
      intro_basics TEXT NOT NULL DEFAULT '',
      lessons_json TEXT NOT NULL DEFAULT '[]',
      source_label TEXT NOT NULL DEFAULT 'GATEPrep Online Teacher Curriculum',
      verification_status TEXT NOT NULL DEFAULT 'Independently Prepared',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe additive migrations for existing databases
  ensureColumn(db, 'formulas', 'category', "TEXT NOT NULL DEFAULT 'Core Formulas'");
  ensureColumn(db, 'formulas', 'entry_type', "TEXT NOT NULL DEFAULT 'Formula'");
  ensureColumn(db, 'formulas', 'variables_json', "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn(db, 'formulas', 'units', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'formulas', 'when_to_use', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'formulas', 'when_not_to_use', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'formulas', 'conditions', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'formulas', 'derivation', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'formulas', 'worked_example', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'formulas', 'common_mistakes', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'formulas', 'verification_status', "TEXT NOT NULL DEFAULT 'Verified'");

  ensureColumn(db, 'topics', 'formula_coverage_status', "TEXT NOT NULL DEFAULT 'Verified'");
  ensureColumn(db, 'topics', 'formula_checked', 'INTEGER NOT NULL DEFAULT 1');

  ensureColumn(db, 'topic_progress', 'lesson_completed', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'topic_progress', 'formula_revised', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'topic_progress', 'time_spent_sec', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'topic_progress', 'last_studied_at', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'topic_progress', 'reading_section_idx', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'topic_progress', 'examples_completed', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'topic_progress', 'video_completed', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'topic_progress', 'quiz_in_progress_json', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'questions', 'question_number', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'questions', 'subtopic_name', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'questions', 'official_answer', 'TEXT DEFAULT NULL');
  ensureColumn(db, 'questions', 'community_answer', 'TEXT DEFAULT NULL');
  ensureColumn(db, 'questions', 'answer_status', "TEXT NOT NULL DEFAULT 'missing'");
  ensureColumn(db, 'questions', 'canonical_key', 'TEXT DEFAULT NULL');
  ensureColumn(db, 'questions', 'solution_available', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'questions', 'is_approved', 'INTEGER NOT NULL DEFAULT 1');
  ensureColumn(db, 'questions', 'tolerance_json', 'TEXT DEFAULT NULL');

  ensureColumn(db, 'question_papers', 'original_repo', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'question_papers', 'original_file_path', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'question_papers', 'licence', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'question_papers', 'redistribution_allowed', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'question_papers', 'is_approved', 'INTEGER NOT NULL DEFAULT 1');

  // Subject-wise Reading Material Library, Resource Verification & Highlights tables/migrations
  db.exec(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_highlights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      lesson_idx INTEGER NOT NULL DEFAULT 0,
      highlighted_text TEXT NOT NULL,
      note_text TEXT NOT NULL DEFAULT '',
      color TEXT NOT NULL DEFAULT 'yellow',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coding_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      problem_key TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'javascript',
      code_text TEXT NOT NULL,
      passed_count INTEGER NOT NULL DEFAULT 0,
      total_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Attempted',
      result_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  ensureColumn(db, 'study_resources', 'resource_category', "TEXT NOT NULL DEFAULT 'Study Material'");
  ensureColumn(db, 'study_resources', 'access_type', "TEXT NOT NULL DEFAULT 'External Link'");
  ensureColumn(db, 'study_resources', 'resource_status', "TEXT NOT NULL DEFAULT 'External Resource'");
  ensureColumn(db, 'study_resources', 'last_checked_at', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'study_resources', 'download_allowed', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'study_resources', 'pdf_url', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'study_resources', 'syllabus_coverage_note', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'videos', 'subtopic_label', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'videos', 'sort_order', 'INTEGER NOT NULL DEFAULT 0');

  // Safely widen bookmarks.entity_type CHECK to allow 'resource' while preserving all existing rows
  const bmMeta = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='bookmarks'").get();
  if (bmMeta && !bmMeta.sql.includes("'resource'")) {
    db.exec(`
      PRAGMA foreign_keys = OFF;
      BEGIN;
      CREATE TABLE bookmarks_v2 (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        entity_type TEXT NOT NULL CHECK (entity_type IN ('question', 'paper', 'note', 'formula', 'video', 'topic', 'concept', 'resource')),
        entity_id INTEGER NOT NULL,
        title TEXT NOT NULL DEFAULT '',
        meta_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE(user_id, entity_type, entity_id)
      );
      INSERT INTO bookmarks_v2 (id, user_id, entity_type, entity_id, title, meta_json, created_at)
      SELECT id, user_id, entity_type, entity_id, title, meta_json, created_at FROM bookmarks;
      DROP TABLE bookmarks;
      ALTER TABLE bookmarks_v2 RENAME TO bookmarks;
      COMMIT;
      PRAGMA foreign_keys = ON;
    `);
  }

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_questions_canonical ON questions(canonical_key);
    CREATE INDEX IF NOT EXISTS idx_questions_year ON questions(year);
    CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject_id);
    CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic_id);
    CREATE INDEX IF NOT EXISTS idx_highlights_user_topic ON user_highlights(user_id, topic_id);
    CREATE INDEX IF NOT EXISTS idx_coding_user_topic ON coding_submissions(user_id, topic_id);
  `);
}

module.exports = { openDatabase };
