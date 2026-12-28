'use strict';
/* RPsy online: accounts that follow you across devices, leaderboard, live multiplayer battles.
   Talks to the Cloudflare Worker in /worker (same origin by default, or window.RPSY_API). Works offline as a guest. */
window.OL=(()=>{
const API=(window.RPSY_API||'').replace(/\/$/,'');
const PREVIEW=!!window.RPSY_PREVIEW;
const SS={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};
let AU=null;try{AU=JSON.parse(localStorage.getItem('rpsy_auth')||'null')}catch(e){}
let tq=0,tq0=0,st=AU?'idle':'out',lastSync=0;
const user=()=>AU&&AU.user,setAuth=a=>{AU=a;try{a?localStorage.setItem('rpsy_auth',JSON.stringify(a)):localStorage.removeItem('rpsy_auth')}catch(e){}};
const localSave=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const lvOf=xp=>Math.floor(Math.sqrt((xp||0)/40))+1;
async function api(path,o={}){const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);
  try{const r=await fetch(API+path,{...o,signal:ctl.signal,headers:{'content-type':'application/json',...(AU?{authorization:'Bearer '+AU.token}:{}),...(o.headers||{})}});
    let d={};try{d=await r.json()}catch(e){if(r.ok||r.status===404){const x=new Error('Accounts are not available here. Open the main RPsy website to sign in.');x.status=404;throw x}}
    if(!r.ok){const e=new Error(d.error||'Error '+r.status);e.status=r.status;e.data=d;throw e}return d}
  catch(e){if(e instanceof TypeError){const x=new Error(PREVIEW?'Accounts work on the live website, not in this preview.':'You seem to be offline. Check your connection.');x.status=0;throw x}if(e.name==='AbortError'){const x=new Error('Server did not respond. Check your connection.');x.status=0;throw x}throw e}finally{clearTimeout(t)}}

/* ---- merge local and cloud progress (never loses progress: takes the best of both) ---- */
function merge(L,R){
  const hk=Math.max(hkOf(L),hkOf(R));
  /* a reset on one device wins over older progress everywhere */
  if((L.rst||0)!==(R.rst||0)){const w=JSON.parse(JSON.stringify((L.rst||0)>(R.rst||0)?L:R)),z=init();w.hk=hkOf(w);Object.keys(z).forEach(k=>{if(w[k]===undefined)w[k]=z[k]});w.set=Object.assign(z.set,L.set);w.sess=null;return w}
  const base=(R.xp||0)>(L.xp||0)?R:L,oth=base===R?L:R,o=JSON.parse(JSON.stringify(base)),d=init();
  Object.keys(d).forEach(k=>{if(o[k]===undefined)o[k]=d[k]});
  o.hk=hk;o.amb=(L.amb||'')>(R.amb||'')?L.amb:R.amb||'';
  o.set=Object.assign(d.set,L.set);o.p=L.p||o.p;
  o.fa=Object.assign({},oth.fa,base.fa);
  o.done={};for(const k of new Set([...Object.keys(L.done||{}),...Object.keys(R.done||{})])){const a=(L.done||{})[k],b=(R.done||{})[k];o.done[k]=!a?b:!b?a:(a.a>=b.a?a:b)}
  const seen=new Set(),err=[];[...(base.err||[]),...(oth.err||[])].forEach(e=>{const k=e.s+'.'+e.i;if(!seen.has(k)&&o.fa[k]!==1){seen.add(k);err.push(e)}});o.err=err;
  o.cards={};for(const k of new Set([...Object.keys(L.cards||{}),...Object.keys(R.cards||{})])){const a=(L.cards||{})[k],b=(R.cards||{})[k];o.cards[k]=!a?b:!b?a:((a.seen||0)>=(b.seen||0)?a:b)}
  const hs=new Set(),hist=[];[...(oth.hist||[]),...(base.hist||[])].forEach(h=>{const k=JSON.stringify(h);if(!hs.has(k)){hs.add(k);hist.push(h)}});o.hist=hist.slice(-60);
  o.story={};for(const id of new Set([...Object.keys(L.story||{}),...Object.keys(R.story||{})])){const a=(L.story||{})[id]||{},b=(R.story||{})[id]||{};o.story[id]={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))o.story[id][k]=Math.max(a[k]||0,b[k]||0)}
  o.badges=Object.assign({},oth.badges,base.badges);o.les=Object.assign({},oth.les,base.les);
  o.tot={};for(const k of Object.keys(d.tot))o.tot[k]=Math.max((L.tot||{})[k]||0,(R.tot||{})[k]||0);
  const lat=(L.last||'')>=(R.last||'')?L:R;o.last=lat.last||'';o.streak=lat.streak||0;
  o.daily=(L.daily||'')>(R.daily||'')?L.daily:R.daily||'';o.day=((L.day||{}).d||'')>=((R.day||{}).d||'')?L.day:R.day;o.hero=base.hero||oth.hero||'';o.xp=Math.max(L.xp||0,R.xp||0);o.sess=null;return o}
async function pull(){const r=await api('/api/me');AU.user=r.user;AU.upd=r.progress?r.progress.upd:0;setAuth(AU);
  if(r.progress&&r.progress.data&&typeof r.progress.data==='object')absorb(r.progress.data);await push()}
