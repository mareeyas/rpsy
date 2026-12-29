'use strict';
/* RPsy cast: psychologists, monsters, places and the stage they appear on.
   All pictures are pre-rendered (see tools/art), so every device shows the same thing and a monster can never fail to appear.
   People are illustrated interpretations, not photographs. Loaded before app.js; helpers such as $$ and RM are used only at run time. */
const ART='art/';

/* ---------- drawn icons (24px, one line weight) ---------- */
const IC={
flame:'M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4 .2 1.5 1 2.2 1.8 2.5C10.5 8.500 11 5.5 12 3z',
search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
close:'M6 6l12 12M18 6L6 18',check:'M5 12.5l4.5 4.5L19 7.5',cross:'M7 7l10 10M17 7L7 17',
lock:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
home:'M4 11l8-7 8 7v9h-5.5v-5.5h-5V20H4z',
map:'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14',
play:'M8 5l11 7-11 7z',
rank:'M5 20v-8h4.5M9.5 20V5h5v15M14.5 14H19v6M3.5 20h17',
me:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.5c.8-4 3.700-6 7.500-6s6.700 2 7.500 6',
book:'M12 6.5C10 5 7 4.5 4 5v13.5c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5V20',
cards:'M8 4h11v13H8zM5 7.5V20h11',
sword:'M19 4L9.500 13.5M19 4h-4l-7 7M19 4v4l-7 7M6.500 12l5.500 5.500M9 15l-4.500 4.500',
timer:'M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 10.5V14l2.500 1.500M9.500 3.500h5',
sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500V5M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800',
exam:'M6 3.500h12v17H6zM9 8h.01M12 8h3M9 12h.01M12 12h3M9 16h.01M12 16h3',
friends:'M8.500 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11.500a2.500 2.500 0 1 0 0-5M2.500 19.500c.5-3.500 3-5.500 6-5.500s5.500 2 6 5.500M16 14.500c2.800 0 4.800 1.800 5.300 5',
mend:'M20 12a8 8 0 1 1-2.500-5.800M20 4v4.500h-4.500',
heart:'M12 20C5 15.500 3.500 12 3.500 9A4.300 4.300 0 0 1 12 7.500 4.300 4.300 0 0 1 20.500 9c0 3-1.500 6.500-8.500 11z',
shield:'M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z',
star:'M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6-5.300-2.900L6.700 20l1.100-6-4.400-4.200 6-.8z',
crown:'M4 8l4 4 4-7 4 7 4-4-1.500 10h-13z',
cloud:'M7 18.500a4.500 4.500 0 0 1-.5-9 6 6 0 0 1 11.500 1.500 3.800 3.800 0 0 1-.5 7.500z',
copy:'M8.500 8.500h11v11h-11zM15.500 8.500v-4h-11v11h4',
share:'M12 15V4M8 7.500l4-4 4 4M5 12.500V20h14v-7.500',
warn:'M12 4l9 16H3zM12 10v4.500M12 17.200v.1',
back:'M14.500 5.500L8 12l6.500 6.500',next:'M9.500 5.500L16 12l-6.500 6.500',
scroll:'M7 4h12v13a3 3 0 0 1-3 3H6a2 2 0 0 1-2-2v-2h9v2a2 2 0 0 0 3 1.500M7 4v12M10.500 8h5M10.500 11.500h5',
skull:'M12 3.500c-4.500 0-7.500 3-7.500 7 0 2.500 1.200 4 2.500 5v4h10v-4c1.300-1 2.500-2.500 2.500-5 0-4-3-7-7.500-7zM9 11h.01M15 11h.01M10.500 19.500V17M13.500 19.500V17',
burst:'M12 2.500l2.200 6.300 6.300-2.300-3.800 5.500 3.800 5.500-6.300-2.300L12 21.500l-2.200-6.300-6.300 2.300 3.800-5.500-3.800-5.500 6.300 2.300z',
half:'M4 12h16M7 6l10 12',
chart:'M4 4v16h16M7.500 16c3 0 3-9 5.500-9s2.500 9 5.500 9',
sprout:'M12 20v-9M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-3.500 2.500-5.500 7-5.500 0 4-3 5.500-7 5.500z',
mirror:'M12 3a6 7.500 0 1 0 0 15 6 7.500 0 0 0 0-15zM12 18v3M8.500 21h7M9.500 8.500L12 6',
ward:'M5 20V4h14v16M3 20h18M12 7.500v5M9.500 10h5M9.500 20v-3.500h5V20',
ruler:'M3.500 15.500l12-12 5 5-12 12zM7 12l2 2M10 9l2 2M13 6l2 2',
talk:'M4 5h12v8.500H9L5.500 17v-3.500H4zM19 9h1.500v8H19v3l-3.500-3H11',
scale:'M12 4v16M8 20h8M5 7h14M5 7l-2.500 6.500h5zM19 7l-2.500 6.500h5z',
gate:'M4 20V9l2-1.500V5h2v2h3V5h2v2h3V5h2v2.500L20 9v11zM9.500 20v-4.500a2.500 2.500 0 0 1 5 0V20',
clip:'M8 5H5.500v15h13V5H16M9 3.500h6v3H9zM9 11h6M9 15h6',
bulb:'M9 17.500h6M10 20.500h4M12 3.500a6 6 0 0 0-3.500 10.800c.5.500.8 1.200.8 2h5.400c0-.8.300-1.500.8-2A6 6 0 0 0 12 3.500z',
dots:'M12 6h.01M12 12h.01M12 18h.01',menu:'M4 7h16M4 12h16M4 17h16',lamp:'M9 9h6l1.500 2.500v6.500h-9v-6.500zM10 9V6.500a2 2 0 0 1 4 0V9M7 20.500h10M12 12v3.500',
sync:'M19.500 9A8 8 0 0 0 5 8M4.500 4v4.500H9M4.500 15A8 8 0 0 0 19 16M19.500 20v-4.500H15'};
const ic=(n,c)=>`<svg class="ic ${c||''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]||IC.star}"/></svg>`;
const SUBIC={res:'chart',dev:'sprout',pers:'mirror',abn:'ward',assess:'ruler',cth:'talk',ethr:'scale',final:'gate'};
const icS=s=>ic(SUBIC[s.id]||'book');
const thumb=(id,c)=>`<img class="${c||'th'}" src="${ART}t-${SUBIC[id]?id:'room'}.webp" alt="" loading="lazy" decoding="async">`;

