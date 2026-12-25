import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.mjs';
import * as S from './stages.mjs';
test('both campaigns selectable from start; USA preview unchanged',()=>{
 assert.equal(E.canPlayCountry(0),true);assert.equal(E.canPlayCountry(1),true);assert.equal(E.canPlayCountry(2),false);
 assert.equal(E.COUNTRIES[1].stageCount,20);
});
test('HK exactly twenty unique landmarks and retains Japan combat configuration',()=>{
 assert.equal(S.HK_STAGES?.length,20);
 assert.equal(new Set(S.HK_STAGES.map(s=>s.zh)).size,20);
 assert.equal(new Set(S.HK_STAGES.map(s=>s.background)).size,20);
 for(let n=1;n<=20;n++){
   const j=E.makeGame('r1','normal',n),h=E.makeGame('r1','normal',n,'hk');
   assert.equal(h.country,'hk');assert.equal(h.stage.id,n);assert.notEqual(h.stage.zh,j.stage.zh);
   for(const k of ['ground','platforms','gems','heals'])assert.deepEqual(h[k],j[k],k);assert.deepEqual(h.enemies.map(({sprite,name,...rest})=>rest),j.enemies.map(({sprite,name,...rest})=>rest));
 }
});
test('legacy Japanese keys unchanged and Hong Kong chapter keys independent',()=>{
 assert.equal(E.campaignStorageKey('cleared'),'showa7-campaignV2-cleared');
 assert.notEqual(E.campaignStorageKey('cleared','hk'),E.campaignStorageKey('cleared','jp'));
 assert.notEqual(E.campaignStorageKey('stage','hk'),E.campaignStorageKey('stage','jp'));
 assert.equal(E.campaignStorageKey('rider','hk'),E.campaignStorageKey('rider','jp'));
 assert.equal(E.campaignStorageKey('music','hk'),E.campaignStorageKey('music','jp'));
});
test('HK restart and stage number stay in chapter',()=>{
 const g=E.makeGame('r1','normal',2,'hk');g.phase='lost';g.restartIn=0;E.step(g,{},.05);assert.equal(g.country,'hk');assert.equal(g.stage.zh,S.HK_STAGES[1].zh);
});
test('two independent clear prefixes never unlock other chapter stages',()=>{
 let j=[1,2,3],h=[];let g=E.makeGame('r1','normal',1,'hk');g.phase='won';h=E.recordStageClear(h,g).completed;
 assert.deepEqual(j,[1,2,3]);assert.deepEqual(h,[1]);assert.equal(E.maxUnlockedStage(h),2);assert.equal(E.maxUnlockedStage(j),4);
});
test('five unlockable characters assigned to their own countries',()=>{
 const p=n=>Array.from({length:n},(_,i)=>i+1);
 assert.equal(E.RIDERS.length,12);
 for(const [id,country,n] of [['black','jp',10],['shadowmoon','jp',15],['blackrx','hk',5],['robo','hk',10],['bio','hk',15]]){
  const jp=country==='jp'?p(n):[],hk=country==='hk'?p(n):[];
  assert.equal(E.isRiderUnlocked(id,jp,{},hk),true,id);
  assert.equal(E.isRiderUnlocked(id,country==='jp'?p(n-1):p(20),{},country==='hk'?p(n-1):p(20)),false,id);
 }
 assert.equal(E.isRiderUnlocked('blackrx',[],{legacyRX:true},[]),true);
});
test('new bonus fighters share existing movement and attack physics and have own sequences',()=>{
 for(const id of ['robo','bio']){
  const r=E.RIDERS.find(x=>x.id===id);
  for(const field of ['speed','jump','power','range','special'])assert.equal(r[field],E.RIDERS[0][field]);
  const g=E.makeGame(id,'normal',1,'hk');assert.equal(E.attack(g,true),true);assert.equal(g.p.specialSequence.kind,id);
 }
});
test('Hong Kong clear stage 5 announces RX and leaves Japan clears untouched',()=>{
 const done=[1,2,3,4],jp=[1,2,3];const g=E.makeGame('r1','normal',5,'hk');g.phase='won';const result=E.recordStageClear(done,g,{},jp);assert.deepEqual(result.unlocked,['blackrx']);assert.deepEqual(jp,[1,2,3]);
});
test('both campaigns use all nine soldier factions: seven pairs and two triples',()=>{
 for(const stages of [S.STAGES,S.HK_STAGES]){const counts=new Map();for(const s of stages){const k=s.regularSprites.find(x=>x.startsWith('soldier-'));assert(k);counts.set(k,(counts.get(k)||0)+1)}assert.equal(counts.size,9);assert.deepEqual([...counts.values()].sort(),[2,2,2,2,2,2,2,3,3]);}
});
test('forty stages have forty distinct monsters and bosses, no cross-role reuse',()=>{
 const stages=[...S.STAGES,...S.HK_STAGES],monsters=stages.map(s=>s.regularSprites[0]),bosses=stages.map(s=>s.bossSprite);
 assert.equal(new Set(monsters).size,40);assert.equal(new Set(bosses).size,40);assert.equal(new Set([...monsters,...bosses]).size,80);
 assert.equal(S.MONSTERS.length,40);
 for(const s of stages){assert(S.MONSTERS.find(m=>m.sprite===s.regularSprites[0]));}
});
test('new fighters use unique ordinary attack animations and identical energy mechanic',()=>{
 for(const [id,pose] of [['robo','roboPunch'],['bio','bioSlash']]){const g=E.makeGame(id,'normal',1,'hk');g.p.energy=0;const e=g.enemies[0];Object.assign(e,{x:110,y:300,hp:10});E.attack(g,false,'punch');assert.equal(g.p.attackPose,pose);assert.equal(g.p.energy,10);assert.equal(e.hp,8);}
});
test('Hong Kong finale is Tsim Sha Tsui Clock Tower, with Central moved to stage 14 and final boss/difficulty retained',()=>{
 const mid=S.HK_STAGES[13],final=S.HK_STAGES[19];assert.equal(mid.prefecture,'中環');assert.equal(mid.background,'hk-bg-20.jpg');assert.equal(mid.regularSprites[0],'new-monster-eagle.png');assert.equal(final.prefecture,'尖沙咀');assert.match(final.zh,/尖沙咀.*最終決戰/);assert.equal(final.background,'hk-bg-14.jpg');assert.equal(final.regularSprites[0],'new-monster-gaina-turtle.png');assert.equal(final.bossSprite,'hk-boss-crisis.png');assert.equal(final.monsterTier,'heavy');assert.equal(new Set(S.HK_STAGES.map(s=>s.regularSprites[0])).size,20);
});
test('HK airport uses distinct robotic monster and boss; bat and chameleon relocate to Peak',()=>{
 const airport=S.HK_STAGES[0],peak=S.HK_STAGES[18];
 assert.equal(airport.regularSprites[0],'new-monster-cube.png');assert.equal(airport.bossSprite,'hk-boss-gatzone.png');
 assert.equal(peak.regularSprites[0],'boss2.png');assert.equal(peak.bossSprite,'hk-boss-leech.png');
 assert.equal(S.HK_STAGES[10].bossSprite,'boss20.png');
});