function absorb(data){const keep=S.sess;S=merge(S,data);S.sess=keep;localSave()}
let pushing=null,again=false;
function push(){if(!AU)return Promise.resolve();if(pushing){again=true;return pushing}pushing=push1().finally(()=>{pushing=null;if(again){again=false;return push()}});return pushing}
async function push1(tries=0){if(!AU)return;clearTimeout(tq);tq=0;tq0=0;const d=JSON.parse(JSON.stringify(S));delete d.sess;st='sync';paint();
  try{const r=await api('/api/progress',{method:'PUT',body:JSON.stringify({data:d,base:AU.upd||0})});if(AU){AU.upd=r.upd;setAuth(AU)}st='ok';lastSync=Date.now()}
  catch(e){if(e.status===409&&e.data&&e.data.progress&&tries<3&&AU){AU.upd=e.data.progress.upd;absorb(e.data.progress.data||{});return push1(tries+1)}
    if(e.status===401){setAuth(null);st='out';toast('You were signed out. Sign in again to keep syncing.','cloud')}else st='err'}paint()}
function queue(){if(!AU)return;const n=Date.now();if(!tq0)tq0=n;clearTimeout(tq);tq=setTimeout(push,n-tq0>20000?0:4000)}
function paint(){const e=$('#syncst');if(e)e.textContent=({sync:'Syncing…',ok:'Synced '+(lastSync?new Date(lastSync).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):''),err:'Offline. Will sync when you are back online.',idle:'Signed in',out:''})[st]||''}
async function signin(mode,name,pw){const r=await api('/api/'+mode,{method:'POST',body:JSON.stringify({username:name,password:pw})});setAuth({token:r.token,user:r.user});await pull();
  toast('Welcome, '+r.user.name+'. Your progress is synced.','cloud');SND.up();const pj=SS.get('rpsy_join');if(pj){SS.del('rpsy_join');join(pj)}else if(V==='me'||V==='invite')go(V==='me'?'me':'home');else if(!document.body.classList.contains('inq'))render()}

/* ---- account card (Me tab) ---- */
function card(){if(user())return `<section class="sheetc acct"><div><b>${esc(user().name)}</b><small id="syncst"></small></div><div class="acts"><button class="btn link" id="asy">Sync now</button><button class="btn link" id="aout">Sign out</button></div></section>`;
  if(PREVIEW)return `<section class="sheetc"><h2>Accounts</h2><p class="mu">Signing in, the leaderboard and rooms with friends run on the live website. In this preview you can try a full battle against computer players.</p><button class="btn pri" data-v="vs">Try a battle</button></section>`;
  return `<section class="sheetc acct2"><h2>Sign in</h2><p class="mu">Keep your progress on every device, join the leaderboard and battle friends live.</p>
  <label for="au">Username</label><input class="inp" id="au" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20"><label for="ap">Password</label><input class="inp" id="ap" type="password" autocomplete="current-password" maxlength="100"><small class="mu">At least 6 characters.</small><div class="err" id="ae" role="alert"></div>
  <div class="row2"><button class="btn pri" id="ain">Sign in</button><button class="btn ghost" id="aup">Create account</button></div></section>`}
function bind(){paint();const e=$('#ae');
  const go1=mode=>async()=>{const n=$('#au').value,p=$('#ap').value;e.textContent='';$$('#ain,#aup').forEach(b=>b.disabled=true);try{await signin(mode,n,p)}catch(x){e.textContent=x.message;$$('#ain,#aup').forEach(b=>b.disabled=false)}};
  if($('#ain')){$('#ain').onclick=go1('login');$('#aup').onclick=go1('register');$('#ap').onkeydown=ev=>{if(ev.key==='Enter')go1('login')()}}
  if($('#asy'))$('#asy').onclick=async()=>{try{await pull();toast('Synced','cloud');render()}catch(x){toast(x.message,'warn')}};
  if($('#aout'))$('#aout').onclick=async()=>{try{await api('/api/logout',{method:'POST'})}catch(x){}setAuth(null);st='out';leave();toast('Signed out. Your progress stays on this device.','check');render()}}

/* ---- leaderboard ---- */
let RS='all';
const av=h=>portrait(R3.byId[h]?h:'freud',90,'pt av');
VIEWS.rank=function(){const my=user();
  $('#app').innerHTML=`<h1>Leaderboard</h1>${PREVIEW?'<section class="sheetc center"><p>The leaderboard runs on the live website, not in this preview.</p></section>':`<div class="seg"><button data-sc="all" class="${RS=='all'?'on':''}">All time</button><button data-sc="week" class="${RS=='week'?'on':''}">This week</button></div>${my?'':'<section class="sheetc row"><span>Sign in to appear on the board.</span><button class="btn pri" data-v="me">Sign in</button></section>'}<div id="lb"><p class="mu">Loading the board…</p></div><button class="btn ghost wide" id="lr">${ic('sync')}Refresh</button>`}`;
  if(PREVIEW)return;
  $$('[data-sc]').forEach(b=>b.onclick=()=>{RS=b.dataset.sc;SND.tap();render()});$('#lr').onclick=()=>render();const scope=RS;
  api('/api/leaderboard?scope='+scope).then(r=>{if(V!=='rank'||RS!==scope)return;const me=my&&my.name;
    $('#lb').innerHTML=r.rows.length?r.rows.map(x=>`<div class="lbr ${x.name===me?'me':''} ${x.rank<4?'top':''}"><span class="rk">${x.rank}</span>${av(x.hero)}<div class="nm"><b>${esc(x.name)}</b><small>Level ${lvOf(x.xp)}${x.streak?`, ${x.streak}-day streak`:''}${x.wins?`, ${x.wins} battle win${x.wins==1?'':'s'}`:''}</small></div><b class="sc">${x.score}<small> XP</small></b></div>`).join('')+(r.me&&r.me.rank>50?`<div class="lbr me"><span class="rk">${r.me.rank}</span><div class="nm"><b>${esc(r.me.name)}</b><small>Your rank</small></div><b class="sc">${r.me.score}<small> XP</small></b></div>`:''):'<section class="sheetc center"><p>No one is on the board yet. Earn XP to take the first place.</p></section>'}
  ).catch(e=>{if(V==='rank'&&$('#lb'))$('#lb').innerHTML=`<section class="sheetc center"><p>${esc(e.message)}</p></section>`})};

