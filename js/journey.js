'use strict';
/* The road: one continuous story. Every chapter is a row of parts (lesson, cards, battle), then its boss.
   Saved in S.story[chapter]: in = opening scene seen, pN = part N (1 lesson read, 2 cards done, 3 to 5 won with 1 to 3 stars),
   e = missed questions faced again, b = boss stars, sk = passed the skip test. Older saves used the numbers 0 to 4; they still count.
   The words are in story.js. */
window.CARDCTX=null;
window.JN=(()=>{
const R=c=>S.story[CH[c].id]||{};
const mark=(id,k,v)=>{const r=S.story[id]||(S.story[id]={}),prev=r[k]||0;if(v>prev)r[k]=v;save();return prev};
const les=c=>CH[c].subj?lessonsOf(CH[c].subj):[{t:'The guards at the gate'}];
const bossAt=c=>R(c).b||R(c)[CH[c].subj?4:2]||0;
const chDone=c=>!!(bossAt(c)||R(c).sk);
const chOpen=c=>c===0||chDone(c-1);
/* how far a part is, counting battles won in the older version of the journey */
const part=(c,i)=>{const r=R(c),old=CH[c].subj?(i<2&&r[i+2]?2+r[i+2]:0):(r[1]?2+r[1]:0);return Math.max(r['p'+i]||0,old)};
const partOpen=(c,i)=>chDone(c)||chOpen(c)&&(i===0||part(c,i-1)>2);
const allParts=c=>les(c).every((_,i)=>part(c,i)>2);
const lamps=()=>CH.filter((h,c)=>h.subj&&chDone(c)).length;
const own=s=>S.err.filter(e=>e.s===s&&sub(e.s)&&sub(e.s).q[e.i]);
const old=()=>{const lim=ld(Date.now()-2*864e5),ok=new Set(subs().map(s=>s.id));return S.err.filter(e=>(!e.d||e.d<=lim)&&ok.has(e.s)&&sub(e.s).q[e.i])};
/* the next stop on the road, or null when the story is finished */
function next(){if(CH.every((_,c)=>chDone(c)))return null;if(!(S.story.pro||{}).d)return{t:'pro',c:0};
  const c=CH.findIndex((_,c)=>!chDone(c));if(!R(c).in&&!R(c)[0])return{t:'in',c};
  if(S.amb!==td()&&old().length>2)return{t:'amb',c};
  const i=les(c).findIndex((_,i)=>part(c,i)<3);if(i>=0)return{t:'part',c,i,at:CH[c].subj?part(c,i):2};
  if(CH[c].subj&&!R(c).e&&own(CH[c].subj).length>2)return{t:'echo',c};
  return{t:'boss',c}}
const STEP=['Lesson','Cards','Battle'];
/* what the home screen says about a stop */
function tell(n){const ch=CH[n.c],go='Continue';if(S.sess&&S.sess.story)return{h:'You are in the middle of a battle',p:'Against '+S.sess.foe+'. Your place is saved.',b:'Return to the battle'};
  if(n.t==='pro')return{h:'The road begins',p:'A short scene, then your first battle.',b:'Begin the story'};
  if(n.t==='in')return{h:'Enter '+ch.name.replace(/^The /,'the '),p:ch.blurb,b:'Enter'};
  if(n.t==='amb')return{h:'Something has followed you',p:'Questions you missed a few days ago are back. Beat them this time.',b:'Face it',no:'Not today'};
  if(n.t==='echo')return{h:'Echoes before the boss',p:'Questions you missed in this chapter stand in the way.',b:'Face them'};
  if(n.t==='boss')return{h:ch.bossName,p:ch.subj?'The boss of this chapter. '+bossN(n.c)[0]+' questions, '+bossN(n.c)[1]+' correct answers to win.':'The last battle. 20 questions, 15 correct answers to win.',b:'Face the boss'};
  return{h:les(n.c)[n.i].t,p:ch.subj?['Read a short lesson, turn a few cards, then fight.','Lesson read. Next, a few cards, then the battle.','Lesson and cards done. The battle is next.'][n.at]:'12 questions from every chapter, 8 correct answers to win.',b:['Continue: lesson','Continue: cards','Continue: battle'][n.at]}}
const bossN=c=>CH[c].subj?[10,7]:[20,15];

function play(n){if(S.sess&&S.sess.story)return go('quiz');if(!n)return go('map');const c=n.c,ch=CH[c];
  if(n.t==='pro'){const seen=S.hk>0||S.story.res;return scene({c,bg:'final',foe:'colossus',lines:seen?PROLOGUE.again:PROLOGUE.intro,then:()=>{if(!seen)return fight(c,'pro',PRO,3,{kind:'ghoul',name:'Doubt Ghoul'});mark('pro','d',1);go('home')}})}
  if(n.t==='in')return scene({c,lines:ch.intro,then:()=>{if(!mark(ch.id,'in',1))gain(15);const m=next();m&&m.t==='part'?play(m):go('home')}});
  if(n.t==='amb'){S.amb=td();const it=shuf(old()).slice(0,6);return scene({c,foe:'wraith',mn:'The Returning Shade',lines:['M:You did not know this last time. I waited…','Good. This is your chance to answer it properly.'],then:()=>fight(c,'amb',it,Math.ceil(it.length*.6),{kind:'wraith',name:'The Returning Shade'})})}
  if(n.t==='echo'){const it=shuf(own(ch.subj)).slice(0,6);return fight(c,'echo',it,Math.ceil(it.length*.6),{kind:'ghoul',name:'The Returning Shade'})}
  if(n.t==='boss'){const[a,b]=bossN(c);return scene({c,lines:ch.boss,foe:ch.kind,then:()=>fight(c,'boss',pick(ch.subj?all(ch.subj):every(),a),b,{kind:ch.kind,name:ch.bossName})})}
  if(n.t==='skip')return fight(c,'skip',shuf(all(ch.subj)).slice(0,10),8,{kind:ch.kind,name:ch.bossName});
  const at=n.at===undefined?0:n.at;if(!ch.subj||at>1)return battle(c,n.i);if(at===1)return cards(c,n.i);go('lesson',{id:ch.subj,i:n.i,road:{c,i:n.i}})}

/* ---- questions for a battle ---- */
const PRO=[{s:'assess',i:3},{s:'cth',i:4},{s:'dev',i:16},{s:'assess',i:15}];
const all=id=>sub(id).q.map((_,i)=>({s:id,i})),every=()=>subs().flatMap(s=>all(s.id));
/* new questions first, then missed ones, then the rest */
const rate=x=>{const v=S.fa[x.s+'.'+x.i];return v===undefined?0:v?2:1};
const pick=(L,n)=>shuf(L).sort((a,b)=>rate(a)-rate(b)).slice(0,n);
/* every question that is not in a lesson goes to the lesson with the most words in common, so battles ask about what was just taught */
const words=t=>new Set(String(t).toLowerCase().match(/[a-zñ]{4,}/g)||[]),WP={};
function pool(id){if(WP[id])return WP[id];const L=lessonsOf(id),W=L.map(x=>words([x.t,x.p,x.k,x.tb.h,x.tb.r,x.m,x.c.s].flat(3).join(' '))),used=new Set(L.flatMap(x=>x.i)),out=L.map(()=>[]);
  sub(id).q.forEach((q,i)=>{if(used.has(i))return;const w=[...words(q.q+' '+q.o[0])];let best=0,at=out.reduce((m,o,k)=>o.length<out[m].length?k:m,0);W.forEach((s,k)=>{const n=w.reduce((a,x)=>a+(s.has(x)?1/W.filter(y=>y.has(x)).length:0),0);if(n>best){best=n;at=k}});out[at].push({s:id,i})});return WP[id]=out}
function battle(c,i){const ch=CH[c];if(!ch.subj)return fight(c,'part',pick(every(),12),8,{kind:'horror'},i);
  const a=pick(lessonsOf(ch.subj)[i].i.map(k=>({s:ch.subj,i:k})),5),b=pick(pool(ch.subj)[i],8-a.length),it=[...a,...b];
  fight(c,'part',[...it,...pick(all(ch.subj).filter(x=>!it.some(y=>y.i===x.i)),8-it.length)],5,{kind:R3M.list[(c+i)%4]},i)}
function fight(c,t,items,need,foe,i){start('story',null,0,{items:shuf(items),story:{c,t,i,need},foe})}

/* ---- cards of a part: the ideas of the lesson just read, and terms from the same subject ---- */
function cards(c,i){const sb=sub(CH[c].subj),x=lessonsOf(sb.id)[i],w=words([x.t,x.p,x.k].flat(3).join(' ')),near=sb.c.map(cd=>[cd,[...words(cd[0]+' '+cd[1])].filter(y=>w.has(y)).length]).filter(y=>y[1]>1&&!x.k.some(k=>k[0].toLowerCase()===y[0][0].toLowerCase())).sort((a,b)=>b[1]-a[1]).slice(0,2).map(y=>y[0]);
  window.CARDCTX={c,i};FREE=shuf([...x.k,...near].map(cd=>({k:'',c:cd,s:sb,free:1}))).slice(0,6);CT='rev';go('cards')}
function lessonRead(r){const id=CH[r.c].subj;finishLesson(id,r.i);mark(CH[r.c].id,'p'+r.i,1);cards(r.c,r.i)}
function cardsDone(){const x=window.CARDCTX;window.CARDCTX=null;if(!x)return go('home');mark(CH[x.c].id,'p'+x.i,2);battle(x.c,x.i)}
function cardsExit(){window.CARDCTX=null;FREE=null;go('home')}
const track=(at,c,i)=>`<ol class="trk" aria-label="${esc(CH[c].num)}, part ${i+1} of ${les(c).length}">${STEP.map((t,k)=>`<li class="${k<at?'dn':k===at?'on':''}" ${k===at?'aria-current="step"':''}>${k<at?ic('check'):''}${t}</li>`).join('')}</ol>`;

/* ---- after a battle ---- */
function stageResult(z,sc,dead){const{c,t,i}=z.story,id=CH[c].id,pass=!!z.won&&!dead,stars=pass?(sc>=90?3:sc>=75?2:1):0;let bonus=0,first=false,chapterDone=false;const soft=t==='pro'||t==='echo'||t==='amb',was=chDone(c);
  if(t==='pro'){first=!mark('pro','d',1);bonus=first?20:0}
  else if(t==='echo'){mark(id,'e',1);bonus=pass?20:5}
  else if(t==='amb')bonus=pass?30:5;
  else if(pass){if(t==='part'){const before=part(c,i);mark(id,'p'+i,2+stars);first=before<3;bonus=first?30:10}
    else{first=!was;mark(id,t==='boss'?'b':'sk',t==='boss'?stars:1);bonus=first?(CH[c].subj?60:120):10;chapterDone=first}
    if(chapterDone){if(c===0)award('ch1');if(c===CH.length-1)award('story')}}
  return{c,t,i,pass,stars,bonus,first,chapterDone,soft}}
function resButtons(A){const j=A.jn;
  if(j.pass||j.soft)return `<button class="btn acc wide" id="jn1">${j.chapterDone?'See what happens next':'Continue'}</button>`;
  return `<div class="row2"><button class="btn acc" id="jn2">Try again</button><button class="btn ghost" id="jn3">Back to the road</button></div>`}
function bindRes(A){const j=A.jn,b1=$('#jn1'),b2=$('#jn2'),b3=$('#jn3');
  if(b1)b1.onclick=()=>j.t==='pro'&&j.first?scene({c:0,lines:PROLOGUE.outro,then:()=>go('home')}):j.chapterDone?outro(j.c):j.t==='part'&&j.first?meet(j.c,j.i):go('home');
  if(b2)b2.onclick=()=>play({t:j.t,c:j.c,i:j.i,at:2});if(b3)b3.onclick=()=>go('home')}
function outro(c){scene({c,lines:CH[c].outro,then:()=>{if(CH[c].subj)SND.up();else SND.win();confetti(CH[c].subj?80:200);go('home');Object.values(GATE).filter(g=>g[0]===c+1&&!modesOpen()).forEach(g=>toast(g[1]+' is now open in the menu.','lock'))}})}
/* the psychologist whose ideas you just learned joins you */
function meet(c,i){const L=(MEET[CH[c].id]||{})[i]||[];if(!L.length)return go('home');checkBadges();scene({c,solo:1,lines:L.map(h=>({h,t:HELLO[h]})),then:()=>{toast(L.map(h=>R3.byId[h].n).join(', ')+(L.length>1?' have':' has')+' joined you.','me');go('home')}})}
const where=id=>{for(const k in MEET)for(const i in MEET[k])if(MEET[k][i].includes(id))return{c:CH.findIndex(h=>h.id===k),i:+i};return null};
const met=id=>{const w=where(id);return !!w&&(chDone(w.c)||part(w.c,w.i)>2)};

/* ---- side modes open as the story moves on: [chapter reached, name] ---- */
const GATE={battle:[1,'Monster Battle'],daily:[1,'Daily Challenge'],speed:[2,'Speed Round'],mock:[4,'Practice Exam']};
const modesOpen=()=>S.hk>0||!!S.set.all;
const mode=k=>modesOpen()||chOpen(GATE[k][0])&&(GATE[k][0]===0||chDone(GATE[k][0]-1));
const modeNote=k=>'Opens in Chapter '+(GATE[k][0]+1);

/* ---- the row of stops shown on the home screen ---- */
function stops(c){const n=next(),L=les(c),bs=n&&n.c===c&&n.t==='boss';return `<ol class="stops">${L.map((x,i)=>{const p=chDone(c)?3:part(c,i),cur=n&&n.t==='part'&&n.c===c&&n.i===i;return `<li class="${p>2?'dn':cur?'cur':''}">${p>2?ic('check'):CH[c].subj?i+1:ic('gate')}<span class="vh">${esc(x.t)}, ${p>2?'done':cur?'next':'ahead'}</span></li>`}).join('')}<li class="bs ${chDone(c)?'dn':bs?'cur':''}"><img src="${ART}m-${CH[c].kind}-0.webp" alt=""><span class="vh">Boss, ${chDone(c)?'beaten':bs?'next':'ahead'}</span></li></ol>`}
const lampRow=()=>{const L=CH.filter(h=>h.subj);return `<p class="lamps"><span role="img" aria-label="${lamps()} of 7 lamps lit">${L.map(h=>`<i class="${chDone(CH.indexOf(h))?'on':''}">${ic('lamp')}</i>`).join('')}</span><small aria-hidden="true">${lamps()} of 7 lamps lit</small></p>`};

/* ---- the whole road ---- */
VIEWS.map=function(){const n=next();
  $('#app').innerHTML=`<h1>The road to the Citadel</h1>${lampRow()}
  <div class="road">${CH.map((ch,c)=>{const u=chOpen(c),L=les(c),got=L.filter((_,i)=>part(c,i)>2).length,cur=n&&n.c===c;return `<button class="place ${u?'':'lk'} ${cur?'cur':''}" ${u?'':'disabled'} data-ch="${c}"><img src="${ART}${cur?'s':'t'}-${ch.id}.webp" alt="" loading="lazy" decoding="async"><span class="pt1"><small>${esc(ch.num)}</small><b>${esc(ch.name)}</b><small>${!u?'Finish the chapter before it.':chDone(c)?(ch.subj?'Finished. '+ch.lamp.replace('the','The')+' is lit.':'Finished.'):got+' of '+L.length+' part'+(L.length>1?'s':'')+' done, then the boss'}</small></span>${u?'':ic('lock')}</button>`}).join('')}</div>`;
  $$('[data-ch]').forEach(b=>b.onclick=()=>{SND.tap();go('chapter',+b.dataset.ch)})};

/* ---- one chapter: walk any finished part again ---- */
VIEWS.chapter=function(){const c=+A,ch=CH[c];if(isNaN(c)||!ch||!chOpen(c))return go('map');const n=next(),L=les(c),dn=chDone(c),bo=dn||allParts(c),bv=bossAt(c),st=v=>`<span class="stars s" aria-label="${v} of 3 stars">${[0,1,2].map(i=>`<span class="${i<v?'on':''}">${ic('star')}</span>`).join('')}</span>`;
  $('#app').innerHTML=`<button class="btn link" data-v="map">${ic('back')}The whole road</button>
  <header class="plate"><img src="${ART}s-${ch.id}.webp" alt=""><div><small>${esc(ch.num)}, ${ch.subj?esc(short(sub(ch.subj))):'all subjects'}</small><h1>${esc(ch.name)}</h1><p>${esc(ch.blurb)}</p></div></header>
  <section class="sheetc"><button class="line" id="ci">${ic('scroll')}<span><b>Opening scene</b><small>How this chapter begins</small></span>${ic('next')}</button>
  ${L.map((x,i)=>{const o=partOpen(c,i),p=part(c,i),t=!o?'Finish the part before it':p>2?'Done. You can walk it again.':ch.subj?['Lesson, cards, then a battle','Lesson read. Cards are next.','The battle is next.'][p]:'12 questions, 8 correct to win';return `<button class="line stn ${o?'':'lk'}" data-k="${i}" ${o?'':'disabled'}>${ic(o?'book':'lock')}<span><b>${esc(x.t)}</b><small>${t}</small></span>${st(Math.max(0,p-2))}</button>`}).join('')}
  <button class="line stn boss ${bo?'':'lk'}" id="cb0" ${bo?'':'disabled'}><img src="${ART}m-${ch.kind}-0.webp" alt=""><span><b>${esc(ch.bossName)}</b><small>${bo?bossN(c)[0]+' questions, '+bossN(c)[1]+' correct to win':'Finish every part first'}</small></span>${st(bv)}</button></section>
  ${ch.subj&&!dn?`<section class="sheetc row"><div><b>Do you know this subject already?</b><p class="mu">Answer 8 of 10 questions correctly to light the lamp and go to the next chapter.</p></div><button class="btn ghost" id="sk">Take the skip test</button></section>`:''}`;
  $('#ci').onclick=()=>scene({c,lines:ch.intro,then:()=>{mark(ch.id,'in',1);go('chapter',c)}});
  const safe=n=>{SND.tap();S.sess&&S.sess.story?ask({t:'Leave the battle you started?',m:'You have a story battle that is not finished.',yes:'Start this one',no:'Go back to it'},()=>{S.sess=null;play(n)},()=>go('quiz')):play(n)};
  $$('[data-k]').forEach(b=>b.onclick=()=>{const i=+b.dataset.k,p=part(c,i);safe({t:'part',c,i,at:p>2||p<1?0:p})});$('#cb0').onclick=()=>safe({t:'boss',c});if($('#sk'))$('#sk').onclick=()=>safe({t:'skip',c})};

/* ---- Story scene with dialogue. Lines are described in story.js ---- */
function scene(o){go('scene',o)}
VIEWS.scene=function(){const o=A;if(!o||!o.lines)return go('home');const ch=CH[o.c],h=hero(),lines=o.lines,bg=o.bg||ch.id;let i=0,timer=0,cur='',face=o.solo?lines[0].h:h.id;
  $('#app').innerHTML=`<div class="fit scene"><div class="stage sc" id="st"><div class="chp">${esc(o.bg?'The road to the Citadel':ch.name)}</div></div><div class="dlg"><b class="spk" id="spk"></b><p id="dt" aria-live="polite"></p><div class="row2"><button class="btn ghost" id="skip">Skip</button><button class="btn acc" id="nxt">Next</button></div></div></div>`;
  if(o.foe)mount($('#st'),{mode:'battle',hero:h.id,enemy:{kind:o.foe},bg});else mount($('#st'),{mode:'hero',hero:face,bg});
  const show=()=>{const x=lines[i],raw=typeof x==='string'?x:x.t,k=typeof x==='string'&&/^[NMC]:/.test(x)?x[0]:'';cur=(k?raw.slice(2):raw).replace(/\{hero\}/g,h.n);
    if(x.h&&x.h!==face){face=x.h;ST&&ST.setHero(face)}
    const sp=$('#spk');sp.textContent=k==='N'?'':k==='M'?o.mn||ch.bossName:k==='C'?(ch.id==='final'||o.foe==='colossus'?'The Doubt Colossus':'A voice in the dark'):x.h?R3.byId[x.h].n:h.n;sp.className='spk'+(k==='M'||k==='C'?' mon':'');$('.dlg').classList.toggle('nar',k==='N');const el=$('#dt');clearInterval(timer);
    if(k==='C')SFX.throat('colossus',.12);if(!k&&ST&&(i===0||x.h))ST.wave();
    if(RM()){el.textContent=cur;return}el.textContent='';let n=0;timer=setInterval(()=>{n+=2;el.textContent=cur.slice(0,n);if(n>=cur.length)clearInterval(timer)},20)};
  const fin=()=>{clearInterval(timer);if(!o.then)return go('home');o.then()};
  $('#nxt').onclick=()=>{const el=$('#dt');if(el.textContent.length<cur.length){clearInterval(timer);el.textContent=cur;return}SND.tap();if(++i<lines.length)show();else fin()};
  $('#skip').onclick=fin;show()};

return{next,tell,play,track,lessonRead,cardsDone,cardsExit,stageResult,resButtons,bindRes,stops,lampRow,lamps,where,met,mode,modeNote,modesOpen,chapters:CH,chDone,chOpen,part,les,pool};
})();
