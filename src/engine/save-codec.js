// MF177 codec source. Generate the runtime block with npm run engine:generate.
const CODEC_FIELDS177=['extra','foot','role','nation','st','career','mor','fit','inj'];
function codecHash177(str){let h=0;for(const ch of str)h=(h*31+ch.charCodeAt(0))>>>0;return h;}
// Every extra key is three ASCII code units. Horner's hash is composable modulo 2^32.
const CODEC_EXTRA177=Object.freeze(['DEC','CAL','REZ','FOR','VIZ','LID','AGR','CTR','DRI','JOC','SUT','PLS'].map(x=>Object.freeze([x,codecHash177(x)])));
function codecDefault177(p,nation,k){switch(k){case 'extra':{
 const result={};
 if(typeof p.id==='string'){
  const prefix=Math.imul(codecHash177(p.id),29791); // 31^3
  for(const [key,suffix] of CODEC_EXTRA177)result[key]=((prefix+suffix)>>>0)%19-9;
 }else for(const [key] of CODEC_EXTRA177)result[key]=codecHash177(p.id+key)%19-9;
 return result;
 }case 'foot':return codecHash177(p.id)%5===0?'Stâng':'Drept';case 'role':return {P:'portar',F:'marcaj',M:'creator',A:'varf'}[p.pos]||'creator';case 'nation':return nation;case 'st':return {apps:0,goals:0,ast:0,rsum:0};case 'career':return {apps:0,goals:0,ast:0,clubs:[]};case 'mor':return 70;case 'fit':return 100;case 'inj':return 0;}}
function packState177(S,nation){
 const team=t=>{
  if(t.id===0||!Array.isArray(t.sq))return t;
  const code=t.cc||nation;
  return {...t,sq:t.sq.map(p=>{
   const o={...p};
   let mask=0;
   for(let i=0;i<CODEC_FIELDS177.length;i++){
    const k=CODEC_FIELDS177[i];
    if(!Object.prototype.hasOwnProperty.call(p,k))continue;
    const fallback=codecDefault177(p,code,k);
    const same=typeof fallback==='object'?JSON.stringify(p[k])===JSON.stringify(fallback):p[k]===fallback;
    if(same){delete o[k];mask|=1<<i;}
   }
   return [mask,o];
  })};
 };
 return {format:'MF177',nation,data:{...S,teams:S.teams.map(team),foreign:S.foreign.map(team)}};
}
// Expanded domestic pyramids can exceed 90 clubs, including a founded club.
const MAX_DOMESTIC_CLUBS177=120;
function unpackState177(wrapper){const modern=wrapper?.format==='MF177';const S=modern?wrapper.data:wrapper;if(!modern&&!S?.packed18)return S;const nation=modern?wrapper.nation:(WORLD.find(l=>l[0]===S.country)?.[1]||'ROU');if(!S||!Array.isArray(S.teams)||!Array.isArray(S.foreign)||S.teams.length>MAX_DOMESTIC_CLUBS177||S.foreign.length>3200)throw Error('Structură de salvare invalidă');for(const t of [...S.teams,...S.foreign]){if(t.id===0||!t.sq)continue;if(!Array.isArray(t.sq)||t.sq.length>100)throw Error('Lot împachetat invalid');if(modern)t.sq=t.sq.map(row=>{if(!Array.isArray(row)||row.length!==2||!Number.isInteger(row[0])||row[0]<0||row[0]>=512||!row[1]||typeof row[1].id!=='string')throw Error('Jucător împachetat invalid');const [mask,p]=row;for(let i=0;i<CODEC_FIELDS177.length;i++)if(mask&(1<<i)){const k=CODEC_FIELDS177[i];if(Object.prototype.hasOwnProperty.call(p,k))throw Error('Câmp duplicat');p[k]=codecDefault177(p,t.cc||nation,k);}return p;});else for(const p of t.sq){if(!p.z)continue;delete p.z;for(const k of CODEC_FIELDS177)if(p[k]==null)p[k]=codecDefault177(p,t.cc||nation,k);}}if(!modern)delete S.packed18;return S;}
