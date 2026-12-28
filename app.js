'use strict';
/* RPsy app logic: lessons, battle quizzes, flashcards, progress. Questions live in data.js and book-data.js, lessons in learn-*.js, pictures in cast.js. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RGC=false; /* guidance-counselor path is built later; RPsy only for now */
const KEY='rpsy3',RANKS=['Novice Observer','Apprentice Listener','Junior Clinician','Case Analyst','Seasoned Practitioner','Master Mentor','Grand Sage'];
const NOTE={r:'PRC psychologist exam: Advanced Theories of Personality 20%, Psychological Counseling and Psychotherapy 25%, Advanced Psychological Assessment 30%, Advanced Abnormal Psychology 25%. You need a general average of 75% with no subject below 60%. Check the current program with the PRC Board of Psychology.',g:'Subjects named in RA 9258 Sec. 15 and Board Resolution 02 s.2008: Foundations of Guidance; Counseling Theories, Tools and Techniques; Psychological Testing; Organization and Administration of Guidance Services; Group Process and Program Development. Confirm current weights with the PRC Board for Guidance and Counseling.'};
const TIPS=['Say the term aloud before you flip a card.','Spaced practice beats cramming. Come back tomorrow!','Your mistakes are your best teachers. Check the Mistakes tab.','Mix subjects in a Boss Exam to build stamina for the real exam.','Explain a concept in your own words. If you can teach it, you know it.'];
const BADGES=[['first','First answer','Answer your first question correctly','check'],['c5','On Fire','Reach a 5-answer combo','flame'],['c10','Unstoppable','Reach a 10-answer combo','flame'],['perf','Flawless','Finish a run of 5+ with no misses','star'],['s3','Habit','3-day streak','sun'],['s7','Dedicated','7-day streak','sun'],['q50','Scholar','Answer 50 questions','book'],['q150','Veteran','Answer 150 questions','book'],['f20','Card Shark','Review 20 flashcards','cards'],['boss','Exam ready','Score 75%+ on a Boss Exam of 10+','exam'],['daily','Daily Doer','Complete a Daily Challenge','sun'],['m80','Master','80%+ mastery in a subject','star'],['spd','Speedster','12+ correct in a Speed Round','timer'],['hero','Collector','Unlock 5 psychologists','me'],['pvp','Duelist','Win a live battle against other players','friends'],['ch1','Chapter One','Finish the first chapter of the journey','map'],['story','Citadel reached','Finish the whole journey to licensure','gate'],['les5','Good student','Finish 5 lessons','book'],['les20','Well read','Finish 20 lessons','book']];

/* ---------- state ---------- */
const init=()=>({v:3,xp:0,streak:0,last:'',p:'r',hero:'',done:{},fa:{},err:[],cards:{},hist:[],sess:null,les:{},day:{d:'',q:0,f:0,g:0,c:0},badges:{},daily:'',tot:{a:0,c:0,f:0,best:0},story:{},set:{snd:1,theme:'auto',fz:1,mo:0}});
let S=load();
function load(){const o=init();try{const r=localStorage.getItem(KEY);if(r)Object.assign(o,JSON.parse(r));else{const old=localStorage.getItem('pa');if(old){const x=JSON.parse(old);['xp','streak','last','p','done','fa','err','cards','hist','les'].forEach(k=>{if(x[k]!==undefined)o[k]=x[k]})}}}catch(e){}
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
const unlockedHeroes=()=>R3.ROSTER.filter(r=>r.lv<=lvl());
const lessonsOf=id=>(typeof LESSONS!=='undefined'&&LESSONS[id])||[],lesDone=(id,i)=>!!S.les[id+':'+i],lessonsDone=()=>Object.keys(S.les).filter(k=>k.includes(':')&&S.les[k]).length,lessonsAll=()=>subs().reduce((a,s)=>a+lessonsOf(s.id).length,0);
const short=s=>s.n.replace(/^Advance /,'').replace('Law & Ethics: ','Ethics: ');
const totalQ=()=>subs().reduce((a,s)=>a+s.q.length,0);

/* ---------- fx: sound, confetti, toasts ---------- */
let AC=null;
function tone(seq,type='sine',vol=.07){if(!S.set.snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;seq.forEach(([f,d,o],i)=>{const os=AC.createOscillator(),g=AC.createGain();os.type=type;os.frequency.value=f;g.gain.setValueAtTime(0,t+o);g.gain.linearRampToValueAtTime(vol,t+o+.01);g.gain.exponentialRampToValueAtTime(.0001,t+o+d);os.connect(g).connect(AC.destination);os.start(t+o);os.stop(t+o+d+.02)})}catch(e){}}
const SND={ok:()=>tone([[660,.12,0],[880,.18,.09]],'triangle'),no:()=>tone([[220,.22,0],[160,.3,.12]],'sawtooth',.05),up:()=>tone([[523,.12,0],[659,.12,.1],[784,.12,.2],[1046,.3,.3]],'triangle'),tap:()=>tone([[520,.05,0]],'sine',.04),win:()=>tone([[523,.1,0],[659,.1,.1],[784,.1,.2],[659,.1,.3],[1046,.4,.4]],'triangle')};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const RM=()=>S.set.mo||matchMedia('(prefers-reduced-motion:reduce)').matches;
let parts=[],raf=0;
function confetti(n=70,x,y){if(RM())return;const c=$('#fx'),g=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;const cols=['#f2c230','#e8ede6','#2f6b58','#c9d3ca'];x=x??innerWidth/2;y=y??innerHeight*.4;
  for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*11,vy:-Math.random()*11-3,r:Math.random()*6,w:5+Math.random()*6,h:3+Math.random()*5,c:cols[i%cols.length],l:1});
  if(!raf)(function f(){g.clearRect(0,0,c.width,c.height);parts=parts.filter(p=>p.l>0);parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.vx*=.99;p.r+=.2;p.l-=.011;g.save();g.globalAlpha=Math.max(p.l,0);g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.h/2,p.w,p.h);g.restore()});raf=parts.length?requestAnimationFrame(f):(g.clearRect(0,0,c.width,c.height),0)})()}
let TQ=[];
function toast(m,icn){if(TQ.some(x=>x[0]===m))return;TQ.push([m,icn]);if(TQ.length<3)showToast()}
function showToast(){const n=TQ.find(x=>!x[2]);if(!n)return;n[2]=1;const e=document.createElement('div');e.className='toast';e.innerHTML=(n[1]?ic(n[1]):'')+'<span>'+esc(n[0])+'</span>';$('#toasts').append(e);setTimeout(()=>{e.remove();TQ.splice(TQ.indexOf(n),1);showToast()},TQ.length>2?1700:2600)}
function floatText(t,el,cls){const r=(el||document.body).getBoundingClientRect(),e=document.createElement('div');e.className='flt '+(cls||'');e.textContent=t;e.style.left=(r.left+r.width/2)+'px';e.style.top=(r.top+r.height/3+scrollY)+'px';document.body.append(e);setTimeout(()=>e.remove(),1100)}

