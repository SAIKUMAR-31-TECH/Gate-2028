const crypto = require('node:crypto');
const dns = require('node:dns');

const DISPOSABLE_OR_FAKE_DOMAINS = new Set([
  'mailinator.com', 'tempmail.com', 'temp-mail.org', 'guerrillamail.com', 'guerrillamail.info',
  '10minutemail.com', 'yopmail.com', 'throwawaymail.com', 'fakeinbox.com', 'trashmail.com',
  'sharklasers.com', 'getnada.com', 'dispostable.com', 'maildrop.cc', 'mintemail.com',
  'test.com', 'test.in', 'test.org', 'abc.com', 'xyz.com', 'asdf.com', 'asdfgh.com',
  'qwert.com', 'qwerty.com', 'sample.com', 'fake.com', 'none.com', 'na.com',
  'noemail.com', 'domain.com', 'email.com', 'localhost', 'localhost.localdomain', 'invalid'
]);

const DOMAIN_TYPO_SUGGESTIONS = {
  'gmal.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmail.om': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yhoo.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'outlok.com': 'outlook.com',
  'outlook.con': 'outlook.com',
  'hotmal.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com'
};

const BLOCKED_TLDS = new Set(['test', 'local', 'localhost', 'invalid', 'example', 'con', 'cmo', 'vom', 'xom', 'cm', 'ocm']);

async function validateStrictEmail(rawEmail, opts = {}) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!email || email.length > 254 || /\s/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address with no spaces (e.g. name@gmail.com).' };
  }
  const atParts = email.split('@');
  if (atParts.length !== 2) {
    return { ok: false, error: 'Email must contain exactly one @ symbol (e.g. name@gmail.com).' };
  }
  const [local, domain] = atParts;
  if (!local || local.length > 64) {
    return { ok: false, error: 'Invalid email username before @.' };
  }
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return { ok: false, error: 'Email cannot start, end, or repeat dots before @.' };
  }
  if (!/^[a-z0-9][a-z0-9._+-]*[a-z0-9]$/.test(local) && !/^[a-z0-9]{1}$/.test(local)) {
    return { ok: false, error: 'Email contains invalid characters before @.' };
  }
  if (!/[a-z]/.test(local) && local.length < 3) {
    return { ok: false, error: 'Please enter a proper personal or college email address.' };
  }
  if (!domain || !domain.includes('.') || domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return { ok: false, error: 'Email must include a valid domain and extension after @ (e.g. @gmail.com or @iitg.ac.in).' };
  }
  const labels = domain.split('.');
  if (labels.some(lbl => !lbl || lbl.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(lbl))) {
    return { ok: false, error: 'Invalid email domain format after @.' };
  }
  const tld = labels[labels.length - 1];
  const sld = labels[labels.length - 2];
  if (!/^[a-z]{2,24}$/.test(tld) || BLOCKED_TLDS.has(tld)) {
    return { ok: false, error: `Invalid email extension ".${tld}". Please enter a complete, valid email address.` };
  }
  if (!sld || sld.length < 2) {
    return { ok: false, error: 'Email domain name is too short or invalid. Please use a real email provider.' };
  }
  if (DOMAIN_TYPO_SUGGESTIONS[domain]) {
    return { ok: false, error: `Did you mean @${DOMAIN_TYPO_SUGGESTIONS[domain]}? Please check your email spelling.` };
  }
  if (DISPOSABLE_OR_FAKE_DOMAINS.has(domain) || (!opts.allowExampleDomain && /^example\.(com|org|net)$/i.test(domain))) {
    return { ok: false, error: 'Disposable or placeholder email domains are not allowed. Please enter your real email address.' };
  }
  if (/^(.)\1+$/.test(sld) || /^(.)\1+$/.test(local)) {
    return { ok: false, error: 'Please enter a real email address (repeated random characters are not allowed).' };
  }

  if (opts.checkDnsMx) {
    const tryMx = async () => {
      try {
        const mx = await dns.promises.resolveMx(domain);
        return Array.isArray(mx) && mx.length > 0;
      } catch (err) {
        if (err && (err.code === 'ECONNREFUSED' || err.code === 'ETIMEOUT')) {
          try {
            const resolver = new dns.promises.Resolver();
            resolver.setServers(['8.8.8.8', '1.1.1.1']);
            const mx2 = await resolver.resolveMx(domain);
            return Array.isArray(mx2) && mx2.length > 0;
          } catch (err2) {
            if (err2 && ['ENOTFOUND', 'ENODATA', 'NXDOMAIN'].includes(err2.code)) return false;
            return null;
          }
        }
        if (err && ['ENOTFOUND', 'ENODATA', 'NXDOMAIN'].includes(err.code)) return false;
        return null;
      }
    };
    const mxResult = await Promise.race([
      tryMx(),
      new Promise(resolve => setTimeout(() => resolve(null), 3500))
    ]);
    if (mxResult === false) {
      return {
        ok: false,
        error: `No active mail server found for "@${domain}". Please enter a real, deliverable email address (e.g. Gmail, Outlook, or your college email).`
      };
    }
  }

  return { ok: true, email };
}

async function validateRegistrationPayload(body, opts = {}) {
  const username = String(body.username || '').trim();
  const fullName = String(body.full_name || '').trim();
  const password = String(body.password || '');

  if (!fullName || fullName.length < 2 || fullName.replace(/[^a-zA-Z]/g, '').length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 alphabetic letters).' };
  }
  if (username.includes('@')) {
    return { ok: false, error: 'Username cannot contain @. Enter a short handle (e.g. yogeshwari_cs28) here, and put your email in the Email field.' };
  }
  if (username.length < 3 || username.length > 30 || !/^[a-zA-Z][a-zA-Z0-9_.-]{2,29}$/.test(username) || /\.\.|__/.test(username)) {
    return { ok: false, error: 'Username must start with a letter and be 3–30 characters (letters, numbers, _, ., -).' };
  }
  const emailCheck = await validateStrictEmail(body.email, opts);
  if (!emailCheck.ok) {
    return { ok: false, error: emailCheck.error };
  }
  if (password.length < 8 || password.length > 128) {
    return { ok: false, error: 'Password must be at least 8 characters long (up to 128 characters).' };
  }
  if (/\s/.test(password)) {
    return { ok: false, error: 'Password cannot contain spaces.' };
  }
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password) || !/[^a-zA-Z0-9\s]/.test(password)) {
    return { ok: false, error: 'Password must include letters, numbers, and at least one symbol (such as @, /, !, #, $, %, &).' };
  }
  if (/^(.)\1+$/.test(password)) {
    return { ok: false, error: 'Password cannot be a single repeated character.' };
  }
  if (password.toLowerCase() === username.toLowerCase() || password.toLowerCase() === emailCheck.email) {
    return { ok: false, error: 'Password cannot be identical to your username or email.' };
  }
  return { ok: true, username, email: emailCheck.email, fullName, password };
}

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
  getTokenFromReq,
  getSessionUser,
  setAuthCookie,
  clearAuthCookie,
  validateStrictEmail,
  validateRegistrationPayload
};
