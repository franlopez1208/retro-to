// Shared helpers
'use strict';
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const irnd=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)], chance=p=>Math.random()<p;
const gauss=(m=0,s=1)=>{let u=0;while(!u)u=Math.random();return m+s*Math.sqrt(-2*Math.log(u))*Math.cos(6.283185*Math.random())};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const hyp=Math.hypot;
function seeded(s){s=(s|0)||1;return()=>{s=Math.imul(s^s>>>15,1|s);s=s+Math.imul(s^s>>>7,61|s)^s;return((s^s>>>14)>>>0)/4294967296}}
function strSeed(t){let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function hash2(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  const a=hash2(xi,yi),b=hash2(xi+1,yi),c=hash2(xi,yi+1),d=hash2(xi+1,yi+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
const money=n=>{const s=n<0?'-':'';n=Math.abs(Math.round(n));return s+'$'+(n>=1e6?(n/1e6).toFixed(n>=1e7?1:2)+'M':n>=1e5?Math.round(n/1e3)+'K':n.toLocaleString('en-US'))};
const big=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e4?Math.round(n/1e3)+'K':Math.round(n).toLocaleString('en-US');
const rel=n=>n===0?'E':n>0?'+'+n:''+n;
const ord=n=>{const a=n%100;return n+(a>10&&a<14?'th':['th','st','nd','rd'][n%10]||'th')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hex=h=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
const abgr=(h,a=255)=>{const c=hex(h);return((a<<24)|(c[2]<<16)|(c[1]<<8)|c[0])>>>0};
const shade=(h,k)=>'#'+hex(h).map(v=>clamp(Math.round(k<0?v*(1+k):v+(255-v)*k),0,255).toString(16).padStart(2,'0')).join('');
