// All original pixel art, generated in code.
'use strict';
class Px{
  constructor(w,h){this.w=w;this.h=h;this.d=new Uint32Array(w*h)}
  static col(c){return typeof c==='number'?c:(Px.cache[c]||(Px.cache[c]=abgr(c)))}
  set(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<this.w&&y<this.h)this.d[y*this.w+x]=Px.col(c);return this}
  get(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h?this.d[y*this.w+x]:0}
  rect(x,y,w,h,c){c=Px.col(c);for(let j=Math.round(y);j<Math.round(y+h);j++)for(let i=Math.round(x);i<Math.round(x+w);i++)if(i>=0&&j>=0&&i<this.w&&j<this.h)this.d[j*this.w+i]=c;return this}
  ell(cx,cy,rx,ry,c){c=Px.col(c);for(let j=Math.floor(cy-ry);j<=cy+ry;j++)for(let i=Math.floor(cx-rx);i<=cx+rx;i++){const u=(i+.5-cx)/rx,v=(j+.5-cy)/ry;if(u*u+v*v<=1)this.set(i,j,c)}return this}
  line(x0,y0,x1,y1,r,c,r2=r){c=Px.col(c);const n=Math.ceil(hyp(x1-x0,y1-y0)*2)+1;for(let k=0;k<=n;k++){const t=k/n,x=lerp(x0,x1,t),y=lerp(y0,y1,t),q=lerp(r,r2,t);
    if(q<=.6)this.set(Math.floor(x),Math.floor(y),c);else this.ell(x,y,q,q,c)}return this}
  tri(ax,ay,bx,by,cx,cy,c){c=Px.col(c);const x0=Math.floor(Math.min(ax,bx,cx)),x1=Math.ceil(Math.max(ax,bx,cx)),y0=Math.floor(Math.min(ay,by,cy)),y1=Math.ceil(Math.max(ay,by,cy));
    const e=(px,py,qx,qy,x,y)=>(qx-px)*(y-py)-(qy-py)*(x-px);for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const x=i+.5,y=j+.5,a=e(ax,ay,bx,by,x,y),b=e(bx,by,cx,cy,x,y),d=e(cx,cy,ax,ay,x,y);if((a>=0&&b>=0&&d>=0)||(a<=0&&b<=0&&d<=0))this.set(i,j,c)}return this}
  outline(c='#1b1a22'){c=Px.col(c);const s=this.d.slice(),w=this.w,h=this.h,g=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&s[y*w+x];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!s[y*w+x]&&(g(x-1,y)||g(x+1,y)||g(x,y-1)||g(x,y+1)))this.d[y*w+x]=c;return this}
  // shaded leafy blobs
  blob(cx,cy,rx,ry,p,seed=0){for(let j=Math.floor(cy-ry);j<=cy+ry;j++)for(let i=Math.floor(cx-rx);i<=cx+rx;i++){const u=(i+.5-cx)/rx,v=(j+.5-cy)/ry,q=u*u+v*v;const n=hash2(i+seed,j*3+seed);
    if(q<=.8+n*.25){let l=-u*.5-v*.8+(n-.5)*.7;this.set(i,j,p[l>.55?3:l>.1?2:l>-.4?1:0])}}return this}
  canvas(){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const x=c.getContext('2d'),im=x.createImageData(this.w,this.h);new Uint32Array(im.data.buffer).set(this.d);x.putImageData(im,0,0);return c}
}
Px.cache={};
const Art={spr:{}};
(()=>{
 const G=['#173f24','#23602f','#35803a','#59a848'],PN=['#10351f','#1a4d2b','#276836','#43893f'],OL=['#33421d','#4b5d27','#667b33','#8fa248'],TR='#5b3c22',TD='#3d2817';
 const S=(name,w,h,yd,f,ol='#16201a')=>{const p=new Px(w,h);f(p);if(ol)p.outline(ol);Art.spr[name]={c:p.canvas(),w,h,yd}};
 S('oak',34,38,17,p=>{p.rect(15,24,4,13,TR).rect(15,24,1,13,TD);p.blob(17,16,14,11,G,1).blob(10,20,8,7,G,5).blob(25,20,8,7,G,9).blob(17,9,9,7,G,3)});
 S('pine',24,48,24,p=>{p.rect(10,36,3,11,TR).rect(10,36,1,11,TD);for(let k=0;k<5;k++){const y=3+k*7,w=4+k*2.1;for(let j=0;j<11;j++){const hw=w*j/10;for(let i=-hw;i<=hw;i++){const n=hash2(i+k*7+20,j+k*13),e=j>8&&n>.5?0:1;if(e){const l=-i/w*.6-(j-5)/12+(n-.5)*.6;p.set(12+i,y+j,PN[l>.45?3:l>.05?2:l>-.35?1:0])}}}}});
 S('cypress',38,34,15,p=>{p.line(18,33,20,16,2,TR).line(20,20,30,12,1,TR).line(19,22,9,14,1,TR);p.blob(12,11,10,5,PN,2).blob(27,9,10,5,PN,8).blob(20,6,10,4.5,PN,4)});
 S('palm',32,42,17,p=>{for(let i=0;i<26;i++)p.rect(15+Math.sin(i/12)*3,41-i,3,1,i%4?'#8a6a43':'#6b4f30');const cx=18,cy=14;for(const[a,l]of[[-2.9,14],[-2.3,13],[-1.6,11],[-.8,13],[-.2,14],[.35,11],[2.8,11]]){for(let t=0;t<1;t+=.04){const x=cx+Math.cos(a)*l*t,y=cy+Math.sin(a)*l*t+t*t*9;p.rect(x-1,y,3,2,G[t<.3?1:t<.7?2:3])}}p.ell(18,15,2,2,'#7a4a21')});
 S('bush',18,12,4,p=>p.blob(9,7,8,5,G,2).blob(5,8,4,3.5,G,6));
 S('gorse',20,12,3.6,p=>{p.blob(10,7,9,5,OL,2);for(let i=0;i<34;i++){const x=2+hash2(i,3)*16,y=2+hash2(i,8)*8;if(p.get(x,y))p.set(x,y,hash2(i,1)>.4?'#f2cf3c':'#d9a520')}});
 S('scrub',16,10,2.6,p=>p.blob(8,6,7,4,['#4e4a26','#6b6533','#877f42','#aaa05a'],3));
 S('azalea',20,14,4.5,p=>{p.blob(10,8,9,6,G,2);for(let i=0;i<70;i++){const x=1+hash2(i,31)*18,y=2+hash2(i,18)*10;if(p.get(x,y))p.set(x,y,pick0(['#ef5a94','#f78fb7','#d93a78','#ffd0e0'],i))}});
 function pick0(a,i){return a[Math.floor(hash2(i,77)*a.length)]}
 S('cactus',18,30,8,p=>{const c=['#1f5a35','#2f7a45','#4b9a58'];p.rect(7,3,5,26,c[1]).rect(7,3,1,26,c[0]).rect(10,3,1,26,c[2]);p.rect(1,10,3,8,c[1]).rect(1,16,7,3,c[1]).rect(1,10,1,9,c[0]);p.rect(14,7,3,9,c[1]).rect(11,14,6,3,c[1]).rect(16,7,1,8,c[2]);p.set(9,2,'#ef6a94').set(15,6,'#ef6a94')});
 S('dead',26,32,12,p=>{p.line(13,31,13,12,1.5,'#6e5a48').line(13,18,5,8,.9,'#6e5a48').line(13,15,21,6,.9,'#7d6955').line(13,12,12,2,.8,'#7d6955').line(8,12,3,12,.5,'#6e5a48').line(18,10,23,11,.5,'#7d6955')});
 const crowdCols=['#e4573d','#f2c14e','#4aa3df','#f4f1e6','#7bc65a','#b06fd0','#ef8fb0','#355a9c','#2e2e3a'],skins=['#f3c9a0','#d9a273','#a96f46','#6f4529'];
 const person=(p,x,y,i)=>{const s=skins[Math.floor(hash2(i,5)*4)],c=crowdCols[Math.floor(hash2(i,6)*9)];p.rect(x,y+3,4,4,c).rect(x+1,y,2,3,s).rect(x+1,y,2,1,hash2(i,9)>.5?'#2b1c14':c).rect(x,y+7,4,2,'#39435a')};
 S('crowd',40,17,4.6,p=>{for(let r=0;r<2;r++)for(let i=0;i<8;i++)person(p,1+i*4.7+r*1.5,1+r*6-(hash2(i,r)>.6?1:0),i+r*20)});
 S('stand',72,44,17,p=>{p.rect(2,8,68,34,'#5a6472');for(let r=0;r<5;r++){p.rect(3,12+r*6,66,1,'#8894a3');for(let i=0;i<14;i++)if(hash2(i,r+40)>.12)person(p,4+i*4.7,6+r*6-(hash2(i,r+3)>.7?1:0),i+r*31)}p.rect(2,37,68,6,'#1f5b46').rect(2,37,68,1,'#f2d680');for(let i=0;i<5;i++)p.rect(8+i*13,39,7,2,'#cfe3d2');p.rect(2,2,68,3,'#d9dfe6').rect(3,5,1,4,'#8894a3').rect(68,5,1,4,'#8894a3')});
 S('clubhouse',92,52,22,p=>{p.rect(6,24,80,26,'#efe6d0').rect(6,24,80,2,'#c9bd9f');p.tri(2,25,46,6,90,25,'#7c3f35');p.rect(20,10,6,9,'#a46052').rect(66,10,6,9,'#a46052');p.rect(42,2,8,14,'#efe6d0').tri(40,4,46,-3,52,4,'#7c3f35').rect(45,6,2,4,'#34506b');for(let i=0;i<7;i++){if(i===3)continue;p.rect(11+i*11,30,6,8,'#34506b').rect(11+i*11,30,6,1,'#9cc4dd').rect(13.5+i*11,30,1,8,'#efe6d0')}p.rect(42,30,9,20,'#5a3a26').rect(46,30,1,20,'#3d2817');for(let i=0;i<8;i++)p.rect(7+i*11,41,2,9,'#fffaf0');p.rect(6,40,80,1,'#fffaf0').rect(6,49,80,2,'#6a8f4a')});
 S('hotel',84,56,24,p=>{p.rect(4,14,76,40,'#c9a27c').rect(4,14,76,2,'#8d6a4a');for(let r=0;r<4;r++)for(let i=0;i<9;i++)p.rect(8+i*8,18+r*9,4,5,'#3b4c5e').rect(8+i*8,18+r*9,4,1,'#a9c3d2');p.rect(4,8,76,6,'#5f6b76');for(let i=0;i<4;i++)p.rect(10+i*20,2,5,7,'#8d5b45')});
 S('shed',40,24,9,p=>{p.rect(3,10,34,13,'#27543f');for(let i=0;i<8;i++)p.rect(3+i*4.4,10,1,13,'#1c3f2f');p.tri(0,11,20,1,40,11,'#3c4550').rect(15,14,9,9,'#17342a').rect(5,14,6,2,'#e9d58c')});
 S('truck',30,16,6,p=>{p.rect(2,5,16,7,'#b84a35').rect(18,2,9,10,'#cf5c43').rect(20,4,5,3,'#bfe1ea').ell(8,13,2.6,2.6,'#222').ell(22,13,2.6,2.6,'#222').set(8,13,'#aaa').set(22,13,'#aaa')});
 S('tower',34,60,30,p=>{p.line(10,58,13,24,.8,'#77838f').line(24,58,21,24,.8,'#77838f').line(17,58,17,24,.8,'#5b6670').rect(11,38,13,1,'#77838f');p.ell(17,16,12,10,'#c8d4dc').ell(20,18,9,8,'#a6b6c1').rect(5,15,24,2,'#d3543c').tri(8,9,17,1,26,9,'#8fa0ac')});
 S('windmill',40,50,20,p=>{p.tri(11,49,17,15,29,49,'#eee4cb').tri(17,15,23,15,29,49,'#d8cbab').tri(14,17,20,8,26,17,'#a5402f').rect(17,38,6,11,'#5a3a26');for(let k=0;k<4;k++){const a=k*Math.PI/2+.5;p.line(20,18,20+Math.cos(a)*17,18+Math.sin(a)*17,1.3,'#f8f3e4');p.line(20,18,20+Math.cos(a)*17,18+Math.sin(a)*17,.5,'#8d6a4a')}p.ell(20,18,2,2,'#5a3a26')});
 S('lighthouse',30,72,32,p=>{for(let y=18;y<66;y++){const w=lerp(4.5,8,(y-18)/48);p.rect(15-w,y,w*2,1,Math.floor((y-18)/8)%2?'#f6f1e4':'#c8362f');p.rect(15+w*.4,y,w*.6,1,Math.floor((y-18)/8)%2?'#d5ccb6':'#992720')}p.rect(8,15,14,3,'#2d3340').rect(11,8,8,7,'#ffe58a').rect(14,8,1,7,'#2d3340').tri(9,8,15,1,21,8,'#c8362f').rect(4,64,22,7,'#efe6d0').tri(2,65,15,58,28,65,'#7c3f35')});
 S('bridge',54,16,5,p=>{for(let x=0;x<54;x++){const u=(x-27)/27,y=7-Math.sqrt(Math.max(0,1-u*u))*5;p.rect(x,y,1,4,hash2(x,1)>.5?'#a79c86':'#8d836f').rect(x,y,1,1,'#cfc6b0');if(Math.abs(u)>.55)p.rect(x,y+4,1,10-y,hash2(x>>1,2)>.5?'#8d836f':'#776e5c')}});
 S('boat',34,30,14,p=>{p.tri(17,3,17,20,30,20,'#f7f3e8').tri(15,6,15,20,6,20,'#e4573d').rect(16,2,1,20,'#5a3a26').rect(4,22,26,3,'#f7f3e8').rect(7,25,20,3,'#355a9c')});
 S('wall',30,8,3,p=>{p.rect(0,1,30,7,'#8d8674');for(let i=0;i<24;i++)p.rect(hash2(i,2)*29,1+hash2(i,4)*6,2,1,'#6f6959');p.rect(0,1,30,1,'#b8b09a')});
 S('sign',22,18,5,p=>{p.rect(4,8,2,9,'#6b4a2c').rect(16,8,2,9,'#6b4a2c').rect(1,1,20,9,'#1f5b46').rect(3,3,16,1,'#fff').rect(3,5,12,1,'#fff').rect(3,7,14,1,'#ffd34d')});
})();

