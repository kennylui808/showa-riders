// Presentation only. The engine owns movement, attack windows and hit detection.
// Coordinates are anchored at ground contact in the 640 x 360 playfield.
const cap=x=>Math.max(0,Math.min(1,x));
const ease=x=>(x=cap(x),x*x*(3-2*x));
const mix=(a,b,t)=>a+(b-a)*t;
const cache=new WeakMap(), artists=new WeakMap();
const paths={
 body:[92,235,112,215,184,216,211,238,205,307,195,349,108,350,94,306],
 head:[71,0,260,0,260,191,197,210,193,231,112,230,108,196,70,190],
 scarf:[188,211,316,177,316,291,223,273,191,230],
 glove:[227,298,281,298,281,359,230,359,224,341],
 boot:[188,455,248,455,249,502,305,533,305,560,190,560,199,509],
 sole:[204,219,241,219,261,189,297,189,297,271,208,271]
};
function pieces(stand,kick){
 if(cache.has(stand))return cache.get(stand);
 const art={};
 for(const [id,coords] of Object.entries(paths)){
  const src=id==='sole'?kick:stand;
  const x=coords.filter((_,i)=>!(i%2)),y=coords.filter((_,i)=>i%2);
  const l=Math.min(...x),top=Math.min(...y);
  const el=document.createElement('canvas');
  el.width=Math.max(...x)-l;el.height=Math.max(...y)-top;
  const c=el.getContext('2d'); c.translate(-l,-top);c.beginPath();
  x.forEach((v,i)=>c.lineTo(v,y[i]));c.closePath();c.clip();
  c.drawImage(src,0,0,id==='sole'?297:316,id==='sole'?377:560);
  art[id]={el,l,top};
 }
 cache.set(stand,art);return art;
}
// Foot travel is synchronized with distance, including variable frame times.
export function motion(p,clock){
 let s=artists.get(p);
 if(!s||clock<s.time){
  s={time:clock,x:p.x,phase:0,run:0,ground:p.ground,land:-1,lift:-1,air:0};
  artists.set(p,s);
 }
 const dt=cap(clock-s.time);
 if(!s.ground&&p.ground)s.land=clock;
 // A ledge drop or knockback isn't a jump attack. Only animate a launched kick.
 if(s.ground&&!p.ground)s.lift=p.vy<0&&p.attackPose==='kick'&&p.fx>0&&!p.specialSequence&&p.cool>=.32?clock:-1;
 if(p.ground)s.phase=(s.phase+Math.min(14,Math.abs(p.x-s.x))/78)%1;
 s.run=mix(s.run,p.vx&&p.ground?1:0,1-Math.exp(-dt*32));
 s.air=mix(s.air,p.ground?0:1,1-Math.exp(-dt*45));
 s.time=clock;s.x=p.x;s.ground=p.ground;
 const land=Math.sin(Math.PI*cap((clock-s.land)/.145));
 const t=p.attackPose==='punch'&&p.fx>0&&!p.specialSequence?cap(1-p.fx/.23):1;
 const strike=ease((t-.14)/.24)*(1-ease((t-.51)/.49));
 const load=Math.sin(Math.PI*cap(t/.28));
 const flight=clock-s.lift;
 const kick=!p.ground&&s.lift>=0?ease(flight/.059)*(1-ease((flight-.135)/.145)):0;
 return {phase:s.phase,land,run:s.run,air:s.air,strike,load,kick,t};
}
export function renderR1(ctx,p,clock,px,stand,kickArt){
 const pose=motion(p,clock);
 if(p.specialSequence||!stand.complete||!stand.naturalWidth||!kickArt.complete||!kickArt.naturalWidth)return false;
 if(p.inv&&Math.floor(clock*13)%2!==0)return true;
 const art=pieces(stand,kickArt);
 const {phase,run,land,air,strike,load,kick,t}=pose;
 const swing=Math.cos(phase*2*Math.PI),r=run*(1-air)*(1-.7*strike);
 const bend=land*6+load*2+1.8*r*Math.cos(phase*4*Math.PI);
 const hip=-32+bend-air*3;
 const lean=4*r+6*strike-3*load+2*land-4*kick;
 ctx.save();ctx.translate(Math.round(px),Math.round(p.y));ctx.scale(p.face,1);
 if(p.inv)ctx.globalAlpha=.62;
 ctx.imageSmoothingEnabled=true;
 function part(id,x,y,ox,oy,angle=0,scale=87/560){
  const {el,l,top}=art[id];
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
  ctx.drawImage(el,l-ox,top-oy);ctx.restore();
 }
 function line(x,y,X,Y,w,color,edge='#101019'){
  ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);
  ctx.lineWidth=w+2.3;ctx.strokeStyle=edge;ctx.stroke();
  ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
 }
 function leg(side){
  const front=side===1, stride=side*swing;
  const lift=Math.max(0,Math.sin(phase*2*Math.PI)*side);
  const ax=mix(front?10:-17,16*stride-4,r);
  const ay=-7-lift*r*13;
  const X=mix(ax,front?10+18*kick:-12,air),Y=mix(ay,front?-18-17*kick:-15,air);
  const kneeX=mix(front?10:-8,ax*.46+6+7*lift,r);
  const kx=mix(kneeX,front?16:1,air)+land*4;
  const ky=mix((hip+ay)/2-1,front?-33-2*kick:-22,air);
  const hx=side*4;
  line(hx,hip,kx,ky,9,front?'#292833':'#181823');
  line(kx,ky,X,Y,7,front?'#34313c':'#22212d');
  if(!front){ctx.strokeStyle='#ece9e7';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(hx-3,hip);ctx.lineTo(kx-3,ky);ctx.stroke()}
  if(front&&kick>.52)part('sole',X,Y,246,241,-.12,.165);
  else part('boot',X,Y,220,515,(front?-.65*air:.94*air)+.72*r*lift);
 }
 leg(-1);leg(1);
 line(-4,hip,4,hip,10,'#252530');
 const shoulder=hip-20;
 const armSwing=r*swing*12;
 const reach=16+armSwing*(1-strike)+strike*26-load*5+kick*2;
 const high=shoulder+4-6*strike-14*air*(1-strike)-3*load-3*r;
 const elbow=lean+12+armSwing*.57+strike*9;
 const ey=mix(shoulder+10,high+1,strike)-air*7;
 line(lean+2,shoulder+2,elbow,ey,7.6,'#252635');
 line(elbow,ey,lean+reach,high,6,'#c5c9d3');
 part('glove',lean+reach,high,250,330,-.1);
 part('body',0,hip,150,349,lean/21);
 const scarfWave=.08*Math.sin(clock*15)+r*.18;
 ctx.save();ctx.translate(lean-5,shoulder-1);ctx.scale(-1,1);
 part('scarf',0,0,193,221,-.26-scarfWave);ctx.restore();
 part('head',lean,shoulder,154,222,.035*r-.055*kick+.06*land);
 // Near arm opposes the forward leg.
 const a=lean-8,ex=a-8-armSwing*.64+3*strike;
 const handX=lean-12-armSwing-4*strike-3*kick,handY=shoulder+17-r*(11-6*swing)-4*strike-air*4;
 line(a,shoulder+1,ex,shoulder+10,7,'#292933');
 ctx.beginPath();ctx.moveTo(a-2,shoulder);ctx.lineTo(ex-2,shoulder+9);ctx.strokeStyle='#f3eef0';ctx.lineWidth=1.45;ctx.stroke();
 line(ex,shoulder+10,handX,handY,6.4,'#d3d2da');
 part('glove',handX,handY,250,330,.35);
 if(strike>.48){
  ctx.globalAlpha*=Math.sin(Math.PI*cap((t-.2)/.48))*.9;
  for(const i of [-1,0,1]){
   const x=lean+reach-5,y=high+i*5;
   ctx.fillStyle=i?'#50e695':'#e1fff0';ctx.beginPath();ctx.moveTo(x,y);
   ctx.lineTo(x-15+i*3,y+2);ctx.lineTo(x-6,y-1);ctx.closePath();ctx.fill();
  }
 }
 ctx.restore();return true;
}

