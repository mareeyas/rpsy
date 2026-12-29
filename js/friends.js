'use strict';
/* Friends: who they are, who is here now, invitations to battle, and permanent rooms for a friend or a group.
   The server side is worker/friends.js. In the preview the same calls are answered by friends-demo.js. */
window.FR=(()=>{
const DEMO=window.RPSY_DEMO,EMPTY={friends:[],asks:[],sent:[],calls:[],busy:[],groups:[],blocked:[]};
let D=null,err='',open=0,mk=false,tm=0,shown=new Set(),told=new Set(),asking=null,last=0;
const me=()=>OL.user()||(DEMO?{id:0,name:'you'}:null);
const get=()=>DEMO?DEMO.call('GET','/api/friends'):OL.api('/api/friends');
const post=(p,b)=>DEMO?DEMO.call('POST','/api/friends/'+p,b):OL.api('/api/friends/'+p,{method:'POST',body:JSON.stringify(b)});
const ago=ms=>{const m=ms/6e4|0;return m<2?'just now':m<60?m+' minutes ago':m<120?'1 hour ago':m<1440?(m/60|0)+' hours ago':m<2880?'yesterday':(m/1440|0)+' days ago'};
const face=(h,on)=>`<span class="fa ${on?'on':''}">${portrait(h||'freud',44,'av')}</span>`;
const news=()=>D?D.asks.length+D.calls.length:0;
const roomOf=code=>{if(!D)return null;const f=D.friends.find(x=>x.code===code);if(f)return{name:f.name,size:2,id:f.id};const g=D.groups.find(x=>x.code===code);return g?{name:g.name,size:g.members.length,group:g.id}:null};

async function load(){if(!me())return;last=Date.now();try{const d=await get();if(!me())return;D={...EMPTY,...d};err=''}catch(e){if(e.status!==401)err=e.message}
  if(!D&&!err)return;paint();badge();flush();if(D)D.busy.forEach(b=>{const k=b.code+b.ts+b.name;if(!told.has(k)){told.add(k);if(OL.bt()&&OL.bt().code===b.code)toast(b.name+' cannot play right now.','friends')}});if(V==='lobby')OL.lobby()}
/* ask the server only while the app is in view, and less often during a fight */
function beat(){if(document.hidden||!me()||DEMO)return;if(Date.now()-last>(fightingNow()?55000:19000))load()}
const fightingNow=()=>V==='quiz'||V==='battle';
function badge(){const b=$('#mn');if(!b)return;const n=news();b.classList.toggle('new',n>0);b.setAttribute('aria-label',n?'Menu, '+n+' new from friends':'Menu')}
/* show a waiting invitation, but never in the middle of a fight or a scene */
function flush(){if(!D||asking||fightingNow()||V==='scene'||V==='lobby'||V==='hero'&&!S.hero||$('#ask')||$('#pop'))return;const c=D.calls.find(c=>!shown.has(c.code+c.ts));if(!c)return;shown.add(c.code+c.ts);
  const g=D.groups.find(x=>x.code===c.code);asking=c;SND.up();ask({t:c.name+' wants to battle',m:(g?'In the group '+g.name+'. ':'')+(c.ago>12e4?'Sent '+ago(c.ago)+'.':'They are waiting in your room.'),yes:'Join the battle',no:'Not now'},()=>{asking=null;enter(c)},()=>{asking=null;decline(c)});
  const m=$('#ask');if(m)new MutationObserver((_,o)=>{if(!m.isConnected){asking=null;o.disconnect()}}).observe(document.body,{childList:true})}
const drop=c=>{if(D)D.calls=D.calls.filter(x=>x!==c&&!(x.code===c.code&&x.id===c.id))};
function enter(c){if(D)D.calls=D.calls.filter(x=>x.code!==c.code);badge();if(DEMO)return demoRoom(c.code);OL.join(c.code)}
function decline(c){drop(c);badge();paint();post('notnow',{id:c.id,code:c.code}).catch(()=>{})}
const demoRoom=code=>{const g=D.groups.find(x=>x.code===code),f=D.friends.find(x=>x.code===code),w=g?g.members.filter(x=>x.id):[f];post('joined',{code});OL.practice(w.length,w,g?g.name:f.name)};
/* one tap: invite and go into the room */
async function battle(o,btn){if(btn)btn.disabled=true;try{const r=await post('call',o),off=r.to.filter(x=>!x.on).map(x=>x.name),on=r.to.length-off.length;
    if(DEMO)demoRoom(r.code);else OL.join(r.code);toast(!off.length?(r.to.length>1?'Everyone is':r.to[0].name+' is')+' invited.':off.join(' and ')+(off.length>1?' are':' is')+' not here now. The invitation will wait for a day.','friends')}
  catch(e){toast(e.message,'warn');if(btn&&btn.isConnected)btn.disabled=false}}
async function again(o){try{await post('call',o);toast('Invited again.','friends')}catch(e){toast(e.message,'warn')}}
async function act(p,b,say){try{await post(p,b);if(say)toast(say,'check');open=0;await load()}catch(e){toast(e.message,'warn');load()}}
async function add(name){const r=await post('add',{name});toast(r.state==='friends'?'You and '+r.name+' are now friends.':'Request sent to '+r.name+'.','friends');await load();return r}
const link=()=>(DEMO?'https://rpsy.mareeyaclemente.workers.dev/':location.origin+location.pathname)+'?friend='+me().name;

/* ---- the screen ---- */
VIEWS.vs=function(){const u=me();
  $('#app').innerHTML=`<h1>Friends</h1>${DEMO?`<section class="sheetc demo"><p><b>Preview with sample friends.</b> On the live website these are real players. Battles here use computer players.</p><button class="btn ghost" id="dm">Show an invitation arriving</button></section>`:''}
  ${u?`<div id="frl" aria-live="polite">${D?'':`<p class="mu">Loading your friends…</p>`}</div>
  <section class="sheetc"><h2>Add a friend</h2><form id="ff" class="addf"><label for="fn">Their username</label><div><input class="inp" id="fn" maxlength="21" autocapitalize="none" autocomplete="off" spellcheck="false"><button class="btn pri" id="fb">Add</button></div><div class="err" id="fe" role="alert"></div></form>
   <p class="mu">Or send them your link. They sign in, and you get their request.</p><button class="btn ghost" id="fl">${ic('share')}Share my friend link</button></section>`
  :`<section class="sheetc"><h2>Play with friends</h2><p class="mu">With a free account you can add friends, see who is here, and invite them with one tap.</p><button class="btn pri" data-v="me">Sign in or create account</button></section>`}
  ${u&&!DEMO?`<details class="how" ${D&&D.friends.length?'':'open'}><summary>Play with someone who is not on your list</summary><div class="two"><section><p class="mu">Open a room and send the link to anyone.</p><button class="btn ghost wide" id="vc">Create a room</button></section><section><label for="vj">Have a room code?</label><div class="addf"><div><input class="inp codein" id="vj" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="btn ghost" id="vjb">Join</button></div></div></section></div></details>`:''}
  <details class="how" ${u?'':'open'}><summary>Practice against computer players</summary><div class="chipsrow">${[1,2,3].map(n=>`<button class="btn ghost" data-bot="${n}">${n} opponent${n>1?'s':''}</button>`).join('')}</div></details>`;
  $$('[data-bot]').forEach(b=>b.onclick=()=>OL.practice(+b.dataset.bot));if(!u)return;paint();load();
  $('#ff').onsubmit=async e=>{e.preventDefault();const f=$('#fn'),b=$('#fb'),x=$('#fe');x.textContent='';b.disabled=true;try{await add(f.value);if(f.isConnected){f.value='';f.focus()}}catch(y){if(x.isConnected){x.textContent=y.message;f.focus()}}b.disabled=false};
  $('#fl').onclick=()=>{const l=link(),t='Add me on RPsy: '+me().name;if(navigator.share)navigator.share({title:'RPsy',text:t,url:l}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(l).then(()=>toast('Your friend link is copied.','copy')).catch(()=>toast('Your username is '+me().name+'.','friends'));else toast('Your username is '+me().name+'.','friends')};
  if($('#dm'))$('#dm').onclick=()=>{DEMO.ring();load()};
  if($('#vc')){$('#vc').onclick=()=>{$('#vc').disabled=true;OL.create().finally(()=>{const b=$('#vc');if(b)b.disabled=false})};$('#vjb').onclick=()=>OL.join($('#vj').value);$('#vj').onkeydown=e=>{if(e.key==='Enter')OL.join($('#vj').value)}}};
let was='';
function paint(force){const el=$('#frl');if(!el||V!=='vs')return;if(mk&&!force&&$('#gf'))return;/* do not wipe a half-filled form */
  const err1=err?`<p class="note bad">${ic('warn')}${esc(err)}</p>`:'';if(!D){el.innerHTML=err1;was='';return}
  const h=err1+
  (D.calls.length?`<section class="sheetc"><h2>Invitations</h2>${D.calls.map((c,i)=>{const g=D.groups.find(x=>x.code===c.code);return `<div class="fr">${face(c.hero,1)}<div class="nm"><b>${esc(c.name)}</b><small>Wants to battle${g?' in '+esc(g.name):''}, ${ago(c.ago)}</small></div><div class="fbs"><button class="btn ghost" data-no="${i}">Not now</button><button class="btn acc" data-go="${i}">Join</button></div></div>`}).join('')}</section>`:'')+
  (D.asks.length?`<section class="sheetc"><h2>Friend requests</h2>${D.asks.map(a=>`<div class="fr">${face(a.hero)}<div class="nm"><b>${esc(a.name)}</b><small>Wants to be your friend</small></div><div class="fbs"><button class="btn ghost" data-ans="0" data-id="${a.id}">Decline</button><button class="btn pri" data-ans="1" data-id="${a.id}">Accept</button></div></div>`).join('')}</section>`:'')+
  `<section class="sheetc"><h2>Your friends</h2>${D.friends.length?D.friends.map(f=>`<div class="fr">${face(f.hero,f.on)}<div class="nm"><b>${esc(f.name)}</b><small>${f.on?'Here now':'Last here '+ago(f.ago)}, level ${Math.floor(Math.sqrt(f.xp/40))+1}</small></div><div class="fbs"><button class="ib" data-more="${f.id}" aria-expanded="${open===f.id}" aria-label="More about ${esc(f.name)}">${ic('dots')}</button><button class="btn ${f.on?'acc':'ghost'}" data-bat="${f.id}">Battle</button></div>${open===f.id?`<div class="fmo"><button class="btn link" data-rm="${f.id}">Remove friend</button><button class="btn link" data-bl="${f.id}">Block</button></div>`:''}</div>`).join(''):'<p class="mu">No friends yet. Add someone by username below, or send them your link.</p>'}
  ${D.sent.length?`<p class="mu sentp">Waiting for an answer:</p>${D.sent.map(s=>`<div class="fr sm"><div class="nm">${esc(s.name)}</div><button class="btn link" data-can="${s.id}">Cancel</button></div>`).join('')}`:''}</section>`+
  (D.friends.length>1||D.groups.length?`<section class="sheetc"><h2>Groups</h2>${D.groups.map(g=>`<div class="fr"><span class="stack">${g.members.filter(m=>m.id!==me().id).slice(0,3).map(m=>portrait(m.hero||'freud',44,'av')).join('')}</span><div class="nm"><b>${esc(g.name)}</b><small>${esc(g.members.filter(m=>m.id!==me().id).map(m=>m.name).join(', '))}</small></div><div class="fbs"><button class="ib" data-gm="${g.id}" aria-expanded="${open===-g.id}" aria-label="More about ${esc(g.name)}">${ic('dots')}</button><button class="btn ghost" data-gb="${g.id}">Battle</button></div>${open===-g.id?`<div class="fmo"><button class="btn link" data-gl="${g.id}">Leave group</button></div>`:''}</div>`).join('')}
   ${mk?`<form id="gf" class="addf"><label for="gn">Group name</label><input class="inp" id="gn" maxlength="24" autocomplete="off"><fieldset><legend>Choose 2 or 3 friends</legend>${D.friends.map(f=>`<label class="ck"><input type="checkbox" value="${f.id}"><span>${esc(f.name)}</span></label>`).join('')}</fieldset><div class="err" id="ge" role="alert"></div><div class="row2"><button type="button" class="btn ghost" id="gx">Cancel</button><button class="btn pri" id="gs">Save group</button></div></form>`:D.friends.length>1?`<button class="btn ghost" id="gnw">${ic('friends')}Make a group</button>`:''}</section>`:'')+
  (D.blocked.length?`<details class="how"><summary>Blocked players (${D.blocked.length})</summary>${D.blocked.map(b=>`<div class="fr sm"><div class="nm">${esc(b.name)}</div><button class="btn link" data-ub="${b.id}">Unblock</button></div>`).join('')}</details>`:'');
  if(h===was&&el.children.length&&!force)return;was=h;
  const a=document.activeElement,k=a&&el.contains(a)&&[...a.attributes].find(x=>x.name.startsWith('data-'));el.innerHTML=h;if(k){const b=el.querySelector(`[${k.name}="${k.value}"]`);if(b)b.focus({preventScroll:true})}
  const on=(q,f)=>el.querySelectorAll('['+q+']').forEach(b=>b.onclick=()=>{SND.tap();f(+b.getAttribute(q),b)}),nameOf=id=>(D.friends.find(f=>f.id===id)||{}).name;
  on('data-go',i=>enter(D.calls[i]));on('data-no',i=>decline(D.calls[i]));
  el.querySelectorAll('[data-ans]').forEach(b=>b.onclick=()=>{SND.tap();$$('[data-id="'+b.dataset.id+'"]').forEach(x=>x.disabled=true);act('answer',{id:+b.dataset.id,ok:b.dataset.ans==='1'},b.dataset.ans==='1'?'You have a new friend.':'')});
  on('data-bat',(id,b)=>battle({id},b));on('data-gb',(id,b)=>battle({group:id},b));
  on('data-more',id=>{open=open===id?0:id;paint(1)});on('data-gm',id=>{open=open===-id?0:-id;paint(1)});on('data-can',id=>act('remove',{id}));on('data-ub',id=>act('unblock',{id}));
  on('data-rm',id=>ask({t:'Remove '+nameOf(id)+'?',m:'The room and score that you share will be erased.',yes:'Remove',no:'Keep',bad:1},()=>act('remove',{id},'Removed.')));
  on('data-bl',id=>ask({t:'Block '+nameOf(id)+'?',m:'They will not be told. They cannot add or invite you, and you will leave any group you share. Your shared score will be erased.',yes:'Block',no:'Cancel',bad:1},()=>act('block',{id},'Blocked.')));
  on('data-gl',id=>ask({t:'Leave this group?',m:'The others can still play without you, if at least 2 of them are left.',yes:'Leave',no:'Stay',bad:1},()=>act('leave',{id},'You left the group.')));
  if($('#gnw'))$('#gnw').onclick=()=>{mk=true;paint(1);$('#gn').focus()};
  if($('#gf')){$('#gx').onclick=()=>{mk=false;paint(1)};$('#gf').onsubmit=async e=>{e.preventDefault();const b=$('#gs');b.disabled=true;try{await post('group',{name:$('#gn').value,ids:$$('#gf input:checked').map(x=>+x.value)});mk=false;toast('Group saved.','friends');await load();paint(1)}catch(x){if($('#ge'))$('#ge').textContent=x.message;b.disabled=false}}}}

/* ---- a friend link: ?friend=name ---- */
const SS=sessionStorage,KEEP='rpsy_friend';
const pend=()=>{try{return SS.getItem(KEEP)}catch(e){return null}},hold=v=>{try{v?SS.setItem(KEEP,v):SS.removeItem(KEEP)}catch(e){}};
function follow(){const n=pend();if(!n||!OL.user())return;hold('');if(n===OL.user().name)return toast('This is your own friend link. Send it to a friend.','friends');ask({t:'Add '+n+' as a friend?',m:'They get a request. After they accept, you can battle with one tap.',yes:'Send request',no:'Cancel'},()=>add(n).then(()=>go('vs')).catch(e=>toast(e.message,'warn')))}
function signed(){D=null;load();setTimeout(follow,400)}
function clear(){D=null;err='';open=0;mk=false;shown.clear();badge()}
function boot(){const q=(new URLSearchParams(location.search).get('friend')||'').toLowerCase();if(/^[a-z0-9_]{3,20}$/.test(q)){hold(q);history.replaceState(null,'',location.pathname)}
  if(pend()&&!OL.user()&&!DEMO)go('invite');else if(OL.user())setTimeout(follow,700);
  if(me())load();clearInterval(tm);tm=setInterval(beat,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>5000)beat2()})}
const beat2=()=>{if(me()&&!DEMO)load()};
return{again,load,flush,badge,news,roomOf,battle,signed,clear,boot,pend};
})();
