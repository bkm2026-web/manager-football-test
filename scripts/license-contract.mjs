// MON-07 prototype: server-side validation contract only. Not connected to the game.
// A trusted backend must bind account identity, grant rights after confirmed settlement,
// enforce revocation, and keep private signing keys outside this repository.
import { verify } from 'node:crypto';
const editions = new Set(['free','pro','ultimate','complete']);
const permanent = new Set(['editor','kits','badges','themes','stadiums','identity','all-challenges','challenge-rise','challenge-youth','challenge-finance','challenge-sport','challenge-career',
 'road','giants','escape','odds','academy','golden','u23','wonder','moneyball','rescue','builder','freeagents',
 'invincible','giantkiller','double','treble','world','international','dynasty','oneclub']);
const idPattern = /^[A-Za-z0-9._:@-]{1,128}$/;
// Inputs: exact signed UTF-8 bytes, base64url signature, trusted server settings.
// No demo state, consumable balance, price, or checkout event is a licence.
export function verifyLicence(payload, signature, { publicKey, subject, now = Math.floor(Date.now()/1000), revoked = () => false } = {}) {
  if (typeof payload !== 'string' || Buffer.byteLength(payload) > 8192 || typeof signature !== 'string' || !/^[A-Za-z0-9_-]{86}$/.test(signature)) throw Error('Invalid receipt');
  if (!publicKey || publicKey.asymmetricKeyType !== 'ed25519' || !idPattern.test(subject || '') || !Number.isSafeInteger(now)) throw Error('Untrusted verifier configuration');
  if (!verify(null, Buffer.from(payload), publicKey, Buffer.from(signature,'base64url'))) throw Error('Invalid signature');
  const r = JSON.parse(payload);
  if (!r || Array.isArray(r) || Object.keys(r).sort().join(',') !== 'aud,edition,exp,iat,id,products,sub,v' || r.v !== 1 || r.aud !== 'manager-fotbal' || r.sub !== subject || !idPattern.test(r.id || '') || !editions.has(r.edition) || !Array.isArray(r.products) || r.products.length > permanent.size || new Set(r.products).size !== r.products.length || !r.products.every(p=>permanent.has(p)) || !Number.isSafeInteger(r.iat) || !Number.isSafeInteger(r.exp) || r.iat > now || r.exp <= now || r.exp <= r.iat || revoked(r.id)) throw Error('Receipt not valid for this account');
  return Object.freeze({mode:'verified-prototype',edition:r.edition,products:Object.freeze([...r.products]),account:r.sub,expires:r.exp});
}