// Read existing contact timers, including the frame an enemy is defeated.
// A frozen timer on a defeated enemy must never restart the flash.
const contacts=new WeakMap();
export function contactFlashes(g){
 let state=contacts.get(g.p);
 if(!state){state={prior:new WeakMap(),sparks:[]};contacts.set(g.p,state)}
 for(const e of g.enemies){
  const last=state.prior.get(e)||0;
  if(e.hit>last&&e.hit>.18&&!g.p.specialSequence){
   const direction=Math.sign(e.x-g.p.x)||g.p.face;
   const edge=Math.min(Math.abs(e.x-g.p.x)*.38,e.boss?25:13);
   state.sparks.push({x:e.x-direction*edge,y:e.y-(e.boss?43:34),at:g.clock});
  }
  state.prior.set(e,e.hit||0);
 }
 state.sparks=state.sparks.filter(s=>g.clock-s.at<.11);
 return state.sparks;
}
export function drawContacts(ctx,g,camera){
 for(const s of contactFlashes(g)){
  const u=cap((g.clock-s.at)/.11);
  ctx.save();ctx.translate(s.x-camera,s.y);ctx.globalAlpha=1-u;
  for(let i=0;i<7;i++){
   ctx.rotate(2*Math.PI/7);ctx.beginPath();
   ctx.moveTo(u*10,-1.8);ctx.lineTo((i%2?9:14)+u*8,0);ctx.lineTo(u*10,1.8);
   ctx.fillStyle=i%2?'#ffcd60':'#fff9da';ctx.fill();
  }
  ctx.restore();
 }
}
