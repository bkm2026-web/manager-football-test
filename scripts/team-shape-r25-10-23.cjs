// Independent component screening. All variants use .22 contextual passing.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict');
const diagnostics=require('./organization-r25-10-21.cjs').diagnostics;
const variants=['baseline','keeper','compact','keeper-return','combined'];
const flags=v=>({keeper:['keeper','keeper-return','combined'].includes(v),returns:['keeper-return','combined'].includes(v),compact:['compact','combined'].includes(v)});
function loadMatch(root,v){assert.ok(variants.includes(v));const f=path.join(root,'js/r23-match.js');if(v==='baseline')return require(f);let source=fs.readFileSync(path.join(__dirname,'../docs/r25-10-23-qa/experimental-match.js.txt'),'utf8');const anchor=/const teamShapeFlags=Object\.freeze\(\{[^\n]*\}\);/;assert.ok(anchor.test(source));source=source.replace(anchor,`const teamShapeFlags=Object.freeze(${JSON.stringify(flags(v))});`);const mod=new Module(f,module);mod.filename=f;mod.paths=Module._nodeModulePaths(path.dirname(f));mod._compile(source,f);return mod.exports;}
module.exports={variants,flags,loadMatch,diagnostics};
