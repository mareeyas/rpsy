/* Friends, groups and battle invitations. Every friendship and every group has its own permanent room code (8 characters),
   and only its members can enter that room. A friendship is one row with the smaller user id first. */
export const TABLES=[
 `CREATE TABLE IF NOT EXISTS friends(a INTEGER NOT NULL,b INTEGER NOT NULL,ok INTEGER DEFAULT 0,frm INTEGER NOT NULL,code TEXT UNIQUE NOT NULL,ts INTEGER,PRIMARY KEY(a,b))`,
 `CREATE INDEX IF NOT EXISTS friends_b ON friends(b)`,
 `CREATE TABLE IF NOT EXISTS blocks(uid INTEGER NOT NULL,other INTEGER NOT NULL,PRIMARY KEY(uid,other))`,
 `CREATE TABLE IF NOT EXISTS grps(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,code TEXT UNIQUE NOT NULL,ts INTEGER)`,
 `CREATE TABLE IF NOT EXISTS gmem(gid INTEGER NOT NULL,uid INTEGER NOT NULL,PRIMARY KEY(gid,uid))`,
 `CREATE INDEX IF NOT EXISTS gmem_uid ON gmem(uid)`,
 `CREATE TABLE IF NOT EXISTS calls(uid INTEGER NOT NULL,frm INTEGER NOT NULL,code TEXT NOT NULL,ts INTEGER NOT NULL,no INTEGER DEFAULT 0,PRIMARY KEY(uid,frm,code))`,
 `CREATE INDEX IF NOT EXISTS calls_frm ON calls(frm)`];
export const CODE8=/^[A-Z0-9]{8}$/;
const DAY=864e5,HERE=70000,MAXF=100,MAXASK=30,MAXG=10;
const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',newCode=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>A[x%A.length]).join('');
const pair=(x,y)=>x<y?[x,y]:[y,x];
class Bad extends Error{}
const no=m=>{throw new Bad(m)};
const num=x=>Number.isInteger(x)&&x>0?x:no('Bad request');

/* may this person enter this permanent room? */
export async function member(env,uid,code){return !!await env.DB.prepare('SELECT 1 x FROM friends WHERE code=?1 AND ok=1 AND (a=?2 OR b=?2) UNION ALL SELECT 1 x FROM grps g JOIN gmem m ON m.gid=g.id WHERE g.code=?1 AND m.uid=?2').bind(code,uid).first()}
export const answered=(env,uid,code)=>env.DB.prepare('DELETE FROM calls WHERE uid=? AND code=?').bind(uid,code).run();
const closeRoom=async(env,code)=>{try{await env.ROOM.get(env.ROOM.idFromName(code)).fetch('https://room/close')}catch(e){}};

async function list(env,u){const now=Date.now(),D=env.DB;
  /* "online" means the app asked for this list in the last minute or so; write it at most every 30 seconds */
  if(now-(u.seen||0)>30000)await D.prepare('UPDATE users SET seen=? WHERE id=?').bind(now,u.id).run();
  const[f,c,g,b,n]=(await D.batch([
    D.prepare('SELECT f.ok,f.frm,f.code,u.id,u.username,u.hero,u.xp,u.seen FROM friends f JOIN users u ON u.id=CASE WHEN f.a=?1 THEN f.b ELSE f.a END WHERE f.a=?1 OR f.b=?1').bind(u.id),
    D.prepare('SELECT c.code,c.ts,u.id,u.username,u.hero FROM calls c JOIN users u ON u.id=c.frm WHERE c.uid=? AND c.no=0 AND c.ts>? ORDER BY c.ts DESC').bind(u.id,now-DAY),
    D.prepare('SELECT g.id gid,g.name,g.code,u.id,u.username,u.hero FROM gmem m JOIN grps g ON g.id=m.gid JOIN users u ON u.id=m.uid WHERE m.gid IN (SELECT gid FROM gmem WHERE uid=?) ORDER BY g.id,u.username').bind(u.id),
    D.prepare('SELECT u.id,u.username FROM blocks b JOIN users u ON u.id=b.other WHERE b.uid=? ORDER BY u.username').bind(u.id),
    D.prepare('SELECT c.code,c.ts,u.username FROM calls c JOIN users u ON u.id=c.uid WHERE c.frm=? AND c.no=1 AND c.ts>?').bind(u.id,now-300000)])).map(r=>r.results);
  const who=r=>({id:r.id,name:r.username,hero:r.hero||''}),groups=new Map();
  g.forEach(r=>{if(!groups.has(r.gid))groups.set(r.gid,{id:r.gid,name:r.name,code:r.code,members:[]});groups.get(r.gid).members.push(who(r))});
  return{friends:f.filter(r=>r.ok).map(r=>({...who(r),xp:r.xp||0,code:r.code,on:now-(r.seen||0)<HERE,ago:Math.max(0,now-(r.seen||0))})).sort((x,y)=>y.on-x.on||x.ago-y.ago),
    asks:f.filter(r=>!r.ok&&r.frm!==u.id).map(who),sent:f.filter(r=>!r.ok&&r.frm===u.id).map(who),
    calls:c.map(r=>({...who(r),code:r.code,ts:r.ts,ago:now-r.ts})),busy:n.map(r=>({name:r.username,code:r.code,ts:r.ts})),
    groups:[...groups.values()],blocked:b.map(r=>({id:r.id,name:r.username}))}}

