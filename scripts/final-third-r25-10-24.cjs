const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict');
const baseDiagnostics=require('./organization-r25-10-21.cjs').diagnostics;
const variants=['baseline','attack','keeper','combined','lane','attack-lane','keeper-micro'];
const flags=v=>({attack:['attack','attack-lane','combined'].includes(v),keeper:['keeper','keeper-micro','combined'].includes(v),lane:['lane','attack-lane','combined'].includes(v),distribution:['keeper-micro','combined'].includes(v)});
function loadMatch(root,v,phase='v2'){assert.ok(variants.includes(v));const f=path.join(root,'js/r23-match.js');if(v==='baseline')return require(f);let source=fs.readFileSync(path.join(__dirname,phase==='v1'?'../docs/r25-10-24-qa/pilot-v1-match.js.txt':'../docs/r25-10-24-qa/experimental-match.js.txt'),'utf8');const anchor=/const finalThirdFlags=Object\.freeze\(\{[^\n]*\}\);/;assert.ok(anchor.test(source));source=source.replace(anchor,`const finalThirdFlags=Object.freeze(${JSON.stringify(flags(v))});`);const mod=new Module(f,module);mod.filename=f;mod.paths=Module._nodeModulePaths(path.dirname(f));mod._compile(source,f);return mod.exports;}
function diagnostics(E,m){const d=baseDiagnostics(E,m);let finalPass=0,finalOk=0,finalBlocked=0,finalForward=0,finalThirdShots=0,finalShotAfterPass=0;
 let previous=null;
 for(const f of E.spatialFrames(m)){
  const p=f.side==='home'?f.from[0]:1000-f.from[0],q=f.side==='home'?f.to[0]:1000-f.to[0];
  if(f.kind==='pass'&&p>=610){finalPass++;if(f.ok){finalOk++;if(q-p>=25)finalForward++;}const dx=f.to[0]-f.from[0],dy=f.to[1]-f.from[1],l=dx*dx+dy*dy;const opp=f.positions[f.side==='home'?'away':'home'];if(l>0&&opp.some(z=>{if(z.role==='GK')return false;const u=((z.at[0]-f.from[0])*dx+(z.at[1]-f.from[1])*dy)/l;return u>.12&&u<.88&&Math.hypot(z.at[0]-f.from[0]-u*dx,z.at[1]-f.from[1]-u*dy)<35;}))finalBlocked++;}
  if(f.kind==='shot'&&!f.source&&p>=610){finalThirdShots++;if(previous&&previous.side===f.side&&previous.minute===f.minute&&previous.kind==='pass'&&previous.ok&&previous.target===f.actor)finalShotAfterPass++;}
  previous=f;
 }
 return {...d,finalPass,finalOk,finalBlocked,finalForward,finalThirdShots,finalShotAfterPass};}
module.exports={variants,flags,loadMatch,diagnostics};
