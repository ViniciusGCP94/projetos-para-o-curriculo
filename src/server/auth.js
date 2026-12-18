import 'server-only';
import crypto from 'node:crypto';

const SESSION_COOKIE_NAME = 'session_token';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 dias

function getSessionSecret() {
    const secret = process.env.APP_SESSION_SECRET;
    if (!secret) {
        throw new Error('APP_SESSION_SECRET não configurada.');
    }
    return secret;
}

function getAppPassword() {
    const password = process.env.APP_PASSWORD;
    if (!password) {
        throw new Error('APP_PASSWORD não configurada.');
    }
    return password;
}

function signPayload(payload) {
    return crypto
        .createHmac('sha256', getSessionSecret())
        .update(payload)
        .digest('base64url');
}

function verifyPassword(inputPassword) {
    if (typeof inputPassword !== 'string') {
        return false; 
    }

    const expected = Buffer.from(getAppPassword(), 'utf-8');
    const received = Buffer.from(inputPassword, 'utf-8');

    if (expected.length !== received.length) {
        return false;
    }

    return crypto.timingSafeEqual(expected, received);
}

function createSessionToken() {
    const expiresAt = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
    const payload = String(expiresAt);
    const signature = signPayload(payload);

    return `${payload}.${signature}`;
}

function verifySessionToken(token) {
    if (typeof token !== 'string' || !token.includes('.')) {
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

    const expectedSignature = signPayload(payload);
    const expectedBuffer = Buffer.from(expectedSignature, 'utf-8');
    const receivedBuffer = Buffer.from(receivedSignature, 'utf-8');

    if (expectedBuffer.length !== receivedBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}

export {
    SESSION_COOKIE_NAME,
    SESSION_MAX_AGE_SECONDS,
    verifyPassword,
    createSessionToken,
    verifySessionToken,
};

