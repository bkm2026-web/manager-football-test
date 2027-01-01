/* Fictional fixed display rates, not live exchange rates. No accounting changes. */
(function(root){
 'use strict';
 const rates=Object.freeze({EUR:1,GBP:0.85,USD:1.10,BRL:6,JPY:160,RON:5});
 const key='mf.global.currency.v1';
 const valid=c=>Object.prototype.hasOwnProperty.call(rates,c)?c:'EUR';
 let code='EUR';try{code=valid(root.localStorage.getItem(key));}catch(_){}
 function setCurrency(c){code=valid(c);try{root.localStorage.setItem(key,code);}catch(_){}return code;}
 const formats=new Map();
 function formatter(locale,d,compact=false){const key=locale+':'+d+':'+compact;let f=formats.get(key);if(!f){f=new Intl.NumberFormat(locale,{maximumFractionDigits:d,...(compact?{notation:'compact'}:{})});formats.set(key,f);}return f;}
 function englishEUR(n){const a=Math.abs(n),sign=n<0?'−':'',fmt=(v,d)=>formatter('en-GB',d).format(v);return sign+'€'+(a>=1e9?fmt(a/1e9,3)+'bn':a>=1e6?fmt(a/1e6,2)+'m':a>=1e3?fmt(Math.round(a/1e3),0)+'k':fmt(Math.round(a),0));}
 function display(n,base,c=code){c=valid(c);if(!Number.isFinite(n))return base;const locale=root.MFI18n?.getLanguage()==='en'?'en-GB':'ro-RO';if(locale==='en-GB'&&typeof base==='string'&&/^[−-]?[\d.,]+(?: (?:mii|mil\.|mld\.))? €$/u.test(base))base=englishEUR(n);if(c==='EUR')return base;return base+' (~'+formatter(locale,2,true).format(n*rates[c])+' '+c+')';}
 root.MFMoney=Object.freeze({rates,key,display,setCurrency,getCurrency:()=>code});
 if(typeof module!=='undefined'&&module.exports)module.exports=root.MFMoney;
 if(!root.document)return;
 function boot(){const el=root.document.getElementById('mf-currency');if(!el)return;el.value=code;el.title='Approximate fixed game rates / Cursuri fixe orientative. EUR accounting and inputs.';el.addEventListener('change',()=>{setCurrency(el.value);if(!root.document.body.classList.contains('mf-manager-only')&&typeof root.render==='function')root.render();});}
 if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(typeof window==='undefined'?globalThis:window);
