/* RPsy online API: accounts, progress sync, leaderboard and live battles.
   Runs on Cloudflare Workers with D1 (data) and a Durable Object per battle room. Static files are served by the assets binding. */
import '../js/room-core.js';
import{TABLES,CODE8,friends,member,answered}from'./friends.js';
const RoomCore=globalThis.RoomCore;
const enc=new TextEncoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const unhex=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
const CORS={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,PUT,OPTIONS'};
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store',...CORS}});
const fail=(m,s=400)=>json({error:m},s);
const HEROES=['freud','anna','rogers','jung','adler','maslow','skinner','piaget','erikson','bandura','beck','enriquez','may','horney','james','allport','pavlov','vygotsky','binet','wundt','watson','ellis','ainsworth','frankl','kohlberg'];

const SCHEMA=[
 `CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT UNIQUE NOT NULL,pw TEXT NOT NULL,salt TEXT NOT NULL,hero TEXT DEFAULT '',xp INTEGER DEFAULT 0,streak INTEGER DEFAULT 0,wins INTEGER DEFAULT 0,battles INTEGER DEFAULT 0,wk TEXT DEFAULT '',wxp INTEGER DEFAULT 0,created INTEGER,seen INTEGER)`,
 `CREATE TABLE IF NOT EXISTS sessions(th TEXT PRIMARY KEY,uid INTEGER NOT NULL,exp INTEGER NOT NULL)`,
 `CREATE TABLE IF NOT EXISTS progress(uid INTEGER PRIMARY KEY,data TEXT NOT NULL,upd INTEGER NOT NULL)`,
 `CREATE INDEX IF NOT EXISTS users_xp ON users(xp DESC)`,
 `CREATE INDEX IF NOT EXISTS users_wxp ON users(wk,wxp DESC)`,...TABLES];
let ready=null;
const ensure=env=>ready||(ready=env.DB.batch(SCHEMA.map(s=>env.DB.prepare(s))).catch(e=>{ready=null;throw e}));

async function pbkdf2(pw,salt){const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:100000},k,256))}
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const same=(a,b)=>{if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0};
const weekKey=(d=new Date())=>{const t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()+'-W'+String(Math.ceil(((t-y)/864e5+1)/7)).padStart(2,'0')};
const pub=u=>({id:u.id,name:u.username,hero:u.hero||'',xp:u.xp||0,streak:u.streak||0,wins:u.wins||0,battles:u.battles||0});

