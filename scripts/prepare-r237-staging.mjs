// Build a staging-only static site without production domain or GitHub workflows.
// This copies existing project bytes; it does not deploy or connect accounts.
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve, relative, sep } from 'node:path';
import { pwaAssets } from './pwa-release.mjs';
const root=resolve('.');
if (!process.argv[2]) throw Error('Usage: node scripts/prepare-r237-staging.mjs /path/to/empty/staging-directory');
const dest=resolve(process.argv[2]);
if (dest===root || dest.startsWith(root+sep)) throw Error('Use an empty directory outside the project');
if (existsSync(dest) && (!statSync(dest).isDirectory() || readdirSync(dest).length)) throw Error('Destination must be empty');
const files=[...pwaAssets,'sw.js','index1.0.html','start2917p1.html'];
// Include the original font license/readme files with their assets.
function licenses(dir){for(const item of readdirSync(dir,{withFileTypes:true})){const f=resolve(dir,item.name);if(item.isDirectory())licenses(f);else if(/^(OFL|LICENSE|README)/i.test(item.name))files.push(relative(root,f));}}
licenses(resolve(root,'fonts'));
for(const f of new Set(files)){const target=resolve(dest,f);mkdirSync(dirname(target),{recursive:true});copyFileSync(resolve(root,f),target);}
console.log(`Copied ${new Set(files).size} files. No CNAME, GitHub workflow, repository history or saved careers.`);
