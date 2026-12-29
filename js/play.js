'use strict';
/* Practice menu, question runs and results */
/* ---------- PLAY ---------- */
const MODES={battle:{n:'Monster Battle',lives:3,inst:1},daily:{n:'Daily Challenge',lives:3,inst:1},speed:{n:'Speed Round',lives:0,inst:1,time:60},drill:{n:'Drill',lives:0,inst:1},weak:{n:'Weak Spots',lives:0,inst:1},mock:{n:'Practice Exam',lives:0,inst:0},story:{n:'Story Battle',lives:3,inst:1}};
VIEWS.play=function(){const tot=totalQ(),L=subs(),row=(id,i,t,d,extra,m)=>{const o=!m||JN.mode(m);return `<button class="line ${o?'':'lk'}" id="${id}" ${o?extra||'':'disabled'}>${ic(o?i:'lock')}<span><b>${t}</b><small>${o?d:JN.modeNote(m)}</small></span>${o?ic('next'):''}</button>`},bo=JN.mode('battle');
  $('#app').innerHTML=`<h1>Practice</h1><p class="mu">${tot} questions with explanations.</p>
  <button class="feature ${bo?'':'lk'}" id="m1" ${bo?'':'disabled'}><img class="fb0" src="${ART}s-cth.webp" alt=""><img class="fm" src="${ART}m-ghoul-1.webp" alt=""><span><b>Monster Battle</b><small>${bo?'8 questions, 3 hearts. Correct answers hit the monster. Wrong answers hit you.':JN.modeNote('battle')}</small></span></button>
  <button class="feature two" id="m6"><img class="fb0" src="${ART}s-room.webp" alt=""><img class="fm a" src="${ART}p-${hero().id}-2.webp" alt=""><img class="fm b" src="${ART}p-${hero().id==='horney'?'anna':'horney'}-0.webp" alt=""><span><b>Battle Friends</b><small>2 to 4 players answer the same questions live. Your rooms keep the score.</small></span></button>
  <section class="sheetc">${row('m4','exam','Practice Exam','One minute per question. Answers at the end.','aria-expanded="false"','mock')}
   <div id="bx" class="lens" hidden><p class="mu">How many questions?</p><div class="chipsrow">${[10,25,50,100,tot].filter((v,i,a)=>v<=tot&&a.indexOf(v)==i).map(v=>`<button class="btn ghost" data-n="${v}">${v===tot?'All '+v:v}</button>`).join('')}</div></div>
   ${row('m2','timer','Speed Round','60 seconds. Build a streak of correct answers.','','speed')}${row('m3','sun','Daily Challenge',S.daily===td()?'Done today. You can replay it.':'10 questions, 50 extra XP','','daily')}${row('m5','mend','Weak Spots',S.err.length?`Retry ${S.err.length} question${S.err.length==1?'':'s'} you missed`:'Questions you miss are saved here')}${row('m7','cards','Flashcards',dueCards().length+' due for review','data-v="cards"')}</section>
  ${JN.modesOpen()||JN.mode('mock')?'':'<section class="sheetc row"><div><b>Is your exam soon?</b><p class="mu">You can open every practice mode now. The story stays the same.</p></div><button class="btn ghost" id="oa">Open everything</button></section>'}
  <h2>By subject</h2><div class="tiles">${L.map(s=>`<button class="tile" data-v="sub" data-a="${s.id}">${thumb(s.id)}<span><b>${esc(short(s))}</b><small>${s.q.length} questions</small></span></button>`).join('')}</div>`;
  if($('#oa'))$('#oa').onclick=()=>{S.set.all=1;save();render()};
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
  S.sess={type,items,k:0,ans:[],lesson:o.lesson||null,lives:M.lives,max:M.lives,combo:0,en:0,best:0,gxp:0,pu:2,shield:0,hits:0,hp,wave:1,kills:0,story,won:0,foe:'',fk:'',end:M.time?Date.now()+M.time*1000:type=='mock'?Date.now()+items.length*60000:0,done:false};
  if(M.inst)pickFoe(S.sess,o.foe&&o.foe.kind,o.foe&&o.foe.name);
  save();go('quiz')}
