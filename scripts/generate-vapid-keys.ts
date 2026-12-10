/**
 * Generates a VAPID key pair for Web Push (`npm run vapid:keys`). Run it once per environment:
 *
 * - the public key goes in `VITE_VAPID_PUBLIC_KEY` (web) and the `VAPID_PUBLIC_KEY` function secret;
 * - the private key goes ONLY in the `VAPID_PRIVATE_KEY` function secret, never in the repo or a
 *   `VITE_*` variable.
 *
 * Rotating the pair invalidates every existing push subscription: devices re-subscribe the next
 * time the app opens.
 */
import { generateKeyPairSync } from 'node:crypto';

const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const jwk = privateKey.export({ format: 'jwk' });
const raw = publicKey.export({ format: 'der', type: 'spki' }).subarray(-65);

if (!jwk.d || raw[0] !== 4) throw new Error('Unexpected key format');

console.log(`VAPID_PUBLIC_KEY=${raw.toString('base64url')}`);
console.log(`VAPID_PRIVATE_KEY=${jwk.d}`);
