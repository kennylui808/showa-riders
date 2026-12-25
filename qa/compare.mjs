import {createRequire} from 'node:module';
import fs from 'node:fs';
import {renderR1,drawContacts} from '../r1-motion.mjs';
import {makeGame,step,queuePunch} from '../engine.mjs';
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
global.document={createElement:()=>createCanvas(1,1)};
const files={};for(const f of ['r1','r1-kick'])files[f+'.png']=await loadImage('./'+f+'.png');
const canvas=createCanvas(160,108),ctx=canvas.getContext('2d');
function renderer(dir){
 const s=dir==='base'?createRequire(import.meta.url)('node:child_process').execFileSync('git',['show','3a5b9e87c5cd50213962cacceab1ee595d301bbb:game.mjs'],{encoding:'utf8'}):fs.readFileSync('game.mjs','utf8');
 const defs=s.slice(s.indexOf('function drawSprite'),s.indexOf('function draw(){'));
 const body=s.slice(s.indexOf('let px=p.x-camera'),s.indexOf('const end=WORLD-85-camera'));
 return new Function('ctx','img','renderR1','drawContacts','g','camera','rider','p',defs+'\n'+body);
}
const draw=[renderer('base'),renderer('candidate')];
const out=createCanvas(5*256,3*2*200+84),c=out.getContext('2d');
c.fillStyle='#101824';c.fillRect(0,0,out.width,out.height);
c.fillStyle='white';c.font='bold 22px sans-serif';c.fillText('RIDER 1     /     v1.4.4   →   MOTION STUDY',20,32);
c.font='16px sans-serif';c.fillStyle='#c0d3e6';c.fillText('Matched gameplay frames at 60 Hz    •    A  original    /    B  candidate    •    Ground line aligned to each pose',20,60);
for(const [row,frames] of [[0,[6,10,15,20,25]],[1,[1,3,5,8,12]],[2,[2,6,18,46,49]]]){
 const g=makeGame('r1');g.enemies.forEach(e=>e.x=e.start=3000);g.ground=[[0,5000]];
 for(let i=0;i<=Math.max(...frames);i++){
  if(i===1&&row===1)queuePunch(g);
  step(g,{right:row===0,jump:row===2&&i===1},1/60);
  const col=frames.indexOf(i);
  for(const [k,fn] of draw.entries()){
   ctx.save();ctx.fillStyle='#43536c';ctx.fillRect(0,0,160,108);ctx.fillStyle='#90a4ba';ctx.fillRect(0,96,160,1);
   ctx.translate(0,96-Math.round(g.p.y));fn(ctx,f=>files[f],renderR1,drawContacts,g,g.p.x-70,g.rider,g.p);ctx.restore();
   if(col<0)continue;
   const x=col*256,y=84+(row*2+k)*200;
   c.imageSmoothingEnabled=false;c.drawImage(canvas,16,0,144,108,x,y,254,190);
   c.fillStyle=k?'#98ffdc':'#fff';c.font='bold 14px sans-serif';c.fillText((k?'B':'A')+'  '+['RUN','PUNCH','JUMP'][row]+'  '+String(i).padStart(2,'0'),x+7,y+17);
  }
 }
}
fs.writeFileSync('qa/frames.png',out.toBuffer('image/png'));
let checked=0;
for(const hz of [30,60,120])for(const face of [1,-1]){
 const g=makeGame('r1');g.p.x=900;g.p.face=face;
 g.enemies.forEach(e=>e.x=e.start=3000);g.ground=[[0,6400]];g.platforms=[];
 const hits=new Set();
 for(let i=0;i<hz*2;i++){
  if(i===Math.floor(hz*1.5))queuePunch(g);
  step(g,{right:face>0&&i<hz,left:face<0&&i<hz,jump:i===Math.floor(hz/3)},1/hz);
  ctx.clearRect(0,0,160,108);
  ctx.save();ctx.translate(0,96-Math.round(g.p.y));
  draw[1](ctx,f=>files[f],renderR1,drawContacts,g,g.p.x-80,g.rider,g.p);
  ctx.restore();const data=ctx.getImageData(0,0,160,108).data;
  let area=0;for(let j=3;j<data.length;j+=4)if(data[j]>120)area++;
  if(area<750||area>3400)throw Error('unexpected silhouette '+area);
  if(i<hz*.3)hits.add(area);
  checked++;
 }
 if(hits.size<5)throw Error('not enough distinct stride samples');
}
console.log(checked,'rendered frames checked across both directions');
