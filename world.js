// Hole builder + perspective ground renderer (angled view over a painted ground map)
'use strict';
const M={DEEP:0,ROUGH:1,FAIR:2,FRINGE:3,GREEN:4,SAND:5,WATER:6,TEE:7,PATH:8,STRAW:9,DESERT:10,ROCK:11};
const LIE={0:{n:'DEEP ROUGH',k:.74,z:.72,roll:20,b:.12},1:{n:'ROUGH',k:.89,z:.86,roll:13,b:.2},2:{n:'FAIRWAY',k:1,z:1,roll:5.2,b:.36},3:{n:'FRINGE',k:1,z:1,roll:3.2,b:.3},4:{n:'GREEN',k:1,z:1,roll:1.35,b:.28},5:{n:'BUNKER',k:.82,z:.8,roll:60,b:0},6:{n:'WATER',k:1,z:1,roll:99,b:0},7:{n:'TEE',k:1,z:1.06,roll:5,b:.36},8:{n:'PATH',k:.95,z:.85,roll:2.6,b:.62},9:{n:'PINE STRAW',k:.9,z:.84,roll:7,b:.25},10:{n:'WASTE',k:.86,z:.8,roll:11,b:.2},11:{n:'ROCKS',k:.7,z:.65,roll:9,b:.55}};
const TPY=3, X0=-150, X1=150, Y0=-50;
function sdEll(x,y,e){let dx=x-e[0],dy=y-e[1];const r=typeof e[4]==='number'?e[4]:0;if(r){const c=Math.cos(r),s=Math.sin(r),t=dx*c+dy*s;dy=-dx*s+dy*c;dx=t}
  const u=dx/e[2],v=dy/e[3],k0=hyp(u,v);if(k0<.02)return-Math.min(e[2],e[3]);return k0*(k0-1)/hyp(u/e[2],v/e[3])}
function sdChain(x,y,p,w){let best=1e9;for(let i=0;i<p.length;i++){const a=p[i],b=p[Math.min(i+1,p.length-1)],bx=b[0]-a[0],by=b[1]-a[1],l=bx*bx+by*by;const t=l?clamp(((x-a[0])*bx+(y-a[1])*by)/l,0,1):0;
  const d=hyp(x-a[0]-bx*t,y-a[1]-by*t)-(w||lerp(a[2],b[2],t));if(d<best)best=d;if(p.length>1&&i===p.length-2)break}return best}
function sdPoly(x,y,p){let d=1e18,ins=false;const n=p.length;for(let i=0,j=n-1;i<n;j=i++){const ax=p[i][0],ay=p[i][1],bx=p[j][0],by=p[j][1],ex=bx-ax,ey=by-ay,wx=x-ax,wy=y-ay,t=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey||1),0,1),qx=wx-ex*t,qy=wy-ey*t,q=qx*qx+qy*qy;if(q<d)d=q;
  if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)ins=!ins}d=Math.sqrt(d);return ins?-d:d}
const pairs=(a,s)=>{const r=[];for(let i=s;i<a.length;i+=2)r.push([a[i],a[i+1]]);return r};
const bbox=(p,pad)=>[Math.min(...p.map(q=>q[0]))-pad,Math.min(...p.map(q=>q[1]))-pad,Math.max(...p.map(q=>q[0]))+pad,Math.max(...p.map(q=>q[1]))+pad];