// ---------- Golfer (posed skeleton rasterised at the exact pixel size needed) ----------
const Golfer={
  // pose: b = backswing 0..1, f = follow through 0..1, putt flag, cheer
  draw(px,ox,oy,H,look,o={}){
    const b=o.b||0,f=o.f||0,k=H,putt=o.putt,X=x=>ox+x*k*(o.flip?-1:1),Y=y=>oy-y*k;
    const skin=look.skin,sk2=shade(skin,-.22),sh=look.shirt,sh2=shade(sh,-.25),pt=look.pants,pt2=shade(pt,-.25),cap=look.cap;
    const up=f,L=(a,c)=>lerp(a,c,up);
    let hip=[L(-.05,-.01),.5],ch=[L(.07,.0)-b*.02,L(.775,.8)],hd=[L(.135,.03)-b*.01,L(.915,.945)];
    const bob=o.bob||0;hip[1]+=bob*.3;ch[1]+=bob;hd[1]+=bob;
    const sd=[ch[0]+.01,ch[1]-.03];
    let aa,ca,al=.33;
    if(putt){aa=-72+b*3;ca=-52}
    else if(f>0){const g=f<.5?f*2:1;aa=lerp(-62,128,g);ca=aa+lerp(12,95,g)}
    else{aa=lerp(-62,118,b);ca=aa+lerp(12,92,Math.min(1,b*1.25))}
    if(o.cheer){aa=80;ca=95}
    if(o.idle){aa=-80;ca=-88}
    const ra=aa*Math.PI/180,rc=ca*Math.PI/180;
    const hn=[sd[0]+Math.cos(ra)*al,sd[1]+Math.sin(ra)*al];
    let cl=putt?.5:.56;if(o.idle)cl=.42;
    let tip=[hn[0]+Math.cos(rc)*cl,hn[1]+Math.sin(rc)*cl];
    if(putt)tip=[tip[0],tip[1]+(o.b||0)*-.12+(o.f||0)*.14];
    const T=Math.max(.55,k*.047);
    // legs
    const foot1=[-.03,.02],foot2=[.06,-.0],kn=[L(.045,.01),.27];
    px.line(X(hip[0]+.01),Y(hip[1]),X(kn[0]+.05),Y(.27),T*1.25,pt2).line(X(kn[0]+.05),Y(.27),X(foot2[0]+.03),Y(.04),T,pt2);
    px.line(X(hip[0]),Y(hip[1]),X(kn[0]),Y(.27),T*1.4,pt).line(X(kn[0]),Y(.27),X(foot1[0]),Y(.04),T*1.05,pt);
    px.line(X(foot1[0]-.02),Y(.012),X(foot1[0]+.075),Y(.012),Math.max(.5,k*.024),look.shoes||'#f5f2e9').line(X(foot2[0]),Y(.012),X(foot2[0]+.095),Y(.012),Math.max(.5,k*.024),shade(look.shoes||'#f5f2e9',-.15));
    const club=()=>{px.line(X(hn[0]),Y(hn[1]),X(tip[0]),Y(tip[1]),.5,'#dfe6ea');const w=o.wood?.042:.026;const nx=-Math.sin(rc),ny=Math.cos(rc);px.line(X(tip[0]),Y(tip[1]),X(tip[0]+nx*(f>.3?w:-w)*-1.2+(putt?.05:0)),Y(tip[1]+ny*w*-.6),Math.max(.6,k*(o.wood?.036:.022)),o.wood?'#2b2f3a':'#c3ccd4')};
    const behind=(b>.45||f>.3)&&!o.cheer;if(behind)club();
    // torso
    px.line(X(hip[0]),Y(hip[1]+.03),X(ch[0]-.005),Y(ch[1]-.05),T*1.75,sh,T*2.05);
    px.line(X(hip[0]-.045),Y(hip[1]+.05),X(ch[0]-.06),Y(ch[1]-.04),T*.7,sh2);
    px.line(X(hip[0]-.05),Y(hip[1]+.0),X(hip[0]+.055),Y(hip[1]+.0),Math.max(.5,T*.4),'#2a2320');
    if(look.pattern&&k>30)for(let q=0;q<3;q++)px.line(X(hip[0]-.05+q*.02),Y(.58+q*.07),X(hip[0]+.09+q*.02),Y(.58+q*.07),.5,look.cap);
    // head
    const hr=k*.072;px.line(X(ch[0]),Y(ch[1]),X(hd[0]),Y(hd[1]-.03),T*.8,sk2);
    if(look.hair!=='bald'){px.ell(X(hd[0]-.022),Y(hd[1]+.002),hr*1.02,hr*1.05,look.hairCol);if(look.hair==='long'||look.hair==='pony')px.line(X(hd[0]-.06),Y(hd[1]),X(hd[0]-(look.hair==='pony'?.11:.075)),Y(hd[1]-(look.hair==='pony'?.12:.13)),k*(look.hair==='pony'?.022:.04),look.hairCol);if(look.hair==='curly')px.ell(X(hd[0]-.03),Y(hd[1]+.01),hr*1.3,hr*1.2,look.hairCol)}
    px.ell(X(hd[0]+.012),Y(hd[1]-.012),hr*.9,hr*.95,skin);
    if(look.beard)px.ell(X(hd[0]+.03),Y(hd[1]-.05),hr*.55,hr*.4,look.hairCol);
    if(look.hat!=='none'){px.rect(X(hd[0]-.07)-(o.flip?k*.14:0),Y(hd[1]+.085),k*.145,k*.068,cap);if(look.hat==='bucket')px.rect(X(hd[0]-.1)-(o.flip?k*.2:0),Y(hd[1]+.03),k*.2,Math.max(1,k*.03),shade(cap,-.2));else px.line(X(hd[0]+.04),Y(hd[1]+.028),X(hd[0]+(look.hat==='back'?-.12:.12)),Y(hd[1]+.02),Math.max(.5,k*.014),shade(cap,-.25))}
    else if(look.hair!=='bald')px.rect(X(hd[0]-.07)-(o.flip?k*.12:0),Y(hd[1]+.075),k*.12,k*.04,look.hairCol);
    // arms
    const el=[lerp(sd[0],hn[0],.5),lerp(sd[1],hn[1],.5)];
    px.line(X(sd[0]),Y(sd[1]),X(el[0]),Y(el[1]),T*.95,sh2).line(X(el[0]),Y(el[1]),X(hn[0]),Y(hn[1]),T*.62,skin);
    px.ell(X(hn[0]),Y(hn[1]),T*.75,T*.75,look.glove||'#ffffff');
    if(!behind)club();
    return px;
  },
  // Swing and putting: a small 3D skeleton. x = toward the ball, y = up, d = toward the target.
  swing(px,ox,oy,H,look,o={}){
    const b=o.b||0,f=o.f||0,k=H,putt=o.putt,down=o.down,top=Math.max(.05,o.top||1),q=down?clamp(b/top,0,1):1,R=Math.PI/180,sm=t=>t*t*(3-2*t),L3=(a,c,t)=>[lerp(a[0],c[0],t),lerp(a[1],c[1],t),lerp(a[2],c[2],t)];
    const P=v=>[ox+(v[0]+v[2]*.16)*k,oy-(v[1]*.97+v[2]*.36)*k];
    const e=sm(clamp(f,0,1)),post=f>0;
    // rotation of each body part (degrees, + = away from the target)
    let hipT,shT,armT,cock;
    if(putt){const s=post?-f:b;hipT=0;shT=s*9;armT=s*17;cock=0}
    else if(post){const g=Math.pow(clamp(f,0,1),.8);hipT=lerp(-28,-92,g);shT=lerp(-6,-108,g);armT=lerp(0,-150,g);cock=-118*sm(clamp((f-.12)/.8,0,1))}
    else{const tb=clamp(b,0,1);shT=94*tb;armT=142*Math.pow(tb,.95);hipT=44*tb;cock=108*sm(clamp(tb*1.15,0,1));if(down){hipT=lerp(-28,44*top,q);shT=lerp(-6,94*top,q);cock=108*sm(clamp(top*1.15,0,1))*Math.pow(q,.5)}}
    const hold=putt?0:e;
    const pel=L3([-.07,.5,down?lerp(.05,-.03,q):-.03*b],[.0,.53,.11],hold),neck=L3([putt?.13:.09,putt?.78:.8,-.02*b],[-.03,.86,.1],hold),head=L3([neck[0]+.065,neck[1]+.1,neck[2]],[neck[0]+.01,neck[1]+.125,neck[2]+.01],hold);
    const turn=(c,w,t,y=0)=>[[c[0]+Math.sin(t*R)*w,c[1]+y,c[2]+Math.cos(t*R)*w],[c[0]-Math.sin(t*R)*w,c[1]+y,c[2]-Math.cos(t*R)*w]];
    const[sL,sR]=turn([neck[0]-.01,neck[1]-.055,neck[2]],.125,shT),[hL,hR]=turn(pel,.075,hipT);
    const fL=[0,.02,.15],fR=[lerp(-.0,.03,hold),.02+.07*hold,lerp(-.15,-.1,hold)];
    const kL=[lerp(.05,.0,hold),.27,lerp(.13,.14,hold)],kR=[lerp(.05,.07,hold),lerp(.27,.29,hold),lerp(-.12,.0,hold)];
    // hands and club ride tilted circles around the chest
    const C=L3([neck[0],neck[1]-.02,neck[2]],[neck[0],neck[1]-.04,neck[2]],hold),ar=lerp(.36,.31,hold),A=(a,D,r)=>[Math.cos(a*R)*D[0]*r,Math.cos(a*R)*D[1]*r,-Math.sin(a*R)*r];
    const hv=A(armT,putt?[.22,-.975]:[.37,-.93],ar),hn=[C[0]+hv[0],C[1]+hv[1],C[2]+hv[2]];
    const cl=putt?.52:.57,bx=(putt?.51:.52)-hn[0],by=-hn[1],base=putt?[.6,-.8]:[.56,-.83];const cv=A(armT+cock,base,cl);let tip=[hn[0]+cv[0],hn[1]+cv[1],hn[2]+cv[2]];
    if(!post&&!b||(b<.12||f&&f<.08)){const w=post?1-f/.08:1-b/.12,g=[.52,.012,tip[2]];tip=L3(tip,g,clamp(w,0,1))}
    const skin=look.skin,sk2=shade(skin,-.22),sh=look.shirt,sh2=shade(sh,-.25),pt=look.pants,pt2=shade(pt,-.28),cap=look.cap,cp2=shade(cap,-.25),shoe=look.shoes||'#f5f2e9',T=Math.max(.55,k*.047);
    const ln=(a,c,r,col,r2)=>{const u=P(a),v=P(c);px.line(u[0],u[1],v[0],v[1],r,col,r2===undefined?r:r2)},dot=(a,r,col)=>{const u=P(a);px.ell(u[0],u[1],r,r,col)};
    const elbow=(s,h,out)=>{const m=L3(s,h,.5),d=hyp(s[0]-h[0],s[1]-h[1],s[2]-h[2]),n=Math.sqrt(Math.max(0,.0361-d*d/4));return[m[0]+n*out,m[1]-n*.85,m[2]]};
    const D=[];const add=(z,fn)=>D.push([z,fn]);
    const leg=(h,kn,ft,c)=>()=>{ln(h,kn,T*1.3,c,T*1.1);ln(kn,[ft[0],ft[1]+.03,ft[2]],T*1.05,c,T*.85);ln([ft[0]-.02,ft[1],ft[2]],[ft[0]+.085*(1-hold*(ft===fL?.55:.3)),ft[1]-.012-(ft===fR?.05*hold:0),ft[2]+(ft===fL?.03*hold:.03*hold)],Math.max(.55,k*.026),shoe)};
    add(.2,leg(hL,kL,fL,pt2));add(-.02+pel[2]*.0,leg(hR,kR,fR,pt));
    add(-.03,()=>{const lo=turn([pel[0],pel[1]+.062,pel[2]],.05,hipT),up=turn([neck[0]-.015,neck[1]-.07,neck[2]],.085,shT);for(let i=0;i<=6;i++){const t=i/6;ln(L3(lo[0],lo[1],t),L3(up[0],up[1],t),T*1.25,t<.28&&!post||post&&t>.75?sh2:sh,T*1.45)}
      if(look.pattern&&k>30)for(let i=1;i<4;i++){const a=L3(lo[0],up[0],i/4),c=L3(lo[1],up[1],i/4);ln(a,c,.5,cap)}
      const w=turn([pel[0],pel[1]+.012,pel[2]],.07,hipT);ln(w[0],w[1],Math.max(1,T*.8),pt);const z=turn([pel[0]+.004,pel[1]+.034,pel[2]],.072,hipT);ln(z[0],z[1],Math.max(.6,T*.5),'#2a2320')});
    const hr=k*.072;add(neck[2]-(post?.1*hold:0)-.035,()=>{const u=P(head),yaw=putt?0:sm(clamp((f-.3)/.6,0,1)),fx=(1-yaw)*k;ln([neck[0],neck[1]-.01,neck[2]],[head[0]-.01,head[1]-.04,head[2]],T*.75,sk2);const hx=u[0],hy=u[1];
      if(look.hair!=='bald'){const big=look.hair==='curly'?1.3:1.04;px.ell(hx-.02*fx,hy,hr*big,hr*1.06*(big>1.1?1.1:1),look.hairCol);if(look.hair==='long')px.line(hx-.045*fx,hy,hx-.06*fx,hy+.13*k,k*.045,look.hairCol);if(look.hair==='pony')px.line(hx-.06*fx,hy,hx-.1*fx,hy+.12*k,k*.024,look.hairCol)}else px.ell(hx,hy,hr,hr,skin);
      if(yaw<.75){px.ell(hx+.014*fx,hy+.012*k,hr*(.92-.35*yaw),hr*.95,skin);if(look.beard)px.ell(hx+.032*fx,hy+.05*k,hr*.55,hr*.4,look.hairCol)}
      if(look.hat!=='none'){px.rect(hx-.072*k,hy-.088*k,k*.145,k*.07,cap);if(look.hat==='bucket')px.rect(hx-.1*k,hy-.032*k,k*.2,Math.max(1,k*.032),cp2);else{const dir=look.hat==='back'?-1:1;if(fx*.12>1)px.line(hx+.04*fx*dir,hy-.028*k,hx+.12*fx*dir,hy-.02*k,Math.max(.5,k*.015),cp2);if(yaw>.5)px.rect(hx-.072*k,hy-.03*k,k*.145,Math.max(1,k*.018),cp2)}}
      else if(look.hair!=='bald')px.rect(hx-.07*k,hy-.075*k,k*.125,k*.045,look.hairCol)});
    const arm=(s,c,out)=>()=>{const el=elbow(s,hn,out),m=L3(s,el,.75);ln(el,hn,T*.62,skin);ln(m,el,T*.66,skin);ln(s,m,T*.95,c,T*.8)};
    const az=v=>lerp(v[2],hn[2],.35);add(putt||!post&&b<.5?.05:az(sL),arm(sL,sh2,post?.5:.1));add(Math.min(az(sR),post&&f>.35?.3:-.04),arm(sR,sh,post?.1:-.35));
    const cz=!putt&&!post&&armT>12&&armT<92?-.6:!putt&&armT>=92?.12:!putt&&armT<-75?.12:-.05;
    const club=()=>{const u=P(hn),v=P(tip);px.line(u[0],u[1],v[0],v[1],.5,'#dfe6ea');const w=hyp(v[0]-u[0],v[1]-u[1])||1,ux=(v[0]-u[0])/w,uy=(v[1]-u[1])/w,hz=k*(o.wood?.05:.036);px.line(v[0],v[1],v[0]+(putt||b<.2&&!post?hz:-uy*hz),v[1]+(putt||b<.2&&!post?0:ux*hz),Math.max(.6,k*(o.wood?.036:.02)),o.wood?'#2b2f3a':'#c3ccd4')};
    add(!putt&&post&&f>.45?-.3:cz,club);add((!putt&&post&&f>.35?.1:-.07),()=>dot(hn,T*.8,look.glove||'#ffffff'));
    D.sort((a,c)=>c[0]-a[0]);for(const x of D)x[1]();return P(tip)},
  canvas(H,look,o={}){if(!o.idle){const p=new Px(Math.ceil(H*2.5),Math.ceil(H*2.1));this.swing(p,H*1.15,H*1.9,H,look,o);p.outline();return p.canvas()}const p=new Px(Math.ceil(H*1.7),Math.ceil(H*1.5));this.draw(p,H*.8,H*1.46,H,look,o);p.outline();return p.canvas()}
};

