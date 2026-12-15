const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dns = require('node:dns');
const { MongoClient } = require('mongodb');
const { hashPassword, verifyPassword, createSession, getTokenFromReq } = require('./auth');

let _envLoaded = false;
function loadDotEnvIfNeeded() {
  if (_envLoaded) return;
  _envLoaded = true;
  if (process.env.MONGODB_URI) return;
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  try {
    const raw = fs.readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {}
}

function getMongoConfig(options = {}) {
  if (options.disableMongo) return null;
  // Keep automated isolated temp-DB tests offline unless explicitly opted in
  if (options.dbPath && !options.mongoUri) return null;
  loadDotEnvIfNeeded();
  const uri = options.mongoUri || process.env.MONGODB_URI || '';
  if (!uri) return null;
  const dbName = options.mongoDbName || process.env.MONGODB_DB || 'gateprep2028';
  return { uri, dbName };
}

const clientCache = new Map();
const indexCache = new Set();

async function ensureSrvResolvable(uri) {
  const m = /^mongodb\+srv:\/\/(?:[^@]+@)?([^/?]+)/i.exec(uri || '');
  if (!m) return;
  const host = m[1];
  try {
    await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
  } catch (err) {
    if (err && (err.code === 'ECONNREFUSED' || err.code === 'ETIMEOUT')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
  }
}

function formatMongoConnectionError(err) {
  const msg = String(err && err.message ? err.message : err || '');
  if (/tlsv1 alert internal error|Server selection timed out|ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR/i.test(msg)) {
    const wrapped = new Error(
      'Could not reach MongoDB Atlas. Please ensure Network Access in MongoDB Atlas allows 0.0.0.0/0 (for Vercel/cloud IPs) and your current IP address, then try again.'
    );
    wrapped.status = 503;
    return wrapped;
  }
  return err;
}

async function getMongoDb(config) {
  if (!config || !config.uri) return null;
  const cacheKey = `${config.uri}|${config.dbName}`;
  let clientPromise = clientCache.get(cacheKey);
  if (!clientPromise) {
    await ensureSrvResolvable(config.uri);
    const client = new MongoClient(config.uri, {
      maxPoolSize: 8,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000
    });
    clientPromise = client.connect().catch(err => {
      clientCache.delete(cacheKey);
      throw formatMongoConnectionError(err);
    });
    clientCache.set(cacheKey, clientPromise);
  }
  const client = await clientPromise;
  const mdb = client.db(config.dbName);
  if (!indexCache.has(cacheKey)) {
    indexCache.add(cacheKey);
    Promise.all([
      mdb.collection('users').createIndex({ username_lower: 1 }, { unique: true }),
      mdb.collection('users').createIndex({ email: 1 }, { unique: true }),
      mdb.collection('sessions').createIndex({ token: 1 }, { unique: true }),
      mdb.collection('sessions').createIndex({ expires_at_date: 1 }, { expireAfterSeconds: 0 })
    ]).catch(() => {
      indexCache.delete(cacheKey);
    });
  }
  return mdb;
}

function syncUserToSqlite(db, doc) {
  const username = String(doc.username || '').trim();
  const email = String(doc.email || '').trim().toLowerCase();
  const role = doc.role === 'admin' ? 'admin' : 'student';
  const fullName = String(doc.full_name || username).trim();
  const prefsJson = JSON.stringify(doc.preferences && typeof doc.preferences === 'object' ? doc.preferences : {});
  const lockedHash = `locked:${crypto.randomBytes(16).toString('hex')}`;

  let row = db.prepare('SELECT id, username, email, role, full_name, preferences_json, created_at FROM users WHERE username = ? OR email = ?').get(username, email);
  if (!row) {
    db.prepare(`
      INSERT OR IGNORE INTO users (username, email, password_hash, role, full_name, preferences_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(username, email, lockedHash, role, fullName, prefsJson);
    row = db.prepare('SELECT id, username, email, role, full_name, preferences_json, created_at FROM users WHERE username = ? OR email = ?').get(username, email);
  } else {
    db.prepare('UPDATE users SET full_name = ?, role = ?, preferences_json = ? WHERE id = ?').run(fullName, role, prefsJson, row.id);
    row = db.prepare('SELECT id, username, email, role, full_name, preferences_json, created_at FROM users WHERE id = ?').get(row.id);
  }
  if (row) {
    db.prepare('INSERT OR IGNORE INTO study_plans (user_id) VALUES (?)').run(row.id);
  }
  return {
    id: row.id,
    mongo_id: doc._id ? String(doc._id) : null,
    username: row.username,
    email: row.email,
    role: row.role,
    full_name: row.full_name,
    preferences: JSON.parse(row.preferences_json || '{}'),
    created_at: doc.created_at || row.created_at
  };
}

async function mongoRegisterUser(config, db, { username, email, password, fullName }) {
  const mdb = await getMongoDb(config);
  const users = mdb.collection('users');
  const sessions = mdb.collection('sessions');
  const usernameLower = username.toLowerCase();
  const emailLower = email.toLowerCase();

  const existing = await users.findOne({ $or: [{ username_lower: usernameLower }, { email: emailLower }] });
  if (existing) {
    const err = new Error('Username or email is already registered.');
    err.status = 409;
    throw err;
  }

  const now = new Date().toISOString();
  const doc = {
    username,
    username_lower: usernameLower,
    email: emailLower,
    password_hash: hashPassword(password),
    role: 'student',
    full_name: fullName,
    preferences: {},
    created_at: now,
    updated_at: now,
    last_login_at: now
  };

  try {
    const ins = await users.insertOne(doc);
    doc._id = ins.insertedId;
  } catch (err) {
    if (err && err.code === 11000) {
      const dupErr = new Error('Username or email is already registered.');
      dupErr.status = 409;
      throw dupErr;
    }
    throw err;
  }

  const synced = syncUserToSqlite(db, doc);
  const sess = createSession(db, synced.id);
  await sessions.insertOne({
    token: sess.token,
    user_id: String(doc._id),
    username_lower: usernameLower,
    expires_at_date: new Date(sess.expiresAt),
    created_at: now
  });

  return { user: synced, token: sess.token };
}

async function mongoLoginUser(config, db, { login, password }) {
  const mdb = await getMongoDb(config);
  const users = mdb.collection('users');
  const sessions = mdb.collection('sessions');
  const loginLower = String(login || '').trim().toLowerCase();

  const doc = await users.findOne({ $or: [{ username_lower: loginLower }, { email: loginLower }] });
  if (!doc) {
    const err = new Error('No account found with that username or email. Please check your spelling or click Register.');
    err.status = 401;
    throw err;
  }
  if (!verifyPassword(password, doc.password_hash)) {
    const err = new Error('Incorrect password. Please try again.');
    err.status = 401;
    throw err;
  }

  const now = new Date().toISOString();
  await users.updateOne({ _id: doc._id }, { $set: { last_login_at: now } });
  const synced = syncUserToSqlite(db, doc);
  const sess = createSession(db, synced.id);
  await sessions.insertOne({
    token: sess.token,
    user_id: String(doc._id),
    username_lower: doc.username_lower,
    expires_at_date: new Date(sess.expiresAt),
    created_at: now
  });

  return { user: synced, token: sess.token };
}

async function mongoDemoLogin(config, db) {
  const mdb = await getMongoDb(config);
  const users = mdb.collection('users');
  const sessions = mdb.collection('sessions');
  const now = new Date().toISOString();

  let doc = await users.findOne({ username_lower: 'student_demo' });
  if (!doc) {
    doc = {
      username: 'student_demo',
      username_lower: 'student_demo',
      email: 'demo@gateprep.local',
      password_hash: hashPassword('Student@2028'),
      role: 'student',
      full_name: 'GATE 2028 Student',
      preferences: {},
      created_at: now,
      updated_at: now,
      last_login_at: now
    };
    try {
      const ins = await users.insertOne(doc);
      doc._id = ins.insertedId;
    } catch (err) {
      if (err && err.code === 11000) {
        doc = await users.findOne({ username_lower: 'student_demo' });
      } else {
        throw err;
      }
    }
  }
  const synced = syncUserToSqlite(db, doc);
  const sess = createSession(db, synced.id);
  await sessions.insertOne({
    token: sess.token,
    user_id: String(doc._id),
    username_lower: doc.username_lower,
    expires_at_date: new Date(sess.expiresAt),
    created_at: now
  });
  return { user: synced, token: sess.token };
}

async function mongoGetSessionUser(config, db, req) {
  const token = getTokenFromReq(req);
  if (!token) return null;
  const mdb = await getMongoDb(config);
  const sessions = mdb.collection('sessions');
  const users = mdb.collection('users');

  const sessDoc = await sessions.findOne({ token });
  if (!sessDoc) return null;
  if (sessDoc.expires_at_date && new Date(sessDoc.expires_at_date).getTime() < Date.now()) {
    await sessions.deleteOne({ token });
    return null;
  }

  let userDoc = null;
  if (sessDoc.username_lower) {
    userDoc = await users.findOne({ username_lower: sessDoc.username_lower });
  }
  if (!userDoc) return null;

  const synced = syncUserToSqlite(db, userDoc);
  return { ...synced, token };
}

async function mongoLogout(config, token) {
  if (!config || !token) return;
  const mdb = await getMongoDb(config);
  await mdb.collection('sessions').deleteOne({ token });
}

async function mongoUpdatePreferences(config, user, mergedPrefs) {
  if (!config || !user || !user.username) return;
  const mdb = await getMongoDb(config);
  await mdb.collection('users').updateOne(
    { username_lower: user.username.toLowerCase() },
    { $set: { preferences: mergedPrefs, updated_at: new Date().toISOString() } }
  );
}

module.exports = {
  getMongoConfig,
  getMongoDb,
  mongoRegisterUser,
  mongoLoginUser,
  mongoDemoLogin,
  mongoGetSessionUser,
  mongoLogout,
  mongoUpdatePreferences
};