/* ---- live battles (reusable rooms with a running scoreboard) ---- */
let BT=null;
const send=m=>{if(!BT)return;if(BT.local)return BT.local.room.message(1,BT.local.me,m);if(BT.ws&&BT.ws.readyState===1)BT.ws.send(JSON.stringify(m))};
const wsUrl=code=>(API||location.origin).replace(/^http/,'ws')+'/api/battle/ws?code='+code+'&token='+AU.token;
const heroOf=p=>p?(p.uid===BT.you?S.hero:p.hero)||'freud':'freud';
const link=code=>location.origin+location.pathname+'?battle='+code;
const bankOf=()=>Object.fromEntries(subs().map(s=>[s.id,s.q.length]));
const fresh=code=>({code,players:[],host:0,you:0,status:'conn',qs:null,k:-1,off:null,n:8,tally:[],rounds:0,answered:new Set(),tries:0,bank:null});
async function create(){try{push();const r=await api('/api/battle/create',{method:'POST'});join(r.code)}catch(e){toast(e.message,'warn')}}
function join(code){code=String(code||'').toUpperCase().trim();if(!AU)return toast('Sign in first to battle friends.','lock');if(!/^[A-Z0-9]{5}$/.test(code))return toast('Enter the 5-character room code.','warn');
  if(!S.hero){S.hero='freud';save()}
  leave();BT=fresh(code);SS.set('rpsy_room',code);connect();go('lobby')}
/* opens the socket for the current room; used for the first join and for every reconnect */
function connect(){const b=BT;if(!b||b.local||!AU)return;clearTimeout(b.rt);let ws;try{ws=new WebSocket(wsUrl(b.code))}catch(e){return lost(b)}
  if(b.ws){const o=b.ws;b.ws=null;try{o.close()}catch(e){}}b.ws=ws;b.conn=true;
  const give=setTimeout(()=>{if(b.ws===ws&&ws.readyState===0){try{ws.close()}catch(e){}if(b.ws===ws){b.ws=null;lost(b)}}},9000);
  ws.onopen=()=>{clearTimeout(give);if(b.ws!==ws)return;b.last=Date.now();ws.send(JSON.stringify({t:'hi',bank:bankOf()}));clearInterval(b.hb);b.hb=setInterval(()=>{if(b.ws!==ws)return clearInterval(b.hb);const t0=Date.now();try{ws.send('{"t":"ping"}')}catch(e){}setTimeout(()=>{if(b.ws===ws&&b.last<t0){b.ws=null;try{ws.close()}catch(e){}lost(b)}},7000)},12000)};
  ws.onmessage=e=>{if(BT!==b||b.ws!==ws)return;b.last=Date.now();let m;try{m=JSON.parse(e.data)}catch(x){return}onMsg(m)};
  ws.onclose=()=>{clearTimeout(give);if(BT===b&&b.ws===ws){b.ws=null;lost(b)}};ws.onerror=()=>{}}
const WAIT=[400,1000,2000,4000,6000,8000,8000,8000,8000,8000,8000];
function lost(b){if(BT!==b||b.over)return;clearInterval(b.hb);b.conn=false;if(b.tries<WAIT.length){b.dropped=1;b.rt=setTimeout(()=>{if(BT===b)connect()},WAIT[b.tries++])}else b.dropped=2;netView()}
function netView(){if(V==='lobby')lobby();else if(V==='battle')dropBanner();else if(V==='vsres')resParts()}
function wake(){if(BT&&!BT.local&&BT.dropped&&!BT.conn){BT.tries=0;connect()}}
function leave(){SS.del('rpsy_room');const b=BT;if(!b)return;clearInterval(b.tm);clearInterval(b.hb);clearTimeout(b.rt);if(b.local){b.local.end()}else{const w=b.ws;b.ws=null;if(w){try{w.readyState===1&&w.send('{"t":"leave"}')}catch(e){}try{w.close()}catch(e){}}}BT=null}
/* a full battle on this device against computer players, using the same room rules as the server */
const SAYS=['Good luck','Nice one','Too easy','That was close','Wait, what?','Rematch?'];
function practice(n){leave();if(!S.hero){S.hero='freud';save()}const b=BT=fresh('');const ts=new Set(),after=(f,ms)=>{const t=setTimeout(()=>{ts.delete(t);if(BT===b)f()},ms);ts.add(t);return t},room=new RoomCore({after,cancel:t=>clearTimeout(t)});
  const me={send:m=>{const c=JSON.parse(JSON.stringify(m));after(()=>onMsg(c),0)},close(){}};b.local={room,me,end(){room.stop();ts.forEach(clearTimeout);ts.clear()}};
  room.join(1,(user()&&user().name)||'You',S.hero,me);room.message(1,me,{t:'hi',bank:bankOf()});
  shuf(R3.ROSTER.filter(x=>x.id!==S.hero)).slice(0,n).forEach((h,i)=>{const uid=10+i,skill=.45+Math.random()*.3,c={close(){},send:m=>{if(m.t==='ev'&&m.uid===uid&&Math.random()<.22)after(()=>room.message(uid,c,{t:'say',i:m.ok?(Math.random()<.5?2:3):4}),700);if(m.t==='ev'&&m.uid===uid&&m.en>=3)after(()=>room.message(uid,c,{t:'burst'}),4200+Math.random()*2500);if(m.t==='q')after(()=>room.message(uid,c,{t:'ans',k:m.k,ok:Math.random()<skill,ms:20000}),Math.max(0,m.at-Date.now())+2500+Math.random()*6000)}};room.join(uid,h.n.split(' ').at(-1)+' bot',h.id,c);room.message(uid,c,{t:'hi',bank:bankOf()})});
  go('lobby')}
