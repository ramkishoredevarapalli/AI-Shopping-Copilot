import { getLocalSessionUser } from '@/lib/local-auth'

const SESSION_COOKIE = 'mobilemart_session'

function readCookie(header, name) {
  if (!header) return ''
  const entry = header.split(';').map(part => part.trim()).find(part => part.startsWith(`${name}=`))
  if (!entry) return ''
  try {
    return decodeURIComponent(entry.slice(name.length + 1))
  } catch {
    return ''
  }
}

function accountId(value) {
  const id = typeof value === 'number' ? String(value) : value
  return typeof id === 'string' && /^[1-9]\d*$/.test(id) ? id : null
}

export async function getSessionAccount(request) {
  const backend = process.env.AUTH_API_URL?.trim()
  if (backend) {
    const response = await fetch(`${backend.replace(/\/$/, '')}/api/auth/me`, {
      headers: { cookie: request.headers.get('cookie') || '' },
      cache: 'no-store',
    })
    if (!response.ok) return null
    const account = await response.json()
    const id = accountId(account?.id)
    return id ? { id: `spring:${id}`, email: account.email, fullName: account.fullName || '' } : null
  }

  const session = await getLocalSessionUser(readCookie(request.headers.get('cookie'), SESSION_COOKIE))
  const id = accountId(session?.id)
  return id ? { id: `local:${id}`, email: session.email, fullName: session.fullName } : null
}
