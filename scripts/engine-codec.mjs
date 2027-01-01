import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const pattern=/\/\/ BEGIN GENERATED MF177 CODEC\n[\s\S]*?\/\/ END GENERATED MF177 CODEC/;
export function codecBlock(root){
 const body=readFileSync(resolve(root,'src/engine/save-codec.js'),'utf8').replace(/^\/\/ MF177 codec source[^\n]*\n/,'').trimEnd();
 return '// BEGIN GENERATED MF177 CODEC\n'+body+'\n// END GENERATED MF177 CODEC';
}
export function checkCodec(root){const engine=readFileSync(resolve(root,'js/engine.js'),'utf8');return engine.includes(codecBlock(root));}
export function updateCodec(root){const path=resolve(root,'js/engine.js'),source=readFileSync(path,'utf8');if(!pattern.test(source))throw Error('Missing generated MF177 codec block');writeFileSync(path,source.replace(pattern,()=>codecBlock(root)));}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 if(process.argv.includes('--check')){if(!checkCodec(process.cwd()))throw Error('MF177 source and runtime differ; run npm run engine:generate');console.log('PASS MF177 generated runtime matches source');}
 else updateCodec(process.cwd());
}
