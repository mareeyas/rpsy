'use strict';
/* start the app after every module has registered its views */
if(S.sess&&S.sess.end&&S.sess.end<Date.now())S.sess=null;
if(S.sess&&(!MODES[S.sess.type]||S.sess.story&&!S.sess.story.t))S.sess=null;
if(S.sess&&S.sess.items&&S.sess.items.some(it=>!sub(it.s)||!sub(it.s).q[it.i]))S.sess=null;
render();
FR.boot();
if(!window.RPSY_PREVIEW&&'serviceWorker'in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)save()});
