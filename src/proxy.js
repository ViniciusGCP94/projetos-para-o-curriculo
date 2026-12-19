import { NextResponse } from 'next/server';

const SESSION_COOKIE_NAME = 'session_token';

const PUBLIC_PATHS = [
  '/entrar',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/health',
];

function isPublicPath(pathname) {
  return PUBLIC_PATHS.includes(pathname);
}

function bufferToBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function verifySessionToken(token) {
  const secret = process.env.APP_SESSION_SECRET;
  if (!secret || typeof token !== 'string' || !token.includes('.')) {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }

  const [payload, receivedSignature] = parts;
  const expiresAt = Number(payload);

  if (!Number.isFinite(expiresAt) || expiresAt < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signatureBuffer = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(payload)
  );

  const expectedSignature = bufferToBase64Url(signatureBuffer);

  if (expectedSignature.length !== receivedSignature.length) {
    return false;
  }

  let mismatch = 0;
  for (let i = 0; i < expectedSignature.length; i += 1) {
    mismatch |= expectedSignature.charCodeAt(i) ^ receivedSignature.charCodeAt(i);
  }

  return mismatch === 0;
}

async function proxy(request) {
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isValid = await verifySessionToken(token);

  if (isValid) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const loginUrl = new URL('/entrar', request.url);
  return NextResponse.redirect(loginUrl);
}

const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

export { proxy, config };