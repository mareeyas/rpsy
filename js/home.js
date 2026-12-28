'use strict';
/* Home screen */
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

