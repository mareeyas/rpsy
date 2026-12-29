'use strict';
/* RPsy app logic: lessons, battle quizzes, flashcards, progress. This file: helpers, saved state, sound, XP, dialogs, navigation. Screens are in home.js, learn.js, play.js, profile.js, journey.js and online.js. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RGC=false; /* guidance-counselor path is built later; RPsy only for now */
const KEY='rpsy3',RANKS=['Novice Observer','Apprentice Listener','Junior Clinician','Case Analyst','Seasoned Practitioner','Master Mentor','Grand Sage'];
const NOTE={r:'PRC psychologist exam: Advanced Theories of Personality 20%, Psychological Counseling and Psychotherapy 25%, Advanced Psychological Assessment 30%, Advanced Abnormal Psychology 25%. You need a general average of 75% with no subject below 60%. Check the current program with the PRC Board of Psychology.',g:'Subjects named in RA 9258 Sec. 15 and Board Resolution 02 s.2008: Foundations of Guidance; Counseling Theories, Tools and Techniques; Psychological Testing; Organization and Administration of Guidance Services; Group Process and Program Development. Confirm current weights with the PRC Board for Guidance and Counseling.'};
const BADGES=[['first','First answer','Answer your first question correctly','check'],['c5','On Fire','Reach a 5-answer combo','flame'],['c10','Unstoppable','Reach a 10-answer combo','flame'],['perf','Flawless','Finish a run of 5+ with no misses','star'],['s3','Habit','3-day streak','sun'],['s7','Dedicated','7-day streak','sun'],['q50','Scholar','Answer 50 questions','book'],['q150','Veteran','Answer 150 questions','book'],['f20','Card Shark','Review 20 flashcards','cards'],['boss','Exam ready','Score 75%+ on a Boss Exam of 10+','exam'],['daily','Daily Doer','Complete a Daily Challenge','sun'],['m80','Master','80%+ mastery in a subject','star'],['spd','Speedster','12+ correct in a Speed Round','timer'],['hero','Collector','Unlock 5 psychologists','me'],['pvp','Duelist','Win a live battle against other players','friends'],['ch1','Chapter One','Finish the first chapter of the journey','map'],['story','Citadel reached','Finish the whole journey to licensure','gate'],['les5','Good student','Finish 5 lessons','book'],['les20','Well read','Finish 20 lessons','book']];

/* ---------- state ---------- */
const init=()=>({v:3,xp:0,streak:0,last:'',p:'r',hero:'',done:{},fa:{},err:[],cards:{},hist:[],sess:null,les:{},day:{d:'',q:0,f:0,g:0,c:0},badges:{},daily:'',tot:{a:0,c:0,f:0,best:0},story:{},hk:0,amb:'',set:{snd:1,theme:'auto',fz:1,mo:0,all:0}});
/* hk: the level a player had before psychologists joined through the story. Everyone unlocked by then stays unlocked, and so do the side modes */
const hkOf=x=>x.hk!==undefined?x.hk:x.xp>0?Math.floor(Math.sqrt(x.xp/40))+1:0;
let S=load();
function load(){const o=init();try{const r=localStorage.getItem(KEY);if(r){const x=JSON.parse(r);Object.assign(o,x,{hk:hkOf(x)})}else{const old=localStorage.getItem('pa');if(old){const x=JSON.parse(old);['xp','streak','last','p','done','fa','err','cards','hist','les'].forEach(k=>{if(x[k]!==undefined)o[k]=x[k]});o.hk=hkOf({xp:o.xp})}}}catch(e){}
  const d=init();o.set=Object.assign(d.set,o.set);o.tot=Object.assign(d.tot,o.tot);o.day=Object.assign(d.day,o.day);if(!o.badges)o.badges={};if(!o.story)o.story={};if(!RGC)o.p='r';return o}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(window.OL)OL.queue()};