// ---------- Portraits ----------
function portrait(l,mood='ok'){
  const p=new Px(36,36),sk=l.skin,s2=shade(sk,-.18),s3=shade(sk,-.34),h=l.hairCol,h2=shade(h,-.3),hl=shade(h,.2);
  for(let y=0;y<36;y++)for(let x=0;x<36;x++)p.set(x,y,(l.bg||['#3f7f86','#4b9096'])[(x+y)%8<4?0:1]);
  const q=new Px(36,36);
  if(l.hair==='long')q.rect(9,9,18,18,h2);if(l.hair==='pony')q.rect(25,14,4,13,h2);if(l.hair==='curly')q.ell(18,13,12,11,h2);
  q.ell(18,37,14,9,l.shirt).rect(4,33,28,3,l.shirt);q.rect(4,34,5,2,shade(l.shirt,-.25)).rect(26,32,5,4,shade(l.shirt,-.25));
  q.rect(14,23,8,7,s2);q.tri(13,28,18,33,23,28,shade(l.shirt,.25)).rect(16,27,4,3,s2);
  q.rect(11,9,14,14,sk).rect(12,23,12,2,sk).rect(14,25,8,1,sk).rect(23,10,2,13,s2).rect(20,24,4,1,s2).rect(9,14,2,5,s2).rect(25,14,2,5,s2);
  q.rect(17,16,2,4,s2).rect(16,20,4,1,s3);
  const eb=mood==='mad'?1:0;
  q.rect(13,15,3,2,'#ffffff').rect(20,15,3,2,'#ffffff').rect(14,15,2,2,l.eye||'#2a2a35').rect(21,15,2,2,l.eye||'#2a2a35');
  q.rect(12,13,4,1,h2).rect(20,13,4,1,h2);if(eb)q.set(16,14,h2).set(19,14,h2);
  if(l.beard)q.rect(11,20,14,5,h).rect(14,25,8,1,h2).rect(14,20,8,1,h2);
  if(mood==='sad')q.rect(15,23,6,1,'#7d3a35').set(14,24,'#7d3a35').set(21,24,'#7d3a35');
  else if(mood==='happy')q.rect(14,21,8,1,'#7d3a35').rect(15,22,6,2,'#ffffff').rect(15,24,6,1,'#7d3a35');
  else if(mood==='mad'||mood==='smirk')q.rect(15,22,6,1,'#7d3a35').set(21,21,'#7d3a35');
  else q.rect(15,22,6,1,'#7d3a35').set(14,21,'#7d3a35').set(21,21,'#7d3a35');
  if(l.hair!=='bald'){q.rect(11,6,14,4,h).rect(10,8,2,6,h).rect(24,8,2,6,h2).rect(13,6,6,1,hl);if(l.hair==='spiky')for(let i=0;i<5;i++)q.tri(11+i*3,7,12.5+i*3,2,14+i*3,7,h);if(l.hair==='curly')for(let i=0;i<6;i++)q.ell(11+i*2.8,7+(i%2),3,3,i%2?h:h2);if(l.hair==='long')q.rect(9,9,2,16,h).rect(25,9,2,16,h2)}
  if(l.hat&&l.hat!=='none'){const c=l.cap,c2=shade(c,-.25);q.rect(11,4,14,6,c).rect(12,3,12,1,c).rect(22,4,3,6,c2);if(l.hat==='bucket')q.rect(8,9,20,2,c2).rect(7,11,22,1,c2);else if(l.hat==='visor')q.rect(11,3,14,4,h).rect(11,7,14,3,c).rect(9,10,17,1,c2);else if(l.hat==='back')q.rect(11,9,14,1,c2).rect(16,7,5,2,sk);else q.rect(9,10,19,2,c2).rect(16,5,4,3,shade(c,.5))}
  if(l.glasses)q.rect(12,14,5,3,'#1b1a22').rect(19,14,5,3,'#1b1a22').rect(17,15,2,1,'#1b1a22').set(13,14,'#6f8fb0').set(20,14,'#6f8fb0');
  q.outline();for(let i=0;i<q.d.length;i++)if(q.d[i])p.d[i]=q.d[i];
  return p.canvas();
}
// ---------- Icons (12x12 string art) ----------
const ICP={'.':0,k:'#1b1a22',w:'#ffffff',g:'#b7c1c9',G:'#77838f',y:'#f7c948',o:'#d98a1f',r:'#e4573d',R:'#a5342a',b:'#4aa3df',B:'#2a5f9c',n:'#5a3a26',N:'#8d6a4a',l:'#7bc65a',L:'#2f7a45',p:'#f78fb7',s:'#f3c9a0',c:'#e8f6fa',t:'#efe6d0'};
const ICONS={
driver:['..........kk','.........kgk','........kgk.','.......kgk..','......kgk...','.....kgk....','.kkkkgk.....','kBBBkk......','kBbBBk......','kBBBBk......','.kkkk.......','............'],
irons:['..........kk','.........kgk','........kgk.','.......kgk..','......kgk...','..k..kgk....','.kgkkgk.....','.kwggk......','.kwggk......','.kgggk......','..kkk.......','............'],
wedges:['..........kk','.........kyk','........kyk.','.......kyk..','......kyk...','.kk.kyk.....','kwgkyk......','kwgggk......','kwwggk......','.kwwgk......','..kkk.......','............'],
putter:['......kk....','......kgk...','.....kgk....','.....kgk....','.....kgk....','....kgk.....','....kgk.....','....kgk.....','kkkkkgkk....','krrrrrrk....','kkkkkkkk....','............'],
ball:['....kkkk....','..kkwwwwkk..','..kwwwwwwk..','.kwwgwgwwwk.','.kwwwwwwwgk.','.kwgwgwgwgk.','.kwwwwwwwgk.','.kwwgwgwggk.','..kwwwwggk..','..kkggggkk..','....kkkk....','............'],
vodka:['.......kk...','......kyk...','......kyk...','.kkkkkykkk..','.kccccyclk..','.kcwccyllk..','.kbcwbbclk..','.kbbcbbbbk..','.kbwbbcbbk..','.kbbbbwbbk..','..kbbbbbk...','..kkkkkkk...'],
decker:['............','...kkkkkk...','..kccccccck.','.kcwwwwwwck.','.kwBBBBBBwk.','.kwBwwwwBwk.','.kwBwBBwBwk.','.kwBBBBBBwk.','.kcwwwwwwck.','..kGGGGGGk..','...kkkkkk...','............'],
pen:['..........kk','.........kwk','........kGk.','.......kGk..','......kLk...','.....kLlk...','....kLlk....','...kGGk.....','..kGGk......','.kGGk.......','.kbk........','..k.........'],
trophy:['.kkkkkkkkk..','.kyywyyyok..','kkyywyyyokk.','kokywyyykok.','kokyyyyokok.','.kkyyyyokk..','...kyyok....','....kok.....','....kok.....','...kooook...','..knnnnnnk..','..kkkkkkkk..'],
heart:['............','.kkk..kkk...','krrrkkrrrk..','krwrrrrrRk..','krwrrrrrRk..','krrrrrrrRk..','.krrrrrRk...','..krrrRk....','...krRk.....','....kk......','............','............'],
bolt:['......kkkk..','.....kyyk...','....kyyk....','...kyyk.....','..kyykkk....','..kyyyyok...','...kkkyok...','....kyok....','...kyok.....','..kyok......','..kok.......','..kk........'],
star:['.....kk.....','.....kyk....','....kyyk....','kkkkkyyokkkk','.kyyywyyyok.','..kyyyyyok..','...kyyyok...','...kyyyok...','..kyyokyok..','..kyok.kok..','..kk....kk..','............'],
phone:['..kkkkkkk...','..kGGGGGk...','..kbbbbbk...','..kbwbbbk...','..kwwwbbk...','..kbwbbbk...','..kbbbbbk...','..kbrrbbk...','..kbbbbbk...','..kGGwGGk...','..kkkkkkk...','............'],
house:['.....kk.....','....krrk....','...krrrrk...','..krrrrrrk..','.krrrrrrrrk.','kkktttttkkkk','..kttttttk..','..ktbbtnnk..','..ktbbtnnk..','..kttttnnk..','..kkkkkkkk..','............'],
car:['............','............','...kkkkkk...','..kbbkbbrk..','.krrrkrrrrkk','krrrrrrrrryk','krrrrrrrrrrk','kkkkrrrrkkkk','.kgk.kk.kgk.','..k......k..','............','............'],
cap:['............','....kkkk....','..kkrrrrkk..','.krrwwrrrRk.','.krrwwrrrRk.','krrrrrrrrRk.','krrrrrrrrRkk','kkkkkkkkRRRk','.......kkkkk','............','............','............'],
bag:['..k.k.k.....','.kgkgkbk....','.kgkgkbk....','..kkkkkk....','..kLLLLk....','..kLwLLkk...','..kLLLLk.k..','..kyyyyk.k..','..kLLLLkk...','..kLwLLk....','..kLLLLk....','..kkkkkk....'],
people:['...kk...kk..','..kssk.kssk.','..kssk.kssk.','.kkrkkkkbkk.','.krrrkkbbbk.','.krrrkkbbbk.','.krrrkkbbbk.','.kkrkkkkbkk.','..kGk..kGk..','..kGk..kGk..','..kkk..kkk..','............'],
medal:['..kk....kk..','..krk..kbk..','...krkkbk...','....krbk....','....kkkk....','...kyyyyk...','..kywyyyok..','..kyyyyyok..','..kyyyyyok..','...kyyook...','....kkkk....','............'],
dumb:['............','............','.kk......kk.','kGGk....kGGk','kGGkkkkkkGGk','kGGgggggggGk','kGGkkkkkkGGk','kGGk....kGGk','.kk......kk.','............','............','............'],
cal:['..k.....k...','.kkkkkkkkkk.','.krrrrrrrrk.','.krrrrrrrrk.','.kwwwwwwwwk.','.kwkwkwkwwk.','.kwwwwwwwwk.','.kwkwrwkwwk.','.kwwwwwwwwk.','.kwkwkwwwwk.','.kkkkkkkkkk.','............'],
gear:['....kkkk....','.kk.kggk.kk.','kggkkggkkggk','.kggggggggk.','..kggkkggk..','kkggk..kggkk','kkggk..kggkk','..kggkkggk..','.kggggggggk.','kggkkggkkggk','.kk.kggk.kk.','....kkkk....'],
flag:['..kk........','..krkkk.....','..krrrrkk...','..krrrrrrk..','..krrrrkk...','..krkkk.....','..kk........','..kk........','..kk........','..kk........','.kkkkk......','kLLLLLk.....'],
sound:['.....kk.....','....kwk.k...','...kwwk..k..','kkkwwwk.k.k.','kwwwwwk..kk.','kwwwwwk..kk.','kwwwwwk..kk.','kkkwwwk.k.k.','...kwwk..k..','....kwk.k...','.....kk.....','............'],
mute:['.....kk.....','....kwk.....','...kwwk.....','kkkwwwkr..r.','kwwwwwk.rr..','kwwwwwk.rr..','kwwwwwkr..r.','kkkwwwk.....','...kwwk.....','....kwk.....','.....kk.....','............'],
cash:['............','............','kkkkkkkkkkkk','klllllllllLk','kllllkkllllk','klllkwwkllLk','klllkwwkllLk','kllllkkllllk','klllllllllLk','kkkkkkkkkkkk','............','............'],
};
const _ic={};
function icon(n,scale=2){const key=n;if(!_ic[key]){const p=new Px(12,12),g=ICONS[n];g.forEach((r,y)=>{for(let x=0;x<12;x++){const c=ICP[r[x]];if(c)p.set(x,y,c)}});_ic[key]=p.canvas().toDataURL()}
  return `<img class="ic" style="width:${scale*.75}rem" src="${_ic[key]}" alt="">`}

