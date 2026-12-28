'use strict';
/* The arena: everything that makes a battle feel like a place. Weather, sound, camera, wounds and what the monster says.
   Used by monster battles (play.js) and battles with friends (online.js). It never decides who wins; it only shows it. */

/* Every monster is a real thinking error. [what it is, when it appears, when it is badly hurt, when it hits you] */
const LORE={
'Confirmation Bias Wraith':['Seeing only the evidence that agrees with you','You already know the answer. Why read the rest?','You checked the other side? Nobody checks!','You saw what you wanted to see.'],
'Halo Effect Wraith':['Letting one good trait color the whole judgment','That choice looks so polished. It must be right.','You looked past the shine!','It sounded smart. That was enough for you.'],
'Hindsight Specter':['Believing you “knew it all along”','You will say you knew this one, too.','You studied before the test, not after!','Now you will say it was obvious.'],
'Anxiety Weaver':['Seeing threat where there is little danger','Your hands are cold. Do you feel the thread?','You are breathing slowly. Stop that!','One mistake. Now think about the next one.'],
'Anchoring Spider':['Holding on to the first number or idea','Your first guess is the one. Stay with it.','You let go of the thread!','You never moved from your first idea.'],
'Catastrophe Crawler':['Jumping to the worst possible outcome','Miss this one and everything is over.','It was only one question? Only one?','See? It is all falling apart.'],
'Doubt Ghoul':['Not trusting what you have learned','Are you sure? Are you really sure?','You sound so certain. I hate it.','You changed the right answer, did you not?'],
'Procrastination Ghoul':['Putting off work you know you must do','Rest first. You can study tomorrow.','You started early? Impossible!','You were going to review this. Later.'],
'Imposter Ghoul':['Feeling like a fraud in spite of real skill','They will find out you do not belong here.','You earned that one. No!','I told you that you were not ready.'],
'Groupthink Horror':['Agreeing with the group to avoid conflict','We all chose the same answer. Join us.','One of you disagreed. One is enough!','You followed us so nicely.'],
'Overconfidence Horror':['Being more certain than you are correct','So easy. Do not even read it twice.','You read it twice!','You were so sure.'],
'Bystander Horror':['Waiting because someone else might act','Someone else will answer. Just stand there.','You stepped forward!','Everyone watched. No one helped.'],
'The Spurious Correlation Horror':['Two things rise together, so one must cause the other','They rise together. Surely one causes the other!','You asked for a control group!','Correlation was all it took to fool you.'],
'The Stage-Skipper Wraith':['Mixing up the order of development','Order means nothing. Skip ahead.','One stage at a time. How dull. How strong!','You lost your place in the sequence.'],
'The Bias Ghoul':['Seeing yourself in every description','This description is about you. They all are.','You see me clearly!','You looked at the mirror, not the question.'],
'The Dread Weaver':['Fear that spreads from one thing to everything','Every door in this ward leads back to me.','You walked toward the fear!','Avoid me. It will feel better for a while.'],
'The Error Horror':['The error hidden inside every score','No score is exact. No answer is safe.','You found my margin!','You trusted a single number.'],
'The Silence Ghoul':['Rushing to fill a pause with advice','Quick, give advice. Fill the silence.','You waited. You listened!','You spoke before you understood.'],
'The Breach Wraith':['A small secret, told to just one person','Tell me. It will stay between us.','You kept the boundary!','One small exception. That is how I enter.'],
'The Doubt Colossus':['Every fear you met on the road, in one body','You came all this way to fail here.','How are you still standing?','Go home. Try again next year.']};

