import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';
import { DatabaseSync } from 'node:sqlite';
import { getLocalDataDirectory } from '@/lib/local-data-dir';
const SESSION_COOKIE = 'mobilemart_session';
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const PASSWORD_BYTES = 64;
let database;
let postgres;
let postgresSchemaPromise;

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
function getPostgres() {
    const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;
    if (!connectionString) {
        if (process.env.VERCEL)
            throw new Error('Set POSTGRES_URL or DATABASE_URL for Vercel account storage.');
        return null;
    }
    if (!/^postgres(?:ql)?:\/\//i.test(connectionString)) {
        if (process.env.VERCEL || process.env.POSTGRES_URL)
            throw new Error('POSTGRES_URL or DATABASE_URL must be a PostgreSQL connection string.');
        return null;
    }
    if (!postgres)
        postgres = neon(connectionString);
    return postgres;
}
function ensurePostgresSchema(sql) {
    if (!postgresSchemaPromise) {
        postgresSchemaPromise = (async () => {
            await sql`CREATE TABLE IF NOT EXISTS mobilemart_auth_users (
              id SERIAL PRIMARY KEY,
              full_name TEXT NOT NULL,
              email TEXT NOT NULL UNIQUE,
              password_salt TEXT NOT NULL,
              password_hash TEXT NOT NULL,
              created_at BIGINT NOT NULL
            )`;
            await sql`CREATE TABLE IF NOT EXISTS mobilemart_auth_sessions (
              token_hash TEXT PRIMARY KEY,
              user_id INTEGER NOT NULL REFERENCES mobilemart_auth_users(id) ON DELETE CASCADE,
              expires_at BIGINT NOT NULL,
              created_at BIGINT NOT NULL
            )`;
            await sql`CREATE INDEX IF NOT EXISTS idx_mobilemart_auth_session_expiry
              ON mobilemart_auth_sessions(expires_at)`;
        })().catch((error) => {
            postgresSchemaPromise = null;
            throw error;
        });
    }
    return postgresSchemaPromise;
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
    const sql = getPostgres();
    if (sql) {
        await ensurePostgresSchema(sql);
        const sessions = await sql`SELECT 1 FROM mobilemart_auth_sessions
          WHERE token_hash=${hashToken(token)} AND expires_at>${Date.now()} LIMIT 1`;
        return sessions.length > 0;
    }
    const session = getDatabase().prepare('SELECT 1 FROM user_sessions WHERE token_hash=? AND expires_at>?').get(hashToken(token), Date.now());
    return Boolean(session);
}

export async function getLocalSessionUser(token) {
  if (!token) return null
  const sql = getPostgres();
  if (sql) {
    await ensurePostgresSchema(sql);
    const [user] = await sql`SELECT u.id, u.full_name, u.email
      FROM mobilemart_auth_sessions s
      JOIN mobilemart_auth_users u ON u.id=s.user_id
      WHERE s.token_hash=${hashToken(token)} AND s.expires_at>${Date.now()} LIMIT 1`;
    return user ? { id: Number(user.id), fullName: user.full_name, email: user.email } : null;
  }
  return getDatabase().prepare(`SELECT u.id, u.full_name AS fullName, u.email
    FROM user_sessions s JOIN users u ON u.id=s.user_id
    WHERE s.token_hash=? AND s.expires_at>?`).get(hashToken(token), Date.now()) || null
}
function sessionCookie(token, maxAge) {
    const secure = process.env.AUTH_COOKIE_SECURE?.toLowerCase() === 'true' || process.env.VERCEL ? '; Secure' : '';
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
async function handlePostgresAuth(request, action, sql) {
    await ensurePostgresSchema(sql);
    const token = readCookie(request.headers.get('cookie'), SESSION_COOKIE);

    if (action === 'me') {
        if (!token)
            return response({ message: 'Sign in to view your account.' }, 401);
        const [user] = await sql`SELECT u.id, u.full_name, u.email
          FROM mobilemart_auth_sessions s
          JOIN mobilemart_auth_users u ON u.id=s.user_id
          WHERE s.token_hash=${hashToken(token)} AND s.expires_at>${Date.now()} LIMIT 1`;
        return user
            ? response({ id: Number(user.id), fullName: user.full_name, email: user.email })
            : response({ message: 'Your session expired. Please sign in again.' }, 401);
    }
    if (action === 'logout') {
        if (token)
            await sql`DELETE FROM mobilemart_auth_sessions WHERE token_hash=${hashToken(token)}`;
        return response({ message: 'You are signed out.' }, 200, sessionCookie('', 0));
    }

    const body = await request.json().catch(() => null);
    const email = normalizeEmail(body?.email);
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!validEmail(email))
        return response({ message: 'Enter a valid email address.' }, 400);
    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 256)
        return response({ message: 'Password must be at least 8 characters.' }, 400);

    let user;
    if (action === 'register') {
        const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
        if (!fullName || fullName.length > 100)
            return response({ message: 'Enter your name (up to 100 characters).' }, 400);
        const salt = randomBytes(16);
        const passwordHash = await derivePassword(password, salt);
        [user] = await sql`INSERT INTO mobilemart_auth_users
          (full_name, email, password_salt, password_hash, created_at)
          VALUES (${fullName}, ${email}, ${salt.toString('hex')}, ${passwordHash.toString('hex')}, ${Date.now()})
          ON CONFLICT (email) DO NOTHING
          RETURNING id, full_name, email`;
        if (!user)
            return response({ message: 'An account with that email already exists. Sign in instead.' }, 409);
    }
    else {
        [user] = await sql`SELECT id, full_name, password_salt, password_hash
          FROM mobilemart_auth_users WHERE email=${email} LIMIT 1`;
        const salt = user ? Buffer.from(user.password_salt, 'hex') : Buffer.alloc(16);
        const expected = user ? Buffer.from(user.password_hash, 'hex') : Buffer.alloc(PASSWORD_BYTES);
        const actual = await derivePassword(password, salt);
        if (!user || expected.length !== actual.length || !timingSafeEqual(expected, actual))
            return response({ message: 'Email or password is incorrect.' }, 401);
    }

    const sessionToken = randomBytes(32).toString('base64url');
    const now = Date.now();
    await sql`DELETE FROM mobilemart_auth_sessions WHERE expires_at<=${now}`;
    await sql`INSERT INTO mobilemart_auth_sessions (token_hash, user_id, expires_at, created_at)
      VALUES (${hashToken(sessionToken)}, ${user.id}, ${now + SESSION_SECONDS * 1000}, ${now})`;
    return response(
        { id: Number(user.id), fullName: user.full_name, email: user.email },
        200,
        sessionCookie(sessionToken, SESSION_SECONDS),
    );
}
export async function handleLocalAuth(request, action) {
    const sql = getPostgres();
    if (sql)
        return handlePostgresAuth(request, action, sql);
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
