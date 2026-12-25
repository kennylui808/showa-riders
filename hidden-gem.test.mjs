import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGame,step,RIDERS,FLOOR} from './engine.mjs';
test('Optional bonus gems and healing centered above second steps, no third step, reachable by every Rider',()=>{
 let checked=0,heals=0,gems=0;
 for(const country of ['jp','hk'])for(let n=1;n<=20;n++)for(const r of RIDERS)for(const dt of [1/60,1/30,1/20]){
  const g=makeGame(r.id,'normal',n,country);assert.equal(g.tokens.length,30);
  assert(g.platforms.every(p=>p[2]===FLOOR-96||p[2]===FLOOR-192));
  assert.equal(g.bonusTokens.length,1);
  const t=g.bonusTokens[0],p=g.platforms.find(p=>p[2]===t.ledgeY&&(p[0]+p[1])/2===t.x);
  assert(p);assert.equal(t.ledgeY,FLOOR-192);assert(t.y+18+11<=0,'bonus must naturally be offscreen at rest');assert(!t.hidden,'not artificially hidden');
  g.enemies.forEach(e=>e.hp=0);g.tokens.forEach(t=>t.taken=true);g.heals.forEach(h=>h.taken=true);
  Object.assign(g.p,{x:t.x,y:p[2],vy:0,vx:0,ground:true,hp:65});step(g,{},dt);assert.equal(t.taken,false);
  let visibleBefore=false;step(g,{jump:true},dt);
  for(let i=0;i<Math.ceil(1/dt)&&!t.taken;i++){if(t.y+Math.max(18,90-g.p.y)>=7)visibleBefore=true;step(g,{},dt);}assert(visibleBefore,'visible before collecting');
  assert(t.taken,`stage ${n} rider ${r.id} dt=${dt}`);if(t.kind==='heal'){assert(t.x>=2200);assert.equal(g.p.hp,95);assert.equal(g.p.coins,0);heals++;}else{assert.equal(g.p.coins,1);assert.equal(g.p.hp,65);gems++;}checked++;
 }
 assert(heals>0&&gems>0);console.log({hiddenRewardChecks:checked,heals,gems});
});