const Arena=(()=>{
const AIR={ /* what floats in the air: [how many, look, color, speed x, speed y] */
 res:[9,'mist','214,226,220',.25,0],ethr:[11,'mist','232,238,236',.35,-.05],abn:[7,'mist','150,176,164',.12,0],
 dev:[16,'leaf','150,170,80',.9,.7],pers:[24,'dust','255,250,225',.12,-.08],assess:[26,'dust','255,232,190',.1,.12],
 cth:[20,'ember','255,190,110',.15,-.5],final:[22,'ember','255,214,150',.5,-.35],room:[26,'dust','255,250,235',.1,.1]};
const TUNE={res:[55,340],dev:[82,700],pers:[73,900],abn:[46,260],assess:[62,420],cth:[65,480],ethr:[58,600],final:[41,380],room:[69,300]}; /* drone pitch, wind filter */
const VOICE={wraith:[150,95],spider:[210,120],ghoul:[95,55],horror:[70,38],colossus:[48,28]};
let el=null,box=null,o={},cv=null,raf=0,amb=null,beat=0,tm=new Set(),said='',low=false;
const calm=()=>RM(),later=(f,ms)=>{const t=setTimeout(()=>{tm.delete(t);if(el)f()},ms);tm.add(t);return t};
/* ---- sound, all made on the spot ---- */
let buf=null;
const ctx=()=>{if(!S.set.snd)return null;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}catch(e){return null}};
const noise=()=>{if(!buf){buf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=AC.createBufferSource();s.buffer=buf;s.loop=true;return s};
const env=(g,v,d,t)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d)};
function hiss(d,f0,f1,v,type='bandpass',at=0){if(!ctx())return;const t=AC.currentTime+at,s=noise(),f=AC.createBiquadFilter(),g=AC.createGain();f.type=type;f.Q.value=1.1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,v,d,t);s.connect(f).connect(g).connect(AC.destination);s.start(t);s.stop(t+d+.05)}
function thump(f0,f1,d,v,at=0,type='sine'){if(!ctx())return;const t=AC.currentTime+at,s=AC.createOscillator(),g=AC.createGain();s.type=type;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,v,d,t);s.connect(g).connect(AC.destination);s.start(t);s.stop(t+d+.05)}
function growl(kind,v=.09){if(!ctx())return;const[a,b]=VOICE[kind]||VOICE.ghoul,t=AC.currentTime,d=.95,s=AC.createOscillator(),s2=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.type=s2.type='sawtooth';s.frequency.setValueAtTime(a,t);s.frequency.exponentialRampToValueAtTime(b,t+d);s2.frequency.setValueAtTime(a*1.51,t);s2.frequency.exponentialRampToValueAtTime(b*1.4,t+d);l.frequency.value=23;lg.gain.value=a*.35;l.connect(lg);lg.connect(s.frequency);f.type='lowpass';f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(1100,t+.25);f.frequency.linearRampToValueAtTime(180,t+d);env(g,v,d,t);s.connect(f);s2.connect(f);f.connect(g).connect(AC.destination);[s,s2,l].forEach(x=>{x.start(t);x.stop(t+d+.05)});hiss(d,500,160,v*.7)}
function hum(place){hush();if(!ctx())return;const[p,w]=TUNE[place]||TUNE.room,t=AC.currentTime,g=AC.createGain(),n=noise(),f=AC.createBiquadFilter(),ng=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain(),d1=AC.createOscillator(),d2=AC.createOscillator(),dg=AC.createGain();
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1,t+2.5);f.type='lowpass';f.frequency.value=w;ng.gain.value=.022;l.frequency.value=.11;lg.gain.value=w*.45;l.connect(lg);lg.connect(f.frequency);n.connect(f).connect(ng).connect(g);
  d1.frequency.value=p;d2.frequency.value=p*1.503;dg.gain.value=.03;d1.connect(dg);d2.connect(dg);dg.connect(g);g.connect(AC.destination);const all=[n,l,d1,d2];all.forEach(x=>x.start());amb={g,all}}