const pad=n=>String(n).padStart(2,'0'),ld=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())},td=()=>ld(Date.now());
const lvl=()=>Math.floor(Math.sqrt(S.xp/40))+1,pc=(a,b)=>b?Math.round(100*a/b):0,rank=()=>RANKS[Math.min(lvl()-1,RANKS.length-1)];
const subs=()=>D.filter(s=>s.p.includes(S.p)),core=()=>subs().filter(s=>!s.sup),sub=id=>D.find(x=>x.id===id);
const mast=s=>{let a=0,c=0;s.q.forEach((q,i)=>{const v=S.fa[s.id+'.'+i];if(v!==undefined){a++;c+=v}});if(a>=2)return pc(c,a);const d=S.done[s.id];return !a&&d&&d.a>=2?pc(d.c,d.a):null};
const unlocked=s=>{if(s.sup)return true;const c=core(),i=c.indexOf(s);if(!i)return true;const m=mast(c[i-1]);return m!==null&&m>=60};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const seeded=(a,seed)=>{let h=0;for(const c of seed)h=(h*31+c.charCodeAt(0))>>>0;const r=()=>(h=(h*1664525+1013904223)>>>0)/4294967296;a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const hero=()=>R3.byId[S.hero]||R3.ROSTER[0];
/* four guides from the start; the others join where their ideas are taught */
const heroOpen=r=>r.lv===1||r.lv<=S.hk||r.id===S.hero||!!window.JN&&JN.met(r.id),unlockedHeroes=()=>R3.ROSTER.filter(heroOpen);
const lessonsOf=id=>(typeof LESSONS!=='undefined'&&LESSONS[id])||[],lesDone=(id,i)=>!!S.les[id+':'+i],lessonsDone=()=>Object.keys(S.les).filter(k=>k.includes(':')&&S.les[k]).length,lessonsAll=()=>subs().reduce((a,s)=>a+lessonsOf(s.id).length,0);
const short=s=>s.n.replace(/^Advance /,'').replace('Law & Ethics: ','Ethics: ');
const totalQ=()=>subs().reduce((a,s)=>a+s.q.length,0);

/* ---------- fx: sound, confetti, toasts ---------- */
let AC=null;
const SND={ok:()=>{if(!fighting())SFX.good()},no:()=>{if(!fighting())SFX.bad()},up:()=>SFX.rise(),tap:()=>SFX.tap(),win:()=>SFX.victory()};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const RM=()=>S.set.mo||matchMedia('(prefers-reduced-motion:reduce)').matches;
let parts=[],raf=0;
function confetti(n=70,x,y){if(RM())return;const c=$('#fx'),g=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;const cols=['#f2c230','#e8ede6','#2f6b58','#c9d3ca'];x=x??innerWidth/2;y=y??innerHeight*.4;
  for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*11,vy:-Math.random()*11-3,r:Math.random()*6,w:5+Math.random()*6,h:3+Math.random()*5,c:cols[i%cols.length],l:1});
  if(!raf)(function f(){g.clearRect(0,0,c.width,c.height);parts=parts.filter(p=>p.l>0);parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.vx*=.99;p.r+=.2;p.l-=.011;g.save();g.globalAlpha=Math.max(p.l,0);g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.h/2,p.w,p.h);g.restore()});raf=parts.length?requestAnimationFrame(f):(g.clearRect(0,0,c.width,c.height),0)})()}
let TQ=[];
function toast(m,icn){if(TQ.some(x=>x[0]===m))return;TQ.push([m,icn]);if(TQ.length<3)showToast()}
/* good news waits until the fight is over */
const fighting=()=>!!ST&&(V==='quiz'||V==='battle');let HB=[],HT=[];
function flushNews(){if(fighting())return;const b=HB,t=HT;HB=[];HT=[];if(b.length)toast((b.length>1?'New badges: ':'Badge: ')+b.join(', '),'star');t.forEach(x=>toast(...x))}
function showToast(){const n=TQ.find(x=>!x[2]);if(!n)return;n[2]=1;const e=document.createElement('div');e.className='toast';e.innerHTML=(n[1]?ic(n[1]):'')+'<span>'+esc(n[0])+'</span>';$('#toasts').append(e);setTimeout(()=>{e.remove();TQ.splice(TQ.indexOf(n),1);showToast()},TQ.length>2?1700:2600)}
function floatText(t,el,cls){const r=(el||document.body).getBoundingClientRect(),e=document.createElement('div');e.className='flt '+(cls||'');e.textContent=t;e.style.left=(r.left+r.width/2)+'px';e.style.top=(r.top+r.height/3+scrollY)+'px';document.body.append(e);setTimeout(()=>e.remove(),1100)}

