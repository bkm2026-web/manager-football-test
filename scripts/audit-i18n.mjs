import {readFileSync,readdirSync} from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({});
vm.runInContext(readFileSync(new URL('../js/mf-i18n.js',import.meta.url),'utf8'),ctx);
const files=['index.html','start.html',...readdirSync(new URL('../js/',import.meta.url)).filter(f=>f.endsWith('.js')&&f!=='mf-i18n.js').map(f=>'js/'+f)];
const missing=new Map();let marked=0, attributes=0;
for(const file of files){
 const source=readFileSync(new URL('../'+file,import.meta.url),'utf8');
 const pattern=/<(h[1-6]|th|summary|dt|button|p|label|span|small|b|strong|option|td|div|li|a|legend|caption)\b([^<>]*?)>([^<>{}$]+)<\/\1>/g;
 for(const m of source.matchAll(pattern)){
  const text=m[3].trim();if(m[2].includes('data-mf-static'))marked++;
  if(!/[ăâîșțĂÂÎȘȚ]/u.test(text))continue;
  if(ctx.MFI18n.translate(text,'en')===text){if(!missing.has(text))missing.set(text,new Set());missing.get(text).add(file);}
 }
 for(const m of source.matchAll(/\b(placeholder|aria-label|title)="([^"<>{}$]+)"/g)){
  const text=m[2].trim();if(!/[ăâîșțĂÂÎȘȚ]/u.test(text))continue;attributes++;
  if(ctx.MFI18n.translate(text,'en')===text){if(!missing.has(text))missing.set(text,new Set());missing.get(text).add(file);}
 }
}
console.log(JSON.stringify({markedStaticNodes:marked,romanianLiteralAttributes:attributes,untranslatedCandidates:missing.size,limitations:'Heuristic only: excludes dynamic strings, split markup and Romanian text without diacritics.',candidates:[...missing].map(([text,files])=>({text,files:[...files]}))},null,2));
