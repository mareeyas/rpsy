'use strict';
/* Choosing a psychologist, profile and settings */
/* ---------- HERO PICKER ---------- */
VIEWS.hero=function(){const first=A&&A.first,sel=S.hero||'may',note=r=>{const w=JN.where(r.id);return w?JN.chapters[w.c].num:'Not met yet'};
  $('#app').innerHTML=`<h1>${first?'Who will you study with?':'Your psychologists'}</h1><p class="mu">${first?'Choose a guide for the road. You will meet the others on the way.':unlockedHeroes().length+' of '+R3.ROSTER.length+' are with you. The others join where their ideas are taught.'}</p>
  <div class="stage pick" id="st"><div class="lead" id="pl" aria-live="polite"></div></div>
  <div class="roster ${first?'four':''}">${R3.ROSTER.filter(r=>!first||heroOpen(r)).map(r=>[r,heroOpen(r),JN.where(r.id)]).sort((a,b)=>b[1]-a[1]||(a[2]?a[2].c:-1)-(b[2]?b[2].c:-1)).map(([r,u])=>{return `<button class="rc ${u?'':'lk'}" data-h="${r.id}" aria-label="${esc(r.n)}${u?'':', you will meet in '+note(r)}">${portrait(r.id)}<b>${esc(r.n)}</b>${u?'':`<small>${note(r)}</small>`}</button>`}).join('')}</div>
  <p class="mu">These are illustrated interpretations, not photographs.</p>`;
  const show=id=>{const r=R3.byId[id],u=heroOpen(r);if(ST){ST.setHero(id);$('#st').classList.toggle('shut',!u)}
    $('#pl').innerHTML=`<h2>${esc(r.n)}</h2><small>${esc(r.y)}</small><p>${esc(r.bio)}</p><p class="sig"><b>Signature move: ${esc(TECH[id][0])}</b><br>${esc(TECH[id][3])}.</p>${u?`<button class="btn ${id===S.hero?'ghost on':'acc'}" id="ch">${id===S.hero?'Your guide':'Choose '+esc(r.n.split(' ').at(-1))}</button>`:`<p class="lkd">${ic('lock')}You will meet in ${note(r)}</p>`}`;
    $$('.rc').forEach(b=>b.classList.toggle('sel',b.dataset.h===id));const ch=$('#ch');if(ch)ch.onclick=()=>{S.hero=id;save();SND.up();if(first)JN.play(JN.next());else{render();toast(r.n+' is now your guide.','me')}}};
  mount($('#st'),{mode:'hero',side:'side',hero:sel,bg:'assess'});show(sel);$$('.rc').forEach(b=>b.onclick=()=>{SND.tap();show(b.dataset.h);if(ST)ST.wave();const r=$('#st').getBoundingClientRect();if(r.top<0)$('#st').scrollIntoView({behavior:RM()?'auto':'smooth',block:'start'})})};

/* ---------- ME ---------- */
VIEWS.me=function(){const L=lvl(),b=40*(L-1)**2,n=40*L*L,h=hero(),nb=Object.keys(S.badges).length;
  $('#app').innerHTML=`<section class="prof">${portrait(h.id,160,'pt xl')}<div><h1>${rank()}</h1><p>Level ${L}, studying with ${esc(h.n)}</p><div class="xp"><i style="width:${pc(S.xp-b,n-b)}%"></i></div><small class="mu">${n-S.xp} XP to the next level</small></div></section>
  ${window.OL?OL.card():''}
  <dl class="stats"><div><dt>Day streak</dt><dd>${S.streak}</dd></div><div><dt>Answered</dt><dd>${S.tot.a}</dd></div><div><dt>Accuracy</dt><dd>${pc(S.tot.c,S.tot.a)}%</dd></div><div><dt>Lessons</dt><dd>${lessonsDone()}</dd></div></dl>
  <button class="btn ghost wide" data-v="hero">${ic('me')}Change your psychologist</button>
  ${readyCard()}
  <section class="sheetc"><h2>Mastery by subject</h2>${subs().map(s=>{const m=mast(s);return `<button class="mrow" data-v="sub" data-a="${s.id}"><span>${esc(short(s))}</span><span class="pbar"><i style="width:${m||0}%"></i></span><b>${m===null?'New':m+'%'}</b></button>`}).join('')}</section>
  <section class="sheetc"><h2>Badges</h2><p class="mu">${nb} of ${BADGES.length} earned</p><div class="badges">${BADGES.map(x=>`<div class="bdg ${S.badges[x[0]]?'on':''}">${ic(S.badges[x[0]]?x[3]:'lock')}<span><b>${esc(x[1])}</b><small>${esc(x[2])}</small></span></div>`).join('')}</div></section>
  <section class="sheetc set"><h2>Settings</h2>
   <label><span>Sound</span><input type="checkbox" id="s1" ${S.set.snd?'checked':''}></label>
   <label><span>Less motion</span><input type="checkbox" id="s2" ${S.set.mo?'checked':''}></label>
   <label><span>Brightness</span><select id="s3" class="inp"><option value="auto">Same as device</option><option value="dark">Dark</option><option value="light">Light</option></select></label>
   <label><span>Text size</span><input type="range" id="s4" min=".9" max="1.3" step=".05" value="${S.set.fz}"></label>
   <label><span>Open every practice mode</span><input type="checkbox" id="s6" ${JN.modesOpen()?'checked':''} ${S.hk>0?'disabled':''}></label>
   <button class="btn link badt" id="s5">Erase my progress</button></section>
  <details class="how"><summary>About this app</summary><p>All questions are original practice questions written for this app. They are not actual or leaked board exam questions. Practice scores do not predict or guarantee your real PRC result. Clinical content follows standard textbooks and DSM-5-TR and is not cited question by question. Please check with your textbooks and the current PRC program before relying on any question.</p><p>The psychologists are illustrated interpretations made for this app. They are not photographs, and the words they say are written by the app, not quotations.</p></details>`;
  if(window.OL)OL.bind();
  $('#s3').value=S.set.theme;
  $('#s1').onchange=e=>{S.set.snd=+e.target.checked;save();SND.tap()};$('#s2').onchange=e=>{S.set.mo=+e.target.checked;save();applySet()};$('#s6').onchange=e=>{S.set.all=+e.target.checked;save()};$('#s3').onchange=e=>{S.set.theme=e.target.value;save();applySet()};$('#s4').oninput=e=>{S.set.fz=+e.target.value;save();applySet()};
  $('#s5').onclick=()=>ask({t:'Erase all your progress?',m:window.OL&&OL.user()?'This clears your progress on every device where you are signed in. It cannot be undone.':'This clears your XP, answers, cards and journey on this device. It cannot be undone.',yes:'Erase it',no:'Keep it',bad:1},async()=>{const set=S.set,hero=S.hero;S=init();S.set=set;S.hero=hero;S.rst=Date.now();save();if(window.OL&&OL.user())await OL.push();go('home')})};

