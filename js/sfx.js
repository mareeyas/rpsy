'use strict';
/* Sound. Everything is built from filtered noise, struck resonances and a shared room echo, so blows sound like air, impact and debris, not beeps. */
const SFX=(()=>{
let c=null,out=null,wet=null,nz=null,bed=null;
const cat=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]};
function build(x){c=x;const lim=c.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=8;lim.attack.value=.002;lim.release.value=.22;out=c.createGain();out.gain.value=1.25;cat(out,lim,c.destination);
  const n=c.sampleRate*2.4|0,ir=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<n;i++){const t=i/n;lp+=(Math.random()*2-1-lp)*(.55-.45*t);d[i]=lp*Math.pow(1-t,3.2)*(i<400?i/400:1)}}
  const cv=c.createConvolver();cv.buffer=ir;wet=c.createGain();wet.gain.value=.8;cat(wet,cv,out);
  nz=c.createBuffer(1,c.sampleRate*3,c.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
function on(){if(!S.set.snd)return false;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended'&&AC.resume){const r=AC.resume();if(r&&r.catch)r.catch(()=>{})}if(c!==AC)build(AC);return true}catch(e){return false}}
const noise=(t,d)=>{const s=c.createBufferSource();s.buffer=nz;s.loop=true;s.start(t,Math.random()*2.5);s.stop(t+d+.1);return s};
const flt=(type,f,q)=>{const x=c.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q||.7;return x};
const amp=()=>{const g=c.createGain();g.gain.value=0;return g};
const send=(n,w)=>{n.connect(out);if(w){const g=c.createGain();g.gain.value=w;n.connect(g);g.connect(wet)}};
const hit=(g,t,v,d,a=.003)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setTargetAtTime(0,t+a,d/4.5)};
const swell=(g,t,v,d,p=.6)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*p);g.gain.linearRampToValueAtTime(0,t+d)};
/* air moving past */
function air(d,f0,f1,v,at=0,p=.6,q=1.4){const t=c.currentTime+at,a=flt('bandpass',f0,q),b=flt('lowpass',f0*2.5),g=amp();for(const x of[a,b]){const k=x===a?1:2.5;x.frequency.setValueAtTime(f0*k,t);x.frequency.exponentialRampToValueAtTime(f1*k,t+d*p);x.frequency.exponentialRampToValueAtTime(Math.max(80,f1*.45)*k,t+d)}swell(g,t,v,d,p);send(cat(noise(t,d),a,b,g),.35)}
/* weight */
function boom(v,f=88,d=.7,at=0){const t=c.currentTime+at,o=c.createOscillator(),g=amp();o.frequency.setValueAtTime(f*1.6,t);o.frequency.exponentialRampToValueAtTime(f*.38,t+d*.6);hit(g,t,v,d);send(cat(o,g),.25);o.start(t);o.stop(t+d+.3);const l=flt('lowpass',420),h=amp();l.frequency.setValueAtTime(900,t);l.frequency.exponentialRampToValueAtTime(110,t+d*.7);hit(h,t,v*1.1,d*.8);send(cat(noise(t,d),l,h),.5)}
/* the sharp front of a blow */
function crack(v,f=2200,d=.05,at=0){const t=c.currentTime+at,a=flt('bandpass',f,.6),g=amp();hit(g,t,v,d,.001);send(cat(noise(t,d+.1),a,g),.3)}
/* struck material: noise through narrow resonances (glass, stone, wood, metal) */
function struck(fs,v,d,at=0,w=.5){const t=c.currentTime+at,x=amp(),m=c.createGain();hit(x,t,1,.02,.001);noise(t,d).connect(x);fs.forEach((f,i)=>{const q=f*d*.55,b=flt('bandpass',f,q),g=c.createGain();g.gain.value=v*(24+q*.9)/Math.sqrt(1+i);cat(x,b,g,m)});send(m,w)}
function grains(n,span,f0,f1,v,at=0){for(let i=0;i<n;i++){const u=Math.random();crack(v*(.3+.7*Math.random())*(1-u*.7),f0+Math.random()*(f1-f0),.012+Math.random()*.03,at+u*u*span)}}
function arc(d,v,at=0){const t=c.currentTime+at,b=flt('bandpass',3200,.8),g=amp();let x=t;while(x<t+d){const on=Math.random()<.62;g.gain.setValueAtTime(on?v*(1-(x-t)/d)*(.5+Math.random()*.5):0,x);x+=.004+Math.random()*.018}g.gain.setValueAtTime(0,t+d);send(cat(noise(t,d),b,g),.4)}
/* warm held chord for good news */
function chord(fs,v,d,at=0,a=.35){const t=c.currentTime+at,l=flt('lowpass',900),g=amp();l.frequency.setValueAtTime(400,t);l.frequency.linearRampToValueAtTime(1700,t+d*a);l.frequency.linearRampToValueAtTime(350,t+d);swell(g,t,v,d,a);fs.forEach((f,i)=>[-5,4].forEach(dt=>{const o=c.createOscillator();o.type=i%2?'triangle':'sawtooth';o.frequency.value=f;o.detune.value=dt;const q=c.createGain();q.gain.value=i%2?.5:.22;cat(o,q,l);o.start(t);o.stop(t+d+.1)}));send(cat(l,g),.9)}
/* a felt-covered piano hammer */
function felt(f,v,at=0,d=1.1){const t=c.currentTime+at;[[1,1],[2,.28],[3,.09],[4.02,.04]].forEach(([k,a])=>{const o=c.createOscillator(),g=amp();o.frequency.value=f*k;hit(g,t,v*a,d/k,.006);send(cat(o,g),.45);o.start(t);o.stop(t+d+.6)});crack(v*.25,700,.02,at)}
const CH={
 fire:t=>{air(t+.15,140,900,.22,0,.9,.8);grains(8,t,900,3000,.05)},
 ice:t=>{air(t+.1,2500,6000,.05,0,.9,2);struck([2100,3170,4430],.012,.5,t*.3)},
 water:t=>{air(t+.15,220,700,.2,0,.85,2.5)},
 wind:t=>{air(t+.2,300,1700,.24,0,.85,2)},
 stone:t=>{const x=c.currentTime,l=flt('lowpass',130),g=amp();swell(g,x,.5,t+.1,.9);send(cat(noise(x,t+.1),l,g),.3);grains(5,t,250,700,.12)},
 storm:t=>{arc(t,.07);air(t+.1,500,2600,.08,0,.9)},
 light:t=>{chord([220,330,440],.09,t+.7,0,.6);air(t+.1,900,3800,.06,0,.9)},
 shadow:t=>{air(t+.15,900,120,.24,0,.8,1.6)}};
