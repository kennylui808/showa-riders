import {STAGES,MONSTERS,stagesForCountry} from './stages.mjs?v=1.6.0';
// The new campaign uses fresh progress keys, leaving legacy saves untouched.
const CAMPAIGN_KEYS=new Set(['cleared','stage','rider','riderUnlocksV2','riderUnlocksV3','scores']);
export function campaignStorageKey(key,country='jp'){return 'showa7-'+(CAMPAIGN_KEYS.has(key)?'campaignV2-':'')+(country==='hk'&&['cleared','stage','scores'].includes(key)?'hk-':'')+key;}
export const RIDERS=[
{id:'r1',en:'Rider 1',zh:'一號',move:'Lightning Rider Kick',zhMove:'電光超人踢',speed:220,jump:570,power:2,range:80,special:8,color:'#4be876'},
{id:'r2',en:'Rider 2',zh:'二號',move:'Rider Double Kick',zhMove:'雙重超人飛踢',speed:220,jump:570,power:2,range:80,special:8,color:'#ff5954'},
{id:'v3',en:'V3',zh:'V3',move:'V3 Reversal Kick',zhMove:'V3 反轉踢',speed:220,jump:570,power:2,range:80,special:8,color:'#76ff8d'},
{id:'riderman',en:'Riderman',zh:'騎士人',move:'Drill Arm',zhMove:'鑽頭手臂',speed:220,jump:570,power:2,range:80,special:8,color:'#ffd451'},
{id:'x',en:'X',zh:'X',move:'Vacuum Hell Wheel',zhMove:'真空地獄車',speed:220,jump:570,power:2,range:80,special:8,color:'#9de6ff'},
{id:'amazon',en:'Amazon',zh:'亞馬遜',move:'Super Great Slice',zhMove:'超級大切斷',speed:220,jump:570,power:2,range:80,special:8,color:'#fb7744'},
{id:'stronger',en:'Stronger',zh:'強人',move:'Super Electronic Drill Kick',zhMove:'超電子鑽頭踢',speed:220,jump:570,power:2,range:80,special:8,color:'#ffdf38'},
{id:'black',en:'BLACK',zh:'BLACK',move:'Kingstone Flash',zhMove:'帝王石閃光',speed:220,jump:570,power:2,range:80,special:8,color:'#ed5758',unlockStage:10,unlockCountry:'jp'},
{id:'shadowmoon',en:'Shadow Moon',zh:'月影',move:'Satan Saber',zhMove:'撒旦劍',speed:220,jump:570,power:2,range:80,special:8,color:'#70ec99',unlockStage:15,unlockCountry:'jp'},
{id:'blackrx',en:'BLACK RX',zh:'BLACK RX',move:'Revolcrash',zhMove:'光劍必殺',speed:220,jump:570,power:2,range:80,special:8,color:'#78de9b',unlockStage:5,unlockCountry:'hk'},
{id:'robo',en:'Robo Rider',zh:'機械騎士',move:'Hard Shot',zhMove:'破壞光線',speed:220,jump:570,power:2,range:80,special:8,color:'#ff9c35',unlockStage:10,unlockCountry:'hk'},
{id:'bio',en:'Bio Rider',zh:'生化騎士',move:'Spark Cutter',zhMove:'閃光斬',speed:220,jump:570,power:2,range:80,special:8,color:'#58b6ff',unlockStage:15,unlockCountry:'hk'}];
// The old save records exact cleared stages, including previously possible
// out-of-order clears. Retain every record, but only its contiguous prefix
// can unlock the next stage or bonus rider.
// Chapter preview selector: only the existing Japanese campaign is playable.
export const COUNTRIES=[{id:'jp',name:'日本',stageCount:20,playable:true},{id:'hk',name:'香港',stageCount:20,playable:true},{id:'us',name:'美國',stageCount:10,playable:false}];
export function previewStage(index,n){const count=COUNTRIES[index]?.stageCount||1;return Math.min(count,Math.max(1,Math.trunc(Number(n)||1)))}
export function cycleCountry(index,dir){return (Math.max(0,Math.min(COUNTRIES.length-1,Math.trunc(Number(index)||0)))+Math.sign(dir)+COUNTRIES.length)%COUNTRIES.length}
export function canPlayCountry(index){return COUNTRIES[index]?.playable===true}
export function contiguousCleared(completed=[]){
  if(!Array.isArray(completed))return 0;
  let through=0;while(through<STAGES.length&&completed.includes(through+1))through++;
  return through;
}
export function maxUnlockedStage(completed=[]){
  return Math.min(STAGES.length,contiguousCleared(completed)+1);
}
export function isStageUnlocked(stage,completed=[]){
  return Number.isInteger(stage)&&stage>=1&&stage<=maxUnlockedStage(completed);
}
export function selectableStage(stage,completed=[]){
  const requested=Number(stage);
  return Math.min(maxUnlockedStage(completed),Math.max(1,Number.isFinite(requested)?Math.trunc(requested):1));
}
export function migrateRiderUnlocks(completed=[],stored=null,oldUnlocks=null){
 if(stored&&typeof stored==='object')return {legacyBlack:stored.legacyBlack===true,legacyMoon:stored.legacyMoon===true,legacyRX:stored.legacyRX===true};
 const count=contiguousCleared(completed);return {legacyBlack:count>=5,legacyMoon:count>=10,legacyRX:oldUnlocks?.legacyRX===true||count>=15||oldUnlocks===null&&count>=10};
}
export function isRiderUnlocked(id,completed=[],unlocks={},hkCompleted=[]){
  const rider=RIDERS.find(r=>r.id===id);
  return !!rider&&(!rider.unlockStage||(id==='black'&&unlocks.legacyBlack===true||id==='shadowmoon'&&unlocks.legacyMoon===true||id==='blackrx'&&unlocks.legacyRX===true)||contiguousCleared(rider.unlockCountry==='hk'?hkCompleted:completed)>=rider.unlockStage);
}
export function selectableRider(id,completed=[],unlocks={},hkCompleted=[]){
  return isRiderUnlocked(id,completed,unlocks,hkCompleted)?RIDERS.find(r=>r.id===id):null;
}
export function recordStageClear(completed,g,unlocks={},otherCompleted=[]){
  completed=Array.isArray(completed)?completed:[];
  const stage=g?.stage?.id;
  if(g?.phase!=='won'||!isStageUnlocked(stage,completed)||completed.includes(stage))return {completed,unlocked:[]};
  const next=[...completed,stage];
  const hk=g.country==='hk';const beforeJP=hk?otherCompleted:completed,beforeHK=hk?completed:otherCompleted,afterJP=hk?otherCompleted:next,afterHK=hk?next:otherCompleted;
  return {completed:next,unlocked:RIDERS.filter(r=>!isRiderUnlocked(r.id,beforeJP,unlocks,beforeHK)&&isRiderUnlocked(r.id,afterJP,unlocks,afterHK)).map(r=>r.id)};
}
const stageGround=[[0,450],[510,920],[980,1450],[1510,1970],[2030,2460],[2520,3200]];
const plats=[[275,355,220],[580,700,195],[820,900,235],[1150,1260,215],[1600,1710,210],[1910,1970,230],[2180,2280,188]];
export const WORLD=6400,FLOOR=300,PICKUP_RISE=35;
// Small arcade balance variations by the creature's tier. Easy keeps HP
// modest while stages still increase movement, contact strength and boss HP.
const enemyTiers={
  soldier:{hp:1,pace:1,damage:1},
  light:{hp:1,pace:1.08,damage:1.15},
  medium:{hp:1.5,pace:.98,damage:1.24},
  heavy:{hp:2.1,pace:.86,damage:1.4}
};
const monsterBySprite=new Map(MONSTERS.map(m=>[m.sprite,m]));
function regularEnemy(stage,raw,i,safeX,difficulty,m,regularM){
  const sprite=stage.regularSprites[i%stage.regularSprites.length];
  const tier=monsterBySprite.has(sprite)?stage.monsterTier:'soldier';
  const stats=enemyTiers[tier];
  const hp=Math.ceil(stats.hp*regularM);
  const contactDamage=difficulty==='normal'?(tier==='soldier'?10:20):Math.max(1,Math.round((difficulty==='easy'?4:14)*stats.damage*(1+(stage.id-1)*.006)));
  const ranged=tier!=='soldier';
  return {x:safeX(raw),start:safeX(raw),y:300,hp,maxHp:hp,v:36*m*stats.pace,dir:i%2?-1:1,boss:false,hit:0,id:i,sprite,tier,contactDamage,...(ranged?{ranged:true,shot:.58+(i%3)*.08}: {})};
}
// The same 30 HP per pickup, with gently fewer pickups after each five stages.
function healingLocations(difficulty,stage){
 const block=Math.floor((stage-1)/5);
 // Hand-space campaign pickups away from enemy patrol centers.
 if(difficulty==='normal')return [
  [1320,2310,3830,4900,5900],
  [1720,2900,4060,5900],
  [1770,3780,5900],
  [3130,5900]
 ][block];
 const slots=difficulty==='easy'?[430,870,1280,1760,2200,2700,3070,3500,3980,4450,4900,5400,5790,5960]:[1010,2045,2800,3330,4255,4890,5680,5900];
 const count=slots.length-block-(difficulty==='hard'?4:0);
 if(count===1)return [slots.at(-1)];
 return Array.from({length:count},(_,i)=>slots[Math.round(i*(slots.length-1)/(count-1))]);
}
export function makeGame(id,difficulty='normal',stageNumber=1,country='jp'){const rider=RIDERS.find(r=>r.id===id);if(!rider)throw Error('Unknown Rider');if(!['easy','normal','hard'].includes(difficulty))throw Error('Unknown difficulty');const stage=stagesForCountry(country)[stageNumber-1];if(!stage)throw Error('Unknown stage');const m=difficulty==='normal'?.9+(stageNumber-1)*.036:(difficulty==='easy'?.8:1.3)*(1+(stageNumber-1)*.032);
const firstGround=stageGround.map((a,i)=>i===0?[a[0],a[1]+stageNumber-1]:i===stageGround.length-1?[a[0],a[1]]:[a[0]+((stageNumber*i)%17)-8,a[1]+((stageNumber*(i+2))%21)-10]);const secondGround=[[3265,3680],[3745,4140],[4200,4620],[4685,5055],[5115,5540],[5605,6400]].map((a,i)=>[a[0]+(i?stageNumber%7:0),a[1]-(i===5?0:(stageNumber+i)%11)]);let ground=firstGround.concat(secondGround);if(stageNumber>5){const count=11,gaps=Array.from({length:count},(_,i)=>52+(stageNumber*17+i*13)%25),weights=Array.from({length:count},(_,i)=>330+(stageNumber*71+i*97)%160),total=5700-gaps.reduce((a,b)=>a+b,0),sum=weights.reduce((a,b)=>a+b,0);let at=0;ground=[];for(let i=0;i<count;i++){let width=i===count-1?5700-at-gaps[i]:Math.floor(total*weights[i]/sum);ground.push([at,at+width]);at+=width+gaps[i];}ground.push([5700,WORLD]);}
const bossHp=Math.ceil(12*m)+(difficulty==='easy'?0:1+Math.floor((stageNumber-1)*.55));
const regularM=difficulty==='easy'?Math.min(1,.8+(stageNumber-1)*.01):m;
let platforms=plats.concat([[3380,3500,205],[3620,3735,230],[3890,4010,180],[4290,4430,212],[4510,4620,238],[4790,4915,190],[5210,5350,220],[5465,5550,199],[5670,5800,217]]).map((a,i)=>[a[0]+(stageNumber-1)%13,a[1]+(stageNumber-1)%13,a[2]+((stageNumber+i)%7)*4-12]);
if(stageNumber>5){platforms=[];for(let i=0;i<ground.length-1;i++){let [a,b]=ground[i],n=stageNumber+i,w=94+(n*9)%40,x=a+Math.round((b-a)*(.23+(n%4)*.08));platforms.push([x,x+w,194+(n%5)*13]);if(n%2===0&&b-x>w+128)platforms.push([b-125,b-20,228]);}}
// First ledge 96px above the floor, second ledge twice that height.
// Moderate platforms use that height directly, and genuinely high ones
// use a support at the same height. Gems follow their original platform.
const DIRECT_RISE=96, MODERATE_RISE=92, MIN_STEP_GAP=96;
platforms=platforms.map(([a,b,y])=>[a,b,FLOOR-y<=MODERATE_RISE?FLOOR-DIRECT_RISE:FLOOR-DIRECT_RISE-MIN_STEP_GAP]);
const tokenSurfaces=platforms.slice();
const safeX=x=>{let seg=ground.find(([a,b])=>x>=a+36&&x<=b-36);if(seg)return x;return ground.map(([a,b])=>Math.min(b-40,Math.max(a+40,x))).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))[0]};
// Preserve gem identities and counts; center each existing platform group.
const gemGroups=new Map();
const tokens=[140,230,315,400,543,635,760,860,1035,1200,1370,1575,1655,1820,2100,2240,2380,2600,2730,2860,3020,3320,3430,3550,3650,3820,3950,4070,4250,4350,4500,4570,4760,4850,4980,5180,5300,5430,5500,5650,5760,5890,6010].map((raw,i)=>{const x=safeX(raw),surface=tokenSurfaces.find(a=>x>a[0]&&x<a[1]);const t={x,y:surface?surface[2]-PICKUP_RISE:FLOOR-PICKUP_RISE,id:i,taken:false};if(surface){if(!gemGroups.has(surface))gemGroups.set(surface,[]);gemGroups.get(surface).push(t);}return t;});
for(const [surface,group] of gemGroups){const [l,r]=surface,mid=(l+r)/2,spacing=Math.min(26,(r-l-20)/Math.max(1,group.length-1));group.forEach((t,i)=>{t.x=mid+(i-(group.length-1)/2)*spacing;});}
// Keep at most two purposeful double stacks, spread through the level.
const rewardedHigh=tokenSurfaces.filter(p=>FLOOR-p[2]>DIRECT_RISE&&gemGroups.has(p));
const keepHigh=new Set();
if(rewardedHigh.length){
 const preferred=rewardedHigh.filter(([a,b])=>(a+b)/2>=2200);
 const pool=preferred.length?preferred:rewardedHigh;
 keepHigh.add(pool.reduce((a,b)=>Math.abs((a[0]+a[1])/2-3850)<Math.abs((b[0]+b[1])/2-3850)?a:b));
 if(rewardedHigh.length>1){
   const first=rewardedHigh.filter(p=>!keepHigh.has(p)).reduce((a,b)=>Math.abs((a[0]+a[1])/2-1550)<Math.abs((b[0]+b[1])/2-1550)?a:b);
   if(Math.abs((first[0]+first[1])/2-([...keepHigh][0][0]+[...keepHigh][0][1])/2)>=500)keepHigh.add(first);
 }
}
for(const surface of tokenSurfaces){if(FLOOR-surface[2]>DIRECT_RISE&&!keepHigh.has(surface)){surface[2]=FLOOR-DIRECT_RISE;for(const t of gemGroups.get(surface)||[])t.y=surface[2]-PICKUP_RISE;}}
// A single prize needs only a short ledge; longer ledges earn their space.
for(const surface of tokenSurfaces){
 const [a,b]=surface,mid=(a+b)/2,count=gemGroups.get(surface)?.length||1;
 const width=Math.min(b-a,count===1?72:100+26*(count-2));
 surface[0]=mid-width/2;surface[1]=mid+width/2;
}
for(const [a,b,y] of tokenSurfaces){
  if(FLOOR-y<=DIRECT_RISE)continue;
  const overlaps=ground.map(([l,r])=>({l,r,a:Math.max(a,l+6),b:Math.min(b,r-6)})).filter(q=>q.b-q.a>20).sort((u,v)=>(v.b-v.a)-(u.b-u.a));
  const q=overlaps[0];
  if(!q)continue;
  const fromLeft=q.a-q.l>=34||q.r-q.b<34;
  const anchor=fromLeft?q.a+Math.min(19,(q.b-q.a)/2):q.b-Math.min(19,(q.b-q.a)/2);
  let x=fromLeft?anchor-48:anchor-24;
  x=Math.max(q.l+4,Math.min(q.r-76,x));
  platforms.push([x,x+72,FLOOR-DIRECT_RISE]);
}
// Redistribute nearby ground gems to empty ledges; every jump has a reward.
for(const surface of platforms.slice().sort((a,b)=>a[0]-b[0]||b[2]-a[2])){
  const [a,b,y]=surface;
  if(tokens.some(t=>t.y===y-PICKUP_RISE&&t.x>a&&t.x<b))continue;
  const mid=(a+b)/2;
  const donor=tokens.filter(t=>t.y===265).sort((u,v)=>Math.abs(u.x-mid)-Math.abs(v.x-mid))[0];
  if(donor){donor.x=mid;donor.y=y-PICKUP_RISE;}
}
// Ground and ledge pickups float at the same height relative to their footing.
const heals=healingLocations(difficulty,stageNumber).map(x=>({x:safeX(x),y:FLOOR-PICKUP_RISE,taken:false}));
if(difficulty==='normal'){
  // Swap a single ledge gem with a middle-section refill; never add an extra pickup.
  const candidates=tokenSurfaces.filter(([a,b,y])=>y===FLOOR-DIRECT_RISE&&a>=2200&&b<=5300&&tokens.filter(t=>t.y===y-PICKUP_RISE&&t.x>a&&t.x<b).length===1);
  let best=null;
  for(const [index,h] of heals.entries()){
    if((index===0&&heals.length>2)||index===heals.length-1||h.x<2200)continue;
    for(const p of candidates){const mid=(p[0]+p[1])/2,d=Math.abs(mid-h.x);if(!best||d<best.d)best={h,p,mid,d};}
  }
  if(best){const {h,p,mid}=best;const t=tokens.find(t=>t.y===p[2]-PICKUP_RISE&&t.x>p[0]&&t.x<p[1]);t.x=h.x;t.y=FLOOR-PICKUP_RISE;h.x=mid;h.y=p[2]-PICKUP_RISE;}
  heals.sort((a,b)=>a.x-b.x);
}
// Keep ground pickups clear of one another (including the last refill before the boss).
const occupied=heals.filter(h=>h.y===FLOOR-PICKUP_RISE).map(h=>h.x);
for(const t of tokens.filter(t=>t.y===FLOOR-PICKUP_RISE).sort((a,b)=>a.x-b.x)){
 const original=t.x;
 for(let d=0;d<=180;d+=4){
  const x=[original+d,original-d].map(safeX).find(x=>occupied.every(other=>Math.abs(other-x)>=24));
  if(x!==undefined){t.x=x;break;}
 }
 occupied.push(t.x);
}
// Slightly fewer ordinary gems; remove only closely spaced ground prizes.
const targetGemCount=30;
for(let count=tokens.length;count>targetGemCount;count--){
 const ordered=[...tokens,...heals].slice().sort((a,b)=>a.x-b.x);
 const groundGems=tokens.filter(t=>t.y===FLOOR-PICKUP_RISE);
 const redundant=groundGems.map(t=>{let i=ordered.indexOf(t);return {t,score:Math.min(t.x-(ordered[i-1]?.x??0),(ordered[i+1]?.x??WORLD)-t.x)};}).sort((a,b)=>a.score-b.score)[0];
 if(redundant)tokens.splice(tokens.indexOf(redundant.t),1);
}
// One optional hidden reward on a rewarding second ledge, never a third platform.
const highLedges=tokenSurfaces.filter(([a,b,y])=>y===FLOOR-2*DIRECT_RISE);
const healingBonus=stageNumber%3===0;
const lateLedges=highLedges.filter(([a,b])=>(a+b)/2>=2200);
const availableBonusLedges=healingBonus&&lateLedges.length?lateLedges:highLedges;
const chosen=availableBonusLedges.length?availableBonusLedges[(stageNumber*3)%availableBonusLedges.length]:null;
const bonusTokens=chosen?[{x:(chosen[0]+chosen[1])/2,y:chosen[2]-92,id:43,kind:healingBonus&&lateLedges.length?'heal':'gem',taken:false,hidden:true,ledgeY:chosen[2]}]:[];
return {rider,stage,country,difficulty,sounds:[],projectiles:[],heals,phase:'playing',clock:0,p:{x:80,y:300,vx:0,vy:0,face:1,hp:100,coins:0,energy:ENERGY_CHARGE,ground:true,inv:0,cool:0,fx:0,score:0,checkpoint:80},ground,platforms,tokens,bonusTokens,enemies:[830,480,1030,1210,1390,1650,1840,2150,2380,2830,3470,3600,3900,4310,4470,4830,4975,5290,5430,5700,5850].map((raw,i)=>regularEnemy(stage,raw,i,safeX,difficulty,m,regularM)).concat({x:6090,start:6090,y:300,hp:bossHp,maxHp:bossHp,v:45*m,dir:-1,boss:true,hit:0,id:99,name:stage.boss,shot:2.1,bossPattern:stageNumber%5}),bossDead:false}}
export function collect(g,id){const t=[...g.tokens,...(g.bonusTokens||[])].find(t=>t.id===id);if(!t||t.taken||t.kind==='heal'&&g.p.hp>=100)return false;t.taken=true;g.sounds.push('pickup');if(t.kind==='heal'){g.p.hp=Math.min(100,g.p.hp+30);return true;}g.p.coins++;g.p.energy=Math.min(ENERGY_MAX,g.p.energy+5);g.p.score+=30;return true}
export function damage(g,n){const p=g.p;if(p.inv>0||g.phase!=='playing')return false;p.hp=Math.max(0,p.hp-n);g.sounds.push('hurt');p.inv=1.0;if(!p.hp){g.phase='lost';g.restartIn=3};return true}
// Shared finite forward attack envelope. No hits behind or across the screen.
export const ENERGY_CHARGE=50,ENERGY_MAX=100;
export const SPECIAL_REACH=205+Math.round(RIDERS[0].range/3),SPECIAL_VERTICAL=90;
function resolveAttack(g,special,normalPose,hitIds,specialDamage=g.rider.special){const p=g.p,r=g.rider;const punch=!special&&normalPose!=='kick';const reach=special?SPECIAL_REACH:r.range;
 for(const e of g.enemies){if(e.hp<=0||hitIds.has(e.id)||Math.abs(e.y-p.y)>(special?SPECIAL_VERTICAL:punch?75:65))continue;
 const dx=(e.x-p.x)*p.face,padding=punch?(e.boss?22:14):0;
 if(dx>=(special?0:-20-padding)&&dx<=reach+padding){if(punch&&hitIds.size===0)p.energy=Math.min(ENERGY_MAX,p.energy+10);hitIds.add(e.id);e.hp=Math.max(0,e.hp-(special?specialDamage:r.power));e.hit=.22;g.sounds.push('hit');if(!e.hp){p.score+=e.boss?1000:100;if(e.boss){g.bossDead=true;g.sounds.push('boss')}}}}
}
export function queuePunch(g){if(g?.phase==='playing')g.p.punchBuffer=.36;}
export const FINISHERS={r1:{duration:.78,impact:.42},r2:{duration:1.02,impact:.56},v3:{duration:.96,impact:.32,secondImpact:.66},riderman:{duration:.84,impact:.44},x:{duration:.94,impact:.50},amazon:{duration:.7,impact:.34},stronger:{duration:.94,impact:.55},black:{duration:.84,impact:.42},shadowmoon:{duration:.86,impact:.46},blackrx:{duration:.86,impact:.46},robo:{duration:.86,impact:.46},bio:{duration:.86,impact:.46}};
const SPECIAL_POSES={r1:'kick',r2:'kick',v3:'reversal',riderman:'drill',x:'vortex',amazon:'slice',stronger:'drillKick',black:'flash',shadowmoon:'sword',blackrx:'lightSword',robo:'hardShot',bio:'sparkCutter'};
const PUNCH_POSES={amazon:'slice',x:'xslash',stronger:'electricPunch',black:'newPunch',shadowmoon:'beam',robo:'roboPunch',bio:'bioSlash'};

