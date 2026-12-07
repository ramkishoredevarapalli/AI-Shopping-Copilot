import { handleLocalAuth } from '@/lib/local-auth';
export async function proxyAuth(request, action) {
    const backend = process.env.AUTH_API_URL?.trim();
    if (!backend)
        return handleLocalAuth(request, action);
    const headers = new Headers();
    const contentType = request.headers.get('content-type');
    const cookie = request.headers.get('cookie');
    if (contentType)
        headers.set('content-type', contentType);
    if (cookie)
        headers.set('cookie', cookie);
    try {
        const response = await fetch(`${backend}/api/auth/${action}`, {
            method: request.method,
            headers,
            body: request.method === 'GET' ? undefined : await request.text(),
            cache: 'no-store',
        });
        if (response.status === 404) {
            return Response.json({ message: 'The account API is not enabled yet. Restart the updated Java backend and apply database/auth_schema.sql.' }, { status: 503 });
        }
        const responseHeaders = new Headers();
        const responseType = response.headers.get('content-type');
        const setCookie = response.headers.get('set-cookie');
        if (responseType)
            responseHeaders.set('content-type', responseType);
        if (setCookie)
            responseHeaders.set('set-cookie', setCookie);
        return new Response(await response.arrayBuffer(), { status: response.status, headers: responseHeaders });
    }
    catch {
        return Response.json({ message: 'Account service is unavailable. Start the backend and database, then try again.' }, { status: 503 });
    }
}