const HT={
 fire:b=>{boom(.5+.25*b,80,.7);air(.9,500,1300,.34,0,.12,.6);crack(.3,1500,.07);grains(16+12*b,.9,800,3500,.09,.05)},
 ice:b=>{boom(.36+.24*b,95,.5);crack(.7,5200,.05);struck([1870,2790,3960,5230,6900],.045,.55);grains(18+12*b,.6,3500,9000,.1,.03)},
 water:b=>{boom(.42+.22*b,70,.7);air(.8,1600,380,.42,0,.08,.6);grains(14,.6,500,1500,.08,.08)},
 wind:b=>{boom(.3+.2*b,90,.4);air(.4,3600,900,.7,0,.1,.8);air(.35,2600,700,.26,.11,.15,.9);if(b)air(.4,4200,900,.3,.22,.15,.9)},
 stone:b=>{boom(.7+.2*b,66,.9);crack(.5,900,.09);struck([310,470,690,1010],.06,.28);grains(18+10*b,.8,200,1100,.22,.06)},
 storm:b=>{crack(.6,3800,.05);boom(.46+.24*b,105,1,.02);arc(.5+.2*b,.24,.02);if(b)crack(.4,3000,.05,.16)},
 light:b=>{boom(.4+.22*b,85,.7);air(.7,5200,1500,.2,0,.06,.7);chord([293.7,440,587.3,740],.13,1.6,0,.08);struck([1174,1760,2637],.012,.9)},
 shadow:b=>{boom(.6+.2*b,58,1);air(1,700,140,.4,0,.1,.7);crack(.26,1200,.08)}};
/* creature breath: noise shaped like a throat */
const TH={wraith:[[420,900,2400],22,.9,.7],spider:[[1300,2600,4800],46,.35,.55],ghoul:[[260,720,1900],31,.7,1],horror:[[150,430,1100],24,1,1.2],colossus:[[70,160,380],13,1.2,1.7]};
function throat(kind,v){const[f,rate,sp,d]=TH[kind]||TH.ghoul,t=c.currentTime,g=amp(),tr=c.createGain(),l=c.createOscillator(),lg=c.createGain(),n=noise(t,d);tr.gain.value=.55;l.type='triangle';l.frequency.setValueAtTime(rate*.8,t);l.frequency.linearRampToValueAtTime(rate*1.25,t+d*.4);l.frequency.linearRampToValueAtTime(rate*.6,t+d);lg.gain.value=.45;cat(l,lg,tr.gain);l.start(t);l.stop(t+d+.1);
  f.forEach((q,i)=>{const b=flt('bandpass',q,3.5),a=c.createGain();a.gain.value=[1,.55,.2][i];b.frequency.setValueAtTime(q*.8,t);b.frequency.linearRampToValueAtTime(q*1.2,t+d*.35);b.frequency.linearRampToValueAtTime(q*.65,t+d);cat(n,b,a,tr)});swell(g,t,v*11*sp,d,.3);send(cat(tr,g),.8)}