/* ---------- core game logic ---------- */
function touch(){const t=td();if(S.last!==t){const y=ld(Date.now()-864e5);S.streak=S.last===y?S.streak+1:1;S.last=t}if(S.day.d!==t)S.day={d:t,q:0,f:0,g:0,c:0}}
function gain(n,el){const o=lvl();S.xp+=n;touch();if(el)floatText('+'+n+' XP',el);if(lvl()>o){const f=fighting(),say=(m,i)=>f?HT.push([m,i]):toast(m,i);if(!f){SND.up();confetti(120)}say('Level '+lvl()+'. You are now '+rank()+'.','star')}}
function award(id){if(S.badges[id])return;S.badges[id]=td();const b=BADGES.find(x=>x[0]===id);if(fighting())return HB.push(b[1]);toast('Badge: '+b[1],b[3]);SND.up();confetti(50)}
function checkBadges(ctx){ctx=ctx||{};if(S.tot.c>=1)award('first');if(S.tot.best>=5)award('c5');if(S.tot.best>=10)award('c10');if(S.streak>=3)award('s3');if(S.streak>=7)award('s7');if(S.tot.a>=50)award('q50');if(S.tot.a>=150)award('q150');if(S.tot.f>=20)award('f20');if(subs().some(s=>(mast(s)||0)>=80))award('m80');if(unlockedHeroes().length>=5)award('hero');{const n=lessonsDone();if(n>=5)award('les5');if(n>=20)award('les20')}
  if(ctx.perf)award('perf');if(ctx.boss)award('boss');if(ctx.daily)award('daily');if(ctx.spd)award('spd')}
function dueCards(){const L=[];subs().forEach(s=>s.c.forEach((c,i)=>{const k=s.id+'.'+i,d=S.cards[k];if(!d||d.due<=td())L.push({k,c,s,seen:d?d.seen||0:0})}));return L.sort((a,b)=>a.seen-b.seen)}
function readiness(){const L=core(),m=L.map(mast).filter(x=>x!==null),offN=(D.off&&D.off[S.p]||[]).length;const cov=m.length/(L.length+offN),avg=m.length?m.reduce((a,b)=>a+b,0)/m.length:0;const mk=S.hist.filter(h=>h.p==S.p&&h.n>=10&&h.m=='mock').slice(-3);return{v:Math.round(avg*cov),cons:mk.length>=3&&mk.every(h=>h.s>=75),mk:mk.length}}

/* ---------- stage handling ---------- */
let ST=null;
function killStage(){Arena.leave();if(ST){try{ST.dispose()}catch(e){}ST=null}}
function mount(el,o){killStage();if(!el)return null;try{ST=R3.stage(el,o)}catch(e){console.warn('Stage failed',e);ST=null}return ST}
const portrait=(id,px,cls)=>`<img class="${cls||'pt'}" src="${R3.face(id)}" alt="" draggable="false" loading="lazy" decoding="async">`;
const LAIR={wraith:'ethr',spider:'abn',ghoul:'cth',horror:'res',colossus:'final'};
const place=z=>{if(z.story)return z.story.c>=0&&window.JN?JN.chapters[z.story.c].id:'room';const one=new Set(z.items.map(i=>i.s));if(one.size===1&&SUBIC[z.items[0].s])return z.items[0].s;return LAIR[z.fk]||'room'};
/* in-page question box (browser pop-ups are blocked in some places) */
function ask(o,yes,no){closeAsk();const m=document.createElement('div');m.className='modal';m.id='ask';m.setAttribute('role','alertdialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','askt');const back=document.activeElement;
  m.innerHTML=`<div class="sheet"><h3 id="askt">${esc(o.t)}</h3>${o.m?`<p>${esc(o.m)}</p>`:''}<div class="row2"><button class="btn ghost" id="askn">${esc(o.no||'Cancel')}</button><button class="btn ${o.bad?'bad':'pri'}" id="asky">${esc(o.yes||'Yes')}</button></div></div>`;
  document.body.append(m);const end=f=>{m.remove();if(back&&back.isConnected)back.focus({preventScroll:true});if(f)f()};$('#asky').onclick=()=>end(yes);$('#askn').onclick=()=>end(no);m.onclick=e=>{if(e.target===m)end(no)};m.onkeydown=e=>{if(e.key==='Escape')end(no)};$('#askn').focus({preventScroll:true})}
function closeAsk(){const m=$('#ask');if(m)m.remove()}