async function add(env,u,b){const name=String(b.name||'').trim().toLowerCase().replace(/^@/,''),D=env.DB;
  if(!/^[a-z0-9_]{3,20}$/.test(name))no('Type a username: 3 to 20 letters, numbers or underscores.');
  if(name===u.username)no('That is your own username.');
  const o=await D.prepare('SELECT id,username FROM users WHERE username=?').bind(name).first();if(!o)no('No player is called '+name+'. Check the spelling.');
  if(await D.prepare('SELECT 1 x FROM blocks WHERE uid=? AND other=?').bind(u.id,o.id).first())no('You blocked '+name+'. Unblock them first.');
  const[x,y]=pair(u.id,o.id),r=await D.prepare('SELECT ok,frm FROM friends WHERE a=? AND b=?').bind(x,y).first();
  if(r&&r.ok)return{ok:true,state:'friends',name};
  if(r&&r.frm!==u.id){await room4(env,u.id);await D.prepare('UPDATE friends SET ok=1,ts=? WHERE a=? AND b=?').bind(Date.now(),x,y).run();return{ok:true,state:'friends',name}}
  if(r)return{ok:true,state:'sent',name};
  const n=await D.prepare('SELECT COUNT(*) n FROM friends WHERE frm=? AND ok=0').bind(u.id).first();if(n.n>=MAXASK)no('You have many requests waiting. Cancel some of them first.');
  await room4(env,u.id);
  /* someone who blocked you is not told, and neither are you */
  if(!await D.prepare('SELECT 1 x FROM blocks WHERE uid=? AND other=?').bind(o.id,u.id).first())
    await D.prepare('INSERT INTO friends(a,b,ok,frm,code,ts) VALUES(?,?,0,?,?,?) ON CONFLICT(a,b) DO NOTHING').bind(x,y,u.id,newCode(),Date.now()).run();
  return{ok:true,state:'sent',name}}
async function room4(env,uid){const n=await env.DB.prepare('SELECT COUNT(*) n FROM friends WHERE ok=1 AND (a=?1 OR b=?1)').bind(uid).first();if(n.n>=MAXF)no('Your friends list is full ('+MAXF+' people).')}
async function answer(env,u,b){const id=num(b.id),[x,y]=pair(u.id,id),D=env.DB;
  if(!b.ok){await D.prepare('DELETE FROM friends WHERE a=? AND b=? AND ok=0 AND frm=?').bind(x,y,id).run();return{ok:true}}
  await room4(env,u.id);const r=await D.prepare('UPDATE friends SET ok=1,ts=? WHERE a=? AND b=? AND ok=0 AND frm=?').bind(Date.now(),x,y,id).run();
  if(!r.meta.changes)no('That request is no longer there.');return{ok:true}}
/* also used to cancel a request you sent */
async function remove(env,u,b){const id=num(b.id),[x,y]=pair(u.id,id),D=env.DB,r=await D.prepare('SELECT code FROM friends WHERE a=? AND b=?').bind(x,y).first();if(!r)return{ok:true};
  await D.batch([D.prepare('DELETE FROM friends WHERE a=? AND b=?').bind(x,y),D.prepare('DELETE FROM calls WHERE code=?').bind(r.code)]);await closeRoom(env,r.code);return{ok:true}}
async function block(env,u,b){const id=num(b.id),D=env.DB;if(id===u.id)no('Bad request');
  if(!await D.prepare('SELECT 1 x FROM users WHERE id=?').bind(id).first())no('Bad request');
  await D.prepare('INSERT INTO blocks(uid,other) VALUES(?,?) ON CONFLICT DO NOTHING').bind(u.id,id).run();await remove(env,u,b);
  const both=(await D.prepare('SELECT x.gid FROM gmem x JOIN gmem y ON y.gid=x.gid WHERE x.uid=? AND y.uid=?').bind(u.id,id).all()).results;for(const r of both)await leave(env,u,{id:r.gid});return{ok:true}}