async function newSession(env,uid){const b=crypto.getRandomValues(new Uint8Array(32)),token=hex(b);await env.DB.prepare('INSERT INTO sessions(th,uid,exp) VALUES(?,?,?)').bind(await sha(token),uid,Date.now()+60*864e5).run();return token}
async function authUser(env,token){if(!token||token.length!==64)return null;const th=await sha(token);const r=await env.DB.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id=s.uid WHERE s.th=? AND s.exp>?').bind(th,Date.now()).first();return r||null}
const bearer=req=>(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
const body=async(req,max=400000)=>{const t=await req.text();if(t.length>max)throw new Error('too large');return JSON.parse(t||'{}')};
const cleanName=n=>String(n||'').trim().toLowerCase();

export default {
  async fetch(req,env){
    const url=new URL(req.url),p=url.pathname;
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:CORS});
    if(!p.startsWith('/api/'))return env.ASSETS?env.ASSETS.fetch(req):new Response('Not found',{status:404});
    try{
      await ensure(env);
      if(p==='/api/health')return json({ok:true});
      if(p==='/api/register'&&req.method==='POST'){
        const b=await body(req,2000),name=cleanName(b.username),pw=String(b.password||'');
        if(!/^[a-z0-9_]{3,20}$/.test(name))return fail('Username must be 3 to 20 letters, numbers or underscores.');
        if(pw.length<6||pw.length>100)return fail('Password must be at least 6 characters.');
        const salt=crypto.getRandomValues(new Uint8Array(16));
        try{const r=await env.DB.prepare('INSERT INTO users(username,pw,salt,created,seen) VALUES(?,?,?,?,?)').bind(name,await pbkdf2(pw,salt),hex(salt),Date.now(),Date.now()).run();
          const id=r.meta.last_row_id,token=await newSession(env,id);return json({token,user:{id,name,hero:'',xp:0,streak:0,wins:0,battles:0}})}
        catch(e){if(/UNIQUE/i.test(String(e)))return fail('That username is taken.',409);throw e}}
      if(p==='/api/login'&&req.method==='POST'){
        const b=await body(req,2000),name=cleanName(b.username),pw=String(b.password||'');
        const u=await env.DB.prepare('SELECT * FROM users WHERE username=?').bind(name).first();
        const h=u?await pbkdf2(pw,unhex(u.salt)):await pbkdf2(pw,new Uint8Array(16));
        if(!u||!same(h,u.pw))return fail('Wrong username or password.',401);
        await env.DB.prepare('UPDATE users SET seen=? WHERE id=?').bind(Date.now(),u.id).run();
        return json({token:await newSession(env,u.id),user:pub(u)})}
      if(p==='/api/leaderboard'&&req.method==='GET'){
        const week=url.searchParams.get('scope')==='week',wk=weekKey(),col=week?'wxp':'xp';
        const q=week?`SELECT username,hero,xp,wxp,streak,wins FROM users WHERE wk=? AND wxp>0 ORDER BY wxp DESC,id LIMIT 50`:`SELECT username,hero,xp,wxp,streak,wins FROM users WHERE xp>0 ORDER BY xp DESC,id LIMIT 50`;
        const rows=(await (week?env.DB.prepare(q).bind(wk):env.DB.prepare(q)).all()).results.map((r,i)=>({rank:i+1,name:r.username,hero:r.hero,xp:r.xp,score:r[col],streak:r.streak,wins:r.wins}));
        let me=null;const u=await authUser(env,bearer(req));
        if(u){const val=week?(u.wk===wk?u.wxp:0):u.xp;const c=await (week?env.DB.prepare('SELECT COUNT(*) n FROM users WHERE wk=? AND wxp>?').bind(wk,val):env.DB.prepare('SELECT COUNT(*) n FROM users WHERE xp>?').bind(val)).first();me={rank:c.n+1,name:u.username,score:val}}
        return json({scope:week?'week':'all',rows,me})}
      // ----- authenticated -----
      const u=await authUser(env,p==='/api/battle/ws'?url.searchParams.get('token'):bearer(req));
      if(!u)return fail('Please sign in.',401);
      if(p==='/api/me'&&req.method==='GET'){const pr=await env.DB.prepare('SELECT data,upd FROM progress WHERE uid=?').bind(u.id).first();return json({user:pub(u),progress:pr?{data:JSON.parse(pr.data),upd:pr.upd}:null})}
      if(p==='/api/logout'&&req.method==='POST'){await env.DB.prepare('DELETE FROM sessions WHERE th=?').bind(await sha(bearer(req))).run();return json({ok:true})}
      if(p==='/api/progress'&&req.method==='PUT'){
        const b=await body(req),d=b.data;if(!d||typeof d!=='object'||Array.isArray(d))return fail('Bad data');
        const old=await env.DB.prepare('SELECT data,upd FROM progress WHERE uid=?').bind(u.id).first();let od=null;try{od=old&&JSON.parse(old.data)}catch(e){}
        /* another device saved since this one last looked: send that copy back so the app can combine both */
        if(b.base!==undefined&&old&&old.upd!==b.base)return json({error:'Newer progress exists.',progress:{data:od,upd:old.upd}},409);
        const reset=(+d.rst||0)>(+(od&&od.rst)||0);
        const xp=Math.max(0,Math.min(1e7,Math.floor(+d.xp||0))),streak=Math.max(0,Math.min(5000,Math.floor(+d.streak||0))),hero=HEROES.includes(d.hero)?d.hero:'',wk=weekKey();
        const delta=Math.max(0,Math.min(xp-(u.xp||0),3000)),wxp=(u.wk===wk?u.wxp:0)+delta,now=Date.now();
        await env.DB.batch([env.DB.prepare('INSERT INTO progress(uid,data,upd) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data,upd=excluded.upd').bind(u.id,JSON.stringify(d),now),
          env.DB.prepare('UPDATE users SET xp=MAX(CASE WHEN ? THEN 0 ELSE xp END,?),streak=?,hero=?,wk=?,wxp=?,seen=? WHERE id=?').bind(reset?1:0,xp,streak,hero,wk,reset?0:wxp,now,u.id)]);
        return json({ok:true,upd:now})}
      if(p.startsWith('/api/friends')){const r=await friends(env,u,p,req.method,()=>body(req,2000));if(r)return r.error?fail(r.error):json(r)}
      if(p==='/api/battle/create'&&req.method==='POST'){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(5));return json({code:[...r].map(x=>A[x%A.length]).join('')})}
      if(p==='/api/battle/ws'){
        if(req.headers.get('upgrade')!=='websocket')return fail('Expected websocket',426);
        const code=(url.searchParams.get('code')||'').toUpperCase();const own=CODE8.test(code);if(!own&&!/^[A-Z0-9]{5}$/.test(code))return fail('Bad room code');
        if(own){if(!await member(env,u.id,code)){const[c,s]=Object.values(new WebSocketPair());s.accept();s.send(JSON.stringify({t:'err',m:'This room is closed.'}));s.close(1000,'closed');return new Response(null,{status:101,webSocket:c})}await answered(env,u.id,code)}
        const h=new Headers(req.headers);h.set('x-keep',own?'1':'');h.set('x-uid',String(u.id));h.set('x-name',u.username);h.set('x-hero',u.hero||'');
        return env.ROOM.get(env.ROOM.idFromName(code)).fetch(new Request(req.url,{headers:h,method:'GET'}))}
      return fail('Not found',404);
    }catch(e){return fail('Server error: '+(e&&e.message||e),500)}
  }
};

