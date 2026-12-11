import 'server-only';
import { randomUUID } from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';

export const CART_SESSION_COOKIE = 'rowaa_wuilt_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14;
const SESSION_REGEX =
  /^Session_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidWuiltSessionId(value: string | undefined | null): value is string {
  return Boolean(value && SESSION_REGEX.test(value));
}

export function createWuiltSessionId(): string {
  return `Session_${randomUUID()}`;
}

export function resolveCartSession(request: NextRequest): {
  sessionId: string;
  isNew: boolean;
} {
  const existing = request.cookies.get(CART_SESSION_COOKIE)?.value;
  if (isValidWuiltSessionId(existing)) {
    return { sessionId: existing, isNew: false };
  }
  return { sessionId: createWuiltSessionId(), isNew: true };
}

export function attachCartSessionCookie(
  response: NextResponse,
  sessionId: string
): void {
  response.cookies.set(CART_SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}
