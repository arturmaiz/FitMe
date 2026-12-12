/**
 * Prints a fresh VAPID key pair for Web Push. Run once per environment with
 * `npm run push:keys`, then store the values as described in docs/SETUP.md:
 * the public key in VITE_VAPID_PUBLIC_KEY and the VAPID_PUBLIC_KEY function secret, the private key
 * only in the VAPID_PRIVATE_KEY function secret. Rotating the keys invalidates every device's
 * subscription, so users have to turn notifications on again.
 */
import { webcrypto } from 'node:crypto';

const toBase64Url = (bytes: Uint8Array): string => Buffer.from(bytes).toString('base64url');

const pair = await webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
  'sign',
  'verify',
]);
const publicKey = new Uint8Array(await webcrypto.subtle.exportKey('raw', pair.publicKey));
const { d } = await webcrypto.subtle.exportKey('jwk', pair.privateKey);
if (!d) throw new Error('Could not export the private key');

process.stdout.write(
  [
    `VAPID_PUBLIC_KEY=${toBase64Url(publicKey)}`,
    `VAPID_PRIVATE_KEY=${d}`,
    '',
    'Also set VITE_VAPID_PUBLIC_KEY to the public key, and VAPID_SUBJECT to a mailto: address.',
    '',
  ].join('\n'),
);
