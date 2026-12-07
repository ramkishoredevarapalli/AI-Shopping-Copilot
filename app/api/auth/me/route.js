import { proxyAuth } from '@/lib/auth-proxy';
export const runtime = 'nodejs';
export function GET(request) {
    return proxyAuth(request, 'me');
}
