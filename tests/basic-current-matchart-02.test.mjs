import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pwaAssets} from '../scripts/pwa-release.mjs';
import C from '../js/r23-career.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ui=read('js/r23-manager-ui.js');
const helpers=ui.slice(ui.indexOf('// MATCHART-02:'),ui.indexOf('function matchBanner('));
// STAB-02: FREE-04.19 moved venue naming into the career module (C.clubVenueName).
const api=new Function('tr','C',helpers+';return {stadiumName,matchVenue,homeFixtureVenue};')((ro,en)=>en,C);
test('MATCHART-02 stadium name is deterministic, strips standalone FC, keeps names and suffixes',()=>{
 for(const [name,expected] of [["FC Rapid","Rapid Arena"],[" FC  Dinamo București ","Dinamo București Arena"],["Universitatea Craiova","Universitatea Craiova Arena"],["F.C. Argeș","Argeș Arena"],["Rapid FC","Rapid Arena"],["FC Rapid Arena","Rapid Arena"],["FC Rapid Stadion","Rapid Stadion"],["AFC Rapid","AFC Rapid Arena"],["FC","Main Arena"],["","Main Arena"]])assert.equal(api.stadiumName(name),expected,name);
});
test('MATCHART-02 follows actual host, including away, report and neutral fixtures',()=>{
 const user={name:'FC Rapid'},opponent={name:'FC Dinamo'};
 assert.equal(api.homeFixtureVenue({opponent,ownSide:'home',phase:'ready'},user),'Rapid Arena');
 assert.equal(api.homeFixtureVenue({opponent,ownSide:'away',phase:'ready'},user),'Dinamo Arena');
 assert.equal(api.homeFixtureVenue({opponent,ownSide:'away',phase:'ready',cup:{}},user),'Neutral venue');
 assert.equal(api.homeFixtureVenue({opponent:null,phase:'complete'},user),'');
 assert.equal(api.homeFixtureVenue({opponent,ownSide:'away',phase:'report',match:{home:opponent}},user),'Dinamo Arena');
 assert.equal(api.homeFixtureVenue({opponent,ownSide:'home',phase:'live',live:true,match:{home:user}},user),'Rapid Arena');
 const ro=new Function('tr',helpers+';return matchVenue;')((ro,en)=>ro);
 assert.equal(ro(user,true),'Teren neutru');
});
test('MATCHART-02 uses the existing image only for the confirmed Next Match card and shared venue projection',()=>{
 const css=read('css/mfw-home-cx.css').split('/* MATCHART-02:')[1];
 assert.ok(css.includes('[data-mfw-home-tile=match][data-mfw-home-match-art=true]'));
 assert.ok(css.includes("url('../assets/mfw-match-tunnel-3d.webp')"));
 assert.ok(css.split('\n').filter(l=>l.startsWith('html:root ')).every(l=>l.includes('[data-r2482-screen=home]')&&l.includes('[data-mfw-home-tile=match]')));
 assert.ok(pwaAssets.includes('assets/mfw-match-tunnel-3d.webp'));
 assert.ok(ui.includes("matchArt=phase==='ready'&&!!opponent"));
 assert.ok(ui.includes('venueMarkup(matchVenue(home,!!cupActive(s))'));
 assert.ok(ui.includes("venueMarkup(venue,'mfw-home-venue')"));
 new Function(ui);
});