/* ---------- monsters ---------- */
window.R3M=(()=>{const KINDS={
 wraith:{names:['Confirmation Bias Wraith','Halo Effect Wraith','Hindsight Specter']},
 spider:{names:['Anxiety Weaver','Anchoring Spider','Catastrophe Crawler']},
 ghoul:{names:['Doubt Ghoul','Procrastination Ghoul','Imposter Ghoul']},
 horror:{names:['Groupthink Horror','Overconfidence Horror','Bystander Horror']},
 colossus:{names:['The Doubt Colossus']}};return{KINDS,list:['wraith','spider','ghoul','horror']}})();

/* ---------- people and the stage ---------- */
window.R3=(()=>{
const ROSTER=[
["freud", "Sigmund Freud", "1856–1939", "1", "Founder of psychoanalysis", "Developed psychoanalysis: the unconscious, defense mechanisms, and psychosexual stages."],
["anna", "Anna Freud", "1895–1982", "1", "Child psychoanalysis", "Pioneered child psychoanalysis and systematized the ego’s defense mechanisms."],
["rogers", "Carl Rogers", "1902–1987", "1", "Person-centered therapy", "Founded person-centered therapy: congruence, unconditional positive regard, empathy."],
["may", "Rollo May", "1909–1994", "1", "Existential psychology", "Leading American existential psychologist: anxiety, freedom, love, will, and creativity."],
["jung", "Carl Jung", "1875–1961", "2", "Analytical psychology", "Proposed the collective unconscious, archetypes, and introversion–extraversion."],
["adler", "Alfred Adler", "1870–1937", "2", "Individual psychology", "Individual psychology: inferiority feelings, striving for superiority, social interest."],
["maslow", "Abraham Maslow", "1908–1970", "3", "Humanistic psychology", "Proposed the hierarchy of needs and studied self-actualization."],
["skinner", "B. F. Skinner", "1904–1990", "3", "Operant conditioning", "Developed operant conditioning and radical behaviorism."],
["piaget", "Jean Piaget", "1896–1980", "4", "Cognitive development", "Described four stages of cognitive development: sensorimotor to formal operational."],
["erikson", "Erik Erikson", "1902–1994", "4", "Psychosocial development", "Proposed eight psychosocial stages across the life span, including identity crisis."],
["bandura", "Albert Bandura", "1925–2021", "5", "Social cognitive theory", "Social cognitive theory: observational learning and self-efficacy."],
["beck", "Aaron Beck", "1921–2021", "6", "Cognitive therapy", "Founded cognitive therapy and developed the Beck inventories for depression and anxiety."],
["enriquez", "Virgilio Enriquez", "1942–1994", "7", "Sikolohiyang Pilipino", "Founder of Sikolohiyang Pilipino, the Filipino psychology movement."],
["horney", "Karen Horney", "1885–1952", "2", "Neo-Freudian theory", "Described basic anxiety and neurotic needs, with a culture-aware view of personality."],
["james", "William James", "1842–1910", "3", "Functionalism", "Wrote The Principles of Psychology (1890) and helped found functionalism."],
["allport", "Gordon Allport", "1897–1967", "3", "Trait theory", "Pioneer of trait theory: cardinal, central, and secondary dispositions."],
["pavlov", "Ivan Pavlov", "1849–1936", "4", "Classical conditioning", "Discovered classical conditioning while studying digestion in dogs."],
["vygotsky", "Lev Vygotsky", "1896–1934", "4", "Sociocultural theory", "Proposed the zone of proximal development and the role of social interaction in learning."],
["binet", "Alfred Binet", "1857–1911", "4", "Intelligence testing", "Co-created the first practical intelligence test, the Binet–Simon scale (1905)."],
["wundt", "Wilhelm Wundt", "1832–1920", "5", "Experimental psychology", "Opened the first psychology laboratory in Leipzig in 1879."],
["watson", "John B. Watson", "1878–1958", "5", "Behaviorism", "Founded classical behaviorism and the study of observable behavior."],
["ellis", "Albert Ellis", "1913–2007", "5", "REBT", "Created Rational Emotive Behavior Therapy and the ABC model."],
["ainsworth", "Mary Ainsworth", "1913–1999", "6", "Attachment theory", "Created the Strange Situation procedure to study infant attachment styles."],
["frankl", "Viktor Frankl", "1905–1997", "6", "Logotherapy", "Founded logotherapy, centered on the search for meaning."],
["kohlberg", "Lawrence Kohlberg", "1927–1987", "7", "Moral development", "Proposed three levels and six stages of moral development."]].map(r=>({id:r[0],n:r[1],y:r[2],lv:+r[3],tag:r[4],bio:r[5]}));
const byId=Object.fromEntries(ROSTER.map(r=>[r.id,r]));
const calm=()=>typeof RM==='function'&&RM();
const src=(p,k)=>ART+p+'-'+k+'.webp';
/* a figure is a stack of poses; only one shows at a time */
function figure(cls){
  const el=document.createElement('div');el.className='fig '+cls;el.innerHTML='<div class="bod"></div>';
  const bod=el.firstChild;let cur=0,tm=0,im=[];
  const pose=(k,ms)=>{clearTimeout(tm);if(!im[k]||(k&&!im[k].naturalWidth))k=0;cur=k;im.forEach((x,i)=>x.classList.toggle('on',i===k));if(ms&&k)tm=setTimeout(()=>pose(0),ms)};
  return{el,bod,pose,get k(){return cur},
    set(base,n){clearTimeout(tm);cur=0;im=[];const list=[];for(let i=0;i<n;i++){const x=new Image();x.alt='';x.draggable=false;x.src=src(base,i);if(!i)x.className='on';list.push(x);im.push(x)}bod.replaceChildren(...list)},
    stop(){clearTimeout(tm)}}}
const anim=(el,frames,opt)=>{if(calm()||!el.animate)return null;return el.animate(frames,opt)};
function stage(el,o){
  o=o||{};let dead=false;const timers=new Set();
  const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(!dead)f()},ms);timers.add(t);return t};
  [...el.children].forEach(x=>{if(x.matches('.scn,.fig'))x.remove()});
  const bg=document.createElement('div');bg.className='scn';bg.innerHTML=`<img src="${ART}s-${o.bg||'room'}.webp" alt="" decoding="async">`;el.prepend(bg);
  const battle=o.mode==='battle',me=figure('hero '+(battle?'left':o.side||'mid'));bg.after(me.el);
  let foe=null;const team=new Map(),st={};
  const setHero=id=>{id=byId[id]?id:'freud';me.id=id;me.set('p-'+id,5)};setHero(o.hero);
  const ensure=c=>{if(foe){foe.stop();foe.el.remove()}foe=figure(c);me.el.after(foe.el)};
  const setEnemy=k=>{k=R3M.KINDS[k]?k:'ghoul';ensure('beast '+k);foe.kind=k;foe.set('m-'+k,3)};
  const enemyShow=()=>{if(!foe)return;const f=foe;anim(f.el,[{opacity:0,transform:'translateY(14%) scale(.9)',filter:'blur(10px) brightness(.2)'},{opacity:1,transform:'none',filter:'none'}],{duration:900,easing:'cubic-bezier(.2,.7,.2,1)'});later(()=>{if(f===foe)f.pose(1,520)},800)};
  /* up to three opponents stand together; list = [{uid,hero}] */
  const setTeam=list=>{if(list.length===team.size&&list.every(p=>team.has(p.uid)&&team.get(p.uid).id===p.hero))return;team.forEach(f=>{f.stop();f.el.remove()});team.clear();
    list.forEach((p,i)=>{const f=figure(`hero right n${list.length} s${list.length-1-i}`);f.id=p.hero;f.set('p-'+(byId[p.hero]?p.hero:'freud'),5);team.set(p.uid,f);me.el.before(f.el)})};
  const teamOut=(uid,out)=>{const f=team.get(uid);if(f)f.el.classList.toggle('out',!!out)};
  if(battle&&o.enemy){setEnemy(o.enemy.kind);enemyShow()}
  /* where things are on the stage, in pixels: fx, fy are fractions of the picture itself */
  const at=(f,fx,fy)=>{const E=el.getBoundingClientRect(),k=E.width/(el.offsetWidth||E.width)||1,im=f.bod.querySelector('img.on')||f.bod.firstChild,r=f.el.getBoundingClientRect(),q=im&&im.naturalWidth?im.naturalHeight/im.naturalWidth:1.15,w=Math.min(r.width,r.height/q),h=w*q,x=f.el.classList.contains('left')?1-fx:fx;
    return[(r.left-E.left+r.width/2+(x-.5)*w)/k,(r.bottom-E.top-h-(/spider|horror/.test(f.el.className)?(r.height-h)*.6:0)+fy*h)/k]};
  const hand=f=>f===foe?at(f,.3,.55):at(f,.115,.55),chest=f=>f===foe?at(f,.48,.5):at(f,.45,.55);
  /* one attack in three beats: gather, release, impact. Returns a handle; up() turns it into a critical hit */
  const cast=(f,targets,o,cb)=>{o=o||{};const isFoe=f===foe,T=isFoe?null:TECH[f.id]||TECH.freud,k=isFoe?FOEFX[f.kind]||'claw':T[1],h={big:!!o.big,el:k,fx:[]};
    const go=targets.filter(Boolean);let ti=.2;go.forEach((t,i)=>{const x=FX.cast({el:k,a:hand(f),b:chest(t),big:h.big,lead:!i,tc:o.tc,n:isFoe?0:T[2],scale:go.length>2?.7:go.length>1?.82:1});h.fx.push(x);ti=x.ti});if(!go.length)ti=calm()?.06:.4;
    const tc=Math.max(0,ti-.18),d=isFoe?-1:f.el.classList.contains('left')?1:-1;h.ti=ti;h.up=()=>{h.big=true;h.fx.forEach(x=>x.up())};
    f.pose(isFoe?1:4,ti*1000+460);if(!calm())el.classList.add('dusk');
    if(k==='claw'&&isFoe)SFX.throat(f.kind,.12);else SFX.charge(k,tc);
    /* lean back while gathering, then drive forward */
    const D=ti*1000+520,p=tc*1000/D,q=ti*1000/D,far=k==='claw'?34:5;anim(f.el,[{transform:'none',easing:'ease-out'},{transform:`translateX(${-d*2.5}%) scale(.985)`,offset:p,easing:'cubic-bezier(.5,0,.9,.4)'},{transform:`translateX(${d*far}%) scale(${k==='claw'?1.12:1.04})`,offset:q,easing:'cubic-bezier(.1,.7,.3,1)'},{transform:'none'}],{duration:D});
    if(!o.quiet&&tc>.1)later(()=>SFX.swing(),tc*1000-60);
    later(()=>{if(k==='claw')SFX.rip(h.big);else SFX.impact(k,h.big);if(cb)cb(h)},ti*1000);later(()=>el.classList.remove('dusk'),ti*1000+240);return h};
  const shake=(f,pose)=>{f.pose(pose,820);const d=f.el.classList.contains('left')?-1:1;anim(f.el,[{transform:'none',filter:'brightness(1.35)'},{transform:`translateX(${d*7}%) rotate(${d*3}deg)`,filter:'brightness(.8)',offset:.16,easing:'ease-out'},{transform:`translateX(${d*5}%) rotate(${d*2}deg)`,offset:.42},{transform:'none',filter:'none'}],{duration:640,easing:'ease-in-out'})};
  Object.assign(st,{setHero,setEnemy,enemyShow,
    wave(){me.pose(2,1700)},
    cheer(){me.pose(2,2200);anim(me.el,[{transform:'none'},{transform:'translateY(-3%)',offset:.3},{transform:'none',offset:.6},{transform:'translateY(-1.2%)',offset:.78},{transform:'none'}],{duration:760,easing:'ease-out'})},
    attack(cb,o){return cast(me,o&&o.uids?o.uids.map(u=>team.get(u)):[foe],o,cb)},
    /* the signature move: the light drops and you step forward */
    burst(cb,o){me.el.classList.add('front');later(()=>me.el.classList.remove('front'),1500);return cast(me,o&&o.uids?o.uids.map(u=>team.get(u)):[foe],{...o,big:true,tc:.95},cb)},
    enemyHit(){if(foe)shake(foe,2)},hurt(){shake(me,3)},
    enemyDie(){if(!foe)return;const f=foe;f.pose(2);if(!anim(f.el,[{opacity:1,transform:'none',filter:'none'},{opacity:.9,transform:'translateX(3%) rotate(3deg)',filter:'brightness(2)',offset:.2},{opacity:0,transform:'translateY(22%) scale(1.1,.55)',filter:'blur(14px) brightness(.2)'}],{duration:900,easing:'ease-in',fill:'forwards'}))f.el.style.opacity=0},
    enemyAttack(cb,o){if(!foe)return cb&&cb();cast(foe,[me],o,()=>{shake(me,3);if(cb)cb()})},
    setTeam,teamOut,figOf(uid){const f=team.get(uid);return f?f.el:me.el},foeEl:()=>foe&&foe.el,meEl:me.el,meOut(o){me.el.classList.toggle('out',!!o)},
    teamHit(uids){uids.forEach((u,i)=>later(()=>{const f=team.get(u);if(f)shake(f,3)},i*70))},
    teamAttack(uid,uids,cb,o){const f=team.get(uid);if(!f)return cb&&cb();cast(f,uids.map(u=>team.get(u)||me),o,cb)},heroId:()=>me.id,
    dispose(){dead=true;FX.off();timers.forEach(clearTimeout);timers.clear();me.stop();if(foe)foe.stop();team.forEach(f=>f.stop())}});
  if(battle)FX.on(el);
  /* blinking keeps a still portrait alive */
  const blink=()=>{if(!calm()&&!document.hidden){if(me.k===0)me.pose(1,130);team.forEach(f=>{if(Math.random()>.5)later(()=>{if(f.k===0)f.pose(1,130)},Math.random()*1400)})}later(blink,2600+Math.random()*3200)};later(blink,1800);
  el.onclick=e=>{if(!e.target.closest('button,a'))el.dispatchEvent(new CustomEvent('tap3d'))};
  return st}
return{ROSTER,byId,stage,supported:()=>true,face:id=>ART+'f-'+(byId[id]?id:'freud')+'.webp'}})();