class World{
  constructor(ck,hi,opt={}){
    const C=COURSES[ck],H=C.holes[hi];this.C=C;this.H=H;this.ck=ck;const th=this.th=THEMES[C.theme];this.themeN=C.theme;const rs=this.rs=seeded(strSeed(ck+H.n));
    this.len=H.len;this.Y1=H.len+118;this.firm=th.firm||1;
    this.greens=Array.isArray(H.g[0])?H.g:[H.g];this.gc=[this.greens.reduce((s,g)=>s+g[0],0)/this.greens.length,this.greens.reduce((s,g)=>s+g[1],0)/this.greens.length];
    this.bk=H.b.map(b=>({e:b,pew:b[4]==='pew',in:this.gd(b[0],b[1])<-3}));
    this.wt=(H.w||[]).map(w=>{const k=w[0];if(k==='e')return{t:'e',e:w.slice(1),bb:[w[1]-w[3]-9,w[2]-w[4]-9,w[1]+w[3]+9,w[2]+w[4]+9]};if(k==='c'){const p=pairs(w,2);return{t:'c',w:w[1],p,bb:bbox(p,w[1]+9)}}const p=pairs(w,1);return{t:'p',sea:k==='P',p,bb:bbox(p,9)}});
    this.sea=this.wt.some(w=>w.sea);
    for(let i=0;i<(H.nb||0);i++){for(let k=0;k<30;k++){const x=rs()*120-60,y=30+rs()*(H.len-20),e=[x,y,2.5+rs()*4,2+rs()*5];this.ev(x,y);if(this.m!==M.WATER&&this.fdist>7&&this.gd(x,y)>9&&hyp(x,y)>25&&this.wd>7){this.bk.push({e});break}}}
    this.road=H.road?{w:H.road[0],p:pairs(H.road,1)}:null;this.walk=H.path?{w:H.path[0],p:pairs(H.path,1)}:null;
    this.sl=(opt.slope||1);const sg=H.sl||[1,-1];this.tilt=[sg[0]*.0075,sg[1]*.0075];
    this.bumps=[];for(let i=0;i<3;i++){const g=this.greens[i%this.greens.length];this.bumps.push([g[0]+(rs()-.5)*g[2]*1.4,g[1]+(rs()-.5)*g[3]*1.4,5+rs()*5,(rs()-.5)*.22])}
    if(H.vos)this.bumps.push([-2,345,7,-.75]);
    const gi=opt.gi===undefined?0:opt.gi%this.greens.length,g=this.greens[gi],pr=opt.pin||[.3,.2];const rr=g[4]||0;let px=pr[0]*g[2]*.62,py=pr[1]*g[3]*.6;this.pin={x:g[0]+px*Math.cos(rr)-py*Math.sin(rr),y:g[1]+px*Math.sin(rr)+py*Math.cos(rr)};
    if(this.ev(this.pin.x,this.pin.y)!==M.GREEN)this.pin={x:g[0]+(H.nm==='Doughnut'?7:0),y:g[1]+(H.nm==='Doughnut'?6:0)};
    this.scatter();if(!opt.light)this.paint();
  }
  gd(x,y){let d=1e9;for(const g of this.greens)d=Math.min(d,sdEll(x,y,g));return d}
  // Evaluate ground at a point -> material; side data in this.*
  ev(x,y){const H=this.H,th=this.th;let u=99,m;
    let fd=H.fw.length?sdChain(x,y,H.fw)+(vnoise(x/9,y/9)-.5)*4:99;const g=this.gd(x,y);fd=Math.min(fd,g-7);if(H.par===3)fd=Math.min(fd,Math.max(.6,sdChain(x,y,[[0,0],this.gc],4)));this.fdist=fd;
    if(fd<0)m=M.FAIR;else if(fd<9+vnoise(x/14,y/14)*12)m=M.ROUGH;else m=th.base==='straw'?(vnoise(x/16+9,y/16)>.52?M.STRAW:M.DEEP):th.base==='desert'?M.DESERT:M.DEEP;
    u=Math.min(u,Math.abs(fd));this.d=fd;
    if(this.road){const d=sdChain(x,y,this.road.p,this.road.w);u=Math.min(u,Math.abs(d));if(d<0)m=M.PATH}
    let wd=99,sea=false;for(const w of this.wt){const b=w.bb;if(x<b[0]||y<b[1]||x>b[2]||y>b[3])continue;const n=(vnoise(x/7+3,y/7)-.5);const d=w.t==='e'?sdEll(x,y,w.e)+n*2:w.t==='c'?sdChain(x,y,w.p,w.w)+n*1.6:sdPoly(x,y,w.p)+n*(w.sea?5:2)+(vnoise(x/21+7,y/21)-.5)*(w.sea?5:9);if(d<wd){wd=d;sea=!!w.sea}}
    if(wd<99){if(H.land)for(const l of H.land)wd=Math.max(wd,-sdEll(x,y,l)+(-(vnoise(x/5,y/5)-.5)*1.2));
      const td=sdEll(x,y,[0,-5,9,12]);wd=Math.max(wd,-td);if(g<4)wd=Math.max(wd,Math.min(3,2.2-g*.5));
      if(this.walk){const d=sdChain(x,y,this.walk.p,this.walk.w);wd=Math.max(wd,-d)}}
    this.wd=wd;this.wsea=sea;u=Math.min(u,Math.abs(wd));
    if(wd<0){m=M.WATER;this.d=wd}else if(sea&&wd<4.5&&g>2.5&&hyp(x,y+4)>9)m=M.ROCK;else if(wd<5+vnoise(x/9,y/9)*7&&H.land&&m!==M.FAIR)m=M.ROUGH;
    if(this.walk&&m!==M.WATER){const d=sdChain(x,y,this.walk.p,this.walk.w);u=Math.min(u,Math.abs(d));if(d<0&&g>2)m=M.PATH}
    if(m!==M.WATER){
      if(g<2.6){m=g<0?M.GREEN:M.FRINGE;this.d=g;u=Math.min(u,Math.abs(g),Math.abs(g-2.6))}else u=Math.min(u,Math.abs(g-2.6));
      for(const b of this.bk){const e=b.e;if(Math.abs(x-e[0])>e[2]+4||Math.abs(y-e[1])>e[3]+4)continue;const d=sdEll(x,y,b.pew?[e[0],e[1],e[2],e[3]]:e)+(vnoise(x/3.5+7,y/3.5)-.5)*(Math.min(e[2],e[3])>4?2:.7);u=Math.min(u,Math.abs(d));
        if(d<0&&(b.in||g>.35)){if(b.pew){const s=(y-e[1]+500)%8.2;u=Math.min(u,1);if(s<2.6&&d<-1.5){m=M.ROUGH;continue}}m=M.SAND;this.d=d}}
      const tx=Math.abs(x)-4,ty=Math.abs(y+2)-5,td=Math.max(tx,ty);u=Math.min(u,Math.abs(td));if(td<0)m=M.TEE;
    }
    this.u=u;return this.m=m}
  mat(x,y){return this.ev(this.fx(x),this.fy(y))}
  fx(x){return x<X0?X0+tri(X0-x,16):x>X1?X1-tri(x-X1,16):x} fy(y){return y<Y0?Y0+tri(Y0-y,16):y>this.Y1?this.Y1-tri(y-this.Y1,16):y}
  oob(x,y){return x<X0-12||x>X1+12||y<Y0-20||y>this.Y1+14}
  h(x,y){const c=this.gc;let z=(x-c[0])*this.tilt[0]+(y-c[1])*-this.tilt[1];for(const b of this.bumps){const q=((x-b[0])**2+(y-b[1])**2)/(b[2]*b[2]);if(q<9)z+=b[3]*Math.exp(-q)}return z*this.sl}
  grad(x,y){const e=.2;return[(this.h(x+e,y)-this.h(x-e,y))/(2*e),(this.h(x,y+e)-this.h(x,y-e))/(2*e)]}
  scatter(){const th=this.th,H=this.H,rs=this.rs,sp=this.sprites=[];const add=(t,x,y,k=1)=>{const a=Art.spr[t];sp.push({t,x,y,a,h:a.yd*k,r:a.yd*k*a.w/a.h*.42,solid:!/bush|gorse|scrub|azalea|crowd|wall|bridge|boat|sign/.test(t),hit:!/boat|sign/.test(t)})};
    const n=th.dens*(H.dn||1)*(H.nt?.45:1);
    for(let i=0;i<n;i++){const x=(rs()-.5)*430,y=-40+rs()*(this.Y1+130),t=th.trees[Math.floor(rs()*th.trees.length)],big=/oak|pine|palm|cypress|dead|cactus/.test(t);
      if(Math.abs(x)<(H.nt?34:20)&&y<Math.min(120,H.len*.55))continue;if(big&&H.par===3&&y>0&&y<H.len+8&&sdChain(x,y,[[0,0],this.gc],24)<0)continue;if(H.nt&&Math.abs(x)<62&&y<H.len+45)continue;const m=this.mat(x,y);if(m===M.DEEP||m===M.STRAW||m===M.DESERT||(m===M.ROUGH&&!big&&this.fdist>6)){if(this.wd<(big?4:2)||this.gd(x,y)<(big?16:10))continue;if(big&&this.fdist<11)continue;add(t,x,y,.78+rs()*.42)}}
    for(const e of H.ext||[])for(let i=0;i<e[5];i++){const x=lerp(e[1],e[3],rs()),y=lerp(e[2],e[4],rs());if(this.ev(x,y)!==M.WATER&&this.gd(x,y)>3)add(e[0],x,y,.85+rs()*.3)}
    for(const o of H.obj||[])add(o[0],o[1],o[2]);
    if(this.ck==='black')add('sign',-9,2);
  }
  paint(){const th=this.th;this.pal={};const P=k=>th[k].map(c=>abgr(c));const p={0:P('deep'),1:P('rough'),2:P('fair'),4:P('green'),5:P('sand'),6:P('water').map(c=>((c&0xffffff)|0xfe000000)>>>0),7:[th.fair[2],th.fair[3],th.fair[3],th.fair[1]].map(c=>abgr(c)),8:['#a39c8c','#b0a999','#bcb5a5','#8b8576'].map(c=>abgr(c)),9:['#a8744a','#b48055','#c08c60','#8d5f3a'].map(c=>abgr(c)),10:['#cfa56a','#dab276','#e3be84','#c1965b'].map(c=>abgr(c)),11:['#7a6a55','#8f7e66','#a4937a','#5b4d3d'].map(c=>abgr(c))};
    p[3]=[mix(th.fair[2],th.green[1],.5),mix(th.fair[3],th.green[2],.5),mix(th.fair[2],th.green[2],.3),th.fair[1]].map(c=>abgr(c));this.pal=p;this.foam=abgr('#eaf7f7',254);this.plank=['#6b4a2c','#8a6238','#4d3520'].map(c=>abgr(c));this.lip=abgr(mix(th.sand[3],'#3a2a1a',.35));
    const W=(X1-X0)*TPY,Hh=(this.Y1-Y0)*TPY;const t=this.tex=new Uint32Array(W*Hh);this.tw=W;this.tth=Hh;
    for(let cy=0;cy<this.Y1-Y0;cy++)for(let cx=0;cx<X1-X0;cx++){const wx=X0+cx+.5,wy=Y0+cy+.5;let m=this.ev(wx,wy);const fine=this.u<1.5||(this.wd>-3.5&&this.wd<5.2),hs=vnoise(wx/34+5,wy/34),cl=vnoise(wx/2.7,wy/2.7),d=this.d,wd=this.wd;
      for(let j=0;j<TPY;j++)for(let i=0;i<TPY;i++){const x=X0+cx+(i+.5)/TPY,y=Y0+cy+(j+.5)/TPY;if(fine){m=this.ev(x,y)}else{this.d=d;this.wd=wd}
        t[(cy*TPY+j)*W+cx*TPY+i]=this.color(x,y,m,cx*TPY+i,cy*TPY+j,hs,cl)}}
    // tree shadows
    const sh=(X,Y,rx,ry)=>{for(let j=Math.floor((Y-ry-Y0)*TPY);j<=(Y+ry-Y0)*TPY;j++)for(let i=Math.floor((X-rx-X0)*TPY);i<=(X+rx-X0)*TPY;i++){if(i<0||j<0||i>=W||j>=Hh)continue;const u=(X0+i/TPY-X)/rx,v=(Y0+j/TPY-Y)/ry;if(u*u+v*v<1+((i+j)&1)*.12){const c=t[j*W+i];if(c>>>24===254||c&0x1000000&&0)continue;t[j*W+i]=(((c&255)*.66)|((((c>>8)&255)*.7)<<8)|((((c>>16)&255)*.78)<<16)|0xff000000)>>>0}}};
    for(const s of this.sprites)if(s.t!=='boat')sh(s.x+s.r*.7,s.y-s.r*.12,s.r*1.15,Math.max(1,s.r*.5));
    // mips
    const mip=(src,w,h)=>{const W2=w>>1,H2=h>>1,o=new Uint32Array(W2*H2);for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const a=src[y*2*w+x*2],b=src[y*2*w+x*2+1],c=src[(y*2+1)*w+x*2],d=src[(y*2+1)*w+x*2+1];
      const r=((a&255)+(b&255)+(c&255)+(d&255))>>2,g=((a>>8&255)+(b>>8&255)+(c>>8&255)+(d>>8&255))>>2,l=((a>>16&255)+(b>>16&255)+(c>>16&255)+(d>>16&255))>>2;o[y*W2+x]=((a&0xff000000)|l<<16|g<<8|r)>>>0}return{d:o,w:W2,h:H2}};
    const m1=mip(t,W,Hh),m2=mip(m1.d,m1.w,m1.h);this.mips=[{d:t,w:W,h:Hh,k:TPY},{...m1,k:TPY/2},{...m2,k:TPY/4}];
    this.patches=[];const g=this.greens,bx0=Math.min(...g.map(q=>q[0]-Math.max(q[2],q[3])))-9,bx1=Math.max(...g.map(q=>q[0]+Math.max(q[2],q[3])))+9,by0=Math.min(...g.map(q=>q[1]-Math.max(q[2],q[3])))-9,by1=Math.max(...g.map(q=>q[1]+Math.max(q[2],q[3])))+9;this.addPatch(bx0,by0,bx1,by1);
  }
  color(x,y,m,ix,iy,hs,cl){const n=hash2(ix,iy),p=this.pal[m],dz=(ix+iy)&1;
    switch(m){
      case M.DEEP:return p[cl+n*.45>.95?2:cl+n*.4<.38?3:n>.55?1:0];
      case M.ROUGH:return p[cl+n*.4>.95?2:cl+n*.4<.34?3:hs+dz*.12>.6?1:0];
      case M.FAIR:{let s=((Math.floor(y/8)+((this.themeN==='lush'||this.themeN==='marsh')?Math.floor((x+400)/8):0))&1);if(this.themeN==='links')s=hs>.5?1:0;if(this.fdist>-1.2)return p[0];let k=1+s;if(hs+dz*.1>.72)k++;else if(hs+dz*.1<.24)k--;return p[n>.965?Math.max(0,k-1):k]}
      case M.FRINGE:return p[n>.8?1:n<.12?2:0];
      case M.GREEN:{const g=this.grad(x,y),l=clamp(2+(-g[0]*15+g[1]*18)+(((Math.floor((x+300)/1.7)+Math.floor(y/1.7))&1)?.22:-.22)+(dz?.2:-.2),0,4);return this.d>-.45?p[0]:p[Math.round(l)]}
      case M.SAND:{const d=this.d;const s=this.m;if(d>-1.5){const up=this.ev(x,y+1.1);if(up!==M.SAND){this.m=s;return n>.25?this.lip:p[3]}const dn=this.ev(x,y-.8);if(dn!==M.SAND)return p[1]}return p[n>.93?2:n<.12?1:((iy+Math.round(Math.sin(x*1.3)*1.5))%5===0?2:0)]}
      case M.WATER:{const w=this.wd;if(this.wsea){if(w>-1.4-hs*1.6)return this.foam;if(w>-3.4&&n>.55)return this.foam;return p[w>-9-cl*4?2:w>-24-cl*8?1:0]}if(w>-.9)return this.th.plank?this.plank[ix%4===0?2:n>.6?1:0]:((p[0]&0xffffff)|0xff000000)>>>0;return p[w>-4+cl*3?1:n>.9?1:0]}
      case M.TEE:return p[((Math.floor(y/2))&1)?0:1];
      case M.ROCK:{const w=this.wd;return p[w<1.4?3:cl+n*.4>.9?2:cl+n*.4<.45?3:n>.5?1:0]}
      default:if(m===M.PATH&&this.walk)return this.plank[Math.floor(y*1.5)%2?0:1];return p[cl+n*.4>.95?2:cl+n*.4<.36?3:n>.5?1:0]}
  }
  addPatch(x0,y0,x1,y1,k=9){const w=Math.round((x1-x0)*k),h=Math.round((y1-y0)*k),d=new Uint32Array(w*h),T=this.mips[0];const ox=Math.round(x0*k),oy=Math.round(y0*k);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+(i+.5)/k,y=y0+(j+.5)/k;const m=this.mat(x,y);let c=this.color(x,y,m,ox+i,oy+j,vnoise(x/34+5,y/34),vnoise(x*1.1,y*1.1));
      // carry over painted shadows
      d[j*w+i]=c}
    this.shadePatch(d,w,h,x0,y0,k);this.patches.push({x0,y0,x1,y1,k,w,h,d})}
  shadePatch(d,w,h,x0,y0,k){for(const s of this.sprites){if(s.t==='boat')continue;const X=s.x+s.r*.7,Y=s.y-s.r*.12,rx=s.r*1.15,ry=Math.max(1,s.r*.5);if(X+rx<x0||Y+ry<y0||X-rx>x0+w/k||Y-ry>y0+h/k)continue;
    for(let j=Math.max(0,Math.floor((Y-ry-y0)*k));j<Math.min(h,(Y+ry-y0)*k);j++)for(let i=Math.max(0,Math.floor((X-rx-x0)*k));i<Math.min(w,(X+rx-x0)*k);i++){const u=(x0+i/k-X)/rx,v=(y0+j/k-Y)/ry;if(u*u+v*v<1){const c=d[j*w+i];if(c>>>24===254)continue;d[j*w+i]=(((c&255)*.66)|((((c>>8)&255)*.7)<<8)|((((c>>16)&255)*.78)<<16)|0xff000000)>>>0}}}}
  focus(x,y,r=17){this.patches.length=1;if(this.gd(x,y)>4)this.addPatch(x-r,y-8,x+r,y+r+4,8)}
}
function tri(d,p){d%=2*p;return d>p?2*p-d:d}
const WAVE=new Uint8Array(4096);for(let i=0;i<4096;i++){const x=i&63,y=i>>6;WAVE[i]=vnoise(x/5,y/1.4+40)>.8&&hash2(x>>1,y)>.4?1:0}

