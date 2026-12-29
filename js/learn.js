'use strict';
/* Subjects, lessons, search and flashcards */
/* ---------- LEARN ---------- */
VIEWS.study=function(){$('#app').innerHTML=`<h1>Subjects and lessons</h1><p class="mu">Read ahead or go back to anything, in any order. The story keeps your place.</p>
  <div class="tiles">${subs().map(s=>{const m=mast(s),L=lessonsOf(s.id);return `<button class="tile" data-v="sub" data-a="${s.id}">${thumb(s.id)}<span><b>${esc(short(s))}</b><small>${L.length?L.filter((_,i)=>lesDone(s.id,i)).length+' of '+L.length+' lessons':s.q.length+' questions'}${m===null?'':', mastery '+m+'%'}</small></span></button>`}).join('')}</div>
  <details class="how"><summary>What is on the exam?</summary><p>${NOTE[S.p]}</p></details>`};
VIEWS.sub=function(){const s=sub(A);if(!s)return go('study');const dn=S.les[s.id],m=mast(s),L=lessonsOf(s.id);
  $('#app').innerHTML=`<button class="btn link" data-v="study">${ic('back')}All subjects</button>
  <header class="plate"><img src="${ART}s-${SUBIC[s.id]?s.id:'room'}.webp" alt=""><div><h1>${esc(short(s))}</h1><p>${s.q.length} questions, ${s.c.length} cards. ${m===null?'Not started yet.':'Mastery '+m+'%.'}</p></div></header>
  ${L.length?`<section class="sheetc"><h2>Lessons</h2>${L.map((x,i)=>`<button class="line" data-les="${i}">${bub(lesDone(s.id,i),lesDone(s.id,i)?'Finished':'Not finished')}<span><b>${esc(x.t)}</b><small>${x.q.length} practice questions</small></span>${ic('next')}</button>`).join('')}</section>`:''}
  <section class="sheetc"><h2>Summary</h2><p>${esc(s.l)}</p>${s.k?`<details class="how"><summary>Quick facts to memorize</summary>${Array.isArray(s.k)?'<ul class="kf">'+s.k.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul>':'<p>'+esc(s.k)+'</p>'}</details>`:''}
  <button class="btn ${dn?'ghost':'pri'}" id="rd" ${dn?'disabled':''}>${dn?'Summary reviewed':'I can say this in my own words (15 XP)'}</button></section>
  <h2>Key terms</h2><p class="mu">Read the description, name the term, then tap to check.</p><div class="mini">${s.c.map(c=>`<button class="flip"><span class="ff">${esc(c[1])}</span><span class="fb"><b>${esc(c[0])}</b>${c[2]?`<em class="exs">Example: ${esc(c[2])}</em>`:''}</span></button>`).join('')}</div>
  <div class="row2"><button class="btn acc" id="dr">${ic('sword')}10-question battle</button><button class="btn ghost" id="dr2">All ${s.q.length} questions</button></div>`;
  $$('.flip').forEach(b=>b.onclick=()=>{b.classList.toggle('on');SND.tap()});$$('[data-les]').forEach(b=>b.onclick=()=>{SND.tap();go('lesson',{id:s.id,i:+b.dataset.les})});
  $('#rd').onclick=()=>{S.les[s.id]=1;gain(15,$('#rd'));save();setTimeout(()=>go('sub',s.id),500)};
  $('#dr').onclick=()=>start('drill',[s],10,{boss:1});$('#dr2').onclick=()=>start('drill',[s],s.q.length,{boss:1});
};
VIEWS.lesson=function(){const{id,i,road}=A||{},L=lessonsOf(id),x=L[i];if(!x)return go('study');const s=sub(id);
  $('#app').innerHTML=`<article class="lesson">${road?JN.track(0,road.c,road.i):`<button class="btn link" id="lb0">${ic('back')}${esc(short(s))}</button>`}
  <h1>${esc(x.t)}</h1>${x.p.map(t=>`<p>${esc(t)}</p>`).join('')}
  <h2>Key ideas</h2><dl class="ideas">${x.k.map(k=>`<div><dt>${esc(k[0])}</dt><dd>${esc(k[1])}</dd></div>`).join('')}</dl>
  <h2>Compare</h2><div class="tw" tabindex="0" role="region" aria-label="Comparison table"><table><thead><tr>${x.tb.h.map(t=>`<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>${x.tb.r.map(r=>`<tr>${r.map((t,k)=>k?`<td>${esc(t)}</td>`:`<th scope="row">${esc(t)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>
  <aside class="memo">${ic('bulb')}<div><b>Remember it</b><p>${esc(x.m)}</p></div></aside>
  <section class="case"><h2>Try a case</h2><p>${esc(x.c.s)}</p><p><b>${esc(x.c.q)}</b></p><button class="btn ghost" id="ca">Show the answer</button><p id="cat" hidden>${esc(x.c.a)}</p></section>
  ${road?`<button class="btn acc wide" id="lr">I have read it. Turn the cards</button>`:`<div class="row2"><button class="btn acc" id="lq">${ic('exam')}Practice ${x.q.length} questions</button><button class="btn ghost" id="ld">${lesDone(id,i)?(L[i+1]?'Next lesson':'Back to subject'):'Mark as learned (15 XP)'}</button></div>`}</article>`;
  $('#ca').onclick=()=>{$('#cat').hidden=false;$('#ca').remove();SND.tap()};
  if(road){$('#lr').onclick=()=>{SND.tap();JN.lessonRead(road)};return}
  $('#lb0').onclick=()=>go('sub',id);$('#lq').onclick=()=>start('drill',null,0,{boss:1,items:shuf(x.i.map(k=>({s:id,i:k}))),lesson:{id,i}});
  $('#ld').onclick=()=>{if(!lesDone(id,i))finishLesson(id,i,$('#ld'));L[i+1]?go('lesson',{id,i:i+1}):go('sub',id)}};
function finishLesson(id,i,el){if(lesDone(id,i))return;S.les[id+':'+i]=1;gain(15,el);toast('Lesson finished. 15 XP','book');checkBadges();save()}
VIEWS.find=function(){$('#app').innerHTML='<h1>Search</h1><input id="q" class="inp" placeholder="Search lessons, cards and questions" aria-label="Search" autofocus><div id="r"></div>';
  $('#q').oninput=e=>{const t=e.target.value.toLowerCase().trim();let h='';if(t.length>1)subs().forEach(s=>{if((s.n+s.l).toLowerCase().includes(t))h+=`<button class="line" data-s="${s.id}">${icS(s)}<span><b>${esc(short(s))}</b><small>Subject</small></span>${ic('next')}</button>`;lessonsOf(s.id).forEach((x,i)=>{if((x.t+x.p.join(' ')+x.k.flat().join(' ')).toLowerCase().includes(t))h+=`<button class="line" data-l="${s.id}:${i}">${ic('book')}<span><b>${esc(x.t)}</b><small>Lesson</small></span>${ic('next')}</button>`});s.c.forEach(c=>{if((c[0]+c[1]).toLowerCase().includes(t))h+=`<div class="hit"><small>Card</small> <b>${esc(c[0])}</b>: ${esc(c[1])}</div>`});s.q.forEach(q=>{if(q.q.toLowerCase().includes(t))h+=`<div class="hit"><small>Question</small> ${esc(q.q)}<br><span class="mu">Answer: ${esc(q.o[0])}</span></div>`})});
    $('#r').innerHTML=h||(t.length>1?'<p class="mu">No matches.</p>':'');$$('[data-s]').forEach(a=>a.onclick=()=>go('sub',a.dataset.s));$$('[data-l]').forEach(a=>a.onclick=()=>{const[x,i]=a.dataset.l.split(':');go('lesson',{id:x,i:+i})})}};

/* ---------- FLASHCARDS & MISTAKES ---------- */
let CT='rev',FREE=null;
VIEWS.cards=function(){const L=FREE||dueCards(),ctxc=!!window.CARDCTX,tabs=ctxc?'':`<div class="seg"><button class="${CT=='rev'?'on':''}" data-t="rev">Flashcards</button><button class="${CT=='err'?'on':''}" data-t="err">Mistakes (${S.err.length})</button></div>`;
  if(CT==='err')return mistakes(tabs);
  if(!L.length){$('#app').innerHTML=`<h1>Flashcards</h1>${tabs}<div class="sheetc center"><h3>All caught up</h3><p class="mu">Cards come back after 1, 3, 7 and 14 days to help you remember them.</p><button class="btn pri" id="fa">Study all ${subs().reduce((a,s)=>a+s.c.length,0)} cards anyway</button></div>`;$$('[data-t]').forEach(b=>b.onclick=()=>{CT=b.dataset.t;render()});$('#fa').onclick=()=>{FREE=shuf(subs().flatMap(s=>s.c.map((c,i)=>({k:s.id+'.'+i,c,s,free:1}))));render()};return}
  const c=L[0];$('#app').innerHTML=`${ctxc?JN.track(1,CARDCTX.c,CARDCTX.i):'<h1>Flashcards</h1>'}${tabs}<p class="mu chint">${L.length} ${FREE?'left in this set':'due'}, from ${esc(short(c.s))}. Say the term aloud, then turn the card over.</p>
  <div class="fscene"><div class="fcard" id="fc" tabindex="0" role="button" aria-label="Flip card"><div class="fside ffr"><small class="ft">Description</small><div class="${c.c[1].length>90?'long':''}">${esc(c.c[1])}</div><small>What is this called? Tap to turn over.</small></div><div class="fside fbk"><small class="ft">Term</small><div class="term">${esc(c.c[0])}</div>${c.c[2]?`<p class="exs"><b>In real life:</b> ${esc(c.c[2])}</p>`:''}</div></div></div>
  <div class="row2" id="bt" style="visibility:hidden"><button class="btn no" id="no">Missed it</button><button class="btn ok" id="yes">Got it</button></div>${FREE?`<button class="btn link" id="ex">${ctxc?'Rest here and come back later':'End study set'}</button>`:''}`;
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

