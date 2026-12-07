import { NextResponse } from 'next/server'
import { createConversation, listConversations } from '@/lib/assistant-chat-store'
import { getSessionAccount } from '@/lib/session-account'

export const runtime = 'nodejs'

function unavailable() {
  return NextResponse.json(
    { message: 'Chat history is temporarily unavailable. Please try again.' },
    { status: 500, headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function GET(request) {
  try {
    const account = await getSessionAccount(request)
    if (!account) {
      return NextResponse.json({ message: 'Sign in to view your chat history.' }, {
        status: 401,
        headers: { 'Cache-Control': 'no-store' },
      })
    }
    return NextResponse.json({ conversations: listConversations(account.id) }, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch {
    return unavailable()
  }
}

export async function POST(request) {
  try {
    const account = await getSessionAccount(request)
    if (!account) {
      return NextResponse.json({ message: 'Sign in to save a conversation.' }, {
        status: 401,
        headers: { 'Cache-Control': 'no-store' },
      })
    }
    const body = await request.json().catch(() => null)
    const title = typeof body?.title === 'string' ? body.title.trim() : ''
    if (!title || title.length > 120) {
      return NextResponse.json({ message: 'A conversation title is required.' }, { status: 400 })
    }
    return NextResponse.json({ conversation: createConversation(account.id, title) }, {
      status: 201,
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch {
    return unavailable()
  }
}
