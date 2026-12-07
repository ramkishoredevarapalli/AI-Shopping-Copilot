import { NextResponse } from 'next/server'
import { getConversation } from '@/lib/assistant-chat-store'
import { getSessionAccount } from '@/lib/session-account'

export const runtime = 'nodejs'

export async function GET(request, { params }) {
  try {
    const account = await getSessionAccount(request)
    if (!account) {
      return NextResponse.json({ message: 'Sign in to open this conversation.' }, {
        status: 401,
        headers: { 'Cache-Control': 'no-store' },
      })
    }
    const { conversationId } = await params
    const conversation = getConversation(account.id, conversationId)
    if (!conversation) {
      return NextResponse.json({ message: 'Conversation not found.' }, {
        status: 404,
        headers: { 'Cache-Control': 'no-store' },
      })
    }
    return NextResponse.json({ conversation }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json(
      { message: 'Chat history is temporarily unavailable. Please try again.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