/* ---------- core game logic ---------- */
function touch(){const t=td();if(S.last!==t){const y=ld(Date.now()-864e5);S.streak=S.last===y?S.streak+1:1;S.last=t}if(S.day.d!==t)S.day={d:t,q:0,f:0,g:0,c:0}}
function gain(n,el){const o=lvl();S.xp+=n;touch();if(el)floatText('+'+n+' XP',el);if(lvl()>o){SND.up();confetti(120);const nh=R3.ROSTER.filter(r=>r.lv===lvl());toast('Level '+lvl()+'. You are now '+rank()+'.','star');if(nh.length)setTimeout(()=>toast(nh.map(h=>h.n).join(', ')+' can now join you.','me'),900)}}
function award(id){if(S.badges[id])return;S.badges[id]=td();const b=BADGES.find(x=>x[0]===id);toast('Badge: '+b[1],b[3]);SND.up();confetti(50)}
function checkBadges(ctx){ctx=ctx||{};if(S.tot.c>=1)award('first');if(S.tot.best>=5)award('c5');if(S.tot.best>=10)award('c10');if(S.streak>=3)award('s3');if(S.streak>=7)award('s7');if(S.tot.a>=50)award('q50');if(S.tot.a>=150)award('q150');if(S.tot.f>=20)award('f20');if(subs().some(s=>(mast(s)||0)>=80))award('m80');if(unlockedHeroes().length>=5)award('hero');{const n=lessonsDone();if(n>=5)award('les5');if(n>=20)award('les20')}
  if(ctx.perf)award('perf');if(ctx.boss)award('boss');if(ctx.daily)award('daily');if(ctx.spd)award('spd')}
function dueCards(){const L=[];subs().forEach(s=>s.c.forEach((c,i)=>{const k=s.id+'.'+i,d=S.cards[k];if(!d||d.due<=td())L.push({k,c,s,seen:d?d.seen||0:0})}));return L.sort((a,b)=>a.seen-b.seen)}
function readiness(){const L=core(),m=L.map(mast).filter(x=>x!==null),offN=(D.off&&D.off[S.p]||[]).length;const cov=m.length/(L.length+offN),avg=m.length?m.reduce((a,b)=>a+b,0)/m.length:0;const mk=S.hist.filter(h=>h.p==S.p&&h.n>=10&&h.m=='mock').slice(-3);return{v:Math.round(avg*cov),cons:mk.length>=3&&mk.every(h=>h.s>=75),mk:mk.length}}

