'use strict';
/* RPsy Journey: the main story line. Eight chapters from the Data Marshes to the Licensure Citadel.
   Each chapter has a briefing, warm-up cards, trial battles and a boss. Side quests (daily, speed, weak spots,
   boss exam, battle friends) stay available in Play. */
window.CARDCTX=null;
const CH=[
{id:'res',num:'Chapter 1',name:'The Data Marshes',subj:'res',kind:'horror',bossName:'The Spurious Correlation Horror',
 blurb:'Numbers can tell the truth or tell lies. Learn to tell them apart.',
 intro:['Welcome, traveler. I am {hero}, and I will guide you to the Licensure Citadel.','The road begins in the Data Marshes, where sloppy statistics breed monsters.','Learn how research really works and the marsh will part before you.'],
 boss:['M:Correlation is causation… isn’t it? Of course it is…','The Horror feeds on confusion. Answer true and it will wither.'],
 outro:['Well done! You read the marsh like a map: samples, errors and effect sizes.','The Growing Grounds lie ahead. Walk with me.']},
{id:'dev',num:'Chapter 2',name:'The Growing Grounds',subj:'dev',kind:'wraith',bossName:'The Stage-Skipper Wraith',
 blurb:'Every mind grows in stages. Know them, and you will understand every client’s story.',
 intro:['These fields hold the story of every life, from the first cry to the last reflection.','Piaget, Erikson, Vygotsky, Bowlby: their ideas bloom here.','A wraith drifts between the stages, confusing the unwary. Study well.'],
 boss:['M:Ages and stages are all the same to me… all a blur…','Hold steady. Name each stage and the wraith loses its shape.'],
 outro:['Beautifully done. You can trace a life from infancy to old age.','Next: the Mirror Village, where personality is studied.']},
{id:'pers',num:'Chapter 3',name:'The Mirror Village',subj:'pers',kind:'ghoul',bossName:'The Bias Ghoul',
 blurb:'Freud, Jung, Rogers, Maslow, the Big Five and the Filipino concept of kapwa.',
 intro:['In the Mirror Village, every house reflects a different theory of who we are.','Defense mechanisms, archetypes, traits, self-efficacy: each one is a lens.','But beware the Bias Ghoul. It twists what you see in the mirrors.'],
 boss:['M:You only see what you want to see… the mirrors lie…','Trust your knowledge, not the reflection. Break the glass!'],
 outro:['The mirrors are clear again. You know the theories and their theorists.','The road darkens ahead. The Shadow Wards await.']},
{id:'abn',num:'Chapter 4',name:'The Shadow Wards',subj:'abn',kind:'spider',bossName:'The Dread Weaver',
 blurb:'Diagnostic criteria, durations and the patterns that matter on the exam.',
 intro:['The Shadow Wards are heavy with fear, sorrow and confusion. This is where disorders are named and understood.','Durations, criteria, differential diagnosis: precision is your light here.','Silk threads hang everywhere. The Dread Weaver spins anxiety from doubt.'],
 boss:['M:So many threads… so many symptoms… you will tangle…','Stay clear. Precise criteria cut every thread.'],
 outro:['You faced the shadows with a steady mind and a clear head.','Now to the Measure Halls, where psychology becomes measurement.']},
{id:'assess',num:'Chapter 5',name:'The Measure Halls',subj:'assess',kind:'horror',bossName:'The Error Horror',
 blurb:'Reliability, validity, norms, scores and the tests every psychologist must know.',
 intro:['Behold the Measure Halls: tests, scales, norms and numbers as far as the eye can see.','The exam weighs this heavily, so we linger here. Reliability and validity are your foundations.','Something slithers between the shelves. Measurement error given a body.'],
 boss:['M:Every score hides error… every test deceives…','Not so. Standardized, reliable, valid: that is how we beat you.'],
 outro:['Superb. You can judge a test by its reliability, validity and fairness.','On to the Counseling Cloister, the heart of the craft.']},
{id:'cth',num:'Chapter 6',name:'The Counseling Cloister',subj:'cth',kind:'ghoul',bossName:'The Silence Ghoul',
 blurb:'Psychoanalytic, humanistic, cognitive-behavioral, systemic and brief therapies.',
 intro:['Quiet halls, warm lamps. This is where the helping professions practice their craft.','Rogers’ warmth, Beck’s thoughts, Ellis’s beliefs, Gestalt’s awareness, Bowen’s families.','But a Ghoul haunts these halls, feeding on unspoken pain.'],
 boss:['M:Say nothing… speak to no one… it is easier…','Listening is stronger than silence. Reflect, ask, and the Ghoul retreats.'],
 outro:['You know the schools of therapy and when to use their tools.','One bridge remains before the Citadel: the Oath Bridge of law and ethics.']},
{id:'ethr',num:'Chapter 7',name:'The Oath Bridge',subj:'ethr',kind:'wraith',bossName:'The Breach Wraith',
 blurb:'RA 10029, informed consent, confidentiality and professional boundaries.',
 intro:['Every psychologist crosses this bridge. RA 10029, the Code of Ethics, informed consent, confidentiality.','Break an oath and the bridge crumbles beneath you.','A wraith guards it, whispering justifications for every shortcut.'],
 boss:['M:Just this once… no one will know… break the boundary…','Never. Our oath protects the client. Stand firm.'],
 outro:['The bridge holds. You carry the oath of the profession with you.','At last, the Licensure Citadel rises ahead.']},
{id:'final',num:'Final Chapter',name:'The Licensure Citadel',subj:null,kind:'colossus',bossName:'The Doubt Colossus',
 blurb:'Everything you have learned, from every realm, in one last stand.',
 intro:['We have arrived. The Licensure Citadel, where all you have learned is put to the test.','The questions here come from every realm you crossed.','At its heart waits the Doubt Colossus. It feeds on every “I’m not ready.”'],
 boss:['M:YOU ARE NOT READY. YOU WILL NEVER BE READY.','You are. Every chapter proved it. Now show it!'],
 outro:['The Colossus crumbles to dust. The Citadel gates swing open.','You walked the whole road. Keep practicing, and good luck on the board exam!'],
 st:[{t:'brief'},{t:'battle',n:12,need:8,xp:50},{t:'boss',n:20,need:15,xp:120}]}
];
const DEF=[{t:'brief'},{t:'cards',n:6},{t:'battle',n:8,need:5,xp:30},{t:'battle',n:8,need:5,xp:30},{t:'boss',n:10,need:7,xp:60}];
CH.forEach(c=>{if(!c.st)c.st=DEF});