function defeatFoe(z,more){z.kills=(z.kills||0)+1;if(!ST)toast(z.foe+' is defeated.','skull');if(!ST){SND.win();confetti(80)}
  if(z.story){z.won=1;return}
  setTimeout(()=>{if(S.sess!==z||V!=='quiz')return;pickFoe(z);z.wave=(z.wave||1)+1;if(ST){ST.setEnemy(z.fk);ST.enemyShow();Arena.arrive({kind:z.fk,name:z.foe})}hud();save()},ST?(z.type==='speed'?1100:2300)+(more||0):200)}
VIEWS.quiz=function(){const z=S.sess;if(!z)return go('home');const M=MODES[z.type];
  /* left while the explanation was open: that question is already counted, so move on */
  if(z.won&&z.story)return finish();
  if(z.ans[z.k]!==undefined){if(z.won&&z.story||M.lives&&z.lives<=0)return finish();z.k++}
  $('#app').innerHTML=`<div class="fit ${M.inst?'arena':''}"><div class="qtop"><button class="ib" id="qx" aria-label="Leave this run">${ic('close')}</button><div class="seg3" id="qp"></div><div class="hud"><span id="hl"></span><span class="cmb" id="cb"></span></div></div>
  ${M.inst?`<div class="stage bat" id="st"><div class="foe" id="foe"><b id="fn"></b><span class="hp seg" style="--n:${z.hp||1}"><i id="hpi"></i></span></div></div>`:''}
  <div id="qa" class="qbody"></div></div>`;
  if(M.inst){mount($('#st'),{mode:'battle',hero:hero().id,enemy:{kind:z.fk},bg:place(z)});if(ST)Arena.enter($('#st'),{place:place(z),kind:z.fk,name:z.foe})}
  $('#qx').onclick=()=>ask({t:'Leave this run?',m:z.end?'The clock keeps running, but you can come back while there is time.':'Your place is saved, so you can continue later.',yes:'Leave',no:'Keep going'},()=>{clearInterval(TM);go('home')});
  if(z.end){clearInterval(TM);TM=setInterval(()=>{const l=Math.max(0,z.end-Date.now()),e=$('#tm');if(e){e.textContent=z.type=='speed'?Math.ceil(l/1e3)+'s':Math.floor(l/6e4)+':'+pad(l/1e3%60|0);e.classList.toggle('low',l<10000)}if(!l){clearInterval(TM);finish()}},250)}
  qstep()};
function hud(){const z=S.sess;$('#qp').innerHTML=z.type=='speed'?'<b id="tm" class="tm"></b>':z.items.map((it,k)=>`<i class="${k<z.k?(z.ans[k]===0?'ok':z.type=='mock'?'dn':'no'):k==z.k?'cur':''}"></i>`).join('');
  $('#hl').setAttribute('aria-label',z.max?z.lives+' hearts left':'');$('#hl').innerHTML=z.max?Array.from({length:z.max},(_,i)=>`<span class="ht ${i<z.lives?'':'gone'}">${ic('heart')}</span>`).join('')+(z.shield?'<span class="ht sh">'+ic('shield')+'</span>':''):'';
  const c=$('#cb');c.textContent=z.combo>=2?z.combo+' in a row':'';c.classList.toggle('on',z.combo>=2);
  if(ST&&ST.burst&&MODES[z.type].inst&&z.type!=='speed')Arena.gauge(z.en||0,FULL,TECH[ST.heroId()][0],unleash);
  Arena.danger(z.max>1&&z.lives===1&&!z.won);const hp=$('#hpi');if(hp)hp.style.width=z.hp?Math.max(0,100-100*z.hits/z.hp)+'%':'0%';const fn=$('#fn');if(fn)fn.textContent=z.foe+(z.story?'':(z.wave>1?', wave '+z.wave:''))}