/* ---------- stage handling ---------- */
let ST=null;
function killStage(){if(ST){try{ST.dispose()}catch(e){}ST=null}}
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
function go(v,a){closePop();closeAsk();killStage();if(v!=='cards'&&window.CARDCTX){window.CARDCTX=null;FREE=null}clearInterval(TM);V=v;A=a;render();scrollTo(0,0)}
function render(){touch();applySet();chrome();save();document.body.classList.toggle('inq',V==='quiz'||V==='battle'||V==='lobby'||V==='scene');document.body.dataset.view=V;VIEWS[V]()}
function applySet(){const h=document.documentElement;if(S.set.theme==='auto')h.removeAttribute('data-theme');else h.setAttribute('data-theme',S.set.theme);h.style.setProperty('--fz',S.set.fz);h.classList.toggle('rm',!!S.set.mo)}
function chrome(){const L=lvl(),b=40*(L-1)**2,n=40*L*L;
  $('#hd').innerHTML=`<button class="logo" data-v="home" aria-label="RPsy, home"><b>RPsy</b><span>Board exam reviewer</span></button><div class="chips"><span class="chip" title="Day streak">${ic('flame')}${S.streak}<em>${S.streak==1?'day':'days'}</em></span><span class="chip lvc" title="${rank()}">Level ${L}<i style="--p:${pc(S.xp-b,n-b)}%"></i></span><button class="ib" data-v="find" aria-label="Search">${ic('search')}</button></div>`;
  const T=[['home','Home'],['map','Journey','map'],['play','Practice','sword'],['rank','Ranks'],['me','Me']];
  const cur=({sub:'map',lesson:'map',cards:'map',chapter:'map',scene:'map',quiz:'play',res:'play',vs:'play',lobby:'play',battle:'play',vsres:'play',hero:'me'})[V]||V;
  $('#tb').innerHTML=T.map(t=>`<button data-v="${t[0]}" class="${cur===t[0]?'on':''}" ${cur===t[0]?'aria-current="page"':''}>${ic(t[2]||t[0])}<span>${t[1]}</span></button>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b&&!b.disabled){SND.tap();go(b.dataset.v,b.dataset.a)}});

/* ---------- HOME ---------- */
const bub=(on,t)=>`<span class="bub ${on?'on':''}" ${t?`aria-label="${t}"`:'aria-hidden="true"'}></span>`;
let tipI=0;
VIEWS.home=function(){
  if(!S.hero)return go('hero',{first:1});
  const h=hero(),r=readiness(),d=S.day,due=dueCards().length,n=window.JN&&JN.next();
  const all=subs().map(s=>[s,mast(s)]).filter(x=>x[1]!==null).sort((a,b)=>a[1]-b[1]);
  const lastH=S.hist.filter(x=>x.p==S.p).slice(-8),nl=nextLesson();
  const ms=[[d.q>=5,'Answer 5 questions',Math.min(d.q,5)+' of 5'],[d.f>=3,'Review 3 flashcards',Math.min(d.f,3)+' of 3'],[d.g>=1,'Finish 1 battle',Math.min(d.g,1)+' of 1']],all3=ms.every(x=>x[0]);
  $('#app').innerHTML=`<section class="stage big" id="st"><div class="lead">${n?JN.homeLead(n):'<h1>You reached the Citadel</h1><p>Replay any chapter, or keep your score steady with practice exams.</p><button class="btn acc" data-v="map">Open the journey</button>'}</div><p class="say" id="say">${esc(TIPS[0])}</p></section>
  ${S.sess?`<button class="btn pri wide" id="rs">${ic('play')}Resume your ${esc(MODES[S.sess.type].n)}</button>`:''}
  <div class="cols"><div>
   <section class="sheetc"><h2>Today</h2>
    <button class="line" id="dc">${bub(S.daily===td())}<span><b>Daily challenge</b><small>${S.daily===td()?'Done today. You can replay it.':'10 mixed questions, 50 extra XP'}</small></span>${ic('next')}</button>
    <button class="line" data-v="cards">${bub(!due)}<span><b>Flashcards</b><small>${due?due+(due==1?' card is':' cards are')+' due for review':'All caught up'}</small></span>${ic('next')}</button>
    ${nl?`<button class="line" id="nl">${bub(0)}<span><b>Lesson: ${esc(nl[2].t)}</b><small>${esc(short(sub(nl[0])))}</small></span>${ic('next')}</button>`:''}
   </section>
   <section class="sheetc"><h2>Missions</h2>${ms.map(m=>`<div class="line still">${bub(m[0],m[0]?'Done':'Not done')}<span><b>${m[1]}</b></span><em>${m[2]}</em></div>`).join('')}
    <button class="btn ${all3&&!d.c?'acc':'ghost'} wide" id="cl" ${all3&&!d.c?'':'disabled'}>${d.c?'Reward collected':all3?'Collect 30 XP':'Finish all three for 30 XP'}</button></section>
  </div><div>
   <section class="sheetc"><h2>Exam readiness</h2><div class="ready"><strong>${r.v}%</strong><div class="pass"><i style="width:${r.v}%"></i><u></u></div><small class="passl">Passing average is 75%</small></div>
    <p class="mu">${r.cons?'Your last three practice exams all reached 75%.':`Take three practice exams of 10 or more questions for a steadier estimate. Done so far: ${r.mk}.`}</p>
    ${all.length?`<dl class="kv"><dt>Weakest</dt><dd>${esc(short(all[0][0]))}, ${all[0][1]}%</dd><dt>Strongest</dt><dd>${esc(short(all.at(-1)[0]))}, ${all.at(-1)[1]}%</dd></dl>`:''}
    ${lastH.length?`<div class="bars" aria-label="Your last ${lastH.length} scores">${lastH.map(x=>`<i style="--h:${Math.max(x.s,4)}%"><em>${x.s}</em></i>`).join('')}</div>`:''}</section>
   ${window.OL&&!OL.user()?`<section class="sheetc"><h2>Keep your progress</h2><p class="mu">Sign in to use the same progress on every device and to play with friends.</p><button class="btn pri" data-v="me">Sign in</button></section>`:''}
  </div></div>`;
  mount($('#st'),{mode:'hero',hero:h.id,side:'side',bg:n?JN.chapters[n[0]].id:'final'});
  const say=()=>{tipI++;const e=$('#say');if(!e)return;e.textContent=tipI%2?h.bio:TIPS[(tipI>>1)%TIPS.length];if(ST)ST.wave();SND.tap()};
  $('#st').addEventListener('tap3d',say);
  const rs=$('#rs');if(rs)rs.onclick=()=>go('quiz');if(window.JN)JN.bindHome();if($('#nl'))$('#nl').onclick=()=>go('lesson',{id:nl[0],i:nl[1]});
  $('#dc').onclick=startDaily;
  const cl=$('#cl');cl.onclick=()=>{if(S.day.c||!all3)return;S.day.c=1;gain(30,cl);confetti(60);SND.win();render()};
};

/* ---------- LEARN ---------- */
const nextLesson=()=>{const n=window.JN&&JN.next(),pref=n&&JN.chapters[n[0]].subj,ids=subs().map(s=>s.id);if(pref)ids.unshift(pref);for(const id of ids){const i=lessonsOf(id).findIndex((_,k)=>!lesDone(id,k));if(i>=0)return[id,i,lessonsOf(id)[i]]}return null};
VIEWS.sub=function(){const ctx=A&&typeof A==='object'?A:null,s=sub(ctx?ctx.id:A),dn=ctx?(window.JN&&JN.done(ctx.ch,ctx.k)):S.les[s.id],m=mast(s),L=lessonsOf(s.id);
  $('#app').innerHTML=`<button class="btn link" ${ctx?'id="bk2"':'data-v="map"'}>${ic('back')}${ctx?'Chapter':'Journey'}</button>
  <header class="plate"><img src="${ART}s-${SUBIC[s.id]?s.id:'room'}.webp" alt=""><div><h1>${esc(short(s))}</h1><p>${s.q.length} questions, ${s.c.length} cards. ${m===null?'Not started yet.':'Mastery '+m+'%.'}</p></div></header>
  ${L.length?`<section class="sheetc"><h2>Lessons</h2>${L.map((x,i)=>`<button class="line" data-les="${i}">${bub(lesDone(s.id,i),lesDone(s.id,i)?'Finished':'Not finished')}<span><b>${esc(x.t)}</b><small>${x.q.length} practice questions</small></span>${ic('next')}</button>`).join('')}</section>`:''}
  <section class="sheetc"><h2>Summary</h2><p>${esc(s.l)}</p>${s.k?`<details class="how"><summary>Quick facts to memorize</summary>${Array.isArray(s.k)?'<ul class="kf">'+s.k.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul>':'<p>'+esc(s.k)+'</p>'}</details>`:''}
  <button class="btn ${dn?'ghost':'pri'}" id="rd" ${dn?'disabled':''}>${dn?'Summary reviewed':ctx?'Continue the chapter (15 XP)':'I can say this in my own words (15 XP)'}</button></section>
  <h2>Key terms</h2><p class="mu">Read the description, name the term, then tap to check.</p><div class="mini">${s.c.map(c=>`<button class="flip"><span class="ff">${esc(c[1])}</span><span class="fb"><b>${esc(c[0])}</b>${c[2]?`<em class="exs">Example: ${esc(c[2])}</em>`:''}</span></button>`).join('')}</div>
  <div class="row2"><button class="btn acc" id="dr">${ic('sword')}10-question battle</button><button class="btn ghost" id="dr2">All ${s.q.length} questions</button></div>`;
  $$('.flip').forEach(b=>b.onclick=()=>{b.classList.toggle('on');SND.tap()});$$('[data-les]').forEach(b=>b.onclick=()=>{SND.tap();go('lesson',{id:s.id,i:+b.dataset.les,ctx})});
  if(ctx)$('#bk2').onclick=()=>go('chapter',ctx.ch);$('#rd').onclick=()=>{S.les[s.id]=1;gain(15,$('#rd'));if(ctx)return JN.briefDone(ctx.ch,ctx.k);save();setTimeout(()=>go('sub',s.id),500)};
  $('#dr').onclick=()=>start('drill',[s],10,{boss:1});$('#dr2').onclick=()=>start('drill',[s],s.q.length,{boss:1});
};
VIEWS.lesson=function(){const{id,i,ctx}=A||{},L=lessonsOf(id),x=L[i];if(!x)return go('map');const s=sub(id);
  $('#app').innerHTML=`<article class="lesson"><button class="btn link" id="lb0">${ic('back')}${esc(short(s))}</button>
  <h1>${esc(x.t)}</h1>${x.p.map(t=>`<p>${esc(t)}</p>`).join('')}
  <h2>Key ideas</h2><dl class="ideas">${x.k.map(k=>`<div><dt>${esc(k[0])}</dt><dd>${esc(k[1])}</dd></div>`).join('')}</dl>
  <h2>Compare</h2><div class="tw" tabindex="0" role="region" aria-label="Comparison table"><table><thead><tr>${x.tb.h.map(t=>`<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>${x.tb.r.map(r=>`<tr>${r.map((t,k)=>k?`<td>${esc(t)}</td>`:`<th scope="row">${esc(t)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>
  <aside class="memo">${ic('bulb')}<div><b>Remember it</b><p>${esc(x.m)}</p></div></aside>
  <section class="case"><h2>Try a case</h2><p>${esc(x.c.s)}</p><p><b>${esc(x.c.q)}</b></p><button class="btn ghost" id="ca">Show the answer</button><p id="cat" hidden>${esc(x.c.a)}</p></section>
  <div class="row2"><button class="btn acc" id="lq">${ic('exam')}Practice ${x.q.length} questions</button><button class="btn ghost" id="ld">${lesDone(id,i)?(L[i+1]?'Next lesson':'Back to subject'):'Mark as learned (15 XP)'}</button></div></article>`;
  $('#lb0').onclick=()=>go('sub',ctx||id);$('#ca').onclick=()=>{$('#cat').hidden=false;$('#ca').remove();SND.tap()};
  $('#lq').onclick=()=>start('drill',null,0,{boss:1,items:shuf(x.i.map(k=>({s:id,i:k}))),lesson:{id,i}});
  $('#ld').onclick=()=>{if(!lesDone(id,i))finishLesson(id,i,$('#ld'));L[i+1]?go('lesson',{id,i:i+1,ctx}):go('sub',ctx||id)}};
function finishLesson(id,i,el){if(lesDone(id,i))return;S.les[id+':'+i]=1;gain(15,el);toast('Lesson finished. 15 XP','book');checkBadges();save()}
VIEWS.find=function(){$('#app').innerHTML='<h1>Search</h1><input id="q" class="inp" placeholder="Search lessons, cards and questions" aria-label="Search" autofocus><div id="r"></div>';
  $('#q').oninput=e=>{const t=e.target.value.toLowerCase().trim();let h='';if(t.length>1)subs().forEach(s=>{if((s.n+s.l).toLowerCase().includes(t))h+=`<button class="line" data-s="${s.id}">${icS(s)}<span><b>${esc(short(s))}</b><small>Subject</small></span>${ic('next')}</button>`;lessonsOf(s.id).forEach((x,i)=>{if((x.t+x.p.join(' ')+x.k.flat().join(' ')).toLowerCase().includes(t))h+=`<button class="line" data-l="${s.id}:${i}">${ic('book')}<span><b>${esc(x.t)}</b><small>Lesson</small></span>${ic('next')}</button>`});s.c.forEach(c=>{if((c[0]+c[1]).toLowerCase().includes(t))h+=`<div class="hit"><small>Card</small> <b>${esc(c[0])}</b>: ${esc(c[1])}</div>`});s.q.forEach(q=>{if(q.q.toLowerCase().includes(t))h+=`<div class="hit"><small>Question</small> ${esc(q.q)}<br><span class="mu">Answer: ${esc(q.o[0])}</span></div>`})});
    $('#r').innerHTML=h||(t.length>1?'<p class="mu">No matches.</p>':'');$$('[data-s]').forEach(a=>a.onclick=()=>go('sub',a.dataset.s));$$('[data-l]').forEach(a=>a.onclick=()=>{const[x,i]=a.dataset.l.split(':');go('lesson',{id:x,i:+i})})}};

/* ---------- PLAY ---------- */
const MODES={battle:{n:'Monster Battle',lives:3,inst:1},daily:{n:'Daily Challenge',lives:3,inst:1},speed:{n:'Speed Round',lives:0,inst:1,time:60},drill:{n:'Drill',lives:0,inst:1},weak:{n:'Weak Spots',lives:0,inst:1},mock:{n:'Practice Exam',lives:0,inst:0},story:{n:'Story Battle',lives:3,inst:1}};
VIEWS.play=function(){const tot=totalQ(),L=subs(),row=(id,i,t,d,extra)=>`<button class="line" id="${id}" ${extra||''}>${ic(i)}<span><b>${t}</b><small>${d}</small></span>${ic('next')}</button>`;
  $('#app').innerHTML=`<h1>Practice</h1><p class="mu">${tot} questions with explanations.</p>
  <button class="feature" id="m1"><img class="fb0" src="${ART}s-cth.webp" alt=""><img class="fm" src="${ART}m-ghoul-1.webp" alt=""><span><b>Monster Battle</b><small>8 questions, 3 hearts. Correct answers hit the monster. Wrong answers hit you.</small></span></button>
  <button class="feature two" id="m6"><img class="fb0" src="${ART}s-room.webp" alt=""><img class="fm a" src="${ART}p-${hero().id}-2.webp" alt=""><img class="fm b" src="${ART}p-${hero().id==='horney'?'anna':'horney'}-0.webp" alt=""><span><b>Battle Friends</b><small>2 to 4 players answer the same questions live. The room keeps the score.</small></span></button>
  <section class="sheetc">${row('m4','exam','Practice Exam','One minute per question. Answers at the end.','aria-expanded="false"')}
   <div id="bx" class="lens" hidden><p class="mu">How many questions?</p><div class="chipsrow">${[10,25,50,100,tot].filter((v,i,a)=>v<=tot&&a.indexOf(v)==i).map(v=>`<button class="btn ghost" data-n="${v}">${v===tot?'All '+v:v}</button>`).join('')}</div></div>
   ${row('m2','timer','Speed Round','60 seconds. Build a streak of correct answers.')}${row('m3','sun','Daily Challenge',S.daily===td()?'Done today. You can replay it.':'10 questions, 50 extra XP')}${row('m5','mend','Weak Spots',S.err.length?`Retry ${S.err.length} question${S.err.length==1?'':'s'} you missed`:'Questions you miss are saved here')}${row('m7','cards','Flashcards',dueCards().length+' due for review','data-v="cards"')}</section>
  <h2>By subject</h2><div class="tiles">${L.map(s=>`<button class="tile" data-v="sub" data-a="${s.id}">${thumb(s.id)}<span><b>${esc(short(s))}</b><small>${s.q.length} questions</small></span></button>`).join('')}</div>`;
  $('#m1').onclick=()=>start('battle',L,8,{boss:1});$('#m2').onclick=()=>start('speed',L,300);$('#m3').onclick=startDaily;
  $('#m4').onclick=()=>{const b=$('#bx');b.hidden=!b.hidden;$('#m4').setAttribute('aria-expanded',String(!b.hidden))};
  $$('[data-n]').forEach(b=>b.onclick=()=>start('mock',L,+b.dataset.n));
  $('#m6').onclick=()=>go('vs');
  $('#m5').onclick=()=>{if(!S.err.length)return toast('No saved mistakes yet.','check');startWeak()};
};
function startDaily(){const L=subs(),t=td();let items=[];L.forEach(s=>s.q.forEach((q,i)=>items.push({s:s.id,i})));items=seeded(items,t+S.p).slice(0,10);start('daily',null,0,{boss:1,items})}
function startWeak(){const L=subs(),ids=new Set(S.err.map(e=>e.s+'.'+e.i)),items=[];L.forEach(s=>s.q.forEach((q,i)=>{if(ids.has(s.id+'.'+i))items.push({s:s.id,i})}));if(!items.length)return toast('No saved mistakes yet.','check');start('weak',null,0,{boss:1,items:shuf(items)})}
function pickFoe(z,kind,name){const K=R3M.KINDS,k=kind||R3M.list[Math.random()*R3M.list.length|0],nm=K[k].names;z.fk=k;z.foe=name||nm[Math.random()*nm.length|0];z.hits=0}
function start(type,L,n,o){o=o||{};let items=o.items;
  if(!items){const prior=new Set(S.err.map(e=>e.s+'.'+e.i));items=[];L.forEach(s=>s.q.forEach((q,i)=>items.push({s:s.id,i,w:prior.has(s.id+'.'+i),u:S.fa[s.id+'.'+i]===undefined?0:1})));items=shuf(items);if(type==='drill')items.sort((a,b)=>(b.w|0)-(a.w|0));if(type==='story')items.sort((a,b)=>a.u-b.u);items=items.slice(0,n)}
  items=items.map(x=>({s:x.s,i:x.i,p:shuf([0,1,2,3])}));const M=MODES[type];
  const story=o.story||null,hp=story?story.need:type==='mock'?0:type==='speed'?2:3;
  S.sess={type,items,k:0,ans:[],lesson:o.lesson||null,lives:M.lives,max:M.lives,combo:0,best:0,gxp:0,pu:2,shield:0,hits:0,hp,wave:1,kills:0,story,won:0,foe:'',fk:'',end:M.time?Date.now()+M.time*1000:type=='mock'?Date.now()+items.length*60000:0,done:false};
  if(M.inst)pickFoe(S.sess,o.foe&&o.foe.kind,o.foe&&o.foe.name);
  save();go('quiz')}
function defeatFoe(z){z.kills=(z.kills||0)+1;toast(z.foe+' is defeated.','skull');SND.win();confetti(80);
  if(z.story){z.won=1;return}
  setTimeout(()=>{if(S.sess!==z||V!=='quiz')return;pickFoe(z);z.wave=(z.wave||1)+1;if(ST){ST.setEnemy(z.fk);ST.enemyShow()}hud();save()},ST?1100:200)}
VIEWS.quiz=function(){const z=S.sess;if(!z)return go('home');const M=MODES[z.type];
  $('#app').innerHTML=`<div class="fit"><div class="qtop"><button class="ib" id="qx" aria-label="Leave this run">${ic('close')}</button><div class="seg3" id="qp"></div><div class="hud"><span id="hl"></span><span class="cmb" id="cb"></span></div></div>
  ${M.inst?`<div class="stage bat" id="st"><div class="foe" id="foe"><b id="fn"></b><span class="hp"><i id="hpi"></i></span></div></div>`:''}
  <div id="qa" class="qbody"></div></div>`;
  if(M.inst){mount($('#st'),{mode:'battle',hero:hero().id,enemy:{kind:z.fk},bg:place(z)});if(ST&&z.story&&z.won)ST.enemyDie&&ST.enemyDie()}
  $('#qx').onclick=()=>ask({t:'Leave this run?',m:z.end?'The clock keeps running, but you can come back while there is time.':'Your place is saved, so you can continue later.',yes:'Leave',no:'Keep going'},()=>{clearInterval(TM);go('home')});
  if(z.end){clearInterval(TM);TM=setInterval(()=>{const l=Math.max(0,z.end-Date.now()),e=$('#tm');if(e){e.textContent=z.type=='speed'?Math.ceil(l/1e3)+'s':Math.floor(l/6e4)+':'+pad(l/1e3%60|0);e.classList.toggle('low',l<10000)}if(!l){clearInterval(TM);finish()}},250)}
  qstep()};
function hud(){const z=S.sess;$('#qp').innerHTML=z.type=='speed'?'<b id="tm" class="tm"></b>':z.items.map((it,k)=>`<i class="${k<z.k?(z.ans[k]===0?'ok':z.type=='mock'?'dn':'no'):k==z.k?'cur':''}"></i>`).join('');
  $('#hl').setAttribute('aria-label',z.max?z.lives+' hearts left':'');$('#hl').innerHTML=z.max?Array.from({length:z.max},(_,i)=>`<span class="ht ${i<z.lives?'':'gone'}">${ic('heart')}</span>`).join('')+(z.shield?'<span class="ht sh">'+ic('shield')+'</span>':''):'';
  const c=$('#cb');c.textContent=z.combo>=2?z.combo+' in a row':'';c.classList.toggle('on',z.combo>=2);
  const hp=$('#hpi');if(hp)hp.style.width=z.hp?Math.max(0,100-100*z.hits/z.hp)+'%':'0%';const fn=$('#fn');if(fn)fn.textContent=z.foe+(z.story?'':(z.wave>1?', wave '+z.wave:''))}
function qstep(){const z=S.sess;if(!z)return;if(z.k>=z.items.length)return finish();const M=MODES[z.type],it=z.items[z.k],s=sub(it.s),q=s.q[it.i],mock=z.type=='mock',got=z.ans[z.k];hud();
  $('#qa').innerHTML=`<div class="qmeta"><span class="tag">${esc(short(s))}</span><span class="mu">${z.type=='speed'?'':(z.k+1)+' of '+z.items.length}</span>${mock?'<b id="tm" class="tm"></b>':''}${z.pu>0&&M.inst&&z.type!='speed'?`<button class="btn link pu" id="pu">Remove two (${z.pu} left)</button>`:''}</div>
  <h2 class="qq">${esc(q.q)}</h2><div id="ops">${it.p.map((j,idx)=>`<button class="opt" data-j="${j}"><span class="lt">${'ABCD'[idx]}</span><span>${esc(q.o[j])}</span></button>`).join('')}</div>
  <div id="ex"></div>`;
  $$('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.j));const pu=$('#pu');if(pu)pu.onclick=()=>{if(z.pu<1||z.ans[z.k]!==undefined)return;z.pu--;shuf(it.p.filter(j=>j!==0)).slice(0,2).forEach(j=>{const b=$(`.opt[data-j="${j}"]`);b.disabled=true;b.classList.add('x')});pu.remove();save();SND.tap()};
  }
function answer(j){const z=S.sess,it=z.items[z.k];if(z.ans[z.k]!==undefined)return;const s=sub(it.s),q=s.q[it.i],ok=j===0,M=MODES[z.type],mock=z.type=='mock',key=s.id+'.'+it.i;
  z.ans[z.k]=j;const d=S.done[s.id]||(S.done[s.id]={a:0,c:0});d.a++;if(ok)d.c++;S.fa[key]=ok?1:0;S.tot.a++;if(ok)S.tot.c++;touch();S.day.q++;
  const ei=S.err.findIndex(e=>e.s+'.'+e.i==key);if(ok&&ei>=0)S.err.splice(ei,1);else if(!ok&&ei<0)S.err.push({s:s.id,i:it.i});
  let pop=null;const btn=$(`.opt[data-j="${j}"]`);
  if(ok){z.combo++;z.best=Math.max(z.best,z.combo);S.tot.best=Math.max(S.tot.best,z.combo);const x=(mock?15:10)+Math.min(z.combo,6)*2;z.gxp+=x;gain(x,btn);SND.ok();buzz(15);if(z.combo===5&&!z.shield&&M.lives){z.shield=1;toast('Shield earned. Your next miss costs no heart.','shield')}
    const alive=z.hp&&z.hits<z.hp&&!z.won;if(alive)z.hits++;const dead=alive&&z.hits>=z.hp;
    if(dead)defeatFoe(z);
    if(ST&&M.inst){if(alive)ST.attack(()=>{if(dead){ST.enemyDie();ST.cheer()}else ST.enemyHit()});else ST.cheer()}}
  else{z.combo=0;if(M.lives){if(z.shield){z.shield=0;toast('Your shield took the hit.','shield')}else z.lives--}SND.no();buzz([40,40,40]);
    if(ST&&M.inst){ST.enemyAttack()}}
  if(mock){z.k++;save();return qstep()}
  $$('.opt').forEach(b=>{const jj=+b.dataset.j;b.disabled=true;if(jj===0)b.classList.add('c');else if(jj===j)b.classList.add('w')});
  hud();save();checkBadges();
  let moved=0;const go2=()=>{if(moved)return;moved=1;if(z.won&&z.story)return finish();const dead=M.lives&&z.lives<=0;z.k++;save();if(dead)return finish();qstep()};
  if(ok){$('#ex').innerHTML=`<button class="exp ok slim" id="nx">${ic('check')}Correct${z.combo>1?', '+z.combo+' in a row':''} <small>Tap to continue</small></button>`;$('#nx').onclick=go2;setTimeout(go2,z.type=='speed'?650:1300)}
  else{const t0=Date.now();popup({ok:false,title:'Not quite',correct:q.o[0],why:Array.isArray(q.x)?q.x[0]:q.x,yours:q.o[j],yw:Array.isArray(q.x)?q.x[j]:''},()=>{if(z.type=='speed'&&z.end)z.end+=Date.now()-t0;go2()})}}
/* popup explaining the correct answer after a miss (no scrolling needed) */
function popup(o,onClose){closePop();const m=document.createElement('div');m.className='modal';m.id='pop';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="sheet"><h3>${o.ok?'Correct':esc(o.title||'Not quite')}</h3><p class="ans"><small>Correct answer</small><b>${esc(o.correct)}</b></p><p class="why">${esc(o.why||'')}</p>${o.yours?`<p class="mu yours">You chose: ${esc(o.yours)}${o.yw?'. '+esc(o.yw):''}</p>`:''}<button class="btn pri wide" id="popgo">Continue</button></div>`;
  document.body.append(m);const done=()=>{if(!m.isConnected)return;m.remove();onClose&&onClose()};$('#popgo').onclick=done;m.onclick=e=>{if(e.target===m)done()};m._done=done;$('#popgo').focus({preventScroll:true})}
function closePop(){const m=$('#pop');if(m)m.remove()}

document.addEventListener('keydown',e=>{if(V!=='quiz'||!S.sess||e.target.tagName==='INPUT'||$('#ask'))return;const k=e.key;if('1234'.includes(k)&&k.length==1){const b=$$('.opt')[+k-1];if(b&&!b.disabled)b.click()}else if((k==='Enter'||k===' ')&&$('#pop')){e.preventDefault();$('#pop')._done()}else if((k==='Enter'||k===' ')&&$('#nx')){e.preventDefault();$('#nx').click()}});
function finish(){clearInterval(TM);const z=S.sess;if(!z||z.done)return;z.done=true;const M=MODES[z.type];
  const n=z.type=='speed'||z.lives<=0&&M.lives||(z.story&&z.won)?z.ans.filter(x=>x!==undefined).length:z.items.length;const ans=z.items.slice(0,Math.max(n,z.ans.length)),ok=ans.filter((it,k)=>z.ans[k]===0).length,tot=Math.max(ans.length,1),sc=pc(ok,tot);
  const dead=M.lives&&z.lives<=0&&!z.won,won=z.story?!!z.won:sc>=75;
  S.hist.push({t:td(),s:sc,n:tot,p:S.p,m:z.type});S.hist=S.hist.slice(-60);touch();S.day.g++;
  let bonus=ok>=tot*.75?25:5;const perf=!dead&&ok===tot&&tot>=5;if(perf)bonus+=25;
  let first=false;if(z.type=='daily'&&S.daily!==td()){S.daily=td();bonus+=50;first=true}
  if(!z.story)bonus+=Math.min(z.kills||0,6)*5;
  let jn=null;if(z.story&&window.JN){jn=JN.stageResult(z,sc,dead);bonus+=jn.bonus}
  gain(bonus);
  checkBadges({perf,daily:z.type=='daily',boss:z.type=='mock'&&tot>=10&&sc>=75,spd:z.type=='speed'&&ok>=12});
  if(z.lesson&&sc>=60)finishLesson(z.lesson.id,z.lesson.i);const res={z,ok,tot,sc,dead,won,bonus,first,jn,stars:jn?jn.stars:sc>=85?3:sc>=60?2:sc>0?1:0};S.sess=null;save();A=res;go('res',res)}
VIEWS.res=function(){const{z,ok,tot,sc,dead,won,bonus,stars,first}=A,M=MODES[z.type],by={};
  z.items.slice(0,Math.max(tot,z.ans.length)).forEach((it,k)=>{if(z.ans[k]===undefined)return;const s=sub(it.s);by[s.n]=by[s.n]||[0,0];by[s.n][1]++;if(z.ans[k]===0)by[s.n][0]++});
  const msg=dead?'You ran out of hearts. Read the explanations below and try again.':z.type=='speed'?`Time is up! You got ${ok} right. Best combo: x${z.best}.`:sc>=75?'Great result. Keep practicing a little every day.':'Read the explanations below. Questions you missed are saved in your Mistakes tab.';
  const ln=z.lesson&&lessonsOf(z.lesson.id)[z.lesson.i+1];
  $('#app').innerHTML=`<div class="stage win" id="st"><div class="lead"><h1>${dead?'You were defeated':z.story?(won?z.foe+' is defeated':'The monster survived'):(z.kills?z.kills+' monster'+(z.kills>1?'s':'')+' defeated':'Run finished')}</h1></div></div>
  <div class="resh"><div class="big" id="bg">0%</div><div><div class="stars" aria-label="${stars} of 3 stars">${[0,1,2].map(i=>`<span class="${i<stars?'on':''}">${ic('star')}</span>`).join('')}</div><p><b>${ok} of ${tot} correct</b>, ${bonus} bonus XP${first?' for today’s challenge':''}</p><p class="mu">${msg}</p></div></div>
  ${A.jn?window.JN.resButtons(A):z.lesson?`<div class="row2"><button class="btn acc" id="nl2">${ln?'Next lesson':'Back to subject'}</button><button class="btn ghost" id="ag">Practice again</button></div>`:'<div class="row2"><button class="btn acc" id="ag">Play again</button><button class="btn ghost" data-v="home">Home</button></div>'}
  ${S.err.length?`<button class="btn ghost wide" id="wk">${ic('mend')}Retry ${S.err.length} saved mistake${S.err.length>1?'s':''}</button>`:''}
  <p class="mu">Score by subject: ${Object.entries(by).map(([n,v])=>esc(n.replace('Advance ',''))+' '+v[0]+' of '+v[1]).join(', ')||'none'}</p>
  <h2>Explanations</h2>${z.items.slice(0,Math.max(tot,z.ans.length)).map((it,k)=>{if(z.ans[k]===undefined)return'';const q=sub(it.s).q[it.i],g=z.ans[k];return `<details class="rat ${g===0?'ok':'no'}"><summary>${ic(g===0?'check':'cross')}<span>${esc(q.q)}</span></summary><p><b>Answer:</b> ${esc(q.o[0])}</p><p class="mu">${esc(Array.isArray(q.x)?q.x[0]:q.x)}${g!==0&&Array.isArray(q.x)?'<br>Your answer ('+esc(q.o[g])+'): '+esc(q.x[g]||''):''}</p></details>`}).join('')}`;
  const el=$('#st');mount(el,{mode:'hero',side:'side',hero:hero().id,bg:place(z)});if(ST){setTimeout(()=>ST&&(won||sc>=60?ST.cheer():ST.hurt()),400)}
  if(!dead&&sc>=60){confetti(90);SND.win()}
  let v=0;const bg=$('#bg'),t=setInterval(()=>{v+=Math.max(1,sc/25|0);if(v>=sc){v=sc;clearInterval(t)}bg.textContent=v+'%'},30);
  if($('#nl2'))$('#nl2').onclick=()=>ln?go('lesson',{id:z.lesson.id,i:z.lesson.i+1}):go('sub',z.lesson.id);
  if(A.jn)window.JN.bindRes(A);else if(z.lesson)$('#ag').onclick=()=>start('drill',null,0,{boss:1,items:shuf(z.items.map(x=>({s:x.s,i:x.i}))),lesson:z.lesson});else $('#ag').onclick=()=>{if(z.type=='daily')startDaily();else if(z.type=='weak')startWeak();else{const L=z.type=='drill'&&z.items.length&&new Set(z.items.map(i=>i.s)).size==1?[sub(z.items[0].s)]:subs();start(z.type,L,z.type=='speed'?300:z.items.length,{boss:!!z.hp})}};
  const wk=$('#wk');if(wk)wk.onclick=startWeak};

/* ---------- FLASHCARDS & MISTAKES ---------- */
let CT='rev',FREE=null;
VIEWS.cards=function(){const L=FREE||dueCards(),ctxc=!!window.CARDCTX,tabs=ctxc?'':`<div class="seg"><button class="${CT=='rev'?'on':''}" data-t="rev">Flashcards</button><button class="${CT=='err'?'on':''}" data-t="err">Mistakes (${S.err.length})</button></div>`;
  if(CT==='err')return mistakes(tabs);
  if(!L.length){$('#app').innerHTML=`<h1>Flashcards</h1>${tabs}<div class="sheetc center"><h3>All caught up</h3><p class="mu">Cards come back after 1, 3, 7 and 14 days to help you remember them.</p><button class="btn pri" id="fa">Study all ${subs().reduce((a,s)=>a+s.c.length,0)} cards anyway</button></div>`;$$('[data-t]').forEach(b=>b.onclick=()=>{CT=b.dataset.t;render()});$('#fa').onclick=()=>{FREE=shuf(subs().flatMap(s=>s.c.map((c,i)=>({k:s.id+'.'+i,c,s,free:1}))));render()};return}
  const c=L[0];$('#app').innerHTML=`<h1>${ctxc?'Warm-up cards':'Flashcards'}</h1>${tabs}<p class="mu chint">${L.length} ${FREE?'left in this set':'due'}, from ${esc(short(c.s))}. Say the term aloud, then turn the card over.</p>
  <div class="fscene"><div class="fcard" id="fc" tabindex="0" role="button" aria-label="Flip card"><div class="fside ffr"><small class="ft">Description</small><div class="${c.c[1].length>90?'long':''}">${esc(c.c[1])}</div><small>What is this called? Tap to turn over.</small></div><div class="fside fbk"><small class="ft">Term</small><div class="term">${esc(c.c[0])}</div>${c.c[2]?`<p class="exs"><b>In real life:</b> ${esc(c.c[2])}</p>`:''}</div></div></div>
  <div class="row2" id="bt" style="visibility:hidden"><button class="btn no" id="no">Missed it</button><button class="btn ok" id="yes">Got it</button></div>${FREE?`<button class="btn link" id="ex">${ctxc?'Back to chapter':'End study set'}</button>`:''}`;
  $$('[data-t]').forEach(b=>b.onclick=()=>{CT=b.dataset.t;render()});const ex=$('#ex');if(ex)ex.onclick=()=>{FREE=null;if(ctxc)return JN.cardsExit();render()};
  const fc=$('#fc');let flipped=false,sx=null,dx=0;const flip=()=>{flipped=!flipped;fc.classList.toggle('flipped',flipped);$('#bt').style.visibility=flipped?'visible':'hidden';SND.tap()};
  const rate=y=>{if(!flipped)return;fc.classList.add(y?'out-r':'out-l');if(!c.free){const d=S.cards[c.k]||{b:0},b=y?Math.min(d.b+1,4):0,iv=[0,1,3,7,14][b];S.cards[c.k]={b,seen:Date.now(),due:y?ld(Date.now()+iv*864e5):td()}}else{FREE.shift()}S.day.f++;S.tot.f++;if(y){gain(5,fc);SND.ok()}else SND.no();save();checkBadges();setTimeout(()=>{if(FREE&&!FREE.length){FREE=null;if(ctxc)return JN.cardsDone()}render()},280)};
  fc.onpointerdown=e=>{sx=e.clientX;dx=0;fc.setPointerCapture(e.pointerId);fc.style.transition='none'};
  fc.onpointermove=e=>{if(sx===null)return;dx=e.clientX-sx;if(flipped&&Math.abs(dx)>8)fc.style.transform=`translateX(${dx}px) rotateZ(${dx/20}deg) rotateY(180deg)`};
  fc.onpointerup=()=>{if(sx===null)return;fc.style.transition='';const d=dx;sx=null;fc.style.transform='';if(Math.abs(d)<8)flip();else if(flipped&&Math.abs(d)>90)rate(d>0)};
  fc.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}};
  $('#yes').onclick=()=>rate(true);$('#no').onclick=()=>rate(false)};
function mistakes(tabs){$('#app').innerHTML=`<h1>Flashcards</h1>${tabs}`+(S.err.length?S.err.map((e,i)=>{const s=sub(e.s),q=s.q[e.i];return `<div class="sheetc"><small class="ft">${esc(short(s))}</small><p><b>${esc(q.q)}</b></p><p>Answer: <b>${esc(q.o[0])}</b></p><p class="mu">${esc(Array.isArray(q.x)?q.x[0]:q.x)}</p></div>`}).join('')+'<button class="btn acc wide" id="re">Retry these in battle</button>':'<div class="sheetc center"><p>No saved mistakes. Wrong answers are collected here automatically.</p></div>');
  $$('[data-t]').forEach(b=>b.onclick=()=>{CT=b.dataset.t;render()});const r=$('#re');if(r)r.onclick=startWeak}

/* ---------- HERO PICKER ---------- */
VIEWS.hero=function(){const first=A&&A.first,sel=S.hero||R3.ROSTER[0].id;
  $('#app').innerHTML=`<h1>${first?'Who will you study with?':'Your psychologists'}</h1><p class="mu">${first?'Choose a guide for your lessons and battles. You can change your guide at any time.':'Reach higher levels to study with more of them. You are level '+lvl()+'.'}</p>
  <div class="stage pick" id="st"><div class="lead" id="pl" aria-live="polite"></div></div>
  <div class="roster">${R3.ROSTER.slice().sort((a,b)=>a.lv-b.lv).map(r=>{const u=r.lv<=lvl();return `<button class="rc ${u?'':'lk'}" data-h="${r.id}" aria-label="${esc(r.n)}${u?'':', opens at level '+r.lv}">${portrait(r.id)}<b>${esc(r.n)}</b>${u?'':`<small>Level ${r.lv}</small>`}</button>`}).join('')}</div>
  <p class="mu">These are illustrated interpretations, not photographs.</p>`;
  const show=id=>{const r=R3.byId[id],u=r.lv<=lvl();if(ST){ST.setHero(id);$('#st').classList.toggle('shut',!u)}
    $('#pl').innerHTML=`<h2>${esc(r.n)}</h2><small>${esc(r.y)}</small><p>${esc(r.bio)}</p>${u?`<button class="btn ${id===S.hero?'ghost on':'acc'}" id="ch">${id===S.hero?'Your guide':'Choose '+esc(r.n.split(' ').at(-1))}</button>`:`<p class="lkd">${ic('lock')}Opens at level ${r.lv}</p>`}`;
    $$('.rc').forEach(b=>b.classList.toggle('sel',b.dataset.h===id));const ch=$('#ch');if(ch)ch.onclick=()=>{S.hero=id;save();SND.up();if(first)go('home');else{render();toast(r.n+' is now your guide.','me')}}};
  mount($('#st'),{mode:'hero',side:'side',hero:sel,bg:'assess'});show(sel);$$('.rc').forEach(b=>b.onclick=()=>{SND.tap();show(b.dataset.h);if(ST)ST.wave();const r=$('#st').getBoundingClientRect();if(r.top<0)$('#st').scrollIntoView({behavior:RM()?'auto':'smooth',block:'start'})})};

/* ---------- ME ---------- */
VIEWS.me=function(){const L=lvl(),b=40*(L-1)**2,n=40*L*L,h=hero(),nb=Object.keys(S.badges).length;
  $('#app').innerHTML=`<section class="prof">${portrait(h.id,160,'pt xl')}<div><h1>${rank()}</h1><p>Level ${L}, studying with ${esc(h.n)}</p><div class="xp"><i style="width:${pc(S.xp-b,n-b)}%"></i></div><small class="mu">${n-S.xp} XP to the next level</small></div></section>
  ${window.OL?OL.card():''}
  <dl class="stats"><div><dt>Day streak</dt><dd>${S.streak}</dd></div><div><dt>Answered</dt><dd>${S.tot.a}</dd></div><div><dt>Accuracy</dt><dd>${pc(S.tot.c,S.tot.a)}%</dd></div><div><dt>Lessons</dt><dd>${lessonsDone()}</dd></div></dl>
  <button class="btn ghost wide" data-v="hero">${ic('me')}Change your psychologist</button>
  <section class="sheetc"><h2>Mastery by subject</h2>${subs().map(s=>{const m=mast(s);return `<button class="mrow" data-v="sub" data-a="${s.id}"><span>${esc(short(s))}</span><span class="pbar"><i style="width:${m||0}%"></i></span><b>${m===null?'New':m+'%'}</b></button>`}).join('')}</section>
  <section class="sheetc"><h2>Badges</h2><p class="mu">${nb} of ${BADGES.length} earned</p><div class="badges">${BADGES.map(x=>`<div class="bdg ${S.badges[x[0]]?'on':''}">${ic(S.badges[x[0]]?x[3]:'lock')}<span><b>${esc(x[1])}</b><small>${esc(x[2])}</small></span></div>`).join('')}</div></section>
  <section class="sheetc set"><h2>Settings</h2>
   <label><span>Sound</span><input type="checkbox" id="s1" ${S.set.snd?'checked':''}></label>
   <label><span>Less motion</span><input type="checkbox" id="s2" ${S.set.mo?'checked':''}></label>
   <label><span>Brightness</span><select id="s3" class="inp"><option value="auto">Same as device</option><option value="dark">Dark</option><option value="light">Light</option></select></label>
   <label><span>Text size</span><input type="range" id="s4" min=".9" max="1.3" step=".05" value="${S.set.fz}"></label>
   <button class="btn link badt" id="s5">Erase my progress</button></section>
  <details class="how"><summary>About this app</summary><p>All questions are original practice questions written for this app. They are not actual or leaked board exam questions. Practice scores do not predict or guarantee your real PRC result. Clinical content follows standard textbooks and DSM-5-TR and is not cited question by question. Please check with your textbooks and the current PRC program before relying on any question.</p><p>The psychologists are illustrated interpretations made for this app. They are not photographs, and the words they say are written by the app, not quotations.</p></details>`;
  if(window.OL)OL.bind();
  $('#s3').value=S.set.theme;
  $('#s1').onchange=e=>{S.set.snd=+e.target.checked;save();SND.tap()};$('#s2').onchange=e=>{S.set.mo=+e.target.checked;save();applySet()};$('#s3').onchange=e=>{S.set.theme=e.target.value;save();applySet()};$('#s4').oninput=e=>{S.set.fz=+e.target.value;save();applySet()};
  $('#s5').onclick=()=>ask({t:'Erase all your progress?',m:window.OL&&OL.user()?'This clears your progress on every device where you are signed in. It cannot be undone.':'This clears your XP, answers, cards and journey on this device. It cannot be undone.',yes:'Erase it',no:'Keep it',bad:1},async()=>{const set=S.set,hero=S.hero;S=init();S.set=set;S.hero=hero;S.rst=Date.now();save();if(window.OL&&OL.user())await OL.push();go('home')})};

/* ---------- boot ---------- */
if(S.sess&&S.sess.end&&S.sess.end<Date.now())S.sess=null;
if(S.sess&&!MODES[S.sess.type])S.sess=null;
if(S.sess&&S.sess.items&&S.sess.items.some(it=>!sub(it.s)||!sub(it.s).q[it.i]))S.sess=null;
if(!window.RPSY_PREVIEW&&'serviceWorker'in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)save()});