/* the place itself: wind, a slow low chord and a distant drum */
const KEY={res:55,dev:65.4,pers:61.7,abn:49,assess:58.3,cth:55,ethr:51.9,final:46.2,room:58.3};
function bedOn(place){bedOff();if(!on())return;const r=KEY[place]||KEY.room,t=c.currentTime,g=c.createGain(),b={g,n:[],tm:0,k:0};g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1,t+3);send(g,.5);
  const w=c.createBufferSource(),wf=flt('bandpass',420,.6),wg=c.createGain(),l=c.createOscillator(),lg=c.createGain();w.buffer=nz;w.loop=true;wg.gain.value=.05;l.frequency.value=.09;lg.gain.value=230;cat(l,lg,wf.frequency);cat(w,wf,wg,g);w.start();l.start();b.n.push(w,l);
  const lp=flt('lowpass',260,.9),pg=c.createGain();pg.gain.value=.055;cat(lp,pg,g);const v=[1,1.5,2,2.378].map(k=>[-6,6].map(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=r*k;o.detune.value=dt;const q=c.createGain();q.gain.value=.4/k;cat(o,q,lp);o.start();b.n.push(o);return[o,k]})).flat();
  const steps=[[1,1.5,2,2.378],[.794,1.189,2,2.378],[.891,1.335,1.782,2.245],[.75,1.5,1.888,2.245]];let bar=0;
  const next=()=>{if(bed!==b)return;if(c.state==='running'&&!document.hidden){const T=c.currentTime,s=steps[(bar++>>1)%4];v.forEach(([o],i)=>o.frequency.setTargetAtTime(r*s[i>>1],T,.5));[0,.42].forEach((at,i)=>{const o=c.createOscillator(),q=amp();o.frequency.setValueAtTime(76,T+at);o.frequency.exponentialRampToValueAtTime(40,T+at+.3);hit(q,T+at,i?.05:.085,.5,.008);cat(o,q,g);o.start(T+at);o.stop(T+at+1)})}b.tm=setTimeout(next,3400)};b.tm=setTimeout(next,2600);bed=b}
function bedOff(){if(!bed)return;const b=bed;bed=null;clearTimeout(b.tm);try{const t=c.currentTime;b.g.gain.cancelScheduledValues(t);b.g.gain.setTargetAtTime(0,t,.18);b.n.forEach(x=>x.stop(t+1.2))}catch(e){}}
const say=f=>(...a)=>{if(on())try{f(...a)}catch(e){console.warn('Sound failed',e.message)}};
return{bedOn,bedOff,
 charge:say((k,t)=>(CH[k]||CH.light)(t)),impact:say((k,big)=>(HT[k]||HT.light)(big?1:0)),
 rip:say(big=>{air(.22,2800,600,.4,0,.15,.8);crack(.34,1700,.06);boom(.5+(big?.2:0),74,.5,.02);grains(6,.25,600,1800,.12,.03)}),
 swing:say(()=>air(.24,500,2200,.16)),throat:say(throat),
 guard:say(()=>{boom(.34,120,.35);struck([520,790,1240,1910],.05,.6);air(.4,1800,700,.14,0,.1)}),
 fall:say(()=>{boom(.5,52,1.6,.12);air(1.5,900,110,.36,0,.12,.6);grains(16,1.1,150,800,.16,.2)}),
 ready:say(()=>{chord([146.8,220,293.7],.12,1.3,0,.5);air(.8,500,2400,.08,0,.8)}),
 surge:say(()=>{air(.75,160,2600,.3,0,.9,1);boom(.4,70,.8);chord([146.8,220,349.2],.14,1.2,0,.7)}),
 heart:say(()=>{boom(.2,52,.22);boom(.13,46,.24,.26)}),
 wood:say(last=>struck(last?[620,1130,1720]:[430,810,1290],last?.2:.12,.09,0,.25)),
 good:say(()=>{felt(392,.13);felt(587.3,.12,.09)}),bad:say(()=>{boom(.2,95,.25);felt(155.6,.13);felt(146.8,.1,.12)}),
 tap:say(()=>struck([900,1500],.06,.04,0,.05)),
 rise:say(()=>{chord([196,293.7,392,493.9],.16,2.2,0,.35);felt(587.3,.1,.1);felt(784,.09,.3,1.6)}),
 victory:say(()=>{boom(.3,60,1);chord([146.8,220,293.7,370],.2,3,0,.3);felt(440,.09,.25,1.8);felt(587.3,.09,.55,2)})}
})();
