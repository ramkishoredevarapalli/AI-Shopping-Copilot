import { NextResponse } from 'next/server'
import { createOrderRequest, getOrderRequest, getOrderRequests } from '@/lib/order-store'
import { getOrderAccount } from '@/lib/order-auth'

export const runtime = 'nodejs'

export async function GET(request) {
  const account = await getOrderAccount(request)
  if (!account) return NextResponse.json({ message: 'Sign in to view order requests.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } })

  try {
    const id = new URL(request.url).searchParams.get('id')
    const response = id ? getOrderRequest(account.email, id) : getOrderRequests(account.email)
    if (id && !response) return NextResponse.json({ message: 'Order not found.' }, { status: 404, headers: { 'Cache-Control': 'no-store' } })
    return NextResponse.json(response, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ message: 'Order history is temporarily unavailable. Please retry.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
  }
}

export async function POST(request) {
  const account = await getOrderAccount(request)
  if (!account) return NextResponse.json({ message: 'Sign in before submitting an order request.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } })

  const input = await request.json().catch(() => null)
  if (!input || typeof input !== 'object') return NextResponse.json({ message: 'Enter your delivery details and review your cart.' }, { status: 400 })

  try {
    const result = createOrderRequest({
      email: account.email,
      input,
      idempotencyKey: request.headers.get('idempotency-key') || input.idempotencyKey,
    })
    if (result.errors) return NextResponse.json({ message: 'Please correct the checkout details.', errors: result.errors }, { status: 400 })
    return NextResponse.json(result, { status: result.reused ? 200 : 201, headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ message: 'We could not save this order request. Please try again.' }, { status: 500 })
  }
}
