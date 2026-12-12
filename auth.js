const crypto = require('node:crypto');

const SESSION_SECRET = process.env.SESSION_SECRET
  || crypto.createHash('sha256').update('gateprep-2028-session-hmac-secret-v1').digest('hex');

function signSessionToken(payload) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `gp1.${body}.${sig}`;
}

function verifySignedToken(token) {
  if (!token || typeof token !== 'string' || !token.startsWith('gp1.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload || !payload.un || !payload.exp || Number(payload.exp) < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':') || stored.startsWith('locked:')) return false;
  const [salt, expectedHex] = stored.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const cookies = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      cookies[k] = v;
    }
  }
  return cookies;
}

function createSession(db, userId) {
  const u = db.prepare('SELECT id, username, email, role, full_name FROM users WHERE id = ?').get(userId);
  const expMs = Date.now() + 30 * 86400000;
  const expiresAt = new Date(expMs).toISOString();
  const token = u
    ? signSessionToken({
        uid: u.id,
        un: u.username,
        em: u.email,
        rl: u.role || 'student',
        fn: u.full_name || u.username,
        exp: expMs
      })
    : crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expiresAt);
  return { token, expiresAt };
}

function getTokenFromReq(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  const cookies = parseCookies(req);
  return cookies.gp_token || '';
}

function getSessionUser(db, req) {
  const token = getTokenFromReq(req);
  if (!token) return null;
  const row = db.prepare(`
    SELECT u.id, u.username, u.email, u.role, u.full_name, u.preferences_json, u.created_at, s.expires_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(token);
  if (row) {
    if (new Date(row.expires_at).getTime() < Date.now()) {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
      return null;
    }
    return {
      id: row.id,
      username: row.username,
      email: row.email,
      role: row.role,
      full_name: row.full_name,
      preferences: JSON.parse(row.preferences_json || '{}'),
      created_at: row.created_at,
      token
    };
  }

  // Stateless cross-container session hydration for serverless environments (e.g. Vercel /tmp)
  const payload = verifySignedToken(token);
  if (!payload) return null;
  const safeUsername = String(payload.un || '').trim();
  const safeEmail = String(payload.em || `${safeUsername}@gateprep.local`).trim().toLowerCase();
  const safeRole = payload.rl === 'admin' ? 'admin' : 'student';
  const safeFullName = String(payload.fn || safeUsername).trim();

  let u = db.prepare('SELECT id, username, email, role, full_name, preferences_json, created_at FROM users WHERE username = ? OR email = ?').get(safeUsername, safeEmail);
  if (!u) {
    const lockedHash = `locked:${crypto.randomBytes(16).toString('hex')}`;
    db.prepare(`
      INSERT OR IGNORE INTO users (username, email, password_hash, role, full_name)
      VALUES (?, ?, ?, ?, ?)
    `).run(safeUsername, safeEmail, lockedHash, safeRole, safeFullName);
    u = db.prepare('SELECT id, username, email, role, full_name, preferences_json, created_at FROM users WHERE username = ? OR email = ?').get(safeUsername, safeEmail);
    if (u) {
      db.prepare('INSERT OR IGNORE INTO study_plans (user_id) VALUES (?)').run(u.id);
    }
  }
  if (!u) return null;
  const expIso = new Date(Number(payload.exp)).toISOString();
  db.prepare('INSERT OR IGNORE INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, u.id, expIso);
  return {
    id: u.id,
    username: u.username,
    email: u.email,
    role: u.role,
    full_name: u.full_name,
    preferences: JSON.parse(u.preferences_json || '{}'),
    created_at: u.created_at,
    token
  };
}

function setAuthCookie(res, token) {
  res.setHeader('Set-Cookie', `gp_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 86400}`);
}

function clearAuthCookie(res) {
  res.setHeader('Set-Cookie', 'gp_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
}

module.exports = {
  hashPassword,
  verifyPassword,
  createSession,
  getSessionUser,
  setAuthCookie,
  clearAuthCookie
};