async function unblock(env,u,b){await env.DB.prepare('DELETE FROM blocks WHERE uid=? AND other=?').bind(u.id,num(b.id)).run();return{ok:true}}

/* invite one friend, or everyone in a group, into your permanent room */
async function call(env,u,b){const D=env.DB,now=Date.now();let code,to;
  if(b.group){const g=await D.prepare('SELECT g.code FROM grps g JOIN gmem m ON m.gid=g.id WHERE g.id=? AND m.uid=?').bind(num(b.group),u.id).first();if(!g)no('You are not in that group.');code=g.code;
    to=(await D.prepare('SELECT u.id,u.username,u.seen FROM gmem m JOIN users u ON u.id=m.uid WHERE m.gid=? AND m.uid<>?').bind(b.group,u.id).all()).results}
  else{const id=num(b.id),[x,y]=pair(u.id,id),f=await D.prepare('SELECT code FROM friends WHERE a=? AND b=? AND ok=1').bind(x,y).first();if(!f)no('You are not friends.');code=f.code;
    to=(await D.prepare('SELECT id,username,seen FROM users WHERE id=?').bind(id).all()).results}
  /* a person who just said "Not now" is left alone for a minute */
  await D.batch(to.map(t=>D.prepare('INSERT INTO calls(uid,frm,code,ts,no) VALUES(?1,?2,?3,?4,0) ON CONFLICT(uid,frm,code) DO UPDATE SET ts=?4,no=0 WHERE calls.no=0 OR calls.ts<?5').bind(t.id,u.id,code,now,now-60000)).concat(D.prepare('DELETE FROM calls WHERE ts<?').bind(now-DAY)));
  return{ok:true,code,to:to.map(t=>({name:t.username,on:now-(t.seen||0)<HERE}))}}
async function notNow(env,u,b){await env.DB.prepare('UPDATE calls SET no=1,ts=? WHERE uid=? AND frm=? AND code=?').bind(Date.now(),u.id,num(b.id),String(b.code||'')).run();return{ok:true}}

async function group(env,u,b){const D=env.DB,name=String(b.name||'').replace(/[\u0000-\u001f\u007f<>]/g,'').trim().slice(0,24),ids=[...new Set(Array.isArray(b.ids)?b.ids:[])].map(num).filter(x=>x!==u.id);
  if(name.length<2)no('Give the group a name.');if(ids.length<2||ids.length>3)no('Choose 2 or 3 friends.');
  const n=await D.prepare('SELECT COUNT(*) n FROM gmem WHERE uid=?').bind(u.id).first();if(n.n>=MAXG)no('You can be in '+MAXG+' groups at most.');
  for(const id of ids){const[x,y]=pair(u.id,id);if(!await D.prepare('SELECT 1 x FROM friends WHERE a=? AND b=? AND ok=1').bind(x,y).first())no('Everyone in the group must be your friend.')}
  const r=await D.prepare('INSERT INTO grps(name,code,ts) VALUES(?,?,?)').bind(name,newCode(),Date.now()).run(),gid=r.meta.last_row_id;
  await D.batch([u.id,...ids].map(id=>D.prepare('INSERT INTO gmem(gid,uid) VALUES(?,?)').bind(gid,id)));return{ok:true,id:gid}}
async function leave(env,u,b){const D=env.DB,id=num(b.id),g=await D.prepare('SELECT g.code FROM grps g JOIN gmem m ON m.gid=g.id WHERE g.id=? AND m.uid=?').bind(id,u.id).first();if(!g)return{ok:true};
  await D.batch([D.prepare('DELETE FROM gmem WHERE gid=? AND uid=?').bind(id,u.id),D.prepare('DELETE FROM calls WHERE code=? AND (uid=? OR frm=?)').bind(g.code,u.id,u.id)]);
  const n=await D.prepare('SELECT COUNT(*) n FROM gmem WHERE gid=?').bind(id).first();
  if(n.n<2){await D.batch([D.prepare('DELETE FROM gmem WHERE gid=?').bind(id),D.prepare('DELETE FROM grps WHERE id=?').bind(id),D.prepare('DELETE FROM calls WHERE code=?').bind(g.code)]);await closeRoom(env,g.code)}return{ok:true}}

const POST={add,answer,remove,block,unblock,call,notnow:notNow,group,leave};
/* returns an object to send, or null when the path is not one of these */
export async function friends(env,u,path,method,read){
  if(path==='/api/friends'&&method==='GET')return list(env,u);
  const f=path.startsWith('/api/friends/')&&method==='POST'&&Object.hasOwn(POST,path.slice(13))&&POST[path.slice(13)];if(!f)return null;
  try{const b=await read();return await f(env,u,b&&typeof b==='object'?b:{})}catch(e){if(e instanceof Bad)return{error:e.message};throw e}}
