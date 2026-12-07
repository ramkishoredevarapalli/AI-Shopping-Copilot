import { NextResponse } from 'next/server'
import { storeProducts } from '@/lib/store-products'
import { getOrderAccount } from '@/lib/order-auth'

export const runtime = 'nodejs'

export async function POST(request) {
  try {
    const account = await getOrderAccount(request)
    if (!account) return NextResponse.json({ message: 'Sign in to continue to checkout.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } })

    const body = await request.json().catch(() => null)
    const items = Array.isArray(body?.items) ? body.items : []
    const products = []
    const errors = []
    const seen = new Set()

    if (items.length < 1 || items.length > 20) errors.push('Your cart must contain between 1 and 20 products.')
    for (const item of items) {
      const product = storeProducts.find(candidate => candidate.id === item?.id)
      const quantity = Number(item?.quantity)
      if (!product || seen.has(item?.id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        errors.push('The cart contains an unavailable product or invalid quantity.')
        continue
      }
      seen.add(item.id)
      products.push({ id: product.id, brand: product.brand, name: product.name, quantity, unitPrice: product.price, stockStatus: 'UNKNOWN' })
    }

    return NextResponse.json({
      valid: errors.length === 0,
      canConfirmStock: false,
      products,
      errors,
      message: errors.length ? errors[0] : 'Product records are valid, but inventory and availability are not tracked in this project. A request can be saved pending manual stock confirmation.',
    }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ message: 'We could not validate your cart right now. Please retry.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
  }
}