function onMsg(m){if(!BT)return;if(m.sn){const o=Date.now()-m.sn;if(BT.off===null||o<BT.off)BT.off=o}
  if(m.t==='hello'){BT.you=m.you;BT.tries=0;const was=BT.dropped;BT.dropped=0;if(was){toast('You are connected again.','check');netView()}}
  else if(m.t==='lobby'){BT.players=m.players;BT.host=m.host;BT.tally=m.tally||[];BT.rounds=m.rounds||0;BT.bank=m.bank||null;BT.room=m.status;
    if(V==='lobby')lobby();else if(V==='battle'){if(m.status==='lobby'){clearInterval(BT.tm);closePop();BT.status='conn';toast('The battle was stopped. You can start a new one.','warn');go('lobby')}else if(m.status==='done'&&BT.status==='play'&&!BT.end)go('lobby');else board()}else if(V==='vsres')resParts()}
  else if(m.t==='err'){BT.over=1;toast(m.m,'warn');leave();go('vs')}
  else if(m.t==='bye'){BT.over=1;toast(m.m,'warn');leave();go('vs')}
  else if(m.t==='err2')toast(m.m,'warn');
  else if(m.t==='start'){BT.qs=m.qs;BT.status='play';BT.end=null;if(!m.resume){BT.koSaid=0;BT.run=new Map();BT.mark=new Map();BT.k=-1;BT.nx=null}if(V!=='battle')go('battle')}
  else if(m.t==='q'){const same=m.resume&&m.k===BT.k&&BT.my!==undefined;BT.k=m.k;BT.dur=m.dur;BT.at=m.at+BT.off;BT.nx=null;if(!same){BT.my=m.a?-1:undefined;BT.timed=false;BT.answered=new Set();BT.mark=new Map();BT.cd=0;BT.fresh=Date.now()+(m.resume?0:1600);closePop();if(V!=='battle')go('battle');else showQ()}else if(V!=='battle')go('battle')}
  else if(m.t==='nx'){BT.nx={at:Date.now()+m.in,last:m.last,k:m.k,len:m.in}}
  else if(m.t==='ev')onEv(m);else if(m.t==='burst')onBurst(m);
  else if(m.t==='say'){const s=SAYS[m.i];if(s&&V==='battle'&&ST){Arena.bubble(ST.figOf(m.uid),s,2200);Arena.lock()}}
  else if(m.t==='end'){BT.end=m.ranking;BT.tally=m.tally||BT.tally;BT.rounds=m.rounds||BT.rounds;BT.status='done';finishBattle()}}
const names=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1);
const tallyHtml=()=>{const t=BT.tally||[];if(!t.length)return'';const top=t[0].wins>0?t[0].wins:-1;
  return `<section class="sheetc tally"><h3>Room score after ${BT.rounds} battle${BT.rounds==1?'':'s'}</h3>${t.map(x=>`<div class="tr ${x.wins===top?'lead1':''}">${av(x.uid===BT.you?S.hero:x.hero)}<b>${esc(x.name)}</b><span>${x.wins} win${x.wins==1?'':'s'}</span></div>`).join('')}</section>`};
function startBattle(){const all=[];subs().forEach(sb=>sb.q.forEach((q,i)=>{if(!BT.bank||i<(BT.bank[sb.id]||0))all.push([sb.id,i])}));send({t:'start',qs:shuf(all).slice(0,BT.n)})}
function actions(){const host=BT.host===BT.you&&BT.you,few=BT.players.filter(p=>p.on).length<2;
  if(BT.dropped===2)return `<p class="center">The connection was lost.</p><button class="btn pri wide" id="lrj">Rejoin the room</button>`;
  if(BT.dropped)return `<p class="center wait1">Connection lost. Trying again…</p>`;
  if(BT.room==='play')return `<p class="center">A battle is going on. You will play in the next one.</p>`;
  return host?`<label class="qsel">Questions <select id="lq" class="inp">${[5,8,12].map(n=>`<option ${n==BT.n?'selected':''}>${n}</option>`).join('')}</select></label><button class="btn acc wide" id="lst" ${few?'disabled':''}>${few?'Waiting for another player':BT.rounds?'Start the next battle':'Start the battle'}</button>`:`<p class="center">${esc((BT.players.find(p=>p.uid===BT.host)||{name:'The host'}).name)} will start ${BT.rounds?'the next battle':'the battle'}.</p>`}
