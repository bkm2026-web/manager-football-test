import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {verifyLicence} from '../scripts/license-contract.mjs';
test('offline licence contract verifies a trusted account and rejects tampering, expiry, revocation and consumables',()=>{
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const r={v:1,aud:'manager-fotbal',id:'receipt-1',sub:'test-user',iat:100,exp:200,edition:'complete',products:['editor','road']};
 const options={publicKey,subject:'test-user',now:150};
 const signed=x=>{const s=JSON.stringify(x);return [s,sign(null,Buffer.from(s),privateKey).toString('base64url')];};
 const [payload,sig]=signed(r);
 assert.equal(verifyLicence(payload,sig,options).edition,'complete');
 assert.throws(()=>verifyLicence(payload.replace('complete','ultimate'),sig,options));
 assert.throws(()=>verifyLicence(payload,sig,{...options,subject:'other-user'}));
 assert.throws(()=>verifyLicence(payload,sig,{...options,now:200}));
 assert.throws(()=>verifyLicence(payload,sig,{...options,revoked:()=>true}));
 assert.throws(()=>verifyLicence(...signed({...r,products:['capital0']}),options));
 assert.throws(()=>verifyLicence(...signed({...r,mode:'demo'}),options));
});