function hush(){if(!amb)return;const{g,all}=amb;amb=null;try{const t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(.0001,t+.5);all.forEach(x=>x.stop(t+.6))}catch(e){}}
/* ---- air ---- */
function air(place){cancelAnimationFrame(raf);if(cv)cv.remove();cv=null;if(calm())return;const[n,look,col,vx,vy]=AIR[place]||AIR.room;cv=document.createElement('canvas');cv.className='air';cv.setAttribute('aria-hidden','true');el.append(cv);
  const g=cv.getContext('2d');let W=0,H=0,last=0;const size=()=>{W=cv.width=cv.clientWidth;H=cv.height=cv.clientHeight};size();
  const P=Array.from({length:n},()=>({x:Math.random(),y:Math.random(),z:.4+Math.random()*.9,a:Math.random()*7}));
  const step=t=>{if(!cv||!cv.isConnected)return;raf=requestAnimationFrame(step);if(t-last<33||document.hidden)return;last=t;if(cv.clientWidth!==W||cv.clientHeight!==H)size();if(!W||!H)return;g.clearRect(0,0,W,H);
    for(const p of P){p.a+=.03;p.x+=(vx*p.z+Math.sin(p.a)*.15)/W;p.y+=vy*p.z/H;const m=look==='mist'?.35:.03;if(p.x>1+m)p.x=-m;if(p.x<-m)p.x=1+m;if(p.y>1+m)p.y=-m;if(p.y<-m)p.y=1+m;const x=p.x*W,y=p.y*H;
      if(look==='mist'){const r=Math.max(W,H)*.22*p.z,yy=H*(.55+p.y*.45),q=g.createRadialGradient(x,yy,0,x,yy,r);q.addColorStop(0,`rgba(${col},.13)`);q.addColorStop(1,`rgba(${col},0)`);g.fillStyle=q;g.fillRect(x-r,yy-r,r*2,r*2)}
      else if(look==='leaf'){g.save();g.translate(x,y);g.rotate(p.a);g.fillStyle=`rgba(${col},.8)`;g.beginPath();g.ellipse(0,0,5*p.z,2.2*p.z*Math.abs(Math.cos(p.a*.7))+.4,0,0,7);g.fill();g.restore()}
      else{g.fillStyle=`rgba(${col},${(look==='ember'?.75:.4)*(.55+.45*Math.sin(p.a*2))})`;g.beginPath();g.arc(x,y,(look==='ember'?1.7:1.3)*p.z,0,7);g.fill()}}};
  raf=requestAnimationFrame(step)}
/* ---- camera ---- */
function cam(x,s,ms){const i=el&&el.querySelector('.scn');if(!i||calm())return;i.style.transition=`transform ${ms}ms cubic-bezier(.2,.7,.2,1)`;i.style.transform=`translateX(${x}%) scale(${s})`}
function jolt(p){if(!el||calm()||!el.animate)return;const f=[[0,0],[-p,p*.6],[p*.9,-p*.5],[-p*.6,-p*.4],[p*.4,p*.3],[0,0]].map(a=>({transform:`translate(${a[0]}px,${a[1]}px)`}));el.animate(f,{duration:260+p*12,easing:'ease-out'})}
/* everything holds still for a moment when a blow lands */
function hold(ms){if(!el||calm()||!el.getAnimations)return;const a=el.getAnimations({subtree:true}).filter(x=>x.playState==='running'&&!(x.animationName));a.forEach(x=>x.pause());setTimeout(()=>a.forEach(x=>{try{x.play()}catch(e){}}),ms)}
function edge(c){const v=box&&box.querySelector('.vig');if(!v)return;v.classList.remove(c);void v.offsetWidth;v.classList.add(c)}
/* ---- words ---- */
function bubble(at,text,ms=2600){if(!el||!at)return;el.querySelectorAll('.spk2').forEach(x=>{if(x._at===at)x.remove()});const b=document.createElement('div');b._at=at;b.className='spk2 '+(at.classList.contains('left')?'l':'r');b.textContent=text;el.append(b);
  const E=el.getBoundingClientRect(),f=at.getBoundingClientRect(),w=b.offsetWidth,mid=f.left-E.left+f.width/2,wide=E.width>=900,x=Math.max(8,Math.min(E.width-w-8,wide?(at.classList.contains('left')?mid+f.width*.17:mid-f.width*.2-w):mid-w/2));if(wide)b.classList.add('side');b.style.left=x+'px';const im=at.querySelector('img.on'),ih=im&&im.naturalWidth?Math.min(f.height,f.width*im.naturalHeight/im.naturalWidth):f.height;b.style.top=wide?'76px':Math.max(at.classList.contains('beast')?106:52,f.bottom-E.top-ih-b.offsetHeight-2)+'px';later(()=>b.remove(),ms)}
