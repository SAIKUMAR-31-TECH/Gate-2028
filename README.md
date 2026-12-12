# GATEPrep 2028 — Complete GATE CS Preparation Hub

Full-stack Node.js + SQLite learning platform covering all 10 Core Computer Science subjects and General Aptitude (67 syllabus topics) with structured topic workspaces, topic/subtopic video lectures, verified formulas, solved examples, interactive practice sets, timed subject/full-length GATE mock tests, error notebook, and PYQ paper management.

## Tech Stack
- **Runtime:** Node.js `>=22.5.0` (built-in `node:http`, `node:sqlite`, `node:crypto`, zero external npm dependencies)
- **Database:** SQLite (`node:sqlite`, WAL mode, auto-initialized and seeded on startup)
- **Frontend:** Vanilla HTML/CSS/JS SPA with bundled KaTeX and PDF.js in `public/vendor/`

## Project Structure

```text
├── server.js          # HTTP server, REST API endpoints, SPA static & PDF streaming
├── db.js              # SQLite schema, automatic column migrations, DB connection
├── auth.js            # PBKDF2 password hashing and HTTP cookie session management
├── seed.js            # Complete 11-subject taxonomy, formulas, lessons, videos & resource seeding
├── importer.js        # Optional external GATE CS PYQ & paper repository importer
├── multipart.js       # Multipart/form-data parser for PDF uploads
├── pdf_gen.js         # Built-in topic & subject PDF generator
├── package.json       # Scripts (`start`, `test`, `import`) and Node engine requirement
├── curriculum/        # Subject lessons, formula sheets, practice bank & verified topic videos
├── public/            # SPA client (`index.html`, `app.js`, `styles.css`, `views_*.js`, `vendor/`)
└── tests/             # End-to-end API & UI integration test suite (`api.test.js`)
```

## Running Locally

```bash
npm start
```

Open `http://localhost:3000`.

On first run, `data/gateprep.db` is created and seeded automatically with all 11 subjects, 67 syllabus topics, formulas, worked examples, practice questions, 223 verified topic/subtopic YouTube lectures, and resource references.

## Running Tests

```bash
npm test
```

## Optional PYQ Paper Import

To populate historical GATE CS PDFs and community PYQ banks into your database and `uploads/papers/`:

```bash
npm run import
```

*(You can also trigger this from the Admin CMS inside the web UI.)*

## Deployment Notes

- **Start command:** `npm start` (`node server.js`)
- **Node version:** `22.x` (required for built-in `node:sqlite`)
- **Vercel Deployment (`vercel.json` + `api/index.js`):** Configured automatically for Vercel Serverless (`Node 22.x`, `bodyParser: false`, writable `/tmp` fallback for SQLite & uploads). Note that on Vercel Serverless, `/tmp` storage is ephemeral across cold starts and concurrent instances; for persistent multi-user SQLite storage across restarts, deploy on a persistent-disk host (Render, Railway, Fly.io, or VPS) with `DB_PATH` and `UPLOADS_DIR`.
- **Environment variables (optional):**
  - `PORT` — HTTP listening port (defaults to `3000`)
  - `DB_PATH` — Custom SQLite database path (e.g., persistent disk `/var/data/gateprep.db`; defaults to `./data/gateprep.db`)
  - `UPLOADS_DIR` — Custom directory for uploaded/cached PDFs (e.g., `/var/data/uploads`; defaults to `./uploads`)
