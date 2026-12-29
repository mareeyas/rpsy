/* Question bank checks: node tests/bank.test.js
   The right answer must not be guessable from its length. */
const fs=require('fs'),vm=require('vm'),assert=require('assert'),R=__dirname+'/../data/',c={};vm.createContext(c);
vm.runInContext(['data','book-data','learn-a','learn-b','fix-options'].map(f=>fs.readFileSync(R+f+'.js','utf8')).join('\n')+';this.D=D',c);
const D=c.D.filter(s=>s.p.includes('r'));let n=0,out=0,right=0,sh=0,shr=0,longest=0;
for(const s of D){let l=0;s.q.forEach((q,i)=>{const k=s.id+'.'+i;n++;assert.equal(q.o.length,4,k);assert.equal(new Set(q.o.map(x=>x.toLowerCase().trim())).size,4,'same choice twice: '+k);assert(q.q&&q.x&&q.o.every(x=>x&&!/undefined/.test(x)),k);
  const L=q.o.map(x=>x.length),r=[...L].sort((a,b)=>b-a);if(L[0]>Math.max(...L.slice(1))){l++;longest++}if(r[0]>r[1]*1.15){out++;if(L[0]===r[0])right++}if(r[3]<r[2]*.85){sh++;if(L[0]===r[3])shr++}});
  const p=100*l/s.q.length;console.log(s.id.padEnd(7),String(s.q.length).padStart(4),'questions, right answer is longest in',p.toFixed(0)+'%');assert(p<=33,'length gives answers away in '+s.id)}
const a=100*right/out,b=100*shr/sh;console.log(n+' questions. When one choice stands out as longest it is right '+a.toFixed(0)+'% of the time, when one stands out as shortest '+b.toFixed(0)+'% (pure guessing: 25%).');assert(a<33&&b<33&&longest/n<.3);