class View{
  constructor(cv){this.cv=cv;this.ctx=cv.getContext('2d',{alpha:false});this.cam={x:0,y:0,z:20,yaw:0,p:.5,f:300};this.t=0}
  size(w,h){this.W=w;this.H=h;this.cv.width=w;this.cv.height=h;this.im=this.ctx.createImageData(w,h);this.buf=new Uint32Array(this.im.data.buffer);this.ctx.imageSmoothingEnabled=false}
  proj(x,y,z=0){const c=this.cam,dx=x-c.x,dy=y-c.y,dz=z-c.z,sy=Math.sin(c.yaw),cy=Math.cos(c.yaw),fw=dx*sy+dy*cy,rt=dx*cy-dy*sy,cp=Math.cos(c.p),sp=Math.sin(c.p),zc=fw*cp-dz*sp;if(zc<.5)return null;return{x:this.W/2+c.f*rt/zc,y:this.H*.5-c.f*(fw*sp+dz*cp)/zc,s:c.f/zc,z:zc}}
  unproj(sx,sy){const c=this.cam,v=(this.H*.5-sy)/c.f,cp=Math.cos(c.p),sp=Math.sin(c.p),dn=sp-v*cp;if(dn<.01)return null;const t=c.z/dn,fw=t*(cp+v*sp),rt=(sx-this.W/2)/c.f*t,s=Math.sin(c.yaw),k=Math.cos(c.yaw);return{x:c.x+fw*s+rt*k,y:c.y+fw*k-rt*s}}
  ground(w){const{W,H,buf,cam:c}=this,cp=Math.cos(c.p),sp=Math.sin(c.p),s=Math.sin(c.yaw),k=Math.cos(c.yaw),XA=X0,YA=Y0,XB=X1,YB=w.Y1;const tk=Math.floor(this.t*9);
    const s0=w.sky||(w.sky=[abgr(w.th.sky[0]),abgr(mix(w.th.sky[0],w.th.sky[1],.5)),abgr(w.th.sky[1])]);const gl=w.glint||(w.glint=abgr(w.th.water[3]));
    for(let y=0;y<H;y++){const v=(H*.5-y-.5)/c.f,dn=sp-v*cp;let o=y*W;const t=dn>0?c.z/dn:1e9;
      if(t>2600){const q=clamp(1+dn*3.2,0,1);const col=s0[q>.66?2:q>.33?1:0];for(let x=0;x<W;x++)buf[o++]=col;continue}
      const fw=t*(cp+v*sp),st=t/c.f,dx=st*k,dy=-st*s;let wx=c.x+fw*s-dx*(W/2-.5),wy=c.y+fw*k-dy*(W/2-.5);
      const m=w.mips[st<.42?0:st<.95?1:2],D=m.d,mw=m.w,mh=m.h,mk=m.k;const near=st<.26&&w.patches.length;
      for(let x=0;x<W;x++,wx+=dx,wy+=dy){let q=0;
        if(near)for(const p of w.patches)if(wx>p.x0&&wx<p.x1&&wy>p.y0&&wy<p.y1){q=p.d[((wy-p.y0)*p.k|0)*p.w+((wx-p.x0)*p.k|0)];break}
        if(!q){let gx=wx,gy=wy;if(gx<XA||gx>=XB)gx=w.fx(gx);if(gy<YA||gy>=YB)gy=w.fy(gy);let ix=(gx-XA)*mk|0,iy=(gy-YA)*mk|0;if(ix>=mw)ix=mw-1;if(iy>=mh)iy=mh-1;q=D[iy*mw+ix]}
        if(q>>>24===254){if(q!==w.foam&&WAVE[(((wy*2.2+400+tk*.7)&63)<<6)|((wx*2.2+400+tk)&63)])q=gl;else if(q===w.foam&&((tk>>2)+((wx+wy)|0)&3)===0)q=gl;q=(q|0xff000000)>>>0}
        buf[o++]=q}}
    this.ctx.putImageData(this.im,0,0)}
  sprites(w,extra,ballD,midClear){const L=[];const c=this.ctx,W=this.W,H=this.H;for(const s of w.sprites){const p=this.proj(s.x,s.y);if(!p||p.z<5)continue;const h=s.h*p.s,wd=h*s.a.w/s.a.h;if(p.x+wd/2<0||p.x-wd/2>W||p.y<0||p.y-h>H||h<1.5)continue;if(midClear&&p.z<ballD+3&&Math.abs(p.x-W/2)<wd/2+90&&p.y-h<H*.95)continue;L.push([p.z,s,p,h,wd])}
    for(const e of extra)L.push([e.z,null,e]);L.sort((a,b)=>b[0]-a[0]);
    for(const[,s,p,h,wd]of L){if(s)c.drawImage(s.a.c,Math.round(p.x-wd/2),Math.round(p.y-h),Math.max(1,Math.round(wd)),Math.max(1,Math.round(h)));else p.draw(c)}}
}
