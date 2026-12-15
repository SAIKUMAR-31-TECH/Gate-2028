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
├── auth.js            # PBKDF2/scrypt password hashing & HMAC-signed session tokens
├── mongo_auth.js      # MongoDB Atlas persistent authentication & session store
├── seed.js            # Complete 11-subject taxonomy, formulas, lessons, videos & resource seeding
├── importer.js        # Optional external GATE CS PYQ & paper repository importer
├── multipart.js       # Multipart/form-data parser for PDF uploads
├── pdf_gen.js         # Built-in topic & subject PDF generator
├── api/index.js       # Vercel serverless entrypoint
├── vercel.json        # Vercel runtime & route rewrites
├── .env.example       # Template for MONGODB_URI & SESSION_SECRET
├── package.json       # Scripts (`start`, `test`, `import`) and Node 22.x engine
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

## Authentication & MongoDB Atlas Setup

User registration (`POST /api/auth/register`), sign-in (`POST /api/auth/login`), preferences (`PATCH /api/auth/preferences`), and sessions (`sessions` collection) are backed by **MongoDB Atlas** (`gateprep2028` database) whenever `MONGODB_URI` is configured (and cleanly fall back to SQLite when running offline tests).

1. **Local setup:** Copy `.env.example` to `.env` and set `MONGODB_URI` (ignored by git).
2. **Vercel / Cloud setup:** Add `MONGODB_URI` (and optionally `MONGODB_DB=gateprep2028` and `SESSION_SECRET`) in **Vercel Project Settings → Environment Variables**.
3. **MongoDB Atlas Network Access:** Add `0.0.0.0/0` in **MongoDB Atlas → Security → Network Access** so Vercel's dynamic serverless IPs can connect over TLS.

## Deployment Notes

- **Start command:** `npm start` (`node server.js`)
- **Node version:** `22.x` (required for built-in `node:sqlite`)
- **Vercel Deployment (`vercel.json` + `api/index.js`):** Configured automatically for Vercel Serverless (`Node 22.x`, `bodyParser: false`, persistent MongoDB Atlas auth + writable `/tmp` SQLite fallback for local curriculum cache).
- **Environment variables:**
  - `MONGODB_URI` — MongoDB Atlas connection string for persistent sign-up, login & sessions
  - `MONGODB_DB` — Database name (defaults to `gateprep2028`)
  - `SESSION_SECRET` — Secret key for signing `gp1.` session tokens
  - `PORT` — HTTP listening port (defaults to `3000`)
  - `DB_PATH` — Custom SQLite database path (defaults to `./data/gateprep.db` or `/tmp/gateprep-2028/gateprep.db` on Vercel)
  - `UPLOADS_DIR` — Custom directory for uploaded/cached PDFs (defaults to `./uploads` or `/tmp/gateprep-2028/uploads` on Vercel)