/* energy: one for a correct answer, one more for a well timed strike. A full gauge gives one free signature move */
const FULL=5;
function unleash(){const z=S.sess;if(!z||!ST||V!=='quiz'||(z.en||0)<FULL||z.ans[z.k]!==undefined||z.won||z.hits>=z.hp||$('#pop'))return;z.en=0;z.hits++;const dead=z.hits>=z.hp,left=1-z.hits/z.hp,foe=z.foe,t=TECH[ST.heroId()];
  if(dead)defeatFoe(z,1000);if(z.won)$$('.opt').forEach(b=>b.disabled=true);save();const pct=Math.round(100/z.hp);
  Arena.title(t[0],t[3]);ST.burst(()=>{hud();ST.enemyHit();Arena.num(ST.foeEl(),pct,1);dead?slay(foe):Arena.land(true,left)});const b=$('.bst');if(b){b.disabled=true;b.classList.remove('full');b.querySelector('span').textContent=''}
  if(z.won&&z.story)setTimeout(()=>{if(S.sess===z&&V==='quiz')finish()},RM()?900:3200)}
function slay(foe){Arena.fall();setTimeout(()=>{if(ST){ST.enemyDie();ST.cheer();Arena.call('Defeated',foe)}},280)}
function qstep(){const z=S.sess;if(!z)return;if(z.k>=z.items.length)return finish();const M=MODES[z.type],it=z.items[z.k],s=sub(it.s),q=s.q[it.i],mock=z.type=='mock',got=z.ans[z.k];hud();
  $('#qa').innerHTML=`<div class="qmeta"><span class="tag">${esc(short(s))}</span><span class="mu">${z.type=='speed'?'':(z.k+1)+' of '+z.items.length}</span>${mock?'<b id="tm" class="tm"></b>':''}${z.pu>0&&M.inst&&z.type!='speed'?`<button class="btn link pu" id="pu">Remove two (${z.pu} left)</button>`:''}</div>
  <h2 class="qq">${esc(q.q)}</h2><div id="ops">${it.p.map((j,idx)=>`<button class="opt" data-j="${j}"><span class="lt">${'ABCD'[idx]}</span><span>${esc(q.o[j])}</span></button>`).join('')}</div>
  <div id="ex"></div>`;
  $$('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.j));const pu=$('#pu');if(pu)pu.onclick=()=>{if(z.pu<1||z.ans[z.k]!==undefined)return;z.pu--;shuf(it.p.filter(j=>j!==0)).slice(0,2).forEach(j=>{const b=$(`.opt[data-j="${j}"]`);b.disabled=true;b.classList.add('x')});pu.remove();save();SND.tap()};
  Arena.think(true)}
function answer(j){const z=S.sess,it=z.items[z.k];if(z.ans[z.k]!==undefined||z.story&&z.won)return;const s=sub(it.s),q=s.q[it.i],ok=j===0,M=MODES[z.type],mock=z.type=='mock',key=s.id+'.'+it.i;
  z.ans[z.k]=j;const d=S.done[s.id]||(S.done[s.id]={a:0,c:0});d.a++;if(ok)d.c++;S.fa[key]=ok?1:0;S.tot.a++;if(ok)S.tot.c++;touch();S.day.q++;
  const ei=S.err.findIndex(e=>e.s+'.'+e.i==key);if(ok&&ei>=0)S.err.splice(ei,1);else if(!ok&&ei<0)S.err.push({s:s.id,i:it.i,d:td()});else if(!ok)S.err[ei].d=td();
  Arena.think(false);const btn=$(`.opt[data-j="${j}"]`);
  if(ok){z.combo++;z.best=Math.max(z.best,z.combo);S.tot.best=Math.max(S.tot.best,z.combo);const x=(mock?15:10)+Math.min(z.combo,6)*2;z.gxp+=x;gain(x,btn);SND.ok();buzz(15);if(z.combo===5&&!z.shield&&M.lives){z.shield=1;toast('Shield earned. Your next miss costs no heart.','shield')}
    const alive=z.hp&&z.hits<z.hp&&!z.won;if(alive)z.hits++;const dead=alive&&z.hits>=z.hp;
    if(dead)defeatFoe(z);
    if(M.inst&&z.type!=='speed')z.en=Math.min(FULL,(z.en||0)+(RM()?2:1));
    if(ST&&M.inst){if(alive){const n=z.combo,left=1-z.hits/z.hp,foe=z.foe,fast=z.type==='speed',pct=Math.round(100/z.hp);let crit=false;Arena.swing();
      const h=ST.attack(()=>{ST.enemyHit();Arena.num(ST.foeEl(),pct,crit);if(dead)slay(foe);else Arena.land(crit||n>=3,left,crit?'Perfect strike':n>=3?n+' in a row':'')},{tc:fast?.2:.74});
      if(!fast)Arena.aim(ST.foeEl(),720,()=>{crit=true;h.up();z.en=Math.min(FULL,z.en+1);save();if(S.sess===z)hud()})}else ST.cheer()}}
  else{z.combo=0;let saved=0;if(M.lives){if(z.shield){z.shield=0;saved=1;if(!ST)toast('Your shield took the hit.','shield')}else z.lives--}SND.no();buzz([40,40,40]);
    if(ST&&M.inst)ST.enemyAttack(()=>saved?Arena.block():Arena.hurt(true),{tc:z.type==='speed'?.18:.34})}
  if(mock){z.k++;save();return qstep()}
  $$('.opt').forEach(b=>{const jj=+b.dataset.j;b.disabled=true;if(jj===0)b.classList.add('c');else if(jj===j)b.classList.add('w')});
  hud();save();checkBadges();
  let moved=0;const go2=()=>{if(moved)return;moved=1;if(z.won&&z.story)return finish();const dead=M.lives&&z.lives<=0;z.k++;save();if(dead)return finish();qstep()};
  if(ok){$('#ex').innerHTML=`<button class="exp ok slim" id="nx">${ic('check')}Correct${z.combo>1?', '+z.combo+' in a row':''} <small>Tap to continue</small></button>`;$('#nx').onclick=go2;setTimeout(go2,z.type=='speed'?650:!ST||RM()?1300:z.hp&&z.hits>=z.hp?2900:1950)}
  else{const t0=Date.now(),show=()=>{if(V!=='quiz'||S.sess!==z)return;popup({ok:false,title:'Not quite',correct:q.o[0],why:Array.isArray(q.x)?q.x[0]:q.x,yours:q.o[j],yw:Array.isArray(q.x)?q.x[j]:''},()=>{if(z.type=='speed'&&z.end)z.end+=Date.now()-t0;go2()})};/* let the blow land before the explanation opens */ST&&!RM()?setTimeout(show,z.type=='speed'?550:1150):show()}}
/* popup explaining the correct answer after a miss (no scrolling needed) */
function popup(o,onClose){closePop();const m=document.createElement('div');m.className='modal';m.id='pop';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="sheet"><h3>${o.ok?'Correct':esc(o.title||'Not quite')}</h3><p class="ans"><small>Correct answer</small><b>${esc(o.correct)}</b></p><p class="why">${esc(o.why||'')}</p>${o.yours?`<p class="mu yours">You chose: ${esc(o.yours)}${o.yw?'. '+esc(o.yw):''}</p>`:''}<button class="btn pri wide" id="popgo">Continue</button></div>`;
  document.body.append(m);const done=()=>{if(!m.isConnected)return;m.remove();onClose&&onClose()};$('#popgo').onclick=done;m.onclick=e=>{if(e.target===m)done()};m._done=done;$('#popgo').focus({preventScroll:true})}
function closePop(){const m=$('#pop');if(m)m.remove()}

document.addEventListener('keydown',e=>{if(V!=='quiz'||!S.sess||e.target.tagName==='INPUT'||$('#ask'))return;const k=e.key;if('1234'.includes(k)&&k.length==1){const b=$$('.opt')[+k-1];if(b&&!b.disabled)b.click()}else if((k==='Enter'||k===' ')&&$('#pop')){e.preventDefault();$('#pop')._done()}else if((k==='Enter'||k===' ')&&$('#nx')){e.preventDefault();$('#nx').click()}else if(k==='e'&&!$('#pop')){const b=$('.bst');if(b&&!b.disabled)b.click()}});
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
  const msg=z.story?(won?'':'The questions you missed will come back later in the story.'):dead?'You ran out of hearts. Read the explanations below and try again.':z.type=='speed'?`Time is up! You got ${ok} right. Best combo: x${z.best}.`:sc>=75?'Great result. Keep practicing a little every day.':'Read the explanations below. Questions you missed are saved under Weak Spots.';
  const ln=z.lesson&&lessonsOf(z.lesson.id)[z.lesson.i+1];
  $('#app').innerHTML=`<div class="stage win" id="st"><div class="lead"><h1>${dead?'You were defeated':z.story?(won?z.foe+' is defeated':'The monster survived'):(z.kills?z.kills+' monster'+(z.kills>1?'s':'')+' defeated':'Run finished')}</h1></div></div>
  <div class="resh"><div class="big" id="bg">0%</div><div><div class="stars" aria-label="${stars} of 3 stars">${[0,1,2].map(i=>`<span class="${i<stars?'on':''}">${ic('star')}</span>`).join('')}</div><p><b>${ok} of ${tot} correct</b>, ${bonus} bonus XP${first?' for today’s challenge':''}</p>${msg?`<p class="mu">${msg}</p>`:''}</div></div>
  ${A.jn?window.JN.resButtons(A):z.lesson?`<div class="row2"><button class="btn acc" id="nl2">${ln?'Next lesson':'Back to subject'}</button><button class="btn ghost" id="ag">Practice again</button></div>`:'<div class="row2"><button class="btn acc" id="ag">Play again</button><button class="btn ghost" data-v="home">Home</button></div>'}
  ${S.err.length&&!z.story?`<button class="btn ghost wide" id="wk">${ic('mend')}Retry ${S.err.length} saved mistake${S.err.length>1?'s':''}</button>`:''}
  ${z.story?'':`<p class="mu">Score by subject: ${Object.entries(by).map(([n,v])=>esc(n.replace('Advance ',''))+' '+v[0]+' of '+v[1]).join(', ')||'none'}</p>`}
  <h2>Explanations</h2>${z.items.slice(0,Math.max(tot,z.ans.length)).map((it,k)=>{if(z.ans[k]===undefined)return'';const q=sub(it.s).q[it.i],g=z.ans[k];return `<details class="rat ${g===0?'ok':'no'}"><summary>${ic(g===0?'check':'cross')}<span>${esc(q.q)}</span></summary><p><b>Answer:</b> ${esc(q.o[0])}</p><p class="mu">${esc(Array.isArray(q.x)?q.x[0]:q.x)}${g!==0&&Array.isArray(q.x)?'<br>Your answer ('+esc(q.o[g])+'): '+esc(q.x[g]||''):''}</p></details>`}).join('')}`;
  const el=$('#st');mount(el,{mode:'hero',side:'side',hero:hero().id,bg:place(z)});if(ST){setTimeout(()=>ST&&(won||sc>=60?ST.cheer():ST.hurt()),400)}
  if(!dead&&sc>=60){confetti(90);SND.win()}
  let v=0;const bg=$('#bg'),t=setInterval(()=>{v+=Math.max(1,sc/25|0);if(v>=sc){v=sc;clearInterval(t)}bg.textContent=v+'%'},30);
  if($('#nl2'))$('#nl2').onclick=()=>ln?go('lesson',{id:z.lesson.id,i:z.lesson.i+1}):go('sub',z.lesson.id);
  if(A.jn)window.JN.bindRes(A);else if(z.lesson)$('#ag').onclick=()=>start('drill',null,0,{boss:1,items:shuf(z.items.map(x=>({s:x.s,i:x.i}))),lesson:z.lesson});else $('#ag').onclick=()=>{if(z.type=='daily')startDaily();else if(z.type=='weak')startWeak();else{const L=z.type=='drill'&&z.items.length&&new Set(z.items.map(i=>i.s)).size==1?[sub(z.items[0].s)]:subs();start(z.type,L,z.type=='speed'?300:z.items.length,{boss:!!z.hp})}};
  const wk=$('#wk');if(wk)wk.onclick=startWeak};

