import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGame,step} from './engine.mjs';
import {motion} from './r1-motion.mjs';

test('all campaign refills are on solid ground and outside nominal patrols',()=>{
 for(let n=1;n<=20;n++){
  const g=makeGame('r1','normal',n),block=Math.floor((n-1)/5);
  assert.equal(g.heals.length,[12,10,9,7][block]);
  assert.equal(g.heals.at(-1).x,5900);
  let prev=80;
  for(const {x} of g.heals){
   assert(x>prev&&x-prev<=[690,850,900,1100][block], 'gap on stage '+n);
   assert(g.ground.some(([l,r])=>x>=l+36&&x<=r-36));
   assert(g.enemies.every(e=>Math.abs(x-e.start)>(e.boss?135:45)));
   prev=x;
  }
 }
});
test('final refill works once and bosses fire at each checkpoint',()=>{
 for(const n of [1,5,10,15,20]){
  const g=makeGame('r1','normal',n);g.p.x=5900;g.p.hp=65;
  step(g,{},1/60);assert.equal(g.p.hp,95);assert(g.heals.at(-1).taken);
  step(g,{},1/60);assert.equal(g.p.hp,95);
  for(let f=0;f<126;f++)step(g,{},1/60);
  assert(g.projectiles.length>0);
 }
});
test('Rider 1 kicks on launch, never on a ledge drop or a blocked input',()=>{
 for(const fps of [30,60,120])for(const action of ['drop','jump','cooldown']){
  const g=makeGame('r1');if(action==='drop')g.ground=[[0,81]];
  if(action==='cooldown')g.p.cool=.25;
  let peak=0;
  for(let i=0;i<fps*.15;i++){
   if(i)step(g,{right:action==='drop',jump:i===1&&action!=='drop'},1/fps);
   peak=Math.max(peak,motion(g.p,g.clock).kick);
  }
  assert.equal(peak,action==='jump'?1:0);
 }
});