/* ---------- navigation / chrome ---------- */
let V='home',A=null,TM=0;
const VIEWS={};
function go(v,a){closeMenu();closePop();closeAsk();killStage();if(v!=='cards'&&window.CARDCTX){window.CARDCTX=null;FREE=null}clearInterval(TM);V=v;A=a;render();scrollTo(0,0);if(HB.length||HT.length)setTimeout(flushNews,600);if(window.FR)setTimeout(FR.flush,900)}
function render(){touch();applySet();chrome();save();document.body.classList.toggle('inq',V==='quiz'||V==='battle'||V==='lobby'||V==='scene');document.body.dataset.view=V;VIEWS[V]()}
function applySet(){const h=document.documentElement;if(S.set.theme==='auto')h.removeAttribute('data-theme');else h.setAttribute('data-theme',S.set.theme);h.style.setProperty('--fz',S.set.fz);h.classList.toggle('rm',!!S.set.mo)}
function chrome(){const L=lvl(),b=40*(L-1)**2,n=40*L*L;
  if(!S.hero&&V==='hero')return void($('#hd').innerHTML='<b class="logo">RPsy</b>');
  $('#hd').innerHTML=`<button class="ib mn" id="mn" aria-label="Menu" aria-haspopup="dialog">${ic('menu')}</button>${V==='home'?'<b class="logo">RPsy</b>':`<button class="logo rd" data-v="home">${ic('back')}<b>Back to the road</b></button>`}<div class="chips"><span class="chip" title="Day streak">${ic('flame')}${S.streak}<em>${S.streak==1?'day':'days'}</em></span><span class="chip lvc" title="${rank()}">Level ${L}<i style="--p:${pc(S.xp-b,n-b)}%"></i></span></div>`;$('#mn').onclick=openMenu;if(window.FR)FR.badge()}

/* ---------- the menu: everything that is not the story lives here ---------- */
const MENU=()=>{const due=S.tot.f||S.les?dueCards().filter(c=>c.seen).length:0;return[
 ['Story',[['home','map','The road','Go on with the story'],['map','lamp','All chapters',JN.lamps()+' of 7 lamps lit']]],
 ['Study',[['study','book','Subjects and lessons'],['cards','cards','Flashcards',due?due+' to review today':''],['find','search','Search']]],
 ['Side quests',[['today','sun','Today','Daily challenge and missions'],['play','sword','Practice','Exams, speed rounds, weak spots'],['vs','friends','Friends',window.FR&&FR.news()?FR.news()+' new':'Battle with one tap'],['rank','rank','Leaderboard']]],
 ['You',[['hero','me','Your psychologists',unlockedHeroes().length+' of '+R3.ROSTER.length+' with you'],['me','chart','Progress and settings',window.OL&&OL.user()?'':'Sign in to keep your progress']]]]};
function openMenu(){const m=$('#menu'),cur=({sub:'study',lesson:'study',chapter:'map',res:'home',vsres:'vs',invite:'vs'})[V]||V;SND.tap();
  m.innerHTML=`<div class="drawer" role="dialog" aria-modal="true" aria-label="Menu"><div class="dtop"><b>Menu</b><button class="ib" id="mx" aria-label="Close menu">${ic('close')}</button></div>${MENU().map(g=>`<h2>${g[0]}</h2>${g[1].map(x=>`<button class="mi ${cur===x[0]?'on':''}" data-v="${x[0]}" ${cur===x[0]?'aria-current="page"':''}>${ic(x[1])}<span><b>${x[2]}</b>${x[3]?`<small>${esc(x[3])}</small>`:''}</span></button>`).join('')}`).join('')}</div>`;
  m.hidden=false;['#hd','#app'].forEach(q=>$(q).inert=true);document.body.style.overflow='hidden';$('#mx').onclick=()=>closeMenu(1);m.onclick=e=>{if(e.target===m)closeMenu(1)};
  m.onkeydown=e=>{if(e.key==='Escape')return closeMenu(1);if(e.key==='Tab'){const f=$$('button',m),a=document.activeElement;if(e.shiftKey&&a===f[0]){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&a===f.at(-1)){e.preventDefault();f[0].focus()}}};$('#mx').focus({preventScroll:true})}
function closeMenu(back){const m=$('#menu');if(!m||m.hidden)return;m.hidden=true;m.innerHTML='';['#hd','#app'].forEach(q=>$(q).inert=false);document.body.style.overflow='';if(back&&$('#mn'))$('#mn').focus({preventScroll:true})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b&&!b.disabled){SND.tap();go(b.dataset.v,b.dataset.a)}});

