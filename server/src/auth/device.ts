import type { Context } from 'hono';
import { getCookie, setCookie } from 'hono/cookie';
import { isProd } from '../config.js';
import { newToken, sha256 } from './session.js';

/**
 * Each browser gets a random "device key" in a long-lived cookie when someone signs in on it.
 * We only keep its hash on the worker's account. A sign-in from a browser without a known key
 * means a new device, and the worker gets an email about it.
 */
const COOKIE = isProd ? '__Host-kfm_device' : 'kfm_device';
const KEEP = 10;

/** Returns the hash for this browser, giving it a key first if it has none. */
export function deviceHash(c: Context) {
  let key = getCookie(c, COOKIE);
  if (!key || key.length < 20 || key.length > 100) {
    key = newToken();
    setCookie(c, COOKIE, key, { httpOnly: true, secure: isProd, sameSite: 'Lax', path: '/', maxAge: 400 * 86_400 });
  }
  return sha256(key);
}

/** The worker's device list with this one added (most recent last). */
export const rememberDevice = (known: string[], hash: string) => [...known.filter((h) => h !== hash), hash].slice(-KEEP);

/** "Chrome on Android", "Safari on iPhone"... in words anyone understands. */
export function describeDevice(userAgent: string | null | undefined) {
  const ua = userAgent ?? '';
  const browser = /EdgA?\//.test(ua)
    ? 'Edge'
    : /OPR\/|Opera/.test(ua)
      ? 'Opera'
      : /SamsungBrowser/.test(ua)
        ? 'Samsung Internet'
        : /Firefox|FxiOS/.test(ua)
          ? 'Firefox'
          : /Chrome|CriOS/.test(ua)
            ? 'Chrome'
            : /Safari/.test(ua)
              ? 'Safari'
              : 'a web browser';
  const system = /iPhone/.test(ua)
    ? 'iPhone'
    : /iPad/.test(ua)
      ? 'iPad'
      : /Android/.test(ua)
        ? /Mobile/.test(ua)
          ? 'Android phone'
          : 'Android tablet'
        : /Windows/.test(ua)
          ? 'Windows computer'
          : /Mac OS X|Macintosh/.test(ua)
            ? 'Mac'
            : /Linux/.test(ua)
              ? 'Linux computer'
              : 'an unknown device';
  return `${browser} on ${system}`;
}
