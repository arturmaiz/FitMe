/**
 * Standard Web Push on WebCrypto: a VAPID-signed request (RFC 8292) carrying a payload encrypted
 * with `aes128gcm` (RFC 8291). No dependency, so it runs unchanged on the Supabase edge runtime.
 */

export interface PushSubscriptionKeys {
  endpoint: string;
  /** The browser's P-256 public key, base64url (65 bytes uncompressed). */
  p256dh: string;
  /** The browser's auth secret, base64url (16 bytes). */
  auth: string;
}

export interface VapidKeys {
  /** Uncompressed P-256 public key, base64url (the browser's `applicationServerKey`). */
  publicKey: string;
  /** The private scalar, base64url (32 bytes). */
  privateKey: string;
  /** `mailto:` or `https:` contact the push services can reach. */
  subject: string;
}

export type PushResult =
  | { status: 'sent' }
  /** The subscription is gone (404/410): delete it. */
  | { status: 'gone' }
  /** Worth retrying later (429, 5xx, network). */
  | { status: 'retry'; code: number }
  | { status: 'failed'; code: number };

const encoder = new TextEncoder();
const RECORD_SIZE = 4096;
const TTL_SECONDS = 24 * 60 * 60;
const JWT_LIFETIME_SECONDS = 12 * 60 * 60;

export const base64UrlDecode = (value: string): Uint8Array<ArrayBuffer> => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

export const base64UrlEncode = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

const concat = (...parts: Uint8Array[]): Uint8Array<ArrayBuffer> => {
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
};

const hkdf = async (
  salt: Uint8Array<ArrayBuffer>,
  ikm: Uint8Array<ArrayBuffer>,
  info: Uint8Array<ArrayBuffer>,
  length: number,
): Promise<Uint8Array<ArrayBuffer>> => {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info },
    key,
    length * 8,
  );
  return new Uint8Array(bits);
};

/** Encrypts one record for the subscription (RFC 8291 §3.4, RFC 8188 header). */
export const encryptPayload = async (
  subscription: PushSubscriptionKeys,
  payload: Uint8Array<ArrayBuffer>,
): Promise<Uint8Array<ArrayBuffer>> => {
  const userAgentPublic = base64UrlDecode(subscription.p256dh);
  const authSecret = base64UrlDecode(subscription.auth);
  if (userAgentPublic.length !== 65 || authSecret.length !== 16) {
    throw new Error('Invalid subscription keys');
  }
  if (payload.length > RECORD_SIZE - 17 - 86) throw new Error('Push payload too large');

  const serverKeys = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, [
    'deriveBits',
  ])) as CryptoKeyPair;
  const serverPublic = new Uint8Array(await crypto.subtle.exportKey('raw', serverKeys.publicKey));
  const userAgentKey = await crypto.subtle.importKey(
    'raw',
    userAgentPublic,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );
  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'ECDH', public: userAgentKey },
      serverKeys.privateKey,
      256,
    ),
  );

  const keyInfo = concat(encoder.encode('WebPush: info\0'), userAgentPublic, serverPublic);
  const ikm = await hkdf(authSecret, sharedSecret, keyInfo, 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const contentKey = await hkdf(salt, ikm, encoder.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, encoder.encode('Content-Encoding: nonce\0'), 12);

  const aesKey = await crypto.subtle.importKey('raw', contentKey, 'AES-GCM', false, ['encrypt']);
  // A single record: the payload followed by the 0x02 "last record" delimiter.
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: nonce },
      aesKey,
      concat(payload, new Uint8Array([2])),
    ),
  );

  const header = new Uint8Array(21);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, RECORD_SIZE);
  header[20] = serverPublic.length;
  return concat(header, serverPublic, ciphertext);
};

const importVapidKey = (keys: VapidKeys): Promise<CryptoKey> => {
  const publicKey = base64UrlDecode(keys.publicKey);
  if (publicKey.length !== 65 || publicKey[0] !== 4) throw new Error('Invalid VAPID public key');
  return crypto.subtle.importKey(
    'jwk',
    {
      kty: 'EC',
      crv: 'P-256',
      x: base64UrlEncode(publicKey.slice(1, 33)),
      y: base64UrlEncode(publicKey.slice(33, 65)),
      d: keys.privateKey.replace(/=+$/, ''),
      ext: false,
    },
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );
};

/** The `Authorization: vapid` header for one push service origin (RFC 8292). */
export const vapidAuthorization = async (
  endpoint: string,
  keys: VapidKeys,
  nowSeconds: number,
): Promise<string> => {
  const header = base64UrlEncode(encoder.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = base64UrlEncode(
    encoder.encode(
      JSON.stringify({
        aud: new URL(endpoint).origin,
        exp: nowSeconds + JWT_LIFETIME_SECONDS,
        sub: keys.subject,
      }),
    ),
  );
  const unsigned = `${header}.${claims}`;
  // WebCrypto's ECDSA signature is already the raw r‖s form JWS expects.
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      await importVapidKey(keys),
      encoder.encode(unsigned),
    ),
  );
  return `vapid t=${unsigned}.${base64UrlEncode(signature)}, k=${keys.publicKey}`;
};

/**
 * Sends one notification. The caller must have checked the endpoint against the push-service
 * allowlist; redirects are refused so a push service can't bounce the request elsewhere.
 */
export const sendWebPush = async (
  subscription: PushSubscriptionKeys,
  payload: unknown,
  keys: VapidKeys,
  now: Date,
): Promise<PushResult> => {
  const body = await encryptPayload(subscription, encoder.encode(JSON.stringify(payload)));
  let response: Response;
  try {
    response = await fetch(subscription.endpoint, {
      method: 'POST',
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
      headers: {
        Authorization: await vapidAuthorization(
          subscription.endpoint,
          keys,
          Math.floor(now.getTime() / 1000),
        ),
        'Content-Encoding': 'aes128gcm',
        'Content-Type': 'application/octet-stream',
        TTL: String(TTL_SECONDS),
        Urgency: 'normal',
      },
      body,
    });
  } catch {
    return { status: 'retry', code: 0 };
  }
  await response.body?.cancel();
  if (response.ok) return { status: 'sent' };
  if (response.status === 404 || response.status === 410) return { status: 'gone' };
  if (response.status === 429 || response.status >= 500) {
    return { status: 'retry', code: response.status };
  }
  return { status: 'failed', code: response.status };
};
