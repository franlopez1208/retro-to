const VER=5; // shown in settings; keep in step with VERSION in sw.js
'use strict';
const App={w:0,h:0,rot:false,set:{sound:true,music:true,speed:1},
 store(k,v){try{localStorage.setItem('retrotour.'+k,JSON.stringify(v));return true}catch(e){return false}},load(k){try{return JSON.parse(localStorage.getItem('retrotour.'+k))}catch(e){return null}},
 save(){if(Career.S&&!this.store('save',Career.S))UI.toast('Could not save. Storage is full or blocked.')},
 toLocal(x,y){return this.rot?{x:y,y:this.w2-x}:{x,y}},
 layout(){const W=innerWidth,a=this.root;let H=innerHeight;
  // Installed iPhone apps held upright report a height (innerHeight and 100vh) that is short by the status bar. screen.height is the real one.
  const de=document.documentElement;let tall=false;if(H>W&&(navigator.standalone||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches)){const v=Math.max(screen.width,screen.height);if(Math.abs(Math.min(screen.width,screen.height)-W)<2&&v>H&&v-H<130){H=v;tall=true}}
  de.classList.toggle('tall',tall);de.style.height=document.body.style.height=tall?H+'px':'';
  this.rot=H>W*1.02;this.w=this.rot?H:W;this.h=this.rot?W:H;this.w2=W;a.style.width=this.w+'px';a.style.height=this.h+'px';a.style.transform=this.rot?`translateX(${W}px) rotate(90deg)`:'none';
  const cs=getComputedStyle(this.probe),I=k=>parseFloat(cs[k])||0,p=this.rot?[I('paddingTop'),I('paddingBottom'),I('paddingLeft')]:[I('paddingLeft'),I('paddingRight'),I('paddingBottom')];const r=document.documentElement.style;r.setProperty('--sl',p[0]+'px');r.setProperty('--sr',p[1]+'px');r.setProperty('--sb',p[2]+'px');
  r.fontSize=clamp(Math.min(this.h/390,this.w/760)*16,10,34)+'px';const dpr=Math.min(devicePixelRatio||1,3),k=Math.max(1,Math.round(this.h*dpr/232));Golf.v.size(Math.ceil(this.w*dpr/k),Math.ceil(this.h*dpr/k))},
 // Finger scrolling done by hand: the browser's own panning uses screen axes, so it fails while the game is turned sideways.
 scroller(){let d=null,raf=0,mute=0;const stop=()=>{cancelAnimationFrame(raf);raf=0};
  addEventListener('pointerdown',e=>{stop();d=null;if(!e.isPrimary||(e.pointerType==='mouse')||e.target.closest('input,textarea'))return;let b=e.target.closest('.body');while(b&&b.scrollHeight<=b.clientHeight+1)b=b.parentElement&&b.parentElement.closest('.body');if(!b)return;const p=this.toLocal(e.clientX,e.clientY);d={id:e.pointerId,b,y:p.y,s:b.scrollTop,v:0,ly:p.y,lt:performance.now(),on:false}},true);
  addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const y=this.toLocal(e.clientX,e.clientY).y,t=performance.now();if(!d.on&&Math.abs(y-d.y)>7){d.on=true;d.y=y}if(d.on){d.b.scrollTop=d.s-(y-d.y);const dt=Math.max(1,t-d.lt);d.v=d.v*.6+(d.ly-y)/dt*.4}d.ly=y;d.lt=t},true);
  const end=e=>{if(!d||e.pointerId!==d.id)return;const q=d;d=null;if(!q.on)return;mute=performance.now()+350;if(performance.now()-q.lt>80)return;let v=clamp(q.v,-3,3),pos=q.b.scrollTop,l=performance.now();const go=()=>{const n=performance.now(),dt=Math.min(40,n-l);l=n;pos+=v*dt;q.b.scrollTop=pos;v*=Math.pow(.996,dt);if(Math.abs(v)>.03&&q.b.isConnected)raf=requestAnimationFrame(go)};go()};
  addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
  addEventListener('click',e=>{if(performance.now()<mute){mute=0;e.stopPropagation();e.preventDefault()}},true)},
 start(){this.root=document.getElementById('app');this.probe=document.createElement('div');this.probe.style.cssText='position:absolute;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(this.probe);this.scroller();
  Object.assign(this.set,this.load('set')||{});Golf.init(document.getElementById('game'));Golf.opt.speed=this.set.speed;Snd.on=this.set.sound;Snd.music=this.set.music;UI.init();this.layout();
  for(const e of['resize','orientationchange'])addEventListener(e,()=>{this.layout();setTimeout(()=>this.layout(),350)});
  // iOS can fill in the notch margins and final size a moment after launch.
  if(window.ResizeObserver)new ResizeObserver(()=>this.layout()).observe(this.probe,{box:'border-box'});for(const t of[300,1200])setTimeout(()=>this.layout(),t);addEventListener('scroll',()=>{if(scrollY||scrollX)scrollTo(0,0)});
  for(const e of['pointerdown','pointerup','touchend'])document.addEventListener(e,()=>Snd.init(),{passive:true});
  document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('pagehide',()=>this.save());document.addEventListener('visibilitychange',()=>{if(document.hidden)this.save();else this.last=0});
  if('serviceWorker'in navigator&&location.protocol.startsWith('http')){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&UI.attract&&!Golf.on)location.reload();else if(had)UI.toast('Update ready. It loads next time you open the game.',3200)});navigator.serviceWorker.register('./sw.js').catch(()=>{})}
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  UI.title();this.last=0;requestAnimationFrame(t=>this.frame(t))},
 frame(t){requestAnimationFrame(t=>this.frame(t));const now=performance.now();let dt=this.last?(now-this.last)/1000:.016;this.last=now;dt=Math.min(dt,.05)*Golf.scale;
  if(Golf.on){Golf.update(dt,now);Golf.render();UI.tick(Golf)}else if(UI.attract)UI.attractFrame(dt)}
};
App.start();