// ---------- Homes and cars ----------
const Scene={
 car(p,x,y,t){const C=['#8a7a5a','#b84a35','#3d6fb0','#1f8a6a','#e4573d','#f2c14e'][t],D=shade(C,-.28),H=shade(C,.3);const w=[40,48,48,50,54,56][t];
  if(t===1){p.rect(x,y-14,26,8,C).rect(x+24,y-20,17,14,C).rect(x+30,y-18,8,6,'#bfe1ea').rect(x+40,y-13,8,7,C).rect(x,y-8,48,2,D)}
  else if(t>=4){p.rect(x,y-9,w,5,C).tri(x+8,y-9,x+22,y-15,x+34,y-15,C).tri(x+8,y-9,x+34,y-15,x+46,y-9,C).tri(x+16,y-10,x+24,y-14,x+27,y-10,'#223').tri(x+28,y-10,x+28,y-14,x+40,y-10,'#223').rect(x+1,y-12,8,2,D).rect(x,y-5,w,2,D).rect(x+4,y-8,w-10,1,H)}
  else{p.rect(x,y-12,w,8,C).rect(x+9,y-20,w-22,9,C).rect(x+11,y-18,10,6,'#bfe1ea').rect(x+23,y-18,w-39,6,'#bfe1ea').rect(x,y-6,w,2,D).rect(x+2,y-11,w-6,1,H);if(t===0)p.rect(x+4,y-10,6,4,'#6b4f30').rect(x+26,y-9,4,3,'#a5653a')}
  p.rect(x+w-2,y-10,2,2,'#ffe58a').rect(x,y-10,2,2,'#e33').ell(x+10,y-4,4.5,4.5,'#1b1a22').ell(x+w-10,y-4,4.5,4.5,'#1b1a22').ell(x+10,y-4,2,2,'#c3ccd4').ell(x+w-10,y-4,2,2,'#c3ccd4')},
 home(t,car,look,partner,trophies){
  const W=230,Hh=130,p=new Px(W,Hh);const sky=[['#8fb7c9','#c9dcd9'],['#7fb9dc','#d5e9ea'],['#66b7ea','#d8f1f2'],['#4fb0ea','#ffe5bf'],['#f0a36b','#ffdf9e'],['#3b63b5','#f79f79']][t];
  for(let y=0;y<92;y++){const k=y/92;for(let x=0;x<W;x++){const th=((x*3+y*5)%8)/8;p.set(x,y,k+th*.12-.06<.33?sky[0]:k+th*.12-.06<.66?mix(sky[0],sky[1],.5):sky[1])}}
  p.ell(196,20,9,9,t===5?'#ffd9a8':'#fff3b8');for(const[x,y]of[[30,18],[130,12],[172,34]])p.ell(x,y,12,4,'#ffffff').ell(x+7,y-3,7,4,'#ffffff');
  for(let x=0;x<W;x++){const h=8+vnoise(x/22,t*9)*12;p.rect(x,92-h,1,h,t===3||t===5?'#2a8fc4':shade('#3f7a48',t===0?-.1:.05))}
  const gr=['#7e8c4a','#5f9a48','#54a84a','#e6cf97','#4fae52','#58b95a'][t];
  for(let y=90;y<Hh;y++)for(let x=0;x<W;x++)p.set(x,y,shade2(gr,hash2(x>>1,y)));
  p.rect(0,113,W,17,'#6b7078').rect(0,113,W,1,'#a7adb5');for(let x=6;x<W;x+=26)p.rect(x,121,13,2,'#f0d46a');
  const win=(x,y,w,h)=>p.rect(x,y,w,h,'#2f4a63').rect(x,y,w,1,'#b9dbe8').rect(x+w/2,y,1,h,'#efe6d0');
  if(t===0){p.rect(40,54,88,48,'#c7b299').rect(40,54,88,2,'#97836b').tri(32,56,84,28,136,56,'#6e4a3b');win(50,64,14,12);win(100,64,14,12);p.rect(78,70,12,32,'#5a3a26').rect(48,92,18,8,'#3b4c5e').rect(50,94,14,4,'#ffe08a').rect(100,92,18,8,'#3b4c5e').rect(104,26,8,16,'#8d5b45')}
  if(t===1){p.rect(36,24,100,78,'#a9583f');for(let y=0;y<78;y+=4)p.rect(36,24+y,100,1,'#8d452f');for(let r=0;r<4;r++)for(let i=0;i<5;i++)win(44+i*19,32+r*17,10,10);p.rect(80,86,14,16,'#27343f').rect(74,82,26,3,'#1f5b46').rect(32,20,108,5,'#6d6a68');p.rect(63,49,10,10,'#ffe08a')}
  if(t===2){p.rect(30,48,118,54,'#efe6d0').rect(30,72,118,2,'#c9bd9f').tri(24,49,60,26,96,49,'#3f5f76').tri(84,49,118,30,154,49,'#36536a');for(let i=0;i<4;i++){win(40+i*27,54,14,12);win(40+i*27,78,14,14)}p.rect(92,80,11,22,'#c0503d').rect(34,100,110,3,'#67a04c')}
  if(t===3){p.rect(32,46,120,50,'#e9f1f1').rect(24,42,136,5,'#7fa3b3').rect(32,70,120,3,'#7fa3b3');for(let i=0;i<5;i++)p.rect(38+i*23,50,17,18,'#58a9cf').rect(38+i*23,50,17,2,'#c8ecf5').rect(38+i*23,75,17,20,'#58a9cf');for(let i=0;i<6;i++)p.rect(32+i*23.4,94,3,12,'#8d6a4a')}
  if(t===4){p.rect(18,44,150,58,'#f7efdc').tri(10,45,93,14,176,45,'#a5533c').rect(66,40,54,62,'#fffaf0').tri(60,42,93,22,126,42,'#8d4432');for(let i=0;i<5;i++)p.rect(68+i*12,44,3,58,'#e2d5b8');win(26,54,14,16);win(46,54,14,16);win(126,54,14,16);win(146,54,14,16);win(26,80,14,16);win(46,80,14,16);win(126,80,14,16);win(146,80,14,16);p.rect(86,78,14,24,'#5a3a26');p.ell(93,107,16,4,'#b9c4cb').ell(93,106,12,2.6,'#4aa3df')}
  if(t===5){p.rect(26,40,138,60,'#fdf7ea').rect(44,24,100,18,'#fdf7ea').rect(40,20,108,5,'#d9a441').rect(20,36,150,5,'#d9a441');for(let i=0;i<8;i++)p.rect(32+i*16.4,46,11,20,'#ffd98a').rect(32+i*16.4,72,11,26,'#ffd98a').rect(32+i*16.4,46,11,2,'#fff6d8');p.rect(88,72,14,28,'#7c3f35');p.ell(95,14,3,8,'#d9a441');p.ell(60,106,26,5,'#7ed3ea').ell(60,106,22,3,'#b5ecf6')}
  const s=(n,x,y,w)=>{const a=Art.spr[n];stamp(p,a,x,y,w)};
  if(t===3||t===5){s('palm',176,104);s('palm',2,103)}else if(t===4){s('cypress',172,104);s('oak',-8,103)}else{s(t===0?'dead':'oak',146,104);s('bush',8,103)}
  if(car!=null)Scene.car(p,150,122,car);
  const g=new Px(W,Hh);Golfer.draw(g,120,121,42,look,{idle:1});if(partner)Golfer.draw(g,100,120,39,partner,{idle:1,flip:0});g.outline();for(let i=0;i<g.d.length;i++)if(g.d[i])p.d[i]=g.d[i];
  return p.canvas();
 }};
