'use strict';
/* The opening screen (where you are on the road, and one button) and the Today screen */
const bub=(on,t)=>`<span class="bub ${on?'on':''}" ${t?`aria-label="${t}"`:'aria-hidden="true"'}></span>`;
VIEWS.home=function(){
  if(!S.hero)return go('hero',{first:1});
  const n=JN.next(),c=n?n.c:JN.chapters.length-1,ch=JN.chapters[c],pro=n&&n.t==='pro',t=n?JN.tell(n):{h:'All seven lamps are lit',p:'You finished the road. Keep your answers sharp until the exam.',b:'Take a practice exam'},side=S.sess&&!S.sess.story;
  $('#app').innerHTML=`<div class="now"><section class="stage" id="st"><div class="lead">${pro?'<h1>The road to the Citadel</h1><p>Seven lamps went out. Light them again.</p>':`<small>${esc(ch.num)}</small><h1>${esc(ch.name)}</h1>${JN.lampRow()}`}</div></section>
  <section class="stop">${pro?'':`<button class="stb" id="sb" aria-label="See the parts of this chapter">${JN.stops(c)}</button>`}<h2>${esc(t.h)}</h2><p>${esc(t.p)}</p><button class="btn acc wide" id="jn">${esc(t.b)}</button>${t.no?`<button class="btn link" id="nn">${esc(t.no)}</button>`:''}${side?`<button class="btn link" id="rs">Resume your ${esc(MODES[S.sess.type].n)}</button>`:''}</section></div>`;
  mount($('#st'),{mode:'hero',hero:hero().id,side:'side',bg:pro?'final':ch.id});
  $('#st').addEventListener('tap3d',()=>{if(ST)ST.wave()});
  $('#jn').onclick=()=>{SND.tap();n?JN.play(n):go('play')};if($('#sb'))$('#sb').onclick=()=>{SND.tap();go('chapter',c)};
  if($('#nn'))$('#nn').onclick=()=>{S.amb=td();save();render()};if($('#rs'))$('#rs').onclick=()=>go('quiz')};

/* ---------- TODAY ---------- */
VIEWS.today=function(){const d=S.day,due=dueCards().length,dy=JN.mode('daily'),ms=[[d.q>=5,'Answer 5 questions',Math.min(d.q,5)+' of 5'],[d.f>=3,'Review 3 flashcards',Math.min(d.f,3)+' of 3'],[d.g>=1,'Finish 1 battle',Math.min(d.g,1)+' of 1']],all3=ms.every(x=>x[0]);
  $('#app').innerHTML=`<h1>Today</h1><section class="sheetc">
    <button class="line ${dy?'':'lk'}" id="dc" ${dy?'':'disabled'}>${dy?bub(S.daily===td()):ic('lock')}<span><b>Daily challenge</b><small>${!dy?JN.modeNote('daily'):S.daily===td()?'Done today. You can replay it.':'10 mixed questions, 50 extra XP'}</small></span>${dy?ic('next'):''}</button>
    <button class="line" data-v="cards">${bub(!due)}<span><b>Flashcards</b><small>${due?due+(due==1?' card':' cards')+' ready to study':'All caught up'}</small></span>${ic('next')}</button></section>
   <section class="sheetc"><h2>Missions</h2><p class="mu">Story battles and cards count, too.</p>${ms.map(m=>`<div class="line still">${bub(m[0],m[0]?'Done':'Not done')}<span><b>${m[1]}</b></span><em>${m[2]}</em></div>`).join('')}
    <button class="btn ${all3&&!d.c?'acc':'ghost'} wide" id="cl" ${all3&&!d.c?'':'disabled'}>${d.c?'Reward collected':all3?'Collect 30 XP':'Finish all three for 30 XP'}</button></section>`;
  $('#dc').onclick=startDaily;const cl=$('#cl');cl.onclick=()=>{if(S.day.c||!all3)return;S.day.c=1;gain(30,cl);confetti(60);SND.win();render()}};
/* how ready you are, shown under Progress */
function readyCard(){const r=readiness(),all=subs().map(s=>[s,mast(s)]).filter(x=>x[1]!==null).sort((a,b)=>a[1]-b[1]),H=S.hist.filter(x=>x.p==S.p).slice(-8);
  return `<section class="sheetc"><h2>Exam readiness</h2><div class="ready"><strong>${r.v}%</strong><div class="pass"><i style="width:${r.v}%"></i><u></u></div><small class="passl">Passing average is 75%</small></div>
    <p class="mu">${r.cons?'Your last three practice exams all reached 75%.':`Take three practice exams of 10 or more questions for a steadier estimate. Done so far: ${r.mk}.`}</p>
    ${all.length?`<dl class="kv"><dt>Weakest</dt><dd>${esc(short(all[0][0]))}, ${all[0][1]}%</dd><dt>Strongest</dt><dd>${esc(short(all.at(-1)[0]))}, ${all.at(-1)[1]}%</dd></dl>`:''}
    ${H.length?`<div class="bars" aria-label="Your last ${H.length} scores">${H.map(x=>`<i style="--h:${Math.max(x.s,4)}%"><em>${x.s}</em></i>`).join('')}</div>`:''}</section>`}
