'use strict';
const App={w:0,h:0,rot:false,set:{sound:true,music:true,speed:1},
 store(k,v){try{localStorage.setItem('retrotour.'+k,JSON.stringify(v));return true}catch(e){return false}},load(k){try{return JSON.parse(localStorage.getItem('retrotour.'+k))}catch(e){return null}},
 save(){if(Career.S&&!this.store('save',Career.S))UI.toast('Could not save. Storage is full or blocked.')},
 toLocal(x,y){return this.rot?{x:y,y:this.w2-x}:{x,y}},
 layout(){const W=innerWidth,H=innerHeight,a=this.root;this.rot=H>W*1.02;this.w=this.rot?H:W;this.h=this.rot?W:H;this.w2=W;a.style.width=this.w+'px';a.style.height=this.h+'px';a.style.transform=this.rot?`translateX(${W}px) rotate(90deg)`:'none';
  const cs=getComputedStyle(this.probe),I=k=>parseFloat(cs[k])||0,p=this.rot?[I('paddingTop'),I('paddingBottom'),I('paddingLeft')]:[I('paddingLeft'),I('paddingRight'),I('paddingBottom')];const r=document.documentElement.style;r.setProperty('--sl',p[0]+'px');r.setProperty('--sr',p[1]+'px');r.setProperty('--sb',p[2]+'px');
  r.fontSize=clamp(Math.min(this.h/390,this.w/760)*16,10,34)+'px';const dpr=Math.min(devicePixelRatio||1,3),k=Math.max(1,Math.round(this.h*dpr/232));Golf.v.size(Math.ceil(this.w*dpr/k),Math.ceil(this.h*dpr/k))},
 start(){this.root=document.getElementById('app');this.probe=document.createElement('div');this.probe.style.cssText='position:absolute;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(this.probe);
  Object.assign(this.set,this.load('set')||{});Golf.init(document.getElementById('game'));Golf.opt.speed=this.set.speed;Snd.on=this.set.sound;Snd.music=this.set.music;UI.init();this.layout();
  for(const e of['resize','orientationchange'])addEventListener(e,()=>{this.layout();setTimeout(()=>this.layout(),350)});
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