function mix(a,b,t){const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(lerp(v,y[i],t)).toString(16).padStart(2,'0')).join('')}
const _sh={};function shade2(c,n){const k=n>.86?.14:n<.12?-.12:0,key=c+k;return _sh[key]||(_sh[key]=Px.col(shade(c,k)))}
const _sd={};function stamp(p,a,x,y){const key=a.c.width+'_'+a.yd+'_'+a.h;let d=_sd[key];if(!d){d=_sd[key]=new Uint32Array(a.c.getContext('2d').getImageData(0,0,a.w,a.h).data.buffer)}for(let j=0;j<a.h;j++)for(let i=0;i<a.w;i++){const c=d[j*a.w+i];if(c>>>24)p.set(x+i,y-a.h+j,c)}}
// Trophy art: kind 0 cup,1 plate,2 jug,3 blazer,4 wanamaker-like bowl... all generic shapes
function trophyArt(kind,maj){const p=new Px(24,28),a=maj?'#f7c948':'#c3ccd4',b=maj?'#d98a1f':'#8794a0',c='#fff6d8';
  if(kind===0){p.rect(6,3,12,10,a).ell(12,13,6,5,a).rect(15,3,3,12,b).rect(8,4,2,9,c).rect(10,17,4,5,b).line(5,5,3,9,.6,a).line(3,9,6,12,.6,a).line(19,5,21,9,.6,b).line(21,9,18,12,.6,b)}
  if(kind===1){p.tri(4,6,12,4,8,22,'#1f7a4d').rect(5,5,14,17,'#27905c').rect(11,5,2,17,'#1b5f3d').tri(8,5,12,12,16,5,'#f7f3e8').rect(2,7,3,12,'#1f7a4d').rect(19,7,3,12,'#1f7a4d').set(12,15,a).set(12,18,a).rect(15,9,3,3,a)}
  if(kind===2){p.rect(8,3,8,4,a).rect(6,7,12,14,a).ell(12,14,7.5,7,a).rect(15,6,3,14,b).rect(8,8,2,10,c).line(19,8,21,12,.8,b).line(21,12,18,18,.8,b).rect(9,1,6,2,b)}
  if(kind===3){p.ell(12,12,10,8,a).ell(12,10,8.5,4.5,b).ell(11,9,7,3,shade(b,-.2)).rect(9,19,6,3,b)}
  if(kind===4){p.ell(12,12,9.5,9.5,a).ell(12,12,7,7,b).ell(12,12,5.5,5.5,a).rect(10,8,4,8,c).rect(11,21,2,2,b)}
  p.rect(5,22,14,5,'#5a3a26').rect(7,24,10,2,'#f7c948').outline();return p.canvas().toDataURL()}
