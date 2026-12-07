import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { getLocalDataDirectory } from '@/lib/local-data-dir'

let database

function getDatabase() {
  if (database) return database
  database = new DatabaseSync(path.join(getLocalDataDirectory(), 'mobilemart-chats.sqlite'))
  database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS assistant_conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_assistant_conversations_user_date
      ON assistant_conversations(user_id, updated_at DESC);
    CREATE TABLE IF NOT EXISTS assistant_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES assistant_conversations(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
      text TEXT NOT NULL,
      payload_json TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_assistant_messages_conversation_date
      ON assistant_messages(conversation_id, created_at, id);
  `)
  return database
}

function mapMessage(row) {
  return {
    id: row.id,
    role: row.role,
    text: row.text,
    payload: row.payload_json ? JSON.parse(row.payload_json) : null,
    createdAt: row.created_at,
  }
}

export function listConversations(userId) {
  return getDatabase().prepare(`
    SELECT c.id, c.title, c.created_at AS createdAt, c.updated_at AS updatedAt,
      (SELECT m.text FROM assistant_messages m
        WHERE m.conversation_id=c.id ORDER BY m.created_at DESC, m.id DESC LIMIT 1) AS lastMessage
    FROM assistant_conversations c
    WHERE c.user_id=?
    ORDER BY c.updated_at DESC, c.id DESC
  `).all(userId)
}

export function createConversation(userId, title) {
  const id = randomUUID()
  const now = new Date().toISOString()
  const db = getDatabase()
  db.exec('BEGIN IMMEDIATE')
  try {
    db.prepare(`
      INSERT INTO assistant_conversations(id, user_id, title, created_at, updated_at)
      VALUES(?, ?, ?, ?, ?)
    `).run(id, userId, title, now, now)
    db.prepare(`
      DELETE FROM assistant_conversations
      WHERE user_id=? AND id NOT IN (
        SELECT id FROM assistant_conversations
        WHERE user_id=?
        ORDER BY updated_at DESC, id DESC
        LIMIT 5
      )
    `).run(userId, userId)
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
  return { id, title, createdAt: now, updatedAt: now, lastMessage: null }
}

export function getConversation(userId, conversationId) {
  const db = getDatabase()
  const conversation = db.prepare(`
    SELECT id, title, created_at AS createdAt, updated_at AS updatedAt
    FROM assistant_conversations
    WHERE id=? AND user_id=?
  `).get(conversationId, userId)
  if (!conversation) return null
  const messages = db.prepare(`
    SELECT id, role, text, payload_json, created_at
    FROM assistant_messages
    WHERE conversation_id=?
    ORDER BY created_at, id
  `).all(conversationId).map(mapMessage)
  return { ...conversation, messages }
}

export function appendMessage(userId, conversationId, { role, text, payload }) {
  const db = getDatabase()
  const conversation = db.prepare(`
    SELECT id FROM assistant_conversations WHERE id=? AND user_id=?
  `).get(conversationId, userId)
  if (!conversation) return null

  const id = randomUUID()
  const createdAt = new Date().toISOString()
  db.exec('BEGIN IMMEDIATE')
  try {
    db.prepare(`
      INSERT INTO assistant_messages(id, conversation_id, role, text, payload_json, created_at)
      VALUES(?, ?, ?, ?, ?, ?)
    `).run(id, conversationId, role, text, payload ? JSON.stringify(payload) : null, createdAt)
    db.prepare('UPDATE assistant_conversations SET updated_at=? WHERE id=? AND user_id=?')
      .run(createdAt, conversationId, userId)
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }

  return { id, role, text, payload: payload || null, createdAt }
}
