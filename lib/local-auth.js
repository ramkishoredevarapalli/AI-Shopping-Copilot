import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { getStore } from '@netlify/blobs';
import { DatabaseSync } from 'node:sqlite';
import { getLocalDataDirectory } from '@/lib/local-data-dir';
const SESSION_COOKIE = 'mobilemart_session';
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const PASSWORD_BYTES = 64;
const ACCOUNT_STORE = 'mobilemart-accounts';
let database;

function usesNetlifyStorage() {
    return Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function getNetlifyStore() {
    return getStore(ACCOUNT_STORE, { consistency: 'strong' });
}

function hashEmail(email) {
    return createHash('sha256').update(email).digest('hex');
}

async function getNetlifySessionUser(token) {
    const store = getNetlifyStore();
    const tokenHash = hashToken(token);
    const session = await store.getJSON(`session:${tokenHash}`, { consistency: 'strong' });
    if (!session)
        return null;
    if (session.expiresAt <= Date.now()) {
        await store.delete(`session:${tokenHash}`);
        return null;
    }
    return await store.getJSON(`account:${hashEmail(session.email)}`, { consistency: 'strong' }) || null;
}

async function handleNetlifyAuth(request, action) {
    const store = getNetlifyStore();
    const token = readCookie(request.headers.get('cookie'), SESSION_COOKIE);

    if (action === 'me') {
        const user = token ? await getNetlifySessionUser(token) : null;
        if (!user)
            return response({ message: 'Your session expired. Please sign in again.' }, 401);
        return response({ id: user.id, fullName: user.fullName, email: user.email });
    }

    if (action === 'logout') {
        if (token)
            await store.delete(`session:${hashToken(token)}`);
        return response({ message: 'You are signed out.' }, 200, sessionCookie('', 0));
    }

    const body = await request.json().catch(() => null);
    const email = normalizeEmail(body?.email);
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!validEmail(email))
        return response({ message: 'Enter a valid email address.' }, 400);
    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 256)
        return response({ message: 'Password must be at least 8 characters.' }, 400);

    const accountKey = `account:${hashEmail(email)}`;
    let user;

    if (action === 'register') {
        const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
        if (!fullName || fullName.length > 100)
            return response({ message: 'Enter your name (up to 100 characters).' }, 400);
        const salt = randomBytes(16);
        const passwordHash = await derivePassword(password, salt);
        user = {
            id: randomBytes(6).readUIntBE(0, 6),
            fullName,
            email,
            passwordSalt: salt.toString('hex'),
            passwordHash: passwordHash.toString('hex'),
            createdAt: Date.now(),
        };
        const { modified } = await store.setJSON(accountKey, user, { onlyIfNew: true });
        if (!modified)
            return response({ message: 'An account with that email already exists. Sign in instead.' }, 409);
    }
    else {
        user = await store.getJSON(accountKey, { consistency: 'strong' });
        const salt = user ? Buffer.from(user.passwordSalt, 'hex') : Buffer.alloc(16);
        const expected = user ? Buffer.from(user.passwordHash, 'hex') : Buffer.alloc(PASSWORD_BYTES);
        const actual = await derivePassword(password, salt);
        if (!user || expected.length !== actual.length || !timingSafeEqual(expected, actual))
            return response({ message: 'Email or password is incorrect.' }, 401);
    }

    const sessionToken = randomBytes(32).toString('base64url');
    await store.setJSON(`session:${hashToken(sessionToken)}`, {
        email,
        expiresAt: Date.now() + SESSION_SECONDS * 1000,
    });
    return response(
        { id: user.id, fullName: user.fullName, email: user.email },
        200,
        sessionCookie(sessionToken, SESSION_SECONDS),
    );
}