export function attack(g,special=false,normalPose='punch'){
 const p=g.p,r=g.rider;if(g.phase!=='playing'||p.cool>0||p.specialSequence||special&&p.energy<ENERGY_CHARGE)return false;
 if(special)p.energy=Math.max(0,Math.min(ENERGY_MAX,p.energy)-ENERGY_CHARGE);
 const sequence=special&&FINISHERS[r.id];
 p.cool=special?1.14:.32;
 p.fx=sequence?sequence.duration:special?.36:normalPose==='punch'?.23:.16;
 p.special=special;p.attackPose=special?SPECIAL_POSES[r.id]:normalPose==='punch'?(PUNCH_POSES[r.id]||normalPose):normalPose;
 g.sounds.push(special?'special':normalPose==='punch'?'punch':'kick');
 p.hitIds=new Set();p.punchActive=!special&&normalPose==='punch'?p.fx:0;if(p.punchActive)p.punchBuffer=0;
 if(sequence){p.specialSequence={...sequence,kind:r.id,elapsed:0,face:p.face,hit:false,secondHit:false};}
 else resolveAttack(g,special,p.attackPose,p.hitIds);
 return true;
}
export function step(g,input,dt){dt=Math.max(0,Math.min(.1,dt));if(g.phase==='lost'){g.restartIn=Math.max(0,g.restartIn-dt);if(g.restartIn<=1e-8)Object.assign(g,makeGame(g.rider.id,g.difficulty,g.stage.id,g.country),{restartIn:0});return;}if(g.phase!=='playing')return;g.clock+=dt;const p=g.p,r=g.rider;p.inv=Math.max(0,p.inv-dt);p.cool=Math.max(0,p.cool-dt);p.fx=Math.max(0,p.fx-dt);
p.vx=((input.right?1:0)-(input.left?1:0))*r.speed;if(p.vx&&!p.specialSequence)p.face=Math.sign(p.vx);p.spin=Math.max(0,(p.spin||0)-dt);const jumped=!!(input.jump&&p.ground);if(jumped){g.sounds.push('jump');p.vy=-r.jump;p.ground=false;if(r.id==='r2'||r.id==='v3'){p.spin=p.spinDuration=r.id==='v3'?.44:.32;}}const oldY=p.y;let dash=0;
if(p.specialSequence?.kind==='r2'){const q=p.specialSequence;const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};dash=q.face*46*(ease((q.elapsed+dt-.12)/.44)-ease((q.elapsed-.12)/.44));
 // Keep the automatic lunge on a supporting platform/ground if the player is standing still.
 if(p.ground&&!p.vx){const support=g.ground.map(a=>[...a,FLOOR]).concat(g.platforms).find(([a,b,y])=>p.x>a&&p.x<b&&Math.abs(p.y-y)<1);if(support){const [a,b]=support;dash=q.face*Math.min(Math.abs(dash),Math.max(0,q.face>0?b-4-p.x:p.x-a-4));}}
}p.x=Math.max(25,Math.min(WORLD-25,p.x+p.vx*dt+dash));p.vy+=1250*dt;p.y+=p.vy*dt;p.ground=false;
const surfaces=g.ground.map(a=>[...a,FLOOR]).concat(g.platforms).sort((a,b)=>a[2]-b[2]);if(p.vy>=0){for(let [a,b,y] of surfaces){if(p.x>a&&p.x<b&&oldY<=y+1&&p.y>=y){p.y=y;p.vy=0;p.ground=true;if(y===FLOOR&&p.x>a+50&&p.x<b-50)p.checkpoint=p.x;break;}}}
if(p.y>450){if(damage(g,25)&&g.phase==='playing'){p.x=p.checkpoint;p.y=FLOOR;p.vy=0;p.ground=true;}else if(g.phase==='playing'){p.x=p.checkpoint;p.y=FLOOR;p.vy=0;}}
for(const t of g.tokens)if(!t.taken&&Math.abs(t.x-p.x)<30&&Math.abs(t.y-(p.y-24))<33)collect(g,t.id);
for(const t of g.bonusTokens||[])if(!t.taken&&p.y<t.ledgeY-20&&Math.abs(t.x-p.x)<30&&Math.abs(t.y-(p.y-24))<33)collect(g,t.id);
for(let e of g.enemies){e.hit=Math.max(0,e.hit-dt);e.aimTime=Math.max(0,(e.aimTime||0)-dt);if(e.hp<=0)continue;let lim=e.boss?135:45;const support=g.ground.find(([a,b])=>e.start>=a&&e.start<=b);const inset=e.boss?52:36;const left=Math.max(e.start-lim,support?support[0]+inset:e.start-lim),right=Math.min(e.start+lim,support?support[1]-inset:e.start+lim);if(left<=right){const next=e.x+(e.aimTime>0?0:e.v*e.dir*dt);if(next>=right){e.x=right;e.dir=-1;}else if(next<=left){e.x=left;e.dir=1;}else e.x=next;}else if(support){e.x=(support[0]+support[1])/2;}if(Math.abs(e.x-p.x)<(e.boss?43:24)&&Math.abs(e.y-p.y)<43){if(p.vy>80&&!e.boss&&p.y<e.y-12){e.hp=Math.max(0,e.hp-1);g.sounds.push('hit');p.vy=-270;p.score+=e.hp?0:100;}else damage(g,e.boss?(g.difficulty==='easy'?6:g.difficulty==='hard'?25:20):e.contactDamage);}}
for(const h of g.heals)if(!h.taken&&p.hp<100&&Math.abs(h.x-p.x)<28&&Math.abs(h.y-(p.y-24))<33){h.taken=true;g.sounds.push('pickup');p.hp=Math.min(100,p.hp+30);}
// Every ordinary creature can fire; one regular projectile at a time.
for(const e of g.enemies){if(e.hp<=0||!e.ranged||g.clock<3)continue;
 const distance=Math.abs(e.x-p.x);
 if(distance<70||distance>350||Math.abs(e.y-p.y)>170){e.shot=Math.max(e.shot,.65);continue;}
 e.shot-=dt;
 if(e.shot<=.42){e.aimDir=Math.sign(p.x-e.x)||e.dir;e.aimTime=.12;}
 if(e.shot<=0){
  if(g.projectiles.some(b=>b.source==='monster')){e.shot=.32;continue;}
  const side=Math.sign(p.x-e.x)||-1;e.aimDir=side;e.aimTime=.55;
  g.projectiles.push({x:e.x+side*22,y:e.y-35,vx:side*(130+g.stage.id*2),vy:0,gravity:0,type:'monster',source:'monster',damage:g.difficulty==='normal'?10:g.difficulty==='easy'?4:Math.round(5+g.stage.id*.12),life:2.65});
  e.shot=4.1-g.stage.id*.09;
 }
}
const boss=g.enemies.at(-1);if(boss.hp>0&&Math.abs(boss.x-p.x)<430){boss.shot-=dt;if(boss.shot<=.42){boss.aimDir=Math.sign(p.x-boss.x)||boss.dir;boss.aimTime=.12;}if(boss.shot<=0){boss.shot=Math.max(1.15,2.8-g.stage.id*.065)+(g.difficulty==='easy'?.2:0);let side=Math.sign(p.x-boss.x)||-1,kind=boss.bossPattern;boss.aimDir=side;boss.aimTime=.55;
 boss.bossShots=(boss.bossShots||0)+1;boss.bossPattern=(kind+(boss.bossShots%2?2:1))%5;
 const add=(offset,velocity=180,vy=0,gravity=0,type='orb')=>g.projectiles.push({x:boss.x+side*28,y:boss.y-offset,vx:side*velocity,vy,gravity,type,life:2.5});
 if(kind===0){add(38,170,0,0,'shadow');if(g.difficulty!=='easy')add(18,125,0,0,'shadow');}
 else if(kind===1)add(18,200,0,0,'energy');
 else if(kind===2)add(34,155,0,0,'wing');
 else if(kind===3)add(34,160,-20,25,'arc');
 else {add(30,195,0,0,'energy');if(g.difficulty==='hard')add(70,160,0,0,'wing');}
}}
for(const b of g.projectiles){b.life-=dt;b.x+=b.vx*dt;b.vy+=b.gravity*dt;b.y+=b.vy*dt;if(b.y>FLOOR+18)b.life=0;if(Math.abs(b.x-p.x)<18&&Math.abs(b.y-(p.y-25))<22){damage(g,b.damage??(g.difficulty==='easy'?4:g.difficulty==='hard'?15:10));b.life=0}}
g.projectiles=g.projectiles.filter(b=>b.life>0);
if(p.punchActive>0&&g.phase==='playing'){resolveAttack(g,false,p.attackPose,p.hitIds);p.punchActive=Math.max(0,p.punchActive-dt);}
if(p.specialSequence){const seq=p.specialSequence;seq.elapsed=Math.min(seq.duration,seq.elapsed+dt);if(!seq.hit&&seq.elapsed+1e-8>=seq.impact&&g.phase==='playing'){seq.hit=true;resolveAttack(g,true,p.attackPose,p.hitIds,seq.secondImpact?r.special/2:r.special)}if(seq.secondImpact&&!seq.secondHit&&seq.elapsed+1e-8>=seq.secondImpact&&g.phase==='playing'){seq.secondHit=true;resolveAttack(g,true,p.attackPose,new Set(),r.special/2)}if(seq.elapsed+1e-8>=seq.duration){p.specialSequence=null;p.special=false;p.fx=0;}}else if(input.special&&attack(g,true)){}else if(jumped){if(!attack(g,false,'kick')&&!p.special){p.attackPose='kick';p.fx=Math.max(.16,p.fx);}}else if(input.kick||p.punchBuffer>0)attack(g);p.punchBuffer=Math.max(0,(p.punchBuffer||0)-dt);if(g.phase==='playing'&&p.x>=WORLD-75&&p.vx>0&&g.bossDead)g.phase='won';
}

// Device-local personal records. Only won rounds; per-stage maximum, known Rider ID,
// no fabricated score for historical cleared stages. A tied record keeps its owner.
function normalizeScores(records){const out={};if(!records||typeof records!=='object')return out;for(const [id,v] of Object.entries(records)){const n=Number(id),score=typeof v==='number'?v:v?.score,rider=typeof v==='object'?v?.rider:null;if(Number.isInteger(n)&&n>=1&&n<=20&&Number.isSafeInteger(score)&&score>=0)out[n]={score,rider:RIDERS.some(r=>r.id===rider)?rider:null}}return out}
export function recordStageScore(records,g){const next=normalizeScores(records),id=g?.stage?.id,score=g?.p?.score,rider=g?.rider?.id;if(g?.phase!=='won'||!Number.isInteger(id)||id<1||id>20||!Number.isSafeInteger(score)||score<0||!RIDERS.some(r=>r.id===rider))return next;if(!next[id]||score>next[id].score)next[id]={score,rider};return next}
export function scoreTotal(records){return Object.values(normalizeScores(records)).reduce((sum,v)=>sum+v.score,0)}
export function scoreEntries(records){return normalizeScores(records)}