function bindActions(){const rj=$('#lrj');if(rj)rj.onclick=()=>{BT.tries=0;BT.dropped=1;connect();netView()};if($('#lq'))$('#lq').onchange=e=>BT.n=+e.target.value;const s=$('#lst');if(s)s.onclick=()=>{s.disabled=true;startBattle();setTimeout(()=>{if(s.isConnected)s.disabled=false},1500)}}
VIEWS.vs=function(){
  $('#app').innerHTML=`<h1>Battle Friends</h1><p>Everyone gets the same question at the same time. A correct answer hits the other players, and faster answers score more. Stay in the room to play again. The room counts who wins the most.</p>
  ${AU?`<section class="sheetc"><h2>Start a room</h2><button class="btn acc wide" id="vc">Create a room</button></section><section class="sheetc"><h2>Join a room</h2><label for="vj">Room code</label><input class="inp codein" id="vj" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="btn pri wide" id="vjb">Join</button></section>`:PREVIEW?'':`<section class="sheetc"><h2>Play with friends</h2><p class="mu">You need a free account so the room knows who is who.</p><button class="btn pri" data-v="me">Sign in or create account</button></section>`}
  <section class="sheetc"><h2>Practice match</h2><p class="mu">${PREVIEW?'Live rooms work on the main website. Here you can play the same battle against computer players.':'No friends online? Play the same battle against computer players.'}</p><div class="chipsrow">${[1,2,3].map(n=>`<button class="btn ghost" data-bot="${n}">${n} opponent${n>1?'s':''}</button>`).join('')}</div></section>`;
  $$('[data-bot]').forEach(b=>b.onclick=()=>practice(+b.dataset.bot));
  if(AU){$('#vc').onclick=()=>{$('#vc').disabled=true;create().finally(()=>{const b=$('#vc');if(b)b.disabled=false})};$('#vjb').onclick=()=>join($('#vj').value);$('#vj').onkeydown=e=>{if(e.key==='Enter')join($('#vj').value)}}};
function copyLink(){const l=link(BT.code);navigator.clipboard?navigator.clipboard.writeText(l).then(()=>toast('Invite link copied','copy')).catch(()=>toast('Code: '+BT.code,'copy')):toast('Code: '+BT.code,'copy')}
function shareLink(){const l=link(BT.code);if(navigator.share)navigator.share({title:'RPsy battle',text:'Join my RPsy battle! Room '+BT.code,url:l}).catch(()=>{});else copyLink()}
function lobby(){if(!BT)return go('vs');
  if(V!=='lobby'||!$('#lp')){$('#app').innerHTML=`<div class="fit lobfit"><div class="lobt"><button class="btn link" id="lx">${ic('back')}Leave room</button></div>${BT.local?'<h1>Practice match</h1>':`<section class="rmc"><small>Room code</small><div class="rcode" id="rcode">${esc(BT.code)}</div><div class="row2"><button class="btn ghost" id="lcp">${ic('copy')}Copy link</button><button class="btn ghost" id="lsh">${ic('share')}Share</button></div></section>`}<div class="lob" id="lp"></div><div id="lt"></div><div id="la" class="lact"></div></div>`;
    $('#lx').onclick=()=>{leave();go('vs')};if(!BT.local){$('#lcp').onclick=copyLink;$('#lsh').onclick=shareLink}}
  const old=BT.players.filter(p=>p.on).length&&BT.bank&&Object.entries(bankOf()).some(([id,n])=>(BT.bank[id]||0)<n);
  $('#lp').innerHTML=BT.players.length?BT.players.map(p=>`<div class="lp ${p.on?'':'off'} ${p.uid===BT.you?'me':''}">${av(heroOf(p))}<b>${esc(p.name)}</b><small>${!p.on?'Away':p.uid===BT.host?'Host':p.wait?'Plays next':'Ready'}${p.uid===BT.you?', you':''}</small></div>`).join('')+(BT.local?'':Array.from({length:Math.max(0,4-BT.players.length)},()=>'<div class="lp empty"><i></i><small>Open seat</small></div>').join(''))+(old&&!BT.local?'<p class="mu lnote">Someone has an older version of the app, so only questions that everyone has will be used.</p>':''):'<p class="center">Opening the room…</p>';
  $('#lt').innerHTML=tallyHtml();const sel=document.activeElement&&document.activeElement.id==='lq';if(!sel||BT.dropped||BT.room==='play'){$('#la').innerHTML=actions();bindActions()}else{const b=$('#lst'),few=BT.players.filter(p=>p.on).length<2;if(b){b.disabled=few;b.textContent=few?'Waiting for another player':BT.rounds?'Start the next battle':'Start the battle'}}}
VIEWS.lobby=lobby;
VIEWS.battle=function(){if(!BT)return go('vs');
  $('#app').innerHTML=`<div class="fit arena duel"><div class="qtop"><button class="ib" id="vx" aria-label="Leave the battle">${ic('close')}</button><div class="vtb" id="vtb"><i></i></div><span class="chip" id="vk">Get ready</span></div><div class="stage bat" id="st"><div class="says" id="sy"><button class="sayb" id="syb" aria-expanded="false" aria-controls="syl">React</button><div id="syl" hidden>${SAYS.map((t,i)=>`<button data-say="${i}">${t}</button>`).join('')}</div></div></div><div class="vb" id="vb"></div><div id="vdrop"></div><div class="qbody vwrap"><div id="vq" class="veil vqf"></div><div id="vcd" class="vcd"></div></div></div>`;
  const where=BT.qs&&BT.qs[0]&&SUBIC[BT.qs[0][0]]?BT.qs[0][0]:'room';BT.place=where;mount($('#st'),{mode:'battle',hero:S.hero||'freud',bg:where});if(ST)Arena.enter($('#st'),{place:where});
  const sy=$('#syb'),sl=$('#syl'),open=o=>{sl.hidden=!o;sy.setAttribute('aria-expanded',o)};sy.onclick=()=>open(sl.hidden);$$('[data-say]').forEach(b=>b.onclick=()=>{send({t:'say',i:+b.dataset.say});open(false)});
  $('#vx').onclick=()=>ask({t:'Leave this battle?',m:'The others will keep playing and you will lose this round.',yes:'Leave',no:'Stay'},()=>{leave();go('vs')});board();if(BT.k>=0)showQ();if(BT.dropped)dropBanner()};
