// Shot engine: aiming, 3-tap swing, putting, ball flight, cameras, playback
'use strict';
const M_UP=1.75, M_BACK=1.35, M_PUTT=1.8; // meter timing in seconds: rise, fall-back, putt load
const PUTT_A=.95, SLOPE_G=7, YD_FT=3;
const Golf={
 on:false,st:'idle',scale:1,opt:{speed:1},
 init(cv){this.v=new View(cv);this.cv=cv;this.bind()},
 // ----- clubs -----
 clubs(eff,g={}){const B=218+eff.pow*.78+(g.ball||0)*2,I=1+(g.irons||0)*.006;const c=(id,n,k,apex,T,spin,kind,cf)=>({id,n,max:B*k*(kind==='iron'?I:1),apex,T,spin,kind,cf});
  const L=[c('D','DRIVER',1,31,4.9,.05,'wood',1.12),c('3W','3 WOOD',.9,28,4.6,.15,'wood',1.04),c('5W','5 WOOD',.83,27,4.4,.25,'wood',1),c('4I','4 IRON',.755,24,4.1,.35,'iron',.96),c('5I','5 IRON',.71,25,4,.4,'iron',.93),c('6I','6 IRON',.665,26,3.9,.48,'iron',.9),c('7I','7 IRON',.62,27,3.8,.55,'iron',.87),c('8I','8 IRON',.57,27,3.7,.62,'iron',.84),c('9I','9 IRON',.52,27,3.6,.7,'iron',.8),c('PW','P WEDGE',.46,26,3.4,.8,'wedge',.76),c('SW','S WEDGE',.375,24,3.2,.9,'wedge',.72),c('LW','LOB WEDGE',.29,23,3.1,.95,'wedge',.7)];
  L[0].max+=(g.driver||0)*5;L.push({id:'PT',n:'PITCH',max:62,apex:12,T:2.4,spin:.72,kind:'wedge',cf:.6},{id:'CH',n:'CHIP',max:36,apex:3.4,T:1.35,spin:.15,kind:'wedge',cf:.5});return L},
 usable(){const m=this.lie,all=this.allClubs;return all.filter(c=>m===M.TEE?true:c.id==='D'?false:m===M.SAND?(c.kind!=='wood'&&c.id!=='CH'):true)},
 maxOf(c){return c.max*(c.id==='PT'||c.id==='CH'?1:LIE[this.lie].k)},
 autoClub(d){const L=this.usable().slice().sort((a,b)=>this.maxOf(a)-this.maxOf(b));if(d<30&&this.lie!==M.SAND&&!this.waterBetween())return L.find(c=>c.id==='CH')||L[0];const M1=L.filter(c=>c.id!=='CH');return M1.find(c=>this.maxOf(c)>=d*1.005)||M1[M1.length-1]},
 waterBetween(){const b=this.ball,p=this.w.pin;for(let t=.05;t<1;t+=.05){const m=this.w.mat(lerp(b.x,p.x,t),lerp(b.y,p.y,t));if(m===M.WATER||m===M.SAND)return true}return false},
 // ----- physics (whole path computed up front, then played back) -----
 windOn(dir){const a=this.wind.a-dir;return[this.wind.s*Math.cos(a),this.wind.s*Math.sin(a)]},
 simShot(o){const w=this.w,[wa,wc]=this.windOn(o.dir),af=clamp(o.apex/26,.35,1.15),C=o.carry*(1+(wa>0?.0045:.0078)*wa*af),cross=o.carry*.0060*wc*af,lat=o.lat,fr=clamp(o.carry/(o.max||o.carry),.35,1.1);
  const A=o.apex*Math.pow(fr,.75),T=o.T*Math.pow(fr,.42),s=Math.sin(o.dir),k=Math.cos(o.dir),P=[],ev=[];let x=o.x,y=o.y,z=0;const near=o.real?w.sprites.filter(q=>q.hit&&Math.abs((q.x-o.x)*k-(q.y-o.y)*s)<70):[];const seen=new Set();
  let vx,vy,vz,hitTree=false;const N=Math.ceil(T*60);
  for(let i=1;i<=N;i++){const u=i/N,f=C*(1.22*u-.22*u*u),l=lat*Math.pow(u,2.1)+cross*Math.pow(u,1.8),q=Math.pow(u,1.1);const nx=o.x+s*f+k*l,ny=o.y+k*f-s*l,nz=4*A*q*(1-q);vx=(nx-x)*60;vy=(ny-y)*60;vz=(nz-z)*60;x=nx;y=ny;z=Math.max(0,nz);P.push(x,y,z);
   if(f>5)for(const t of near){if(seen.has(t))continue;const d=hyp(x-t.x,y-t.y);if(d<t.r*.8&&z<t.h*.9){seen.add(t);if(t.solid?Math.random()<.78:z<t.h*.6){hitTree=true;ev.push({i:P.length/3,t:'tree'});vx*=-.12+rnd(.3)-.1;vy*=-.12+rnd(.3)-.1;vx+=rnd(-4,4);vy+=rnd(-4,4);vz=Math.min(vz,0)*.2;break}}}
   if(hitTree)break}
  return this.ground(x,y,z,vx,vy,vz,P,ev,{spin:hitTree?0:o.spin,fromAir:1,real:o.real})},
 simPutt(x,y,dir,D,real){const v=Math.sqrt(2*PUTT_A*D);return this.ground(x,y,0,Math.sin(dir)*v,Math.cos(dir)*v,0,[],[],{putt:1,real})},
 ground(x,y,z,vx,vy,vz,P,ev,o){const w=this.w,pin=w.pin,dt=1/240,g=11;let air=!!o.fromAir,first=true,m=0,res='ok',lastDry=[x,y],R=o.putt?this.holeR:.15,pinned=false,lip=false,tick=0,minD=99,minI=0;
  const sx=x,sy=y;for(let n=0;n<240*15;n++){
   if(air){vz-=g*dt;x+=vx*dt;y+=vy*dt;z+=vz*dt;
    if(z<=0){z=0;m=w.mat(x,y);if(w.oob(x,y)){res='ob';break}if(m===M.WATER){res='water';ev.push({i:P.length/3,t:'splash'});break}
     const L=LIE[m],sp=hyp(vx,vy);let hk=m===M.SAND?.04:m===M.GREEN?.31:m===M.DEEP?.2:m===M.ROUGH?.27:.36;let b=(m===M.GREEN?.17:L.b*.62)*w.firm;if(m===M.PATH)hk=.6;
     if(first){ev.push({i:P.length/3,t:'land',m,v:-vz,x,y});hk*=(m===M.GREEN||m===M.FAIR||m===M.FRINGE)?1-o.spin*.8:1;if(m===M.GREEN&&o.spin>.95){hk=-.03-(o.spin-.95)*.35}first=false}else{ev.push({i:P.length/3,t:'bounce',m,v:-vz});hk=Math.max(hk,.55);if(m===M.SAND)hk=.1}
     vx*=hk;vy*=hk;vz=-vz*b;if(vz<1.3){air=false;vz=0}}
   }else{m=w.mat2(x,y);if(m===M.WATER){res='water';ev.push({i:P.length/3,t:'splash'});break}if(w.oob(x,y)){res='ob';break}
    const sp=hyp(vx,vy);let a=o.putt&&(m===M.GREEN)?PUTT_A:LIE[m].roll;let gx=0,gy=0;if(m===M.GREEN||m===M.FRINGE){const G=w.grad(x,y);gx=-G[0]*SLOPE_G;gy=-G[1]*SLOPE_G}
    if(sp<.05&&hyp(gx,gy)<a*.95)break;const d=a*dt;if(sp>d){vx-=vx/sp*d;vy-=vy/sp*d}else{vx=vy=0;if(hyp(gx,gy)<a)break}
    vx+=gx*dt;vy+=gy*dt;x+=vx*dt;y+=vy*dt;
    }
   if(m!==M.WATER)lastDry=[x,y];
   if(z<.35){const d=hyp(x-pin.x,y-pin.y);if(d<minD){minD=d;minI=P.length/3}if(d<R){const sp=hyp(vx,vy);const vm=(o.putt?2.5:3.2)*(1-.55*(d/R)**2);
      if(sp<vm){res='holed';ev.push({i:P.length/3,t:'cup'});x=pin.x;y=pin.y;P.push(x,y,0);break}
      if(!pinned&&!o.putt&&sp<14&&o.real&&d<R*.8){pinned=true;ev.push({i:P.length/3,t:'pin'});if(Math.random()<.35){res='holed';ev.push({i:P.length/3,t:'cup'});x=pin.x;y=pin.y;P.push(x,y,0);break}vx*=rnd(-.15,.12);vy*=rnd(-.15,.12);vz=0;z=0;air=false}
      else if(o.putt&&!lip&&o.real){lip=true;ev.push({i:P.length/3,t:'lip'});const sgn=((x-pin.x)*vy-(y-pin.y)*vx)>0?1:-1,t=.5*sgn,c=Math.cos(t),s=Math.sin(t),nx=vx*c+vy*s,ny=-vx*s+vy*c;vx=nx*.7;vy=ny*.7}}}
   if(++tick%4===0)P.push(x,y,z)}
  P.push(x,y,z);return{P,ev,x,y,res,m:res==='ok'?w.mat(x,y):m,dry:lastDry,minD,minI,lip,sx,sy}},
 // ----- caddie maths: where should the player actually aim? -----
 solveShot(){const pin=this.w.pin,b=this.ball,c=this.club;let ax=this.goal.x,ay=this.goal.y;if(this.goal.pin)for(let i=0;i<6;i++){const r=this.simShot({...this.shotBase(ax,ay),lat:0});const g=this.goal;ax+=(g.x-r.x)*.8;ay+=(g.y-r.y)*.8}
  else for(let i=0;i<3;i++){const d=hyp(ax-b.x,ay-b.y),dir=Math.atan2(ax-b.x,ay-b.y),[wa,wc]=this.windOn(dir),af=clamp(c.apex/26,.35,1.15);const C=d*(1+(wa>0?.0045:.0078)*wa*af),cr=d*.006*wc*af;const ex=b.x+Math.sin(dir)*C+Math.cos(dir)*cr,ey=b.y+Math.cos(dir)*C-Math.sin(dir)*cr;ax+=this.goal.x-ex;ay+=this.goal.y-ey}
  return{x:ax,y:ay}},
 shotBase(ax,ay){const b=this.ball,c=this.club;return{x:b.x,y:b.y,dir:Math.atan2(ax-b.x,ay-b.y),carry:hyp(ax-b.x,ay-b.y),max:this.maxOf(c),apex:c.apex,T:c.T,spin:c.spin*(this.lie===M.ROUGH||this.lie===M.DEEP?.6:1),lat:0}},
 solvePutt(){const b=this.ball,p=this.w.pin,d0=hyp(p.x-b.x,p.y-b.y),base=Math.atan2(p.x-b.x,p.y-b.y);let off=0,D=d0+.35;for(let i=0;i<14;i++){const r=this.simPuttFree(b.x,b.y,base+off,D);const e=r.along-(d0+.4);D=clamp(D-e*.6,d0*.35,d0*2.6);off-=Math.atan2(r.latAt,d0)*.75}
  return{dir:base+off,off,D}},
 simPuttFree(x,y,dir,D){const p=this.w.pin,sv=this.w.pin;const d0=hyp(p.x-x,p.y-y),b=Math.atan2(p.x-x,p.y-y);this.w.pin={x:-999,y:-999};const r=this.simPutt(x,y,dir,D);this.w.pin=sv;const s=Math.sin(b),k=Math.cos(b);let lat=null;const P=r.P;for(let i=0;i<P.length;i+=3){const f=(P[i]-x)*s+(P[i+1]-y)*k;if(f>=d0){lat=(P[i]-x)*k-(P[i+1]-y)*s;break}}const al=(r.x-x)*s+(r.y-y)*k;if(lat===null)lat=((r.x-x)*k-(r.y-y)*s)*(al>.1?d0/al:1);return{along:al,latAt:lat,P}},
 // ----- set up a shot -----
 setup(o){const key=o.ck+o.hi+JSON.stringify(o.pin)+o.gi+o.slope;if(this.key!==key){this.w=new World(o.ck,o.hi,{pin:o.pin,gi:o.gi,slope:o.slope});this.key=key}
  this.o=o;const w=this.w;this.eff=o.eff;this.gear=o.gear||{};this.mods=Object.assign({zone:1,spd:1,wob:0,dist:0,sway:1},o.mods);this.press=o.press||0;this.wind=o.wind;this.look=o.look;
  this.ball={x:o.x,y:o.y,z:0};this.lie=o.lie===undefined?w.mat(o.x,o.y):o.lie;if(this.lie===M.WATER)this.lie=M.ROUGH;w.focus(o.x,o.y);
  this.dist=hyp(w.pin.x-o.x,w.pin.y-o.y);this.putt=this.lie===M.GREEN||(this.lie===M.FRINGE&&this.dist<14);this.holeR=.125+this.eff.put*.0003+(this.gear.putter||0)*.004;
  this.allClubs=this.clubs(this.eff,this.gear);this.res=null;this.trail=[];this.t=0;this.msg=null;this.golf={b:0,f:0,top:1,down:0};this.tips=[];this.shake=0;this.freeze=0;this.parts=[];this.hint=null;this.drag=null;this.locked=false;this.puttD=null;
  if(this.putt){this.dir=Math.atan2(w.pin.x-o.x,w.pin.y-o.y);this.baseDir=this.dir;this.pmax=Math.max(4,this.dist*1.85+1.2);const s=this.solvePutt();this.read=s;this.club={id:'P',n:'PUTTER',kind:'putt',max:this.pmax};
   const c=o.caddie||{wrong:.4,sd:.5};const bad=o.practice?false:chance(c.wrong);const e=bad?pick([-1,1])*rnd(.7,1.4):gauss(0,c.sd*.35);this.cad={bad,dir:this.baseDir+s.off+(bad?s.off*e+gauss(0,.02):s.off*e),D:s.D*(1+(bad?e*.14:gauss(0,c.sd*.06)))};
  }else{const max=Math.max(...this.usable().map(c=>this.maxOf(c)));let gx=w.pin.x,gy=w.pin.y,pin=true;if(this.dist>max*1.02){pin=false;const L=w.H.fw;if(o.x===0&&o.y===0&&L.length){let best=null,bd=1e9;for(let i=0;i<L.length;i++)for(let t=0;t<1;t+=.1){const b=L[Math.min(i+1,L.length-1)],x=lerp(L[i][0],b[0],t),y=lerp(L[i][1],b[1],t),d=Math.abs(hyp(x,y)-max*.95);if(d<bd){bd=d;best=[x,y]}}[gx,gy]=best;const dd=hyp(gx,gy);if(dd>max){gx*=max/dd;gy*=max/dd}}
     else{const k=max*.97/this.dist;gx=lerp(o.x,gx,k);gy=lerp(o.y,gy,k);for(let q=k;q>.3;q-=.04){const x=lerp(o.x,w.pin.x,q),y=lerp(o.y,w.pin.y,q);const m=w.mat(x,y);if(m===M.FAIR||m===M.ROUGH){gx=x;gy=y;break}}}}
   this.goal={x:gx,y:gy,pin};this.aim={x:gx,y:gy};this.autoC=true;this.club=this.autoClub(hyp(gx-o.x,gy-o.y));const s=this.solveShot();const c=o.caddie||{wrong:.4,sd:.5};const bad=o.practice?false:chance(c.wrong);const dx=s.x-gx,dy=s.y-gy,D=hyp(gx-o.x,gy-o.y);
   const f=bad?rnd(-.9,-.1):1+gauss(0,c.sd*.3);this.cad={bad,x:gx+dx*f+(bad?gauss(0,D*.035):gauss(0,c.sd*D*.012)),y:gy+dy*f+(bad?gauss(0,D*.045):gauss(0,c.sd*D*.014))};
   this.dir=Math.atan2(gx-o.x,gy-o.y);this.camDir=this.dir}
  this.on=true;this.st='intro';this.introT=0;const c1=this.putt?this.puttCam():this.aimCam();this.camTo=c1;const g=w.gc;
  this.camFrom=this.putt?{...c1,z:c1.z*2.4,x:c1.x-Math.sin(c1.yaw)*4,y:c1.y-Math.cos(c1.yaw)*4,p:.75}:{x:g[0]-Math.sin(c1.yaw)*46,y:g[1]-Math.cos(c1.yaw)*46,z:34,yaw:c1.yaw+.25,p:.56,f:300};
  this.v.cam={...this.camFrom};UI.hud(this)},
 fit(T,a1,a2,p){const d=T*Math.tan(a2)/(Math.tan(a1)-Math.tan(a2));return{d,z:d*Math.tan(a1),p}},
 aimCam(){const b=this.ball,T=clamp(hyp(this.aim.x-b.x,this.aim.y-b.y),16,330),q=this.fit(T,.72,.31,.51),y=this.camDir;return{x:b.x-Math.sin(y)*q.d,y:b.y-Math.cos(y)*q.d,z:q.z,yaw:y,p:q.p,f:300}},
 swingCam(){const b=this.ball,y=Math.atan2(this.aim.x-b.x,this.aim.y-b.y),D=hyp(this.aim.x-b.x,this.aim.y-b.y),k=clamp(D/120,.62,1.1);return{x:b.x-Math.sin(y)*17*k,y:b.y-Math.cos(y)*17*k,z:12.5*k,yaw:y,p:.41,f:300}},
 puttCam(){const b=this.ball,T=clamp(this.dist,2.6,30),q=this.fit(T,.76,.36,.56),y=this.baseDir;return{x:b.x-Math.sin(y)*q.d,y:b.y-Math.cos(y)*q.d,z:q.z,yaw:y,p:q.p,f:300}},
 begin(){this.st=this.putt?'paim':'aim';this.camK=5;this.camTo=this.putt?this.puttCam():this.aimCam();UI.hud(this)},
 trust(){if(this.st==='aim'){this.aim={x:this.cad.x,y:this.cad.y};this.clampAim();this.recam()}else if(this.st==='paim'){this.dir=this.cad.dir}Snd.ui();UI.hud(this)},
 clampAim(){const b=this.ball;let d=hyp(this.aim.x-b.x,this.aim.y-b.y),a=Math.atan2(this.aim.x-b.x,this.aim.y-b.y);const big=Math.max(...this.usable().map(c=>this.maxOf(c)));if(this.autoC){d=clamp(d,4,big*1.04);this.club=this.autoClub(d)}else d=clamp(d,4,this.maxOf(this.club)*1.04);this.aim={x:b.x+Math.sin(a)*d,y:b.y+Math.cos(a)*d}},
 recam(){const b=this.ball;this.camDir=Math.atan2(this.aim.x-b.x,this.aim.y-b.y);this.camTo=this.aimCam();this.camK=6},
 cycle(n){if(this.st!=='aim')return;const L=this.usable().sort((a,b)=>this.maxOf(a)-this.maxOf(b)),i=L.indexOf(this.club),c=L[clamp(i+n,0,L.length-1)];if(c===this.club){Snd.no();return}this.autoC=false;this.club=c;const mx=this.maxOf(c);const b=this.ball;let d=hyp(this.aim.x-b.x,this.aim.y-b.y);if(d>mx){const a=Math.atan2(this.aim.x-b.x,this.aim.y-b.y);this.aim={x:b.x+Math.sin(a)*mx,y:b.y+Math.cos(a)*mx};this.recam()}Snd.ui();UI.hud(this)},
 // ----- meter -----
 zone(){const sk=this.club.kind==='wedge'||this.lie===M.SAND?this.eff.sho:this.eff.acc;let z=(.037+.00042*sk)*LIE[this.lie].z*(1-.34*this.press*(1-this.eff.com/135))*this.mods.zone*(1+(this.club.kind==='wedge'?(this.gear.wedges||0):this.club.kind==='iron'?(this.gear.irons||0):(this.gear.driver||0)*.7)*.035);if(this.pw>1.0)z*=.74;return clamp(z,.017,.095)},
 spd(){return(this.o.spd||1)*this.mods.spd*this.opt.speed},
 mpos(ms){ // meter position at time (ms)
  const s=this.spd();if(this.st==='power'){const u=(ms-this.t0)/1000*s,Tu=M_UP,top=1.1;if(u<Tu){return top*(1-Math.pow(1-u/Tu,1.18))}const q=(u-Tu)/M_BACK;return top*(1-Math.pow(q,1.12))}
  if(this.st==='acc'){const u=Math.max(0,(ms-this.t1)/1000-.1)*s,Td=.86+.44*this.pw;const q=u/Td;return q<=1?this.pw*(1-Math.pow(q,1.12)):-this.pw*1.12*(q-1)}return 0},
 press0(ms){ // main button / tap
  if(this.st==='aim'){this.st='power';this.t0=ms;this.pw=0;this.camTo=this.swingCam();this.camK=7;Snd.start();Snd.bed(.012);UI.hud(this);return}
  if(this.st==='power'){const p=this.mpos(ms);if(ms-this.t0<140)return;if(p<.04){this.cancel();return}this.pw=clamp(p,.04,1.1);this.st='acc';this.t1=ms;this.golf.top=Math.max(.06,this.golf.b);Snd.lock(this.pw);this.flash=6;UI.hud(this);return}
  if(this.st==='acc'){const e=this.mpos(ms);if(ms-this.t1<130)return;this.strike(e);return}
  if(this.st==='fly'){this.ff=true}},
 cancel(){this.st='aim';this.golf.down=0;this.golf.b=0;this.recam();this.hint='SWING RESET';this.hintT=1.4;UI.hud(this)},
 strike(e){const z=this.zone(),a=Math.abs(e),c=this.club;let n=0,q;if(a<=z){q=1-a/z*.05;this.grade=a<z*.45?'PURE!':'PERFECT!'}else{n=clamp((a-z)/(.23-z),0,1);q=.9-n*.9;this.grade=n<.25?(e>0?'SLIGHT DRAW':'SLIGHT FADE'):n<.62?(e>0?'HOOK!':'SLICE!'):(e>0?'SNAP HOOK!':'BIG SLICE!')}
  this.e=e;this.q=q;const wob=this.wobble();const b=this.ball,D=hyp(this.aim.x-b.x,this.aim.y-b.y),mx=this.maxOf(c);let carry=mx*this.pw*(1-.17*n)*(1+gauss(0,this.mods.dist));if(this.lie===M.SAND||c.id==='CH'||c.id==='PT')carry*=1-(n>0?(e>0?.22:-.16)*n:0);const sg=e>0?-1:1;const lat=carry*(a<=z?sg*a/z*.004:sg*(.012+.25*Math.pow(n,1.15)))*c.cf+gauss(0,carry*.006*(1-this.eff.acc/140));
  const base=this.shotBase(this.aim.x,this.aim.y);this.res=this.simShot({...base,dir:base.dir+wob,carry,lat,spin:base.spin*(this.grade==='PURE!'?1.12:1),real:true});this.carry=carry;
  this.power=this.pw;this.st='hit';this.freeze=q>.94?.085:.045;this.hitT=0;this.golf.b=0;this.shake=q>.94?3:1.2;Snd.whoosh(this.pw);Snd.hit(this.lie===M.SAND?'sand':c.kind==='wood'?'wood':'iron',q);if(navigator.vibrate)navigator.vibrate(q>.94?[12,20,18]:14);
  this.divot(this.lie);this.pi=0;this.ff=false;this.msg={t:this.grade,k:q>.94?'good':n>.6?'bad':'mid',life:1.5};if(this.st==='hit')UI.hud(this)},
 divot(m){const col=m===M.SAND?this.w.th.sand:m===M.TEE?['#ffffff','#f7c948']:m===M.STRAW?['#a8744a','#8d5f3a']:[this.w.th.fair[0],this.w.th.rough[0],'#6b4a2c'];for(let i=0;i<(m===M.SAND?34:14);i++)this.parts.push({x:this.ball.x,y:this.ball.y,z:.1,vx:Math.sin(this.dir)*rnd(1,5)+rnd(-1.4,1.4),vy:Math.cos(this.dir)*rnd(1,5)+rnd(-1.4,1.4),vz:rnd(2,m===M.SAND?8:5),c:pick(col),l:rnd(.4,.9)})},
 burst(x,y,cols,n,v=5){for(let i=0;i<n;i++)this.parts.push({x:x+rnd(-.4,.4),y:y+rnd(-.4,.4),z:.1,vx:rnd(-v,v)*.5,vy:rnd(-v,v)*.5,vz:rnd(v*.4,v*1.5),c:pick(cols),l:rnd(.5,1.2)})},
 wobble(){const A=this.mods.wob;return A?A*(Math.sin(this.t*2.3)+.5*Math.sin(this.t*3.7+1)):0},
 // ----- putting -----
 sway(){const A=(.0022+.010*this.press*(1-this.eff.com/140)+.004*(1-this.eff.put/110))*this.mods.sway;return A*Math.sin(this.t*4.1)+this.wobble()*.5},
 ppos(ms){const u=(ms-this.t0)/1000*this.spd()/M_PUTT;const q=u%2;return q<1?q:2-q},
 hold(ms){if(this.st!=='paim')return;this.st='pstroke';this.t0=ms;Snd.start();UI.hud(this)},
 release(ms){if(this.st!=='pstroke')return;if(ms-this.t0<170){this.st='paim';this.hint='HOLD, THEN LET GO';this.hintT=1.6;UI.hud(this);return}
  const p=this.ppos(ms),sk=1-this.eff.put/118;let D=Math.max(.3,p*this.pmax*(1+gauss(0,.045*sk+this.mods.dist*.8)));const dir=this.dir+this.sway()+gauss(0,.0055*sk);this.pw=p;this.res=this.simPutt(this.ball.x,this.ball.y,dir,D,true);this.puttD=D;
  this.st='hit';this.hitT=0;this.freeze=.03;this.pi=0;this.ff=false;this.golf.b=p;Snd.hit('putt',1);this.msg=null;Snd.bed(.02+this.press*.05);UI.hud(this)},
 // ----- input -----
 bind(){const cv=this.cv;const loc=e=>{const p=App.toLocal(e.clientX,e.clientY);return{x:p.x/App.w*this.v.W,y:p.y/App.h*this.v.H}};
  const ts=e=>{const n=performance.now();return e.timeStamp&&Math.abs(n-e.timeStamp)<150?e.timeStamp:n};
  App.root.addEventListener('pointerdown',e=>{if(!this.on)return;const btn=e.target.closest&&e.target.closest('[data-g]');const g=btn&&btn.dataset.g;
   if(this.st==='power'||this.st==='acc'){e.preventDefault();this.press0(ts(e));return}
   if(g==='swing'){e.preventDefault();if(this.putt)this.hold(ts(e));else this.press0(ts(e));return}
   if(this.st==='fly'&&(e.target===cv||g)){this.ff=true;return}
   if(e.target===cv&&(this.st==='aim'||this.st==='paim')){const p=loc(e);this.drag={id:e.pointerId,p,a:this.putt?this.dir:this.v.proj(this.aim.x,this.aim.y),moved:false}}},{passive:false});
  addEventListener('pointermove',e=>{const d=this.drag;if(!d||e.pointerId!==d.id)return;const p=loc(e);if(this.st==='paim'){this.dir=d.a+(p.x-d.p.x)/this.v.W*clamp(5/Math.max(this.dist,2),.35,1.3);this.dir=clamp(this.dir,this.baseDir-1.2,this.baseDir+1.2);d.moved=true}
   else if(this.st==='aim'&&d.a){const g=this.v.unproj(clamp(d.a.x+(p.x-d.p.x)*1.05,4,this.v.W-4),clamp(d.a.y+(p.y-d.p.y)*1.05,14,this.v.H-46));if(g){const b=this.ball;const was=this.club;this.autoC=true;this.aim=g;this.clampAim();d.moved=true;if(was!==this.club)Snd.tick(.3);UI.hud(this,true)}}});
  const up=e=>{if(this.st==='pstroke')this.release(ts(e));if(this.drag&&e.pointerId===this.drag.id){if(this.drag.moved&&this.st==='aim')this.recam();this.drag=null}};addEventListener('pointerup',up);addEventListener('touchend',e=>{if(this.st==='pstroke'&&!e.touches.length)this.release(ts(e))});addEventListener('pointercancel',e=>{if(this.st==='pstroke'){this.st='paim';UI.hud(this)}this.drag=null});
  addEventListener('keydown',e=>{if(!this.on||e.repeat)return;if(e.code==='Space'){e.preventDefault();if(this.putt&&this.st==='paim')this.hold(performance.now());else this.press0(performance.now())}});addEventListener('keyup',e=>{if(e.code==='Space')this.release(performance.now())})},
 // ----- per-frame update -----
 update(dt,now){this.t+=dt;this.v.t=this.t;const c=this.v.cam;if(this.hintT>0){this.hintT-=dt;if(this.hintT<=0)this.hint=null}
  if(this.freeze>0){this.freeze-=dt;return}
  if(this.shake>0)this.shake=Math.max(0,this.shake-dt*14);if(this.flash>0)this.flash-=dt*30;if(this.msg){this.msg.life-=dt;if(this.msg.life<=0)this.msg=null}
  for(const p of this.parts){p.vz-=14*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.l-=dt;if(p.z<0){p.z=0;p.vx=p.vy=0}}if(this.parts.length)this.parts=this.parts.filter(p=>p.l>0);
  if(this.press>.45&&/^(aim|paim|power|acc|pstroke)$/.test(this.st)){this.hb=(this.hb||0)-dt;if(this.hb<=0){this.hb=1.15-.4*this.press;Snd.heart()}}
  if(this.t%7<dt&&this.st==='aim')Snd.bird();
  if(this.st==='intro'){this.introT=Math.min(1,this.introT+dt/(this.putt?1.4:2.6));const k=this.introT,e=k*k*(3-2*k),A=this.camFrom,B=this.camTo;for(const q of['x','y','z','yaw','p'])c[q]=lerp(A[q],B[q],e);return}
  if(this.st==='power'){const u=(now-this.t0)/1000*this.spd(),p=this.mpos(now);if(p<=0&&u>M_UP){this.cancel();return}const bk=clamp(p/1.02,0,1);this.golf.b=bk;const seg=Math.floor(p*10);if(seg!==this.seg&&u<M_UP){this.seg=seg;Snd.tick(p)}}
  if(this.st==='acc'){const p=this.mpos(now);this.golf.down=1;this.golf.b=this.golf.top*clamp(p/Math.max(.05,this.pw),0,1);if(p<-.23){this.strike(-.23);return}}
  if(this.st==='pstroke')this.golf.b=this.ppos(now);
  if(this.st==='hit'){this.st='fly';this.pi=0;this.evi=0;this.flyT=0;if(!this.putt)Snd.bed(.05+.05*this.press)}
  if(this.st==='fly')this.fly(dt);
  if(this.st==='done'){this.doneT-=dt;if(this.doneT<=0){this.st='idle';const cb=this.o.done,r=this.out;UI.hud(this);cb&&cb(r)}}
  this.camera(dt)},
 fly(dt){const R=this.res,P=R.P,n=P.length/3;this.flyT+=dt;const f=this.golf;f.b=0;f.down=0;{const m=this.putt?clamp(this.pw*1.1,.25,1):clamp(.42+this.pw*.62,.5,1);f.f=Math.min(m,f.f+dt*(this.putt?2.6:3.1*(1.12-f.f/m*.75)))}
  let sp=1;const pin=this.w.pin,b=this.ball;const dH=hyp(b.x-pin.x,b.y-pin.y);if(this.ff)sp=3;else if(!this.putt&&dH<4&&b.z<1&&this.pi>30)sp=.55;else if(this.putt)sp=dH<1.4?.8:1.15;
  this.pi=Math.min(n-1,this.pi+dt*60*sp);const i=Math.floor(this.pi),t=this.pi-i,j=Math.min(n-1,i+1);b.x=lerp(P[i*3],P[j*3],t);b.y=lerp(P[i*3+1],P[j*3+1],t);b.z=lerp(P[i*3+2],P[j*3+2],t);
  this.trail.push([b.x,b.y,b.z]);if(this.trail.length>22)this.trail.shift();
  while(this.evi<R.ev.length&&R.ev[this.evi].i<=this.pi+1){const e=R.ev[this.evi++];if(e.t==='land'||e.t==='bounce'){Snd.bounce(clamp(e.v/20,.2,1),e.m===M.SAND);const L=e.m===M.SAND?this.w.th.sand:e.m===M.GREEN?this.w.th.green:this.w.th.rough;this.burst(b.x,b.y,L,e.t==='land'?(e.m===M.SAND?26:9):4,e.m===M.SAND?7:3);if(e.t==='land'&&e.m===M.GREEN&&dH<5)Snd.gasp()}
   if(e.t==='splash'){Snd.splash();this.burst(b.x,b.y,this.w.th.water.concat('#ffffff'),40,9);Snd.aww()}if(e.t==='tree'){Snd.tree();this.burst(b.x,b.y,['#35803a','#23602f','#59a848'],14,4);this.msg={t:'TIMBER!',k:'bad',life:1.2}}if(e.t==='pin'){Snd.pin();this.shake=2}if(e.t==='lip'){Snd.pin();Snd.gasp();this.msg={t:'LIPPED OUT!',k:'bad',life:1.4}}if(e.t==='cup')Snd.cup()}
  if(!this.gasped&&R.minD<1.6&&dH<6&&b.z<1&&R.res!=='holed'){this.gasped=true;Snd.gasp()}
  Snd.bed(clamp(.03+(dH<25?.09*(1-dH/25):0)*(1+this.press),0,.16),.3);
  if(this.pi>=n-1)this.finish()},
 finish(){const R=this.res,w=this.w,pin=w.pin;let x=R.x,y=R.y,m=R.m,pen=0,holed=R.res==='holed',txt,k='mid';Snd.bed(.0,.6);this.gasped=false;
  if(R.res==='water'){pen=1;[x,y]=R.dry;const b=[R.sx,R.sy];for(let i=0;i<60;i++){m=w.mat(x,y);if(m!==M.WATER&&m!==M.SAND&&!w.oob(x,y))break;const d=hyp(b[0]-x,b[1]-y)||1;x+=(b[0]-x)/d*2;y+=(b[1]-y)/d*2}m=w.mat(x,y);txt='SPLASH! +1';k='bad'}
  else if(R.res==='ob'){pen=1;x=this.o.x;y=this.o.y;m=this.lie;txt='OUT OF BOUNDS! +1';k='bad';Snd.aww()}
  const d=hyp(x-pin.x,y-pin.y),st=hyp(x-this.o.x,y-this.o.y);
  if(holed){txt=this.o.x===0&&this.o.y===0&&!this.putt?'HOLE IN ONE!!!':this.putt?'DRAINED IT!':'HOLED OUT!';k='good';Snd.cheer(this.putt?1+this.press*.6:2);if(!this.putt)Snd.fan(true);this.burst(pin.x,pin.y,['#f7c948','#e4573d','#4aa3df','#ffffff','#7bc65a'],60,8)}
  else if(!pen){if(this.putt){const ft=d*3;txt=ft<3?'TAP-IN LEFT':Math.round(ft)+' FT LEFT';if(d>.8||R.lip)Snd.aww();else Snd.clap(12,.1)}
   else if(m===M.GREEN){const ft=Math.round(d*3);txt=ft<=6?'STIFF! '+ft+' FT':'ON THE GREEN - '+ft+' FT';k='good';if(ft<=12)Snd.cheer(1);else Snd.clap(ft<30?34:18)}
   else{txt=LIE[m].n+(this.goal&&this.goal.pin?' - '+Math.round(d)+' YDS OUT':' - '+Math.round(st)+' YDS');k=m===M.FAIR||m===M.FRINGE?'good':'mid';if(m===M.FAIR&&st>220)Snd.clap(24);else if(m===M.SAND)Snd.aww()}}
  this.msg={t:txt,k,life:9};this.out={x,y,m,pen,holed,d:holed?0:d,shot:st,carry:this.carry||0,grade:this.grade,putt:this.putt,dist0:this.dist,club:this.club.id,res:R.res};this.ball={x:R.res==='water'?R.x:x,y:R.res==='water'?R.y:y,z:R.res==='water'?-9:0};this.st='done';this.doneT=holed?2.6:1.7;UI.hud(this)},
 camera(dt){if(this.st==='idle')return;const c=this.v.cam;let T=this.camTo,K=this.camK||5;const b=this.ball;
  if((this.st==='fly'||this.st==='done')&&!this.putt){const R=this.res,D=this.dir2||(this.dir2=0);const dr=Math.atan2(R.x-this.o.x,R.y-this.o.y);const pin=this.w.pin,dp=hyp(b.x-pin.x,b.y-pin.y);const near=dp<34&&b.z<14;const bk=near?clamp(9+dp*.55,9,24):22+b.z*.55,h=near?clamp(7+dp*.45,7,20)+b.z*.6:13+b.z*.95;
   let yaw=dr;if(near&&dp>1.5&&this.st!=='done')yaw=dr;T={x:b.x-Math.sin(yaw)*bk+(near?(pin.x-b.x)*.35:0),y:b.y-Math.cos(yaw)*bk+(near?(pin.y-b.y)*.35:0),z:h,yaw,p:near?.56:.5,f:300};K=this.flyT<.45?1.4:near?3:4.2}
  else if((this.st==='fly'||this.st==='done')&&this.putt){const pin=this.w.pin,k=clamp(1-hyp(b.x-pin.x,b.y-pin.y)/Math.max(this.dist,1),0,1)*.55;const B=this.puttCam();T={...B,x:lerp(B.x,b.x-Math.sin(B.yaw)*3.6,k),y:lerp(B.y,b.y-Math.cos(B.yaw)*3.6,k),z:lerp(B.z,3.1,k)};K=3}
  if(!T)return;const q=1-Math.exp(-K*dt);for(const n of['x','y','z','p'])c[n]=lerp(c[n],T[n],q);let dy=T.yaw-c.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;c.yaw+=dy*q},
 // ----- drawing -----
 render(){const v=this.v,w=this.w,c=v.ctx,b=this.ball;const cam=v.cam,sv={x:cam.x,y:cam.y};if(this.shake>0){cam.x+=rnd(-.02,.02)*this.shake;cam.y+=rnd(-.02,.02)*this.shake}
  v.ground(w);const pin=w.pin,ex=[];const swinging=/aim|power|acc|pstroke|hit/.test(this.st)||(this.st==='fly'&&this.flyT<2)||this.st==='intro';const bp=v.proj(b.x,b.y,0),pp=v.proj(pin.x,pin.y,0);
  if(this.putt&&/paim|pstroke|intro/.test(this.st))this.slopeDots(c);
  if(pp){const r=Math.max(1.6,pp.s*.13);const cv=c;cv.fillStyle='#0d1f14';this.oval(c,pp.x,pp.y,r,Math.max(1,r*.55));
   ex.push({z:pp.z,draw:c=>{const h=Math.max(13,Math.min(pp.s*2.6,this.putt?44:90)),x=Math.round(pp.x),y=Math.round(pp.y);c.fillStyle='#f6f1e4';c.fillRect(x,y-h,pp.s>9?2:1,h);const fw=Math.max(6,h*.36),fh=Math.max(4,h*.24),wd=Math.sin(this.wind.a-cam.yaw)>=0?1:-1;for(let i=0;i<fw;i++){const o=Math.round(Math.sin(this.t*7-i*.6)*Math.min(1.5,i*.2)),hh=Math.max(1,Math.round(fh*(1-i/fw*.55)));c.fillStyle=i%5<3?'#e4573d':'#c9432c';c.fillRect(x+(wd>0?i+(pp.s>9?2:1):-i-1),Math.round(y-h+o),1,hh)}}})}
  const gp=v.proj(this.o.x,this.o.y,0);
  if(gp&&swinging&&gp.z>1)ex.push({z:gp.z-.01,draw:c=>{const h=Math.round(clamp(gp.s*(this.putt?1.9:2.9),26,this.putt?58:64));const wood=this.club.kind==='wood';const g=this.golf,pose={b:g.b,f:g.f,top:g.top,down:g.down,putt:this.putt,wood};const pw=Math.ceil(h*2.5),ph=Math.ceil(h*2.1);if(!this._px||this._px.w!==pw||this._px.h!==ph){this._px=new Px(pw,ph);this._cc=document.createElement('canvas');this._cc.width=pw;this._cc.height=ph;this._ci=this._cc.getContext('2d').createImageData(pw,ph)}const P=this._px;P.d.fill(0);const tp=Golfer.swing(P,h*1.15,h*1.9,h,this.look,pose);P.outline();new Uint32Array(this._ci.data.buffer).set(P.d);this._cc.getContext('2d').putImageData(this._ci,0,0);
    const cl=this.putt?.51:.52;const x=Math.round(gp.x-h*(cl)),y=Math.round(gp.y+h*.02);c.fillStyle='rgba(8,24,16,.38)';this.oval(c,x+h*.12,y,h*.34,Math.max(2,h*.07));const X=Math.round(x-h*1.15),Y=Math.round(y-h*1.9);const fast=!this.putt&&(this.st==='acc'&&g.b<g.top*.8||this.st==='hit'||this.st==='fly'&&g.f<.75);if(fast){this.tips.push([X+tp[0],Y+tp[1]]);if(this.tips.length>7)this.tips.shift()}else if(this.tips.length)this.tips.shift();for(let i=1;i<this.tips.length;i++){const a=this.tips[i-1],q=this.tips[i],n=Math.ceil(hyp(q[0]-a[0],q[1]-a[1])/1.5)+1;c.fillStyle=`rgba(255,255,255,${.12+.5*i/this.tips.length})`;for(let k=0;k<n;k++)c.fillRect(Math.round(lerp(a[0],q[0],k/n)),Math.round(lerp(a[1],q[1],k/n)),i>4?2:1,i>4?2:1)}c.drawImage(this._cc,X,Y)}});
  // ball + shadow
  if(b.z>-1){const p=v.proj(b.x,b.y,b.z);if(p&&bp)ex.push({z:p.z-.02,draw:c=>{const r=clamp(p.s*.075,1.1,3.2);if(!(this.st==='done'&&this.out&&this.out.holed)){c.fillStyle='rgba(6,20,12,.45)';this.oval(c,bp.x+r*.5+b.z*bp.s*.12,bp.y+r*.35,r*1.1,Math.max(1,r*.6));
     for(let i=0;i<this.trail.length;i++){if(this.putt&&i%3)continue;const t=this.trail[i],q=v.proj(t[0],t[1],t[2]);if(!q)continue;c.fillStyle=`rgba(255,255,255,${i/this.trail.length*(this.putt?.35:.6)})`;const s=i>this.trail.length*.6?2:1;c.fillRect(Math.round(q.x-s/2),Math.round(q.y-s/2-r*.5),s,s)}
     c.fillStyle='#18241c';this.oval(c,p.x,p.y-r*.7,r+1,r+1);c.fillStyle='#ffffff';this.oval(c,p.x,p.y-r*.7,r,r)}}})}
  v.sprites(w,ex,bp?bp.z:0,/aim|power|acc|pstroke|hit|intro/.test(this.st));
  for(const p of this.parts){const q=v.proj(p.x,p.y,p.z);if(q){c.fillStyle=p.c;const s=q.s>10?2:1;c.fillRect(Math.round(q.x),Math.round(q.y),s,s)}}
  if(this.st==='aim'||this.st==='power'||this.st==='acc')this.aimLine(c);
  if(this.st==='paim'||this.st==='pstroke')this.puttLine(c);
  if(this.press>.4&&swinging&&this.st!=='intro')this.vignette(c);
  if(this.st==='power'||this.st==='acc'||this.st==='aim'||(this.st==='fly'&&this.flyT<.7&&!this.putt))this.meter(c);
  if(this.st==='paim'||this.st==='pstroke'||(this.st==='fly'&&this.putt&&this.flyT<.9))this.pmeter(c);
  cam.x=sv.x;cam.y=sv.y},
 oval(c,x,y,rx,ry){x=Math.round(x);y=Math.round(y);const R=Math.max(1,Math.round(ry));for(let j=-R;j<=R;j++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(j*j)/((R+.35)*(R+.35)))));if(w>0||R===1)c.fillRect(x-w,y+j,w*2+1,1)}},
 aimLine(c){const v=this.v,b=this.ball,wb=this.wobble();const D=hyp(this.aim.x-b.x,this.aim.y-b.y),dir=Math.atan2(this.aim.x-b.x,this.aim.y-b.y)+wb,ax=b.x+Math.sin(dir)*D,ay=b.y+Math.cos(dir)*D,ap=this.club.apex*Math.pow(clamp(D/this.maxOf(this.club),.35,1),.75);
  const n=Math.round(clamp(D/7,8,34)),off=(this.t*1.6)%1;for(let i=0;i<n;i++){const u=(i+off)/n,z=4*ap*.8*u*(1-u),q=v.proj(lerp(b.x,ax,u),lerp(b.y,ay,u),z);if(q){c.fillStyle='rgba(20,30,24,.5)';c.fillRect(Math.round(q.x),Math.round(q.y)+1,2,2);c.fillStyle='#fff6c9';c.fillRect(Math.round(q.x),Math.round(q.y),2,2)}}
  const k=v.proj(this.cad.x,this.cad.y);if(k&&this.st==='aim'){c.fillStyle='#17241c';c.fillRect(Math.round(k.x)-3,Math.round(k.y)-1,7,3);c.fillRect(Math.round(k.x)-1,Math.round(k.y)-3,3,7);c.fillStyle='#4aa3df';c.fillRect(Math.round(k.x)-2,Math.round(k.y),5,1);c.fillRect(Math.round(k.x),Math.round(k.y)-2,1,5)}
  const m=v.proj(ax,ay);if(m){const r=9+Math.sin(this.t*5)*1.2;for(const[col,o]of[['#17241c',1],['#f7c948',0]]){c.fillStyle=col;for(let a=0;a<44;a++){const t=a/44*6.283;if((a+Math.floor(this.t*8))%11<3)continue;c.fillRect(Math.round(m.x+Math.cos(t)*r),Math.round(m.y+Math.sin(t)*r*.5)+o,2,1)}c.fillRect(Math.round(m.x)-1,Math.round(m.y)-1+o,3,2)}}},
 puttLine(c){const v=this.v,b=this.ball,d=this.dir+this.sway(),len=this.dist;const t=v.proj(b.x+Math.sin(d)*len,b.y+Math.cos(d)*len);
  const pw=this.st==='pstroke'?this.ppos(performance.now())*this.pmax:this.dist+.35;const f=this.simPuttFree(b.x,b.y,d,Math.max(.4,pw)).P;const show=clamp(.26+this.eff.put*.0052+(this.gear.putter||0)*.045,.26,.96)*len;let last=-1;for(let i=0;i<f.length;i+=3){const s=hyp(f[i]-b.x,f[i+1]-b.y);if(s>show)break;const k=Math.floor(s*(len<5?5:2.4));if(k===last)continue;last=k;const q=v.proj(f[i],f[i+1]);if(q){c.fillStyle='rgba(16,40,24,.55)';c.fillRect(Math.round(q.x)-1,Math.round(q.y),3,2);c.fillStyle=s>show*.8?'#d9e8c0':'#ffffff';c.fillRect(Math.round(q.x)-1,Math.round(q.y)-1,2,2)}}
  const cd=v.proj(b.x+Math.sin(this.cad.dir)*len,b.y+Math.cos(this.cad.dir)*len);if(cd){c.fillStyle='#17241c';c.fillRect(Math.round(cd.x)-3,Math.round(cd.y)-1,7,3);c.fillRect(Math.round(cd.x)-1,Math.round(cd.y)-3,3,7);c.fillStyle='#4aa3df';c.fillRect(Math.round(cd.x)-2,Math.round(cd.y),5,1);c.fillRect(Math.round(cd.x),Math.round(cd.y)-2,1,5)}
  if(t){for(const[col,o]of[['#17241c',1],['#f7c948',0]]){c.fillStyle=col;const x=Math.round(t.x),y=Math.round(t.y)+o;c.fillRect(x-6,y,4,1);c.fillRect(x+3,y,4,1);c.fillRect(x,y-4,1,3);c.fillRect(x,y+2,1,3)}}},
 slopeDots(c){const w=this.w,v=this.v,b=this.ball,p=w.pin,cx=(b.x+p.x)/2,cy=(b.y+p.y)/2,R=this.dist*.62+3,st=clamp(R/8,.6,2);const y0=this.baseDir,s=Math.sin(y0),k=Math.cos(y0);for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const f=i*st,r=j*st;if(Math.abs(f)>R||Math.abs(r)>Math.min(R,9))continue;const x=cx+s*f+k*r,y=cy+k*f-s*r;if(w.gd(x,y)>-.2)continue;const g=w.grad(x,y),m=hyp(g[0],g[1]);const ph=((this.t*(.35+m*22)+hash2(i,j))%1);const l=st*.85;const q=v.proj(x-g[0]/(m||1)*l*(ph-.5),y-g[1]/(m||1)*l*(ph-.5));if(q){c.fillStyle=m<.008?'#e2f7d4':m<.018?'#f7e37a':m<.03?'#f2a23c':'#e8502f';const z=q.s>13?2:1;c.globalAlpha=ph<.15?ph/.15:ph>.85?(1-ph)/.15:1;c.fillRect(Math.round(q.x),Math.round(q.y),z,z);if(m>.006){const q2=v.proj(x-g[0]/m*l*(ph-.68),y-g[1]/m*l*(ph-.68));if(q2)c.fillRect(Math.round(q2.x),Math.round(q2.y),1,1)}c.globalAlpha=1}}},
 vignette(c){const W=this.v.W,H=this.v.H,a=(this.press-.4)*.75*(1+.25*Math.sin(this.t*5));if(!this.vg||this.vg.w!==W){const p=new Px(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.max(Math.abs(x/W-.5),Math.abs(y/H-.5))*2,q=(d-.84)/.16;if(q>0&&((x*2+y*3)%5)/5<q)p.set(x,y,abgr('#12080c'))}this.vg={w:W,c:p.canvas()}}c.globalAlpha=clamp(a,0,.6);c.drawImage(this.vg.c,0,0);c.globalAlpha=1},
 meter(c){const W=this.v.W,H=this.v.H,bw=Math.round(Math.min(224,W*.43)),x0=Math.round(W/2-bw/2),y=H-27,h=15,X=p=>x0+(p+.23)/(1.33)*bw;const now=performance.now();const pos=this.st==='aim'?0:this.st==='fly'?this.e:this.mpos(now);
  c.fillStyle='#17131c';c.fillRect(x0-4,y-4,bw+8,h+8);c.fillStyle='#f3e6c0';c.fillRect(x0-3,y-3,bw+6,h+6);c.fillStyle='#17131c';c.fillRect(x0-1,y-1,bw+2,h+2);
  for(let i=0;i<bw;i++){const p=(i/bw)*1.33-.23;let col=p<0?'#3b2a35':p<.5?'#2f7a45':p<.8?'#6fae3e':p<1?'#e0a92e':'#d8452e';const hh=p<0?h:Math.round(5+(h-5)*clamp(p,0,1));c.fillStyle='#2b2430';c.fillRect(x0+i,y,1,h);c.fillStyle=col;c.fillRect(x0+i,y+h-hh,1,hh);if(i%2===0&&p>0){c.fillStyle='rgba(255,255,255,.10)';c.fillRect(x0+i,y+h-hh,1,hh)}}
  const z=this.pwZone();c.fillStyle='#8c6b78';c.fillRect(X(-z*2.5),y,X(z*2.5)-X(-z*2.5),h);c.fillStyle='#ffffff';c.fillRect(X(-z),y,X(z)-X(-z),h);c.fillStyle='#f7c948';c.fillRect(X(-z*.45),y,Math.max(2,X(z*.45)-X(-z*.45)),h);
  c.fillStyle='rgba(255,255,255,.55)';for(const q of[.25,.5,.75,1])c.fillRect(Math.round(X(q)),y,1,h);
  // target flag: the power that carries to the aimpoint
  const need=hyp(this.aim.x-this.ball.x,this.aim.y-this.ball.y)/this.maxOf(this.club),fx=Math.round(X(clamp(need,0,1.1)));c.fillStyle='#17131c';c.fillRect(fx-1,y-10,3,h+10);c.fillRect(fx-1,y-11,9,7);c.fillStyle='#ffffff';c.fillRect(fx,y-9,1,h+9);c.fillStyle='#e4573d';c.fillRect(fx+1,y-10,6,5);
  if(this.st==='acc'||this.st==='fly'){const q=Math.round(X(this.pw));c.fillStyle=this.flash>0?'#fff':'#4aa3df';c.fillRect(q-1,y-3,3,h+6)}
  if(this.st!=='aim'){const q=Math.round(X(pos));if(this.st==='power'||this.st==='acc'){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(q-3,y,7,h)}c.fillStyle='#17131c';c.fillRect(q-2,y-6,5,h+12);c.fillStyle='#ffffff';c.fillRect(q-1,y-5,3,h+10)}},
 pwZone(){if(this.st==='aim'||this.st==='power'){const s=this.pw;this.pw=0;const z=this.zone();this.pw=s;return z}return this.zone()},
 pmeter(c){const W=this.v.W,H=this.v.H,bw=Math.round(Math.min(224,W*.43)),x0=Math.round(W/2-bw/2),y=H-24,h=12,X=p=>x0+p*bw;c.fillStyle='#17131c';c.fillRect(x0-4,y-4,bw+8,h+8);c.fillStyle='#f3e6c0';c.fillRect(x0-3,y-3,bw+6,h+6);c.fillStyle='#2b2430';c.fillRect(x0-1,y-1,bw+2,h+2);
  const pos=this.st==='paim'?0:this.st==='fly'?this.pw:this.ppos(performance.now());for(let i=0;i<bw*pos;i+=1){const p=i/bw;c.fillStyle=i%4===3?'#1f6192':p<this.dist/this.pmax?'#4aa3df':'#e0a92e';c.fillRect(x0+i,y,1,h)}
  const mk=(p,col,lab)=>{const q=Math.round(X(clamp(p,0,1)));c.fillStyle='#17131c';c.fillRect(q-1,y-9,3,h+10);c.fillStyle=col;c.fillRect(q,y-8,1,h+8);c.fillRect(q+1,y-8,4,4)};
  mk(this.cad.D/this.pmax,'#4aa3df');mk(this.dist/this.pmax,'#e4573d');const q=Math.round(X(pos));c.fillStyle='#17131c';c.fillRect(q-2,y-5,5,h+10);c.fillStyle='#fff';c.fillRect(q-1,y-4,3,h+8)},
 advice(){const o=this;if(this.putt){const d=this.cad.dir-this.baseDir,cups=Math.abs(Math.tan(d)*this.dist)/.12,ft=Math.round(this.cad.D*3),real=this.dist*3,side=d>0?'right':'left';const br=cups<.5?'Dead straight.':cups<1.2?`Just ${side} edge.`:cups<8?`${Math.round(cups)} cups ${side}.`:`${(Math.abs(Math.tan(d)*this.dist)*3).toFixed(0)} feet out ${side}!`;return`${br} ${ft>real*1.12?'Uphill':ft<real*.92?'Downhill':'Flat'}, hit it like ${Math.max(1,ft)} ft.`}
  const b=this.ball,g=this.goal,dir=Math.atan2(g.x-b.x,g.y-b.y),dx=this.cad.x-g.x,dy=this.cad.y-g.y,r=dx*Math.cos(dir)-dy*Math.sin(dir),f=dx*Math.sin(dir)+dy*Math.cos(dir),D=hyp(g.x-b.x,g.y-b.y);const side=Math.abs(r)<2?'Right at it.':`Aim ${Math.round(Math.abs(r))} ${r>0?'right':'left'}.`;return`${side} Land it ${Math.round(D+f)}.`},
};
World.prototype.mat2=function(x,y){ // cached lookup for rolling
 const kx=Math.round(x*5),ky=Math.round(y*5);if(kx===this._kx&&ky===this._ky)return this._km;this._kx=kx;this._ky=ky;return this._km=this.mat(x,y)};