window.JN=(()=>{
const rec=c=>S.story[CH[c].id]||(S.story[CH[c].id]={});
const sg=(c,k)=>(S.story[CH[c].id]||{})[k]||0;
const done=(c,k)=>sg(c,k)>0;
const chDone=c=>done(c,CH[c].st.length-1);
const chOpen=c=>c===0||chDone(c-1);
const stOpen=(c,k)=>chOpen(c)&&(k===0||done(c,k-1));
const stars=(c,k)=>{const v=sg(c,k);return `<span class="stars s" aria-label="${v} of 3 stars">${[0,1,2].map(i=>`<span class="${i<v?'on':''}">${ic('star')}</span>`).join('')}</span>`};
function next(){for(let c=0;c<CH.length;c++){if(!chOpen(c))break;for(let k=0;k<CH[c].st.length;k++)if(!done(c,k))return[c,k]}return null}
function stName(c,k){const s=CH[c].st[k];return s.t==='brief'?'Story and lesson':s.t==='cards'?'Warm-up cards':s.t==='boss'?'Boss: '+CH[c].bossName.replace(/^The /,''):k===3?'Second battle':'First battle'}
const stIcon=s=>s.t==='brief'?'scroll':s.t==='cards'?'cards':s.t==='boss'?'skull':'sword';
function stDesc(c,k){const s=CH[c].st[k];return s.t==='brief'?'Meet the place and its ideas':s.t==='cards'?'Review 6 key cards':`${s.n} questions, ${s.need} correct to win`}
const chStars=c=>CH[c].st.reduce((a,_,k)=>a+sg(c,k),0);

function scene(o){go('scene',o)}
function play(c,k){const ch=CH[c],s=ch.st[k];
  if(!stOpen(c,k))return toast('Finish the stage before this one first.','lock');
  if(s.t==='brief')return scene({c,lines:ch.intro,then:()=>ch.subj?go('sub',{id:ch.subj,ch:c,k}):briefDone(c,k)});
  if(s.t==='cards')return cardsStage(c,k);
  const run=()=>startStory(c,k);
  if(s.t==='boss')scene({c,lines:ch.boss,foe:ch.kind,then:run});else run()}
function startStory(c,k){const ch=CH[c],s=ch.st[k],L=ch.subj?[sub(ch.subj)]:subs();
  start('story',L,s.n,{story:{c,k,need:s.need,xp:s.xp,boss:s.t==='boss'},foe:{kind:ch.kind,name:s.t==='boss'?ch.bossName:null}})}
function cardsStage(c,k){const ch=CH[c],sb=sub(ch.subj);window.CARDCTX={c,k};FREE=shuf(sb.c.map((cd,i)=>({k:sb.id+'.'+i,c:cd,s:sb,free:1}))).slice(0,6);CT='rev';go('cards')}
function mark(c,k,v){const r=rec(c);const prev=r[k]||0;if(v>prev)r[k]=v;save();return prev}
function cardsDone(){const x=window.CARDCTX;window.CARDCTX=null;if(!x)return go('map');const prev=mark(x.c,x.k,1);gain(prev?5:20);toast('Warm-up finished.','cards');go('chapter',x.c)}
function cardsExit(){const x=window.CARDCTX;window.CARDCTX=null;FREE=null;go('chapter',x?x.c:undefined)}
function briefDone(c,k){const prev=mark(c,k,1);if(!prev)gain(15);toast('Stage finished.','scroll');go('chapter',c)}
function stageResult(z,sc,dead){const st=z.story,c=st.c,k=st.k,pass=!!z.won&&!dead,stars=pass?(sc>=90?3:sc>=75?2:1):0;let bonus=0,first=false,chapterDone=false;
  if(pass){const prev=mark(c,k,stars);first=!prev;bonus=first?st.xp:10;chapterDone=first&&k===CH[c].st.length-1;
    if(chapterDone){if(c===0)award('ch1');if(c===CH.length-1)award('story')}}
  return{c,k,pass,stars,bonus,first,chapterDone}}
function outro(c){const ch=CH[c];scene({c,lines:ch.outro,then:()=>{if(c===CH.length-1){confetti(200);SND.win()}go(c===CH.length-1?'map':'chapter',c)}})}
function resButtons(A){const j=A.jn;
  if(j.pass)return `<button class="btn acc wide" id="jn1">${j.chapterDone?'Chapter finished. See what happens next':'Continue the journey'}</button>`;
  return `<div class="row2"><button class="btn acc" id="jn2">Try again</button><button class="btn ghost" id="jn3">Back to chapter</button></div>`}
function bindRes(A){const j=A.jn,b1=$('#jn1'),b2=$('#jn2'),b3=$('#jn3');
  if(b1)b1.onclick=()=>j.chapterDone?outro(j.c):go('chapter',j.c);
  if(b2)b2.onclick=()=>play(j.c,j.k);if(b3)b3.onclick=()=>go('chapter',j.c)}
function homeLead(n){const ch=CH[n[0]];return `<small>${esc(ch.num)}</small><h1>${esc(ch.name)}</h1><p>${esc(ch.blurb)}</p><button class="btn acc" id="jn">${n[1]||n[0]?'Continue: ':'Begin: '}${esc(stName(n[0],n[1]))}</button>`}
function bindHome(){const b=$('#jn');if(b)b.onclick=()=>{const n=next();if(n)play(n[0],n[1])}}

/* ---- Journey map ---- */
VIEWS.map=function(){const n=next();
  $('#app').innerHTML=`<h1>The road to licensure</h1><p class="mu">Eight places, one for each part of the exam. Beat the boss of one place to open the next.</p>
  <div class="road">${CH.map((ch,c)=>{const u=chOpen(c),total=ch.st.length,got=ch.st.filter((_,k)=>done(c,k)).length,cur=n&&n[0]===c;return `<button class="place ${u?'':'lk'} ${cur?'cur':''} ${chDone(c)?'mx':''}" ${u?'':'disabled'} data-ch="${c}"><img src="${ART}${cur?'s':'t'}-${ch.id}.webp" alt="" loading="lazy" decoding="async"><span class="pt1"><small>${esc(ch.num)}</small><b>${esc(ch.name)}</b><small>${u?(chDone(c)?'Finished, '+chStars(c)+' stars':got+' of '+total+' stages done'):'Closed. Beat the boss before it.'}</small><span class="oval">${ch.st.map((_,k)=>bub(done(c,k))).join('')}</span></span>${u?'':ic('lock')}</button>`}).join('')}</div>
  <h2>Study any subject</h2><div class="tiles">${subs().map(s=>{const m=mast(s),L=lessonsOf(s.id);return `<button class="tile" data-v="sub" data-a="${s.id}">${thumb(s.id)}<span><b>${esc(short(s))}</b><small>${L.length?L.filter((_,i)=>lesDone(s.id,i)).length+' of '+L.length+' lessons':s.q.length+' questions'}${m===null?'':', mastery '+m+'%'}</small></span></button>`}).join('')}</div>
  <details class="how"><summary>What is on the exam?</summary><p>${NOTE[S.p]}</p></details>`;
  $$('[data-ch]').forEach(b=>b.onclick=()=>{SND.tap();go('chapter',+b.dataset.ch)})};

/* ---- Chapter ---- */
VIEWS.chapter=function(){const c=+A,ch=CH[c];if(isNaN(c)||!ch)return go('map');const L=ch.subj?lessonsOf(ch.subj):[];
  $('#app').innerHTML=`<button class="btn link" data-v="map">${ic('back')}Journey</button>
  <header class="plate"><img src="${ART}s-${ch.id}.webp" alt=""><div><small>${esc(ch.num)}, ${ch.subj?esc(short(sub(ch.subj))):'all subjects'}</small><h1>${esc(ch.name)}</h1><p>${esc(ch.blurb)}</p></div></header>
  <section class="sheetc"><h2>Stages</h2>${ch.st.map((s,k)=>{const o=stOpen(c,k),d=done(c,k);return `<button class="line stn ${o?'':'lk'} ${s.t==='boss'?'boss':''}" data-k="${k}" ${o?'':'disabled'}>${s.t==='boss'?`<img src="${ART}m-${ch.kind}-0.webp" alt="">`:ic(o?stIcon(s):'lock')}<span><b>${esc(stName(c,k))}</b><small>${esc(stDesc(c,k))}</small></span>${s.t==='brief'||s.t==='cards'?bub(d,d?'Done':'Not done'):stars(c,k)}</button>`}).join('')}</section>
  ${L.length?`<section class="sheetc"><h2>Lessons for this chapter</h2>${L.map((x,i)=>`<button class="line" data-les="${i}">${bub(lesDone(ch.subj,i),lesDone(ch.subj,i)?'Finished':'Not finished')}<span><b>${esc(x.t)}</b></span>${ic('next')}</button>`).join('')}</section>`:''}`;
  $$('[data-k]').forEach(b=>b.onclick=()=>{SND.tap();play(c,+b.dataset.k)});$$('[data-les]').forEach(b=>b.onclick=()=>go('lesson',{id:ch.subj,i:+b.dataset.les}))};

/* ---- Story scene with dialogue ---- */
VIEWS.scene=function(){const o=A;if(!o)return go('map');const ch=CH[o.c],h=hero(),lines=o.lines;let i=0,timer=0,cur='';
  $('#app').innerHTML=`<div class="fit scene"><div class="stage sc" id="st"><div class="chp">${esc(ch.name)}</div></div><div class="dlg"><b class="spk" id="spk"></b><p id="dt" aria-live="polite"></p><div class="row2"><button class="btn ghost" id="skip">Skip</button><button class="btn acc" id="nxt">Next</button></div></div></div>`;
  if(o.foe)mount($('#st'),{mode:'battle',hero:h.id,enemy:{kind:o.foe},bg:ch.id});else mount($('#st'),{mode:'hero',hero:h.id,bg:ch.id});
  const show=()=>{const raw=lines[i],mon=raw.startsWith('M:');cur=(mon?raw.slice(2):raw).replace(/\{hero\}/g,h.n);const sp=$('#spk');sp.textContent=mon?ch.bossName:h.n;sp.className='spk'+(mon?' mon':'');const el=$('#dt');clearInterval(timer);
    if(!mon&&ST&&ST.wave&&i===0)ST.wave();
    if(RM()){el.textContent=cur;return}el.textContent='';let n=0;timer=setInterval(()=>{n+=2;el.textContent=cur.slice(0,n);if(n>=cur.length)clearInterval(timer)},20)};
  const fin=()=>{clearInterval(timer);if(!o.then)return go('map');o.then()};
  $('#nxt').onclick=()=>{const el=$('#dt');if(el.textContent.length<cur.length){clearInterval(timer);el.textContent=cur;return}SND.tap();if(++i<lines.length)show();else fin()};
  $('#skip').onclick=fin;show()};

return{done,next,play,briefDone,cardsDone,cardsExit,stageResult,resButtons,bindRes,homeLead,bindHome,chapters:CH,stOpen,chOpen};
})();
