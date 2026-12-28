/* RPsy battle room rules. One copy, used by the server (worker/index.js) and by practice matches inside the app (online.js).
   It knows nothing about sockets: a connection is any object with send(message) and close(reason). */
(function(g){
const QDUR=20000,MAXP=4,DMG=18,START=3000,NEXT=2300,LATE=900,KO=2000,EN=3,BLAST=12,GRACE=25000,STALE=100000;
/* question counts of the app version from before clients reported their own; used for clients that do not say */
const OLD={pers:58,assess:99,abn:270,ethr:25,dev:19,cth:78,res:44};
class RoomCore{
  constructor(o){o=o||{};this.now=o.now||(()=>Date.now());this.after=o.after||((f,ms)=>setTimeout(f,ms));this.cancel=o.cancel||(t=>clearTimeout(t));this.onChange=o.onChange||(()=>{});this.onEnd=o.onEnd||(()=>{});
    this.status='lobby';this.host=0;this.players=new Map();this.qs=[];this.k=-1;this.qat=0;this.adv=-1;this.timer=null;this.step=null;this.rounds=0;this.tally=new Map();this.size=0}
  load(t){if(t){this.rounds=t.rounds||0;this.tally=new Map((t.tally||[]).map(x=>[x.uid,x]))}}
  saved(){return{rounds:this.rounds,tally:[...this.tally.values()]}}
  list(){return[...this.players.values()]}
  fighters(){return this.list().filter(p=>!p.wait&&!p.left)}
  send(p,m){if(!p.conn)return;m.sn=this.now();try{p.conn.send(m)}catch(e){}}
  all(m,fight){for(const p of this.players.values())if(!fight||!p.wait)this.send(p,{...m})}
  tallyList(){return[...this.tally.values()].sort((a,b)=>b.wins-a.wins||a.battles-b.battles)}
  bank(){const o={...null};for(const p of this.list()){const b=p.bank||OLD;for(const id in b)o[id]=o[id]===undefined?b[id]:Math.min(o[id],b[id]);for(const id in o)if(b[id]===undefined)o[id]=0}return o}
  view(){return{t:'lobby',status:this.status,host:this.host,rounds:this.rounds,tally:this.tallyList(),bank:this.bank(),players:this.list().map(p=>({uid:p.uid,name:p.name,hero:p.hero,hp:p.hp,score:p.score,correct:p.correct,en:p.en||0,on:!!p.conn,wait:!!p.wait,left:!!p.left}))}}
  pickHost(){const h=this.players.get(this.host);if(h&&h.conn)return;const n=this.list().find(p=>p.conn);this.host=n?n.uid:h?this.host:0}
  /* returns an error text when the player cannot come in */
  join(uid,name,hero,conn){
    let p=this.players.get(uid);
    if(!p&&this.players.size>=MAXP){/* free a seat held by someone who is gone */const gone=this.status!=='play'&&this.list().find(x=>!x.conn);if(gone)this.players.delete(gone.uid);else return'This room is full (4 players).'}
    if(p){if(p.conn&&p.conn!==conn){try{p.conn.send({t:'bye',m:'You opened this room somewhere else.',sn:this.now()})}catch(e){}try{p.conn.close('replaced')}catch(e){}}
      p.conn=conn;p.hero=hero||p.hero;p.name=name;p.gone=0;this.cancel(p.away);if(p.left){p.left=false;p.wait=this.status==='play'}}
    else{p={uid,name,hero,hp:100,score:0,correct:0,en:0,ans:{},conn,wait:this.status==='play'};this.players.set(uid,p)}
    p.seen=0;this.pickHost();this.send(p,{t:'hello',you:uid});this.all(this.view());this.onChange();
    if(this.status==='play'&&!p.wait){this.send(p,{t:'start',qs:this.qs,resume:true});if(this.k>=0)this.send(p,{t:'q',k:this.k,at:this.qat,dur:QDUR,resume:true,a:p.ans[this.k]?1:0});this.all(this.view())}
    return''}
  drop(uid,conn){const p=this.players.get(uid);if(!p||p.conn!==conn)return;p.conn=null;
    if(this.status!=='play'||p.wait)this.players.delete(uid);
    else{p.gone=this.now();p.away=this.after(()=>{if(!p.conn&&this.status==='play'){p.left=true;this.settle()}},GRACE)}
    this.pickHost();this.all(this.view());this.onChange();this.check()}
  message(uid,conn,m){const p=this.players.get(uid);if(!p||p.conn!==conn||!m||typeof m!=='object')return;
    if(m.t==='ping'){p.seen=this.now();return this.send(p,{t:'pong'})}
    if(m.t==='hi'){const b={};if(m.bank&&typeof m.bank==='object')for(const id of Object.keys(m.bank).slice(0,20))if(/^[a-z]{2,10}$/.test(id)&&Number.isInteger(m.bank[id])&&m.bank[id]>=0&&m.bank[id]<5000)b[id]=m.bank[id];p.bank=b;p.seen=this.now();return this.all(this.view())}
    if(m.t==='leave'){if(this.status==='play'&&!p.wait){p.left=true;p.conn=null;this.pickHost();this.all(this.view());this.settle()}else{this.players.delete(uid);p.conn=null;this.pickHost();this.all(this.view())}try{conn.close('left')}catch(e){}return this.onChange()}
    if(m.t==='say'){const t=this.now();if(!Number.isInteger(m.i)||m.i<0||m.i>5||t-(p.said||-1e9)<1200)return;p.said=t;return this.all({t:'say',uid:p.uid,i:m.i})}
    if(m.t==='burst')return this.burst(p);
    if(m.t==='start')return this.begin(p,m);
    if(m.t==='ans')return this.answer(p,m)}
  begin(p,m){if(p.uid!==this.host||this.status==='play')return;
    for(const x of this.list())if(!x.conn)this.players.delete(x.uid);
    const bank=this.bank(),seen=new Set(),qs=(Array.isArray(m.qs)?m.qs.slice(0,15):[]).filter(x=>{if(!Array.isArray(x)||typeof x[0]!=='string'||!Number.isInteger(x[1])||x[1]<0||!(x[1]<bank[x[0]]))return false;const k=x[0]+'.'+x[1];if(seen.has(k))return false;seen.add(k);return true}).map(x=>[x[0],x[1]]);
    if(this.players.size<2)return this.send(p,{t:'err2',m:'You need at least 2 players in the room.'});
    if(qs.length<3)return this.send(p,{t:'err2',m:'Someone has an older version of the app. Ask everyone to reload, then start again.'});
    this.qs=qs;this.status='play';this.k=-1;this.adv=-1;this.over=false;this.size=this.players.size;
    for(const x of this.list()){x.hp=100;x.score=0;x.correct=0;x.en=0;x.ans={};x.wait=false;x.left=false}
    this.all({t:'start',qs});this.all(this.view());this.next(START)}
  answer(p,m){if(this.status!=='play'||this.over||p.wait||p.left||m.k!==this.k||p.ans[this.k]||p.hp<=0)return;const t=this.now()-this.qat;if(t<-600||t>QDUR+2500)return;
    /* the server clock decides; allow a little for a slow connection */
    const srv=Math.max(0,Math.min(QDUR,t)),cl=Number.isFinite(+m.ms)?Math.max(0,Math.min(QDUR,+m.ms)):srv,ms=Math.max(cl,srv-1500),ok=!!m.ok;p.ans[this.k]={ok,ms};let pts=0;const hits=[];
    if(ok){pts=100+Math.round(50*(1-ms/QDUR));p.score+=pts;p.correct++;p.en=Math.min(EN,(p.en||0)+1);for(const o of this.fighters())if(o!==p&&o.hp>0){o.hp=Math.max(0,o.hp-DMG);hits.push({uid:o.uid,hp:o.hp})}}
    this.all({t:'ev',k:this.k,uid:p.uid,ok,pts,score:p.score,en:p.en||0,hits},1);
    if(!this.settle())this.check()}
  /* three correct answers fill the gauge; a signature move then hits everyone still standing */
  burst(p){if(this.status!=='play'||this.over||p.wait||p.left||p.hp<=0||this.k<0||(p.en||0)<EN||this.now()<this.qat)return;p.en=0;const hits=[];for(const o of this.fighters())if(o!==p&&o.hp>0){o.hp=Math.max(0,o.hp-BLAST);hits.push({uid:o.uid,hp:o.hp})}
    this.all({t:'burst',k:this.k,uid:p.uid,en:0,hits},1);this.settle()}
  /* ends the battle when one or no fighter is left; true if it is over */
  settle(){if(this.status!=='play')return true;if(this.over)return true;const f=this.fighters();
    if(!f.some(p=>p.conn)&&f.every(p=>!p.conn)&&!f.length){this.abort();return true}
    if(f.length<=1){this.finish();return true}
    if(f.filter(p=>p.hp>0).length<=1){this.over=true;this.cancel(this.timer);this.cancel(this.step);this.all({t:'nx',k:this.k+1,in:KO,last:true},1);this.step=this.after(()=>this.finish(),KO);return true}
    this.check();return false}
  check(){if(this.status!=='play'||this.over||this.k<0)return;const live=this.fighters().filter(p=>p.conn&&p.hp>0);
    if(live.length&&live.every(p=>p.ans[this.k]))this.advance(this.k,NEXT)}
  advance(k,delay){if(this.status!=='play'||this.over||k!==this.k||this.adv===k)return;this.adv=k;this.cancel(this.timer);const last=k+1>=this.qs.length;
    this.all({t:'nx',k:k+1,in:delay,last},1);this.step=this.after(()=>{if(this.status!=='play'||this.k!==k||this.over)return;last?this.finish():this.next(0)},delay)}
  next(delay){for(const p of this.list())if(p.conn&&p.seen&&this.now()-p.seen>STALE){const c=p.conn;try{c.close('stale')}catch(e){}this.drop(p.uid,c)}
    if(this.status!=='play')return;this.k++;this.qat=this.now()+delay;const k=this.k;this.all({t:'q',k,at:this.qat,dur:QDUR},1);this.cancel(this.timer);this.timer=this.after(()=>this.advance(k,LATE),delay+QDUR+300)}
  abort(){this.stop();this.status='lobby';for(const p of this.list())if(!p.conn)this.players.delete(p.uid);else p.wait=false;this.pickHost();this.all(this.view());this.onChange()}
  stop(){this.cancel(this.timer);this.cancel(this.step);for(const p of this.players.values())this.cancel(p.away)}
  finish(){if(this.status!=='play')return;this.stop();this.status='done';
    const r=this.list().filter(p=>!p.wait).map(p=>({uid:p.uid,name:p.name,hero:p.hero,score:p.score,hp:p.hp,correct:p.correct,left:!!p.left})).sort((a,b)=>a.left-b.left||(b.hp>0)-(a.hp>0)||b.score-a.score||b.hp-a.hp);
    const top=r[0];r.forEach(x=>{x.win=r.length>1&&!!top&&!x.left&&(x.hp>0)===(top.hp>0)&&x.score===top.score});
    this.rounds++;r.forEach(x=>{const t=this.tally.get(x.uid)||{uid:x.uid,name:x.name,hero:x.hero,wins:0,battles:0};t.name=x.name;t.hero=x.hero;t.battles++;if(x.win)t.wins++;this.tally.set(x.uid,t)});
    this.all({t:'end',ranking:r,rounds:this.rounds,tally:this.tallyList()},1);
    for(const p of this.list()){if(!p.conn||p.left)this.players.delete(p.uid);p.wait=false}
    this.pickHost();this.all(this.view());this.onChange();this.onEnd(r)}
}
g.RoomCore=RoomCore;
})(globalThis);
