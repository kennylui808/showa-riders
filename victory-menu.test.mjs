import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=fs.readFileSync('game.mjs','utf8');
const line=prefix=>src.split('\n').find(s=>s.startsWith(prefix));
const code=[line("$('play').onclick="),line('function dialog('),line("$('continue').onclick="),line('function tick(')].join('\n');
function fixture(stage){
  const nodes=Object.fromEntries(['play','resultTitle','resultText','continue','quit','overlay','pause','unlockNotice'].map(id=>[id,{hidden:id==='overlay'||id==='unlockNotice',textContent:id==='quit'?'主選單':''}]));
  let next=null,screen=null,saved=[];
  const g={country:'jp',stage:{id:stage,zh:'測試'},p:{score:123},phase:'playing',sounds:[]};
  const ctx=vm.createContext({$:id=>nodes[id],g,AVAILABLE:20,paused:false,bgm:null,last:0,activeScreen:'game',document:{hidden:false},input:{},completed:[],unlocks:{},jpProgress:()=>[],hkProgress:()=>[],requestAnimationFrame:()=>1,performance:{now:()=>100},step:g=>{g.phase='won'},playFx(){},draw(){},hud(){},clearInputs(){},read:()=>({}),recordStageScore:()=>({}),recordStageClear:()=>({completed:[stage],unlocked:[]}),save:(k,v)=>saved.push([k,v]),play:n=>{next=n},show:n=>{screen=n},startBgm(){},l:k=>({menu:'主選單',complete:'二十關全部完成！',score:'分數',resume:'繼續',paused:'已暫停',next:'下一關',cleared:'過關！'}[k]||k),localName:o=>o.zh,lastNotice:0,overlayFn:null,raf:0});
  vm.runInContext(code,ctx);
  return {ctx,nodes,g,next:()=>next,screen:()=>screen,saved};
}
test('stages 1–19 offer next stage or return to menu, saving completion before either choice',()=>{for(let n=1;n<20;n++){let f=fixture(n);vm.runInContext('tick(100)',f.ctx);assert.equal(f.next(),null);assert.equal(f.nodes.overlay.hidden,false);assert.equal(f.nodes.continue.textContent,'下一關');assert.equal(f.nodes.quit.hidden,false);assert.equal(f.nodes.quit.textContent,'回主選單');assert(f.saved.some(([k])=>k==='cleared'));assert(!f.saved.some(([k])=>k==='scores'));f.nodes.continue.onclick();assert.equal(f.next(),n+1);f=fixture(n);vm.runInContext('tick(100)',f.ctx);f.nodes.quit.onclick();assert.equal(f.screen(),'menu');assert.equal(f.next(),null);}});
test('stage 20 has one visible return-to-menu button; pause restores both actions',()=>{let f=fixture(20);vm.runInContext('tick(100)',f.ctx);assert.equal(f.nodes.overlay.hidden,false);assert.equal(f.nodes.quit.hidden,true,'duplicate secondary button must be hidden');assert.equal(f.nodes.continue.textContent,'回主選單');f.nodes.continue.onclick();assert.equal(f.screen(),'menu');f.g.phase='playing';f.ctx.paused=false;f.nodes.pause.onclick();assert.equal(f.nodes.quit.hidden,false);assert.equal(f.nodes.continue.textContent,'繼續');});
