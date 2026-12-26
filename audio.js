// All sound is synthesised. No audio files.
'use strict';
const Snd={ctx:null,on:true,music:true,_n:null,crowdG:null,
 init(){if(this.ctx){if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{this.ctx=new A()}catch(e){return}
  this.ctx.resume&&this.ctx.resume().catch(()=>{});
  const c=this.ctx;this.out=c.createGain();this.out.gain.value=this.on?.8:0;const cp=c.createDynamicsCompressor();this.out.connect(cp);cp.connect(c.destination);
  this.mus=c.createGain();this.mus.gain.value=.16;this.mus.connect(this.out);
  const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this._n=b;
  // constant gallery bed, level driven by tension()
  const s=c.createBufferSource();s.buffer=b;s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=520;f.Q.value=.7;const l=c.createOscillator(),lg=c.createGain();l.frequency.value=2.7;lg.gain.value=130;l.connect(lg);lg.connect(f.frequency);l.start();
  this.crowdG=c.createGain();this.crowdG.gain.value=0;s.connect(f);f.connect(this.crowdG);this.crowdG.connect(this.out);s.start();
  this.startMusic();},
 set(on){this.on=on;if(this.out)this.out.gain.setTargetAtTime(on?.8:0,this.ctx.currentTime,.02)},
 bed(v,t=.4){if(this.crowdG)this.crowdG.gain.setTargetAtTime(v,this.ctx.currentTime,t)},
 tone(f,d=.1,o={}){const c=this.ctx;if(!c||!this.on)return;const t=c.currentTime+(o.at||0),s=c.createOscillator(),g=c.createGain();s.type=o.type||'square';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+d);
  const v=o.v===undefined?.12:o.v;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(o.dst||this.out);s.start(t);s.stop(t+d+.02)},
 noise(d=.1,o={}){const c=this.ctx;if(!c||!this.on)return;const t=c.currentTime+(o.at||0),s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=this._n;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1200,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);f.Q.value=o.q||.8;
  const v=o.v===undefined?.2:o.v,a=o.a||.003;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(this.out);s.start(t,Math.random());s.stop(t+d+.02)},
 ui(){this.tone(620,.05,{v:.06});this.tone(930,.06,{v:.05,at:.035})},back(){this.tone(500,.06,{v:.06,to:330})},no(){this.tone(170,.16,{v:.1,to:120})},
 cash(){[988,1319].forEach((f,i)=>this.tone(f,.14,{v:.08,at:i*.07}))},
 tick(p=0){this.tone(420+p*620,.025,{v:.03})},start(){this.tone(330,.05,{v:.06,type:'triangle'})},lock(p){this.tone(560+p*420,.07,{v:.11})},
 whoosh(p){this.noise(.22,{f:500,to:2400,v:.12+.14*p,a:.09,q:1.4})},
 hit(kind,q){ // q quality 0..1
  if(kind==='wood'){this.tone(1500,.07,{type:'triangle',v:.34,to:620});this.tone(210,.09,{type:'square',v:.16,to:90});this.noise(.05,{f:3600,v:.34})}
  else if(kind==='iron'){this.tone(980,.05,{type:'triangle',v:.28,to:380});this.noise(.07,{f:2300,v:.34});this.noise(.13,{f:420,v:.22,at:.015})}
  else if(kind==='sand'){this.noise(.28,{f:1700,to:500,v:.5,q:.5});this.tone(160,.08,{v:.14,to:70})}
  else{this.tone(860,.045,{type:'triangle',v:.26,to:560});this.noise(.02,{f:2600,v:.1})}
  if(q>.95&&kind!=='putt'){this.tone(1318,.09,{v:.07,at:.05});this.tone(1760,.16,{v:.07,at:.11})}},
 bounce(v=1,soft){this.tone(soft?120:190,.06,{type:'triangle',v:.16*v,to:70});this.noise(.05,{f:700,v:.12*v})},
 splash(){this.noise(.55,{f:900,to:300,v:.5,q:.5});this.noise(.3,{f:3200,v:.16,at:.06});[300,240,390].forEach((f,i)=>this.tone(f,.08,{type:'sine',v:.12,to:f*1.7,at:.12+i*.09}))},
 tree(){for(let i=0;i<4;i++)this.noise(.06,{f:2600-i*300,v:.24,at:i*.05});this.tone(240,.05,{v:.14,to:150})},pin(){this.tone(2100,.25,{type:'triangle',v:.22});this.tone(3150,.2,{type:'sine',v:.1})},
 cup(){[0,.07,.12,.16].forEach((t,i)=>this.tone(520-i*40,.05,{type:'triangle',v:.26-i*.04,at:t}));this.noise(.08,{f:900,v:.14,at:.03})},
 heart(){this.tone(68,.13,{type:'sine',v:.5,to:45});this.tone(62,.15,{type:'sine',v:.38,to:40,at:.17})},
 clap(n=26,v=.16){for(let i=0;i<n;i++)this.noise(.03+Math.random()*.02,{f:1100+Math.random()*1200,v:v*(.4+Math.random()*.6)*(1-i/n*.6),at:Math.pow(Math.random(),.8)*n*.05,q:1.6})},
 cheer(k=1){this.noise(1.5+k,{f:700,to:1150,v:.28*k,a:.18,q:.5});this.noise(1.2+k,{f:1700,to:1300,v:.1*k,a:.25,q:.8});for(let i=0;i<4*k;i++)this.tone(500+Math.random()*400,.3,{type:'sawtooth',v:.018,to:900+Math.random()*300,at:Math.random()*.6});this.clap(Math.round(36*k),.17)},
 aww(){this.noise(1.1,{f:620,to:300,v:.26,a:.12,q:1.1});[330,277,392].forEach(f=>this.tone(f,.8,{type:'sawtooth',v:.018,to:f*.62,at:.05}))},gasp(){this.noise(.4,{f:900,to:1700,v:.16,a:.2,q:1})},
 fan(big){const n=big?[523,659,784,1047,784,1047,1319]:[523,659,784,1047];n.forEach((f,i)=>{this.tone(f,.16,{v:.1,at:i*.11});this.tone(f/2,.16,{type:'triangle',v:.13,at:i*.11})})},
 sad(){[392,370,349,311].forEach((f,i)=>this.tone(f,.24,{v:.08,at:i*.2}))},bird(){const f=2100+Math.random()*900;for(let i=0;i<3;i++)this.tone(f,.05,{type:'sine',v:.022,to:f*1.25,at:i*.09})},
 sip(){this.noise(.3,{f:1800,to:3400,v:.14,a:.1});this.tone(300,.08,{type:'sine',v:.12,to:500,at:.34})},
 // --- tiny chiptune sequencer (original tune), menus only ---
 mel:[0,,4,,7,,9,7,,4,,2,0,,,, 2,,5,,9,,7,5,,4,,2,4,,,, 0,,4,,7,,12,11,,9,,7,9,,,, 5,,4,,2,,7,5,,4,2,,0,,,,],bas:[0,0,7,7,5,5,7,7,9,9,4,4,5,7,0,0],want:false,
 startMusic(){let i=0,next=0;setInterval(()=>{const c=this.ctx;if(!c||c.state!=='running'||!this.on||!this.music||!this.want){next=0;return}if(next<c.currentTime)next=c.currentTime+.05;
   while(next<c.currentTime+.3){const at=next-c.currentTime,n=this.mel[i%64],hz=s=>261.63*Math.pow(2,s/12);if(n!==undefined)this.tone(hz(n+12),.17,{v:.3,at,dst:this.mus});if(i%4===0){const b=this.bas[(i>>2)%16];this.tone(hz(b-24),.24,{type:'triangle',v:.75,at,dst:this.mus})}if(i%8===4)this.tone(hz(this.bas[(i>>2)%16]),.07,{v:.14,at,dst:this.mus});i++;next+=.135}},90)}
};
document.addEventListener('visibilitychange',()=>{if(Snd.ctx){if(document.hidden)Snd.ctx.suspend().catch(()=>{});else Snd.ctx.resume().catch(()=>{})}});