/* One Durable Object per battle room. The rules live in ../js/room-core.js. A room is reusable: after each battle the same players
   can start another, and the running tally is stored so an invite link keeps working for three days.
   The rooms of friends and groups (x-keep) have no time limit: they end when the friendship or the group ends. */
const IDLE=3*864e5;
export class BattleRoom{
  constructor(state,env){this.st=state;this.env=env;this.loaded=null;
    this.core=new RoomCore({onChange:()=>this.persist(),onEnd:r=>this.record(r)})}
  load(){return this.loaded||(this.loaded=this.st.storage.get(['t','keep']).then(m=>{this.keep=!!m.get('keep');this.core.load(m.get('t'))}).catch(()=>{}))}
  persist(){Promise.all([this.st.storage.put('t',this.core.saved()),this.keep?0:this.st.storage.setAlarm(Date.now()+IDLE)]).catch(()=>{})}
  async alarm(){if(this.keep||await this.st.storage.get('keep'))return;if(this.core.list().some(p=>p.conn))return this.st.storage.setAlarm(Date.now()+864e5);await this.wipe()}
  async wipe(){this.core.stop();this.core=new RoomCore({onChange:()=>this.persist(),onEnd:r=>this.record(r)});this.keep=false;await this.st.storage.deleteAll()}
  /* only the worker itself can ask for this: people always arrive with an upgrade request */
  async close(){await this.load();for(const p of this.core.list())if(p.conn){this.core.send(p,{t:'err',m:'This room is closed.'});try{p.conn.close('closed')}catch(e){}p.conn=null}await this.wipe();return new Response('ok')}
  async record(r){if(r.length<2)return;try{await this.env.DB.batch(r.map(x=>this.env.DB.prepare('UPDATE users SET battles=battles+1,wins=wins+? WHERE id=?').bind(x.win?1:0,x.uid)))}catch(e){}}
  async fetch(req){
    if(new URL(req.url).hostname==='room')return this.close();
    if(req.headers.get('upgrade')!=='websocket')return new Response('Expected websocket',{status:426});
    await this.load();if(req.headers.get('x-keep')==='1'&&!this.keep){this.keep=true;await this.st.storage.put('keep',1)}
    const uid=+req.headers.get('x-uid'),name=req.headers.get('x-name'),hero=req.headers.get('x-hero')||'';
    const pair=new WebSocketPair(),[client,ws]=Object.values(pair);ws.accept();
    const conn={send:m=>ws.send(JSON.stringify(m)),close:why=>ws.close(1000,why)};
    ws.addEventListener('message',ev=>{if(typeof ev.data!=='string'||ev.data.length>4000)return;let m;try{m=JSON.parse(ev.data)}catch(e){return}this.core.message(uid,conn,m)});
    const gone=()=>{this.core.drop(uid,conn);try{ws.close(1000,'bye')}catch(e){}};ws.addEventListener('close',gone);ws.addEventListener('error',gone);
    const no=this.core.join(uid,name,hero,conn);
    if(no){try{conn.send({t:'err',m:no});conn.close('denied')}catch(e){}}
    return new Response(null,{status:101,webSocket:client})}
}