function dropBanner(){const d=$('#vdrop');if(!d||!BT)return;if(!BT.dropped){d.innerHTML='';return}d.innerHTML=BT.dropped===2?'<div class="note bad">Connection lost. <button class="btn pri" id="vrj">Rejoin</button></div>':'<div class="note bad">Connection lost. Trying again…</div>';if($('#vrj'))$('#vrj').onclick=()=>{BT.tries=0;BT.dropped=1;connect();dropBanner()}}
/* who is still standing, on the stage */
function seats(){if(!ST||!ST.setTeam||!BT)return;const L=BT.players.filter(p=>!p.wait),out=p=>p.hp<=0||p.left||!p.on;ST.setTeam(L.filter(p=>p.uid!==BT.you).slice(0,3).map(p=>({uid:p.uid,hero:heroOf(p)})));L.forEach(p=>p.uid===BT.you?ST.meOut(p.hp<=0):ST.teamOut(p.uid,out(p)));
  const me=L.find(p=>p.uid===BT.you);Arena.danger(me&&me.hp>0&&me.hp<=36&&BT.status==='play');
  /* an older server does not send energy, so there is no gauge */
  if(me&&me.en!==undefined&&ST.burst){Arena.gauge(me.en,3,TECH[ST.heroId()][0],()=>{const p=BT&&BT.players.find(p=>p.uid===BT.you);if(p&&p.en>=3&&p.hp>0&&BT.status==='play'){send({t:'burst'});const b=$('.bst');if(b){b.disabled=true;b.classList.remove('full');b.querySelector('span').textContent=''}}})}}
function board(){seats();const b=$('#vb');if(!b||!BT)return;const mk=BT.mark||new Map();b.innerHTML=BT.players.filter(p=>!p.wait).map(p=>`<div class="vp ${p.uid===BT.you?'me':''} ${p.hp<=0||p.left?'ko':''} ${p.on?'':'off'} ${p.hp>0&&p.hp<=36?'weak':''}" data-u="${p.uid}">${av(heroOf(p))}<div><b>${esc(p.name)}</b><span class="hp"><i style="width:${Math.max(0,p.hp)}%"></i></span></div><em>${p.score}</em>${mk.has(p.uid)?`<span class="mk ${mk.get(p.uid)?'ok':'no'}" aria-label="${mk.get(p.uid)?'Answered correctly':'Answered wrong'}">${ic(mk.get(p.uid)?'check':'cross')}</span>`:''}</div>`).join('')}
function showQ(){if(V!=='battle'||!BT||BT.k<0||!BT.qs)return;const it=BT.qs[BT.k],s=it&&sub(it[0]),q=s&&s.q[it[1]];
  if(!q){send({t:'ans',k:BT.k,ok:false,ms:20000});$('#vq').innerHTML='<p class="center">This question needs a newer version of the app. Reload after this battle.</p>';return}
  BT.order=shuf([0,1,2,3]);const me=BT.players.find(p=>p.uid===BT.you),ko=me&&me.hp<=0;
  board();Arena.think(false);$('#vk').textContent=(BT.k+1)+' of '+BT.qs.length;if(BT.k>0&&BT.k===BT.qs.length-1)Arena.call('Last question','Make it count');
  $('#vq').className='veil vqf';$('#vq').innerHTML=`<div class="qmeta"><span class="tag">${esc(short(s))}</span></div><h2 class="qq">${esc(q.q)}</h2><div id="ops">${BT.order.map((j,i)=>`<button class="opt" data-j="${j}"><span class="lt">${'ABCD'[i]}</span><span>${esc(q.o[j])}</span></button>`).join('')}</div><div id="vex" class="vstat"></div>`;
  $$('#ops .opt').forEach(b=>b.onclick=()=>pick(+b.dataset.j));
  if(ko){$('#vex').innerHTML='<div class="note bad">You were knocked out. Watch until the battle ends.</div>';$$('#ops .opt').forEach(b=>b.disabled=true)}
  else if(BT.my!==undefined){$$('#ops .opt').forEach(b=>b.disabled=true);if(BT.my===-1)$('#vex').innerHTML='<div class="note">Your answer was already sent.</div>'}
  BT.lastStat='';clearInterval(BT.tm);BT.tm=setInterval(tick,100);tick()}
function stat(){const ex=$('#vex');if(!ex||!BT)return;const now=Date.now();let h='';
  if(BT.nx){const l=Math.max(0,BT.nx.at-now),sec=Math.ceil(l/1000);h=`<div class="nxt"><b>${BT.nx.last?'Results in '+sec:'Next question in '+sec}</b><span class="nb"><i style="width:${100-100*l/Math.max(BT.nx.len,1)}%"></i></span></div>`}
  else if(BT.my!==undefined||BT.timed){const w=BT.players.filter(p=>p.on&&!p.wait&&!p.left&&p.hp>0&&p.uid!==BT.you&&!BT.answered.has(p.uid)).map(p=>p.name);h=w.length?`<div class="nxt wait">Waiting for ${esc(names(w))}</div>`:''}
  else if(now<BT.fresh&&BT.k>0)h=`<div class="nxt fresh">Question ${BT.k+1} is here</div>`;
  if(h!==BT.lastStat){BT.lastStat=h;const keep=ex.querySelector('.exp,.note');ex.innerHTML=(keep?keep.outerHTML:'')+h}
  const nb=ex.querySelector('.nb i');if(nb&&BT.nx)nb.style.width=(100-100*Math.max(0,BT.nx.at-now)/Math.max(BT.nx.len,1))+'%'}
