'use strict';
/* Only the preview page loads this file. It plays the part of the server with sample friends, so the Friends screens can be tried without an account. */
window.RPSY_DEMO=(()=>{const H=36e5,F=(id,name,hero,xp,on,ago,code)=>({id,name,hero,xp,on,ago,code});let gid=1;
const s={friends:[F(1,'sample_ana','horney',1400,true,4000,'DEMOROOM1'),F(2,'sample_ben','piaget',620,true,9000,'DEMOROOM2'),F(3,'sample_carlo','beck',2300,false,5*H,'DEMOROOM3')],asks:[{id:4,name:'sample_dina',hero:'erikson'}],sent:[],calls:[],busy:[],blocked:[],
 groups:[{id:1,name:'Review group',code:'DEMOGROUP1',members:[{id:0,name:'you',hero:'may'},{id:1,name:'sample_ana',hero:'horney'},{id:3,name:'sample_carlo',hero:'beck'}]}]};
const rm=(k,id)=>{s[k]=s[k].filter(x=>x.id!==id)},bad=m=>{throw new Error(m)};
const P={add(b){const n=String(b.name||'').trim().toLowerCase();if(!/^[a-z0-9_]{3,20}$/.test(n))bad('Type a username: 3 to 20 letters, numbers or underscores.');if(s.friends.some(f=>f.name===n))return{state:'friends',name:n};if(!s.sent.some(x=>x.name===n))s.sent.push({id:Date.now(),name:n,hero:''});return{state:'sent',name:n}},
 answer(b){const a=s.asks.find(x=>x.id===b.id);rm('asks',b.id);if(a&&b.ok)s.friends.unshift(F(a.id,a.name,a.hero,300,true,1000,'DEMOROOM'+a.id))},
 remove(b){rm('friends',b.id);rm('sent',b.id)},block(b){const f=s.friends.find(x=>x.id===b.id);if(f)s.blocked.push({id:f.id,name:f.name});rm('friends',b.id);s.groups=s.groups.filter(g=>!g.members.some(m=>m.id===b.id))},unblock(b){rm('blocked',b.id)},
 call(b){if(b.group){const g=s.groups.find(x=>x.id===b.group);return{code:g.code,to:g.members.filter(m=>m.id).map(m=>({name:m.name,on:(s.friends.find(f=>f.id===m.id)||{}).on!==false}))}}const f=s.friends.find(x=>x.id===b.id);return{code:f.code,to:[{name:f.name,on:f.on}]}},
 notnow(b){s.calls=s.calls.filter(c=>c.id!==b.id)},joined(b){s.calls=s.calls.filter(c=>c.code!==b.code)},
 group(b){const n=String(b.name||'').trim();if(n.length<2)bad('Give the group a name.');if(b.ids.length<2||b.ids.length>3)bad('Choose 2 or 3 friends.');const id=++gid;s.groups.push({id,name:n,code:'DEMOGROUP'+id,members:[{id:0,name:'you',hero:'may'},...b.ids.map(i=>s.friends.find(f=>f.id===i)).map(f=>({id:f.id,name:f.name,hero:f.hero}))]})},
 leave(b){rm('groups',b.id)}};
return{call:async(m,p,b)=>{await new Promise(r=>setTimeout(r,120));return JSON.parse(JSON.stringify(m==='GET'?s:P[p.split('/').pop()](b)||{ok:true}))},
 ring(){const f=s.friends[0];if(f)s.calls=[{id:f.id,name:f.name,hero:f.hero,code:f.code,ts:Date.now(),ago:0}]}}})();