function call(text,sub){if(!el)return;el.querySelectorAll('.call').forEach(x=>x.remove());const c=document.createElement('div');c.className='call'+(sub?'':' sm');c.innerHTML=`<b>${esc(text)}</b>${sub?`<span>${esc(sub)}</span>`:''}`;el.append(c);later(()=>c.remove(),sub?2300:1000)}
const lore=()=>LORE[o.name]||LORE['Doubt Ghoul'];
return{
 lore:n=>LORE[n],
 /* st: the stage element, x: {place,kind,name} for a monster, {place} for friends */
 enter(st,x){this.leave();el=st;box=st.closest('.fit');o=x;said='';if(box&&!box.querySelector('.vig')){const v=document.createElement('div');v.className='vig';v.setAttribute('aria-hidden','true');box.append(v)}
   air(x.place);hum(x.place);el.classList.toggle('flicker',x.place==='abn');cam(0,1.14,0);later(()=>cam(0,1.04,2200),40);if(x.name)this.arrive(x)},
 arrive(x){Object.assign(o,x);el.classList.remove('rage');later(()=>growl(o.kind),650);call(o.name,lore()[0]);later(()=>bubble(ST&&ST.foeEl(),lore()[1],3000),2500)},
 leave(){hush();clearInterval(beat);beat=0;cancelAnimationFrame(raf);tm.forEach(clearTimeout);tm.clear();if(cv)cv.remove();cv=null;if(box)box.classList.remove('danger');low=false;el=box=null;o={}},
 /* the monster creeps closer while you think */
 think(on){const f=ST&&ST.foeEl&&ST.foeEl();if(f)f.classList.toggle('near',!!on)},
 swing(){cam(-2,1.1,300);hiss(.2,500,2600,.09)},
 /* you land a blow; big = three or more in a row */
 land(big,left,label){if(!el)return;cam(-3,big?1.18:1.12,160);later(()=>cam(0,1.04,900),320);hold(big?110:60);jolt(big?11:6);thump(big?150:190,38,big?.42:.26,big?.34:.22);hiss(.16,2400,500,big?.16:.1);if(label)call(label);buzz(big?[20,30,40]:20);
   if(o.name){later(()=>growl(o.kind,.05),120);if(left!==undefined&&left>0&&left<=.5&&said!=='low'){said='low';el.classList.add('rage');later(()=>bubble(ST&&ST.foeEl(),lore()[2]),500)}}},
 /* you are hit */
 hurt(big,quiet){if(!el)return;cam(3,1.12,140);later(()=>cam(0,1.04,900),320);hold(70);jolt(big?13:8);edge('hit');hiss(.3,3200,300,.16,'highpass');thump(110,34,.4,.32);if(o.name){growl(o.kind,.08);if(!quiet)later(()=>bubble(ST&&ST.foeEl(),lore()[3]),350)}},
 /* one heart, or little health, left */
 danger(on){on=!!on;if(!box||on===low)return;low=on;box.classList.toggle('danger',!!on);clearInterval(beat);beat=0;if(on){const b=()=>{if(document.hidden)return;thump(58,40,.16,.16);thump(52,36,.18,.12,.24)};b();beat=setInterval(b,1100)}},
 fall(){if(!el)return;hold(160);jolt(14);cam(-2,1.2,1200);later(()=>cam(0,1.04,1200),1300);growl(o.kind,.13);thump(90,24,1.1,.36,.35);hiss(1.1,900,90,.16,'lowpass',.3)},
 block(){if(!el)return;thump(520,260,.18,.12,0,'triangle');hiss(.1,4000,1500,.08);call('Blocked')},
 bubble,call,cheerUp(){hiss(.5,700,1500,.05);hiss(.7,900,1300,.05,'bandpass',.1)},tick(last){thump(last?700:440,last?700:440,.12,.08,0,'triangle')},lock(){thump(300,300,.05,.05,0,'square')}}
})();
/* leaving the app or switching tabs silences the place */
document.addEventListener('visibilitychange',()=>{try{if(AC){document.hidden?AC.suspend():AC.resume()}}catch(e){}});
