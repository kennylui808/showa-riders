import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGame,step,queuePunch,attack,RIDERS} from '../engine.mjs';
import {motion,contactFlashes,renderR1} from '../r1-motion.mjs';

function arena(){
 const g=makeGame('r1');g.ground=[[0,6400]];g.platforms=[];
 for(const e of g.enemies)e.start=e.x=5500;
 return g;
}
for(const hz of [30,60,120]){
 test('render samples leave simulation identical at '+hz+' Hz',()=>{
  const g=arena(),reference=structuredClone(g);
  let compressed=false,extended=false,punch=false;
  for(let i=0;i<hz*3;i++){
   const input={right:i<hz,jump:i===Math.floor(hz*.25),special:i===hz*2};
   for(const a of [g,reference]){
    if(i===Math.floor(1.4*hz))queuePunch(a);
    step(a,input,1/hz);
   }
   const m=motion(g.p,g.clock);contactFlashes(g);
   compressed||=m.land>.8;extended||=m.kick>.9;punch||=m.strike>.9;
   assert.deepEqual(g,reference);
  }
  assert(compressed&&extended&&punch);
 });
}
test('only a confirmed strike flashes, once per contact, including a knockout',()=>{
 const g=arena(),e=g.enemies[0];e.x=e.start=g.p.x+60;e.hp=2;
 assert.equal(contactFlashes(g).length,0);queuePunch(g);step(g,{},1/60);
 assert.equal(e.hp,0);assert.equal(contactFlashes(g).length,1);
 assert.equal(contactFlashes(g).length,1);
 for(let i=0;i<12;i++)step(g,{},1/60);
 assert.equal(contactFlashes(g).length,0);
});
test('misses have no contact flash',()=>{
 const g=arena();queuePunch(g);step(g,{},1/60);assert.equal(contactFlashes(g).length,0)
});
test('missing assets and special sequence use original rendering',()=>{
 const g=arena();assert.equal(renderR1(null,g.p,0,0,{},{}),false);
 assert(attack(g,true));assert.equal(renderR1(null,g.p,0,0,null,null),false);
});
test('idle time does not advance stride, and facing left still cycles',()=>{
 const p=arena().p;motion(p,0);assert.equal(motion(p,1).phase,0);
 p.x-=13;p.vx=-220;const m=motion(p,1.06);assert(m.phase>0&&m.run>.5);
});
