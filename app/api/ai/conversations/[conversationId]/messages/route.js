import { NextResponse } from 'next/server'
import { appendMessage } from '@/lib/assistant-chat-store'
import { getSessionAccount } from '@/lib/session-account'

export const runtime = 'nodejs'

export async function POST(request, { params }) {
  try {
    const account = await getSessionAccount(request)
    if (!account) {
      return NextResponse.json({ message: 'Sign in to save chat messages.' }, {
        status: 401,
        headers: { 'Cache-Control': 'no-store' },
      })
    }
    const { conversationId } = await params
    const body = await request.json().catch(() => null)
    const role = body?.role
    const text = typeof body?.text === 'string' ? body.text.trim() : ''
    const validPayload = body?.payload === undefined || body.payload === null ||
      (typeof body.payload === 'object' && !Array.isArray(body.payload))
    if (!['user', 'assistant'].includes(role) || !text || text.length > 5000 || !validPayload) {
      return NextResponse.json({ message: 'Enter a valid chat message.' }, { status: 400 })
    }
    const message = appendMessage(account.id, conversationId, {
      role,
      text,
      payload: body.payload || null,
    })
    if (!message) {
      return NextResponse.json({ message: 'Conversation not found.' }, {
        status: 404,
        headers: { 'Cache-Control': 'no-store' },
      })
    }
    return NextResponse.json({ message }, { status: 201, headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json(
      { message: 'Chat history is temporarily unavailable. Please try again.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