function getDatabase() {
    if (database)
        return database;
    database = new DatabaseSync(path.join(getLocalDataDirectory(), 'mobilemart-auth.sqlite'));
    database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS user_sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_local_session_expiry ON user_sessions(expires_at);
  `);
    return database;
}
function derivePassword(password, salt) {
    return new Promise((resolve, reject) => {
        scrypt(password, salt, PASSWORD_BYTES, (error, key) => error ? reject(error) : resolve(key));
    });
}
function hashToken(token) {
    return createHash('sha256').update(token).digest('hex');
}
export async function hasValidLocalSession(token) {
    if (!token)
        return false;
    if (usesNetlifyStorage())
        return Boolean(await getNetlifySessionUser(token));
    const session = getDatabase().prepare('SELECT 1 FROM user_sessions WHERE token_hash=? AND expires_at>?').get(hashToken(token), Date.now());
    return Boolean(session);
}

export async function getLocalSessionUser(token) {
  if (!token) return null
  if (usesNetlifyStorage()) {
    const user = await getNetlifySessionUser(token)
    return user ? { id: user.id, fullName: user.fullName, email: user.email } : null
  }
  return getDatabase().prepare(`SELECT u.id, u.full_name AS fullName, u.email
    FROM user_sessions s JOIN users u ON u.id=s.user_id
    WHERE s.token_hash=? AND s.expires_at>?`).get(hashToken(token), Date.now()) || null
}
function sessionCookie(token, maxAge) {
    const secure = process.env.AUTH_COOKIE_SECURE?.toLowerCase() === 'true' ? '; Secure' : '';
    return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}
function response(body, status = 200, cookie) {
    const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    if (cookie)
        headers.set('Set-Cookie', cookie);
    return new Response(JSON.stringify(body), { status, headers });
}
function normalizeEmail(value) {
    return typeof value === 'string' ? value.trim().toLowerCase() : '';
}
function validEmail(email) {
    return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
export async function handleLocalAuth(request, action) {
    if (usesNetlifyStorage())
        return handleNetlifyAuth(request, action);
    const db = getDatabase();
    if (action === 'me') {
        const token = readCookie(request.headers.get('cookie'), SESSION_COOKIE);
        if (!token)
            return response({ message: 'Sign in to view your account.' }, 401);
        const user = db.prepare(`SELECT u.id, u.full_name AS fullName, u.email
      FROM user_sessions s JOIN users u ON u.id=s.user_id
      WHERE s.token_hash=? AND s.expires_at>?`).get(hashToken(token), Date.now());
        return user ? response(user) : response({ message: 'Your session expired. Please sign in again.' }, 401);
    }
    if (action === 'logout') {
        const token = readCookie(request.headers.get('cookie'), SESSION_COOKIE);
        if (token)
            db.prepare('DELETE FROM user_sessions WHERE token_hash=?').run(hashToken(token));
        return response({ message: 'You are signed out.' }, 200, sessionCookie('', 0));
    }
    const body = await request.json().catch(() => null);
    const email = normalizeEmail(body?.email);
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!validEmail(email))
        return response({ message: 'Enter a valid email address.' }, 400);
    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 256) {
        return response({ message: 'Password must be at least 8 characters.' }, 400);
    }
    let userId;
    let fullName;
    if (action === 'register') {
        fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
        if (!fullName || fullName.length > 100)
            return response({ message: 'Enter your name (up to 100 characters).' }, 400);
        if (db.prepare('SELECT 1 FROM users WHERE email=?').get(email)) {
            return response({ message: 'An account with that email already exists. Sign in instead.' }, 409);
        }
        const salt = randomBytes(16);
        const passwordHash = await derivePassword(password, salt);
        try {
            const result = db.prepare(`INSERT INTO users(full_name,email,password_salt,password_hash,created_at)
        VALUES(?,?,?,?,?)`).run(fullName, email, salt.toString('hex'), passwordHash.toString('hex'), Date.now());
            userId = Number(result.lastInsertRowid);
        }
        catch (error) {
            if (error instanceof Error && error.message.toLowerCase().includes('unique')) {
                return response({ message: 'An account with that email already exists. Sign in instead.' }, 409);
            }
            throw error;
        }
    }
    else {
        const user = db.prepare('SELECT id, full_name AS fullName, password_salt AS passwordSalt, password_hash AS passwordHash FROM users WHERE email=?').get(email);
        const salt = user ? Buffer.from(user.passwordSalt, 'hex') : Buffer.alloc(16);
        const expected = user ? Buffer.from(user.passwordHash, 'hex') : Buffer.alloc(PASSWORD_BYTES);
        const actual = await derivePassword(password, salt);
        if (!user || expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
            return response({ message: 'Email or password is incorrect.' }, 401);
        }
        userId = user.id;
        fullName = user.fullName;
    }
    const token = randomBytes(32).toString('base64url');
    const now = Date.now();
    db.prepare('DELETE FROM user_sessions WHERE expires_at<=?').run(now);
    db.prepare('INSERT INTO user_sessions(token_hash,user_id,expires_at,created_at) VALUES(?,?,?,?)')
        .run(hashToken(token), userId, now + SESSION_SECONDS * 1000, now);
    return response({ id: userId, fullName, email }, 200, sessionCookie(token, SESSION_SECONDS));
}
function readCookie(header, name) {
    if (!header)
        return '';
    const entry = header.split(';').map(part => part.trim()).find(part => part.startsWith(`${name}=`));
    return entry ? decodeURIComponent(entry.slice(name.length + 1)) : '';
}