function tick(){if(!BT||V!=='battle'){BT&&clearInterval(BT.tm);return}const now=Date.now(),rem=BT.at-now,vq=$('#vq'),cd=$('#vcd');if(!vq)return;
  if(rem>0){const n=Math.ceil(rem/1000);if(!cd.firstChild){const L=BT.players.filter(p=>!p.wait),f=p=>`<span>${av(heroOf(p))}<b>${esc(p.name)}</b></span>`;cd.innerHTML=(BT.k===0?`<div class="vsi">${L.filter(p=>p.uid===BT.you).map(f).join('')}<i>against</i><div>${L.filter(p=>p.uid!==BT.you).map(f).join('')}</div></div>`:'')+'<strong></strong>'}
    if(n!==BT.cd){BT.cd=n;cd.querySelector('strong').textContent=n;Arena.tick(false)}return}
  if(vq.classList.contains('veil')){vq.classList.remove('veil');vq.classList.add('qin');cd.textContent='';Arena.tick(true)}
  const left=Math.max(0,BT.dur-(now-BT.at)),bar=$('#vtb i');if(bar){bar.style.width=100*left/BT.dur+'%';bar.classList.toggle('low',left<5000);const n=Math.ceil(left/1000);if(left>0&&left<5000&&BT.my===undefined&&n!==BT.cd){BT.cd=n;Arena.tick(false)}}
  if(left<=0&&BT.my===undefined&&!BT.timed){BT.timed=true;reveal(null)}stat()}
function rec(s,i,ok){const key=s.id+'.'+i,d=S.done[s.id]||(S.done[s.id]={a:0,c:0});d.a++;if(ok)d.c++;S.fa[key]=ok?1:0;S.tot.a++;if(ok)S.tot.c++;touch();S.day.q++;const ei=S.err.findIndex(e=>e.s+'.'+e.i==key);if(ok&&ei>=0)S.err.splice(ei,1);else if(!ok&&ei<0)S.err.push({s:s.id,i,d:td()});else if(!ok)S.err[ei].d=td();save()}
function pick(j){if(!BT||BT.my!==undefined||$('#vq').classList.contains('veil')||BT.timed)return;const me=BT.players.find(p=>p.uid===BT.you);if(me&&me.hp<=0)return;
  const it=BT.qs[BT.k],s=sub(it[0]),ok=j===0;BT.my=j;send({t:'ans',k:BT.k,ok,ms:Math.max(0,Date.now()-BT.at)});rec(s,it[1],ok);if(ok){SND.ok();buzz(15)}else{SND.no();buzz([40,40,40])}reveal(j)}
function reveal(j){if(!$('#ops'))return;const it=BT.qs[BT.k],q=sub(it[0]).q[it[1]];
  $$('#ops .opt').forEach(b=>{const jj=+b.dataset.j;b.disabled=true;if(jj===0)b.classList.add('c');else if(jj===j)b.classList.add('w')});
  if(j===0)$('#vex').innerHTML='<div class="note good">'+ic('check')+'Correct</div>';
  else{const at=BT.k,b0=BT;const show=()=>{if(V!=='battle'||BT!==b0||BT.k!==at||BT.nx&&BT.nx.at-Date.now()<600)return;popup({ok:false,title:j===null?'Time’s up':'Not quite',correct:q.o[0],why:Array.isArray(q.x)?q.x[0]:q.x,yours:j===null?'':q.o[j],yw:j===null?'':(Array.isArray(q.x)?q.x[j]:'')},null)};ST&&!RM()&&j!==null?setTimeout(show,250):show()}
  BT.lastStat='';stat()}
function onEv(m){if(!BT)return;const P=u=>BT.players.find(p=>p.uid===u),a=P(m.uid);if(a){a.score=m.score;a.en=m.en}m.hits.forEach(h=>{const t=P(h.uid);if(t)t.hp=h.hp});BT.answered&&BT.answered.add(m.uid);BT.mark&&BT.mark.set(m.uid,m.ok);const run=BT.run||(BT.run=new Map()),n=m.ok?(run.get(m.uid)||0)+1:0;run.set(m.uid,n);if(V!=='battle')return;board();
  const me=BT.you,hitMe=m.hits.some(h=>h.uid===me),others=m.hits.filter(h=>h.uid!==me).map(h=>h.uid),down=m.hits.filter(h=>h.hp<=0);
  const falls=()=>down.forEach(h=>{const p=P(h.uid);if(!p)return;if(h.uid===me){if(!BT.koSaid){BT.koSaid=1;Arena.call('Knocked out','Watch how it ends')}}else Arena.call('Knocked out',p.name)});
  if(ST&&ST.setTeam){const label=n>=3?n+' in a row':m.pts>=140?'Fast hit':'',nums=big=>m.hits.forEach(h=>Arena.num(ST.figOf(h.uid),18,big));
    if(m.uid===me){if(m.ok&&others.length){Arena.swing();ST.attack(()=>{ST.teamHit(others);nums(!!label);Arena.land(!!label||down.length>0,undefined,down.length?'':label);falls()},{uids:others,big:n>=3})}else if(!m.ok)ST.hurt()}
    else if(m.ok)ST.teamAttack(m.uid,m.hits.map(h=>h.uid),()=>{ST.teamHit(others);nums(false);if(hitMe){ST.hurt();Arena.hurt(n>=3);buzz(60)}if(n>=3)Arena.bubble(ST.figOf(m.uid),n+' in a row!');falls()},{big:n>=3});
    else Arena.bubble(ST.figOf(m.uid),'Missed it',1500)}
  else if(P(me)&&P(me).hp<=0&&!BT.koSaid){BT.koSaid=1;toast('You were knocked out.','skull')}
  const pe=document.querySelector(`.vp[data-u="${m.uid}"]`);if(pe&&m.ok){pe.classList.add('pop');setTimeout(()=>pe.classList.remove('pop'),600)}stat()}
