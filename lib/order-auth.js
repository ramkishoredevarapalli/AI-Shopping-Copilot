import { getLocalSessionUser } from '@/lib/local-auth'

function readCookie(header, name) {
  if (!header) return ''
  const entry = header.split(';').map(part => part.trim()).find(part => part.startsWith(`${name}=`))
  if (!entry) return ''
  try { return decodeURIComponent(entry.slice(name.length + 1)) } catch { return '' }
}

export async function getOrderAccount(request) {
  const backend = process.env.AUTH_API_URL?.trim()
  const cookie = request.headers.get('cookie') || ''

  if (backend) {
    try {
      const response = await fetch(`${backend}/api/auth/me`, { headers: { cookie }, cache: 'no-store' })
      if (!response.ok) return null
      const account = await response.json()
      return account?.email ? { email: account.email, fullName: account.fullName || '' } : null
    } catch {
      return null
    }
  }

  try {
    const user = await getLocalSessionUser(readCookie(cookie, 'mobilemart_session'))
    return user ? { email: user.email, fullName: user.fullName } : null
  } catch {
    return null
  }
}
