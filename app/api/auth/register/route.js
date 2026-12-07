import { proxyAuth } from '@/lib/auth-proxy';
export const runtime = 'nodejs';
export function POST(request) {
    return proxyAuth(request, 'register');
}