/* someone unleashed their signature move */
function onBurst(m){if(!BT)return;const P=u=>BT.players.find(p=>p.uid===u),a=P(m.uid),me=BT.you;if(a)a.en=0;m.hits.forEach(h=>{const t=P(h.uid);if(t)t.hp=h.hp});if(V!=='battle')return;board();if(!ST||!ST.setTeam||!a)return;
  const t=TECH[heroOf(a)]||TECH.freud,ids=m.hits.map(h=>h.uid),others=ids.filter(u=>u!==me),hitMe=ids.includes(me),land=()=>{ST.teamHit(others);m.hits.forEach(h=>Arena.num(ST.figOf(h.uid),12,true));if(hitMe){ST.hurt();Arena.hurt(true);buzz(60)}else Arena.land(true);m.hits.filter(h=>h.hp<=0).forEach(h=>{if(h.uid===me){if(!BT.koSaid){BT.koSaid=1;Arena.call('Knocked out','Watch how it ends')}}else Arena.call('Knocked out',P(h.uid).name)})};
  Arena.title(t[0],m.uid===me?t[3]:a.name+' used a signature move',m.uid!==me);if(m.uid===me)ST.burst(land,{uids:others});else ST.teamAttack(m.uid,ids,land,{big:true,tc:.8})}
function finishBattle(){if(!BT)return;clearInterval(BT.tm);closePop();const r=BT.end,i=r.findIndex(x=>x.uid===BT.you),me=r[i]||{correct:0},win=!!me.win||(me.win===undefined&&i===0&&r.length>1);
  const xp=(BT.local?5:15)+(me.correct||0)*5+(win?(BT.local?10:30):0);BT.xp=xp;BT.win=win;BT.rank=i+1;gain(xp);touch();S.day.g++;if(win&&!BT.local)award('pvp');checkBadges();save();if(AU)push().catch(()=>{});go('vsres')}
function resParts(){if(!BT||V!=='vsres')return;const t=$('#rt');if(t)t.innerHTML=tallyHtml();const a=$('#ra');if(a){a.innerHTML=actions();bindActions()}}
VIEWS.vsres=function(){if(!BT||!BT.end)return go('vs');const r=BT.end,ws=r.filter(x=>x.win),tie=ws.length>1;
  $('#app').innerHTML=`<div class="stage win" id="st"><div class="lead"><h1>${tie&&BT.win?'It is a tie':BT.win?'You won':esc(names(ws.map(x=>x.name))||'No one')+' won'}</h1><p>You placed ${BT.rank} of ${r.length}. ${BT.xp} XP earned.</p></div></div>
  <section class="sheetc">${r.map((x,i)=>`<div class="lbr ${x.uid===BT.you?'me':''} ${x.win?'top':''}"><span class="rk">${i+1}</span>${av(x.uid===BT.you?S.hero:x.hero)}<div class="nm"><b>${esc(x.name)}</b><small>${x.correct} correct, ${x.left?'left the battle':x.hp>0?x.hp+' health left':'knocked out'}</small></div><b class="sc">${x.score}</b></div>`).join('')}</section>
  <div id="ra" class="lact"></div><div id="rt"></div>
  <div class="row2">${BT.local?'':`<button class="btn ghost" id="rl">${ic('copy')}Invite link</button>`}<button class="btn ghost" id="lv">Leave room</button></div>`;
  /* the winner takes the stage */
  const top=BT.win||!ws.length?{uid:BT.you}:ws[0];mount($('#st'),{mode:'hero',side:'side',hero:heroOf(top),bg:BT.place||'room'});if(ST)setTimeout(()=>ST&&BT&&ST.cheer(),400);Arena.cheerUp();if(BT.win){confetti(80);SND.win()}
  resParts();if($('#rl'))$('#rl').onclick=copyLink;$('#lv').onclick=()=>{leave();go('vs')}};
/* ---- invite link landing: ask to sign in, then drop the player into the room ---- */
VIEWS.invite=function(){const code=SS.get('rpsy_join')||'';
  $('#app').innerHTML=`<h1>You are invited to a battle</h1><p>Room ${esc(code)}. Sign in or create a free account and you will go straight into the room.</p>${card()}`;bind()};

document.addEventListener('keydown',e=>{if(V!=='battle'||$('#pop')||$('#ask')||!'1234'.includes(e.key)||e.key.length!==1)return;const b=$$('#ops .opt')[+e.key-1];if(b&&!b.disabled)b.click()});
/* ---- boot ---- */
addEventListener('online',()=>{if(AU)push();wake()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(AU&&tq)push()}else wake()});
function boot(){const q=new URLSearchParams(location.search).get('battle'),code=q?q.toUpperCase():SS.get('rpsy_join')||(AU&&SS.get('rpsy_room'));
  if(q)history.replaceState(null,'',location.pathname);
  if(code&&!AU){SS.set('rpsy_join',code);go('invite')}
  if(AU)pull().then(()=>{if(['home','me','map','rank','study','today'].includes(V))render()}).catch(e=>{if(e.status===401){setAuth(null);st='out';if(code){SS.set('rpsy_join',code);go('invite')}}else st='err'}).finally(()=>{if(code&&AU){SS.del('rpsy_join');join(code)}})}
boot();
return{user,card,bind,queue,push,pull,merge,join,bt:()=>BT,practice,_cut:()=>{if(BT&&BT.ws)BT.ws.close()}};
})();
