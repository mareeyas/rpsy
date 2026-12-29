'use strict';
/* Attack effects, drawn on the graphics chip over the stage. A cast has three beats: gather at the hand, release, impact.
   Every psychologist fights with one of their own ideas; each idea has an element that decides how it looks and sounds. */
const TECH={ /* name, element, sides of the seal, the idea in one line */
freud:['Iceberg of the Mind','ice',6,'Most of the mind lies below the surface'],anna:['Ego Defense','stone',5,'Defenses protect the ego from anxiety'],
rogers:['Unconditional Regard','light',12,'Accept the person without conditions'],may:['Courage to Create','fire',3,'Move forward in spite of anxiety'],
jung:['Face the Shadow','shadow',4,'Own the side of yourself you hide'],adler:['Striving Upward','wind',3,'Turn inferiority into growth'],
maslow:['Hierarchy of Needs','stone',3,'Build from the base to the peak'],skinner:['Schedule of Reinforcement','storm',4,'Consequences shape behavior'],
piaget:['Schema Shift','stone',4,'Change the schema when it no longer fits'],erikson:['Eight Stages','water',8,'Every stage brings its own crisis'],
bandura:['Mastery Experience','wind',5,'Success builds self-efficacy'],beck:['Thought Record','light',6,'Test the automatic thought'],
enriquez:['Kapwa','light',8,'The self is shared with others'],horney:['Moving Against','water',3,'One of three neurotic trends'],
james:['Stream of Consciousness','water',12,'Thought flows without a break'],allport:['Cardinal Trait','stone',6,'One trait can rule a whole life'],
pavlov:['Conditioned Response','storm',12,'A signal comes to trigger a reflex'],vygotsky:['Proximal Zone','wind',6,'Reach further with the right support'],
binet:['Mental Age','ice',4,'Compare performance with age'],wundt:['Introspection','ice',12,'Observe your own experience with care'],
watson:['Stimulus and Response','storm',3,'Study what can be observed'],ellis:['Dispute the Belief','fire',4,'Challenge the irrational “must”'],
ainsworth:['Secure Base','water',5,'Safety makes exploring possible'],frankl:['Will to Meaning','fire',6,'Meaning can be found even in suffering'],
kohlberg:['Principled Stand','light',6,'Act from universal principles']};
const FOEFX={wraith:'shadow',spider:'shadow',ghoul:'claw',horror:'claw',colossus:'stone'};

const FX=(()=>{
const K={fire:0,ice:1,water:2,wind:3,stone:4,storm:5,light:6,shadow:7,claw:8};
const COL={fire:[[1,.33,.06],[1,.76,.32]],ice:[[.3,.66,.95],[.86,.97,1]],water:[[.08,.42,.8],[.5,.88,1]],wind:[[.2,.72,.55],[.8,1,.9]],stone:[[.85,.5,.14],[1,.85,.5]],storm:[[.2,.45,1],[.85,.94,1]],light:[[1,.7,.25],[1,.96,.82]],shadow:[[.1,.42,.4],[.62,.9,.84]],claw:[[.75,.07,.03],[1,.5,.34]]};
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;uniform vec2 R,A,B;uniform float T,Tc,Ti,S,G,N,Z,L;uniform int K;uniform vec3 C,D;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ln(float d,float w){return w/(abs(d)+w*.35)*smoothstep(w*16.,0.,abs(d));}
/* distance to the edge between cells */
vec2 cell(vec2 p){vec2 g=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));vec2 r=o+vec2(h(g+o),h(g+o+17.))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(sqrt(a),sqrt(b)-sqrt(a));}
/* one sweeping cut: q in units, reveal u 0..1, fade v */
float cut(vec2 q,float a,float rad,float u,float v){q=ro(a)*q;q.y*=1.55;q+=vec2(0.,rad);float r=length(q),t=atan(q.x,q.y)/1.25;if(abs(t)>1.)return 0.;
 float head=mix(-1.1,1.1,u),tail=mix(-1.4,1.,v);float m=smoothstep(head,head-.12,t)*smoothstep(tail,tail+.7,t);float w=.075*(1.-t*t)*(1.+G*.5);
 float x=(rad-r)/w;float st=.55+.75*n(vec2(r*70.,t*3.+Z));float body=smoothstep(0.,.06,x)*exp(-max(x,0.)*2.6)*st;return m*(body*1.5+ln(r-rad,.0035)*.8*step(.02,w));}
void main(){vec2 p=gl_FragCoord.xy;vec3 c=vec3(0);float dk=0.;vec2 a=(p-A)/S,b=(p-B)/S;float ra=length(a),rb=length(b),t=T;float dr=sign(B.x-A.x);
 float ch=clamp(t/Tc,0.,1.),rel=clamp((t-Tc)/(Ti-Tc),0.,1.),im=t-Ti,an=atan(a.y,a.x),bn=atan(b.y,b.x);
 if(L>.5&&t<Ti+.15){
  float e=ch*ch*(1.-smoothstep(Tc,Ti,t));
  float sw=fb(vec2(an*1.5+ra*9.-t*9.,ra*13.+t*5.));
  c+=mix(C,D,.6)*e*(.0055/(ra*ra+.0025))*(.55+.9*sw);
  c+=D*e*pow(max(0.,n(vec2(an*7.+t*2.,ra*7.+t*10.))-.35),2.)*3.2*smoothstep(.34,.05,ra)*smoothstep(.02,.1,ra);
  /* the seal stands in front of the hand, turned toward the target */
  if(N>.5){vec2 q=a-vec2(dr*.045,0.);q.x*=2.3;float r=length(q),w=.19+.05*G,g=smoothstep(0.,.55,ch)*(1.-smoothstep(Tc+.05,Ti+.1,t));q=ro(t*(1.1+G)*dr)*q;float qa=atan(q.y,q.x);
   float o=mix(.6,1.,smoothstep(0.,1.,ch));r/=o;float poly=cos(floor(.5+qa/6.2832*N)*6.2832/N-qa)*r;
   float s=ln(r-w,.0016)+.6*ln(r-w*.86,.001)+ln(poly-w*.56,.0013)*step(r,w*.86)+smoothstep(.35,.0,abs(fract(qa/6.2832*N*4.)-.5))*smoothstep(.007,.003,abs(r-w*.93))*.9;c+=mix(C,D,.45)*s*g*.8;}
 }
 if(t>Tc&&t<Ti+.12&&K!=8){vec2 ab=(B-A)/S;float len=length(ab);vec2 d=ab/len,q=vec2(dot(a,d),dot(a,vec2(-d.y,d.x)));float hd=rel*len;
  if(K==5){float f=smoothstep(Ti+.12,Tc,t)+.5;for(int i=0;i<3;i++){float k=float(i);float j=(fb(vec2(q.x*6.+k*9.,floor(t*28.)+k*3.))-.47)*.42*smoothstep(0.,.12,q.x)*smoothstep(len+.02,len-.12,q.x);c+=mix(C,D,.6)*ln(q.y-j,.0035-.0008*k)*f*step(0.,q.x)*step(q.x,len);}}
  else{q.y-=sin(clamp(q.x/len,0.,1.)*3.14)*.05*dr;float back=clamp((hd-q.x)/(.42*len+.1),0.,1.);float in1=step(q.x,hd+.02)*step(0.,q.x+.05);
   float wob=(fb(vec2(q.x*9.-t*16.,q.y*16.+Z))-.5)*.09*back;float w=mix(.05,.004,back)*(1.+G*.6);float f=exp(-pow((q.y+wob)/w,2.))*(1.-back)*in1;
   float hx=length((q-vec2(hd,0.))*vec2(.7,1.));c+=mix(C,D,f)*f*1.7+D*.0035/(hx*hx+.0011);}
 }
 if(im>-.02){float k=max(im,0.),big=1.+.45*G;
  float fl=exp(-k*13.);c+=D*fl*.02*big/(rb*rb+.012);c+=mix(C,D,.5)*fl*.12/(abs(b.y)*9.+.12)*smoothstep(.75*big,0.,abs(b.x));
  float rr=(1.-exp(-k*7.))*.56*big;float ring=rb-rr+(fb(vec2(bn*3.,Z))-.5)*.05;c+=mix(C,D,.4)*(exp(-pow(ring/.012,2.))+.35*smoothstep(-.12,0.,ring)*step(ring,0.))*exp(-k*6.)*.9;
  float ry=pow(n(vec2(bn*14.,Z+3.)),5.)*2.6;c+=D*ry*exp(-k*9.)*smoothstep(rr*1.25,rr*.3,rb)*smoothstep(0.,.05,rb);
  if(K!=8&&K!=5){float f1=clamp(k/.15,0.,1.),v1=clamp((k-.1)/.26,0.,1.);float s=cut(b,.55*dr,.34*big,f1,v1);float f2=clamp((k-.09)/.15,0.,1.),v2=clamp((k-.2)/.26,0.,1.);s+=cut(b*vec2(-1.,1.),-.75*dr,.36*big,f2,v2);if(G>.5){float f3=clamp((k-.2)/.17,0.,1.),v3=clamp((k-.33)/.3,0.,1.);s+=1.2*cut(b,1.5,.42,f3,v3);}c+=mix(C,D,clamp(s*.75,0.,1.))*s*1.25;}
  float life=1.-smoothstep(.35,1.05+.3*G,k);
  if(K==0){vec2 q=b/big;q.y+=.12;float f=fb(vec2(q.x*5.,q.y*3.2-t*3.4)+fb(q*4.+t)*.9);float sh=f*1.25-length(q*vec2(1.25,.72+.3*k))*2.1-.02;float v=smoothstep(.0,.42,sh)*life*smoothstep(0.,.08,k);c+=(mix(C*.8,D,v*v)+vec3(1.,.9,.6)*pow(v,4.)*.5)*v*1.55;dk+=smoothstep(-.18,.1,sh)*life*.25*k;}
  if(K==1){float gr=1.-exp(-k*16.);for(int i=0;i<7;i++){float j=float(i)-3.;vec2 q=b/big-vec2(j*.062,-.24);q=ro(-j*.13)*q;float hh=(.42-.045*abs(j)+.08*h(vec2(j,Z)))*gr,w=.042*(1.-clamp(q.y/hh,0.,1.));float in1=smoothstep(w,w-.004,abs(q.x))*step(0.,q.y)*step(q.y,hh);float fc=q.x>w*.15?.42:.95;c+=in1*mix(C*.55,D,fc*(.35+.65*q.y/hh)+.25*n(q*vec2(60.,14.)))*.62*life;dk+=in1*.32*life;c+=D*ln(abs(q.x)-w,.0012)*step(0.,q.y)*step(q.y,hh)*.5*life;}}
  if(K==2){float q=rb/big;float r1=sin(bn*2.+q*26.-t*13.+fb(b*6.+t)*3.2);float v=smoothstep(.2,1.,r1)*smoothstep(.44,.12,abs(q-.2-k*.16))*life;float hi=pow(max(0.,r1),14.);v*=smoothstep(.0,.07,k)*smoothstep(.5,.25,q);c+=C*v*.85+D*hi*v*1.15;dk+=v*.28;}
  if(K==3){for(int i=0;i<5;i++){float j=float(i);float r0=.1+j*.062+k*.2;vec2 q=ro(j*1.9+Z)*b;q.y*=1.25+.2*j;float x=length(q)-r0*big;float g=fract((atan(q.y,q.x)+3.14159)/6.2832-t*(1.7+.3*j)*dr);c+=mix(C,D,g)*ln(x,.0022)*pow(g,2.2)*life*1.2;}}
  if(K==4){vec2 v=cell(b*9./big+Z);float m=smoothstep(.36*big,.0,rb)*life;float gr=smoothstep(.0,.12,k);c+=mix(C,D,.4)*(smoothstep(.11,.0,v.y)*1.3+.12)*m*gr;dk+=m*.4*gr;float r2=max(abs((ro(.785)*b).x),abs((ro(.785)*b).y));c+=D*ln(r2-(.14+k*.42)*big,.0025)*exp(-k*4.5);}
  if(K==5){for(int i=0;i<4;i++){float j=float(i);float s=floor(t*22.+j*5.);float al=step(.35,h(vec2(s,j)));vec2 q=ro((j-1.5)*.62)*b;float x=q.x+(fb(vec2(q.y*7.,s+j*7.))-.47)*.34*smoothstep(0.,.1,abs(q.y));c+=mix(C,D,.65)*ln(x,.0034)*al*smoothstep(.62*big,.05,abs(q.y))*life*exp(-k*2.2)*1.3;}}
  if(K==6){float be=0.;for(int i=0;i<5;i++){float j=float(i)-2.;float x=b.x-j*.085-b.y*j*.13;be+=exp(-pow(x/(.02+.012*h(vec2(j,Z))),2.))*(.5+.5*h(vec2(j,Z+2.)));}be*=smoothstep(-.36,-.1,b.y)*(1.-exp(-k*18.))*exp(-k*2.6);c+=mix(C,D,.55)*be*.75;vec2 q=abs(b)/big;c+=D*exp(-k*5.)*(.0022/(q.x*q.y*9.+.004)*smoothstep(.5,0.,max(q.x,q.y)));}
  if(K==7){vec2 q=b/big;float f=fb(q*4.5+vec2(fb(q*3.+t*.7),-t*.8)*1.4);float s=smoothstep(.34,.72,f+.34-rb/big*1.05)*life*smoothstep(0.,.1,k);dk+=s*.66;float ed=smoothstep(.05,.45,s)*smoothstep(.95,.5,s);c+=mix(C,D,.25)*ed*.75;}
  if(K==8){vec2 q=ro(-.42*dr)*b;float s=0.,o=0.;for(int i=0;i<4;i++){float j=float(i)-1.5;float ap=clamp((k-abs(j)*.012)/.1,0.,1.);float y=q.y/(.4-.05*abs(j));float x=q.x-j*.105-y*y*.035+(n(vec2(q.y*24.,j+Z))-.5)*.013;float w=.017*(1.-y*y)*step(abs(y),1.)*step(1.-2.*ap,y);float f=1.-smoothstep(.12,.62,k);o+=smoothstep(w,w*.4,abs(x))*step(.0005,w)*f;s+=exp(-pow(abs(x)/(w+.004)*.8,2.))*step(.0005,w)*f;}c+=mix(C,D,exp(-k*16.))*s*1.1*(1.-o*.75);dk+=o*.8;}
 }
 c=1.-exp(-c*1.25);float al=clamp(max(max(c.r,c.g),c.b)*.45+dk,0.,1.);gl_FragColor=vec4(c,al);}`;
const PV=`attribute vec4 s;uniform vec2 R,A,B;uniform float T,Tc,Ti,S,G,P,L;uniform mediump int K;varying float o,m;varying vec2 v;void main(){float k=T-Ti;vec2 p;float z=0.;o=0.;m=s.z;v=vec2(0.,1.);
 if(s.w<.35){float u=fract(s.x*7.+T/(.5+.4*s.y));float a=s.x*6.2832*3.+u*2.6;p=A+vec2(cos(a),sin(a))*S*(.05+.3*(1.-u)*(1.-u))*vec2(.8,1.);o=L*u*step(T,Tc+.03)*smoothstep(0.,.25,T)*.9;z=.007+.007*s.y;}
 else{float a=s.x*6.2832,sp=(.35+1.15*s.y*s.y)*(1.+.4*G);vec2 d=vec2(cos(a),sin(a));if(K==0)d.y=abs(d.y)*.9+.25;if(K==4||K==2||K==1)d.y+=.35;float e=(1.-exp(-k*3.4))/3.4;float g=K==4?1.5:K==1?1.1:K==2?1.2:K==0?-.25:K==6?-.12:.25;
  p=B+S*(d*sp*e-vec2(0.,g*k*k*.5));vec2 w=d*sp*exp(-k*3.4)-vec2(0.,g*k);v=normalize(w+vec2(1e-4));float lf=.45+.75*s.z;o=step(0.,k)*smoothstep(lf,lf*.35,k);z=(K==4?.026:.013)*(.5+s.z);if(K==3||K==8)z*=.8;}
 gl_Position=vec4(p/R*2.-1.,0.,1.);gl_PointSize=max(2.,z*S*(1.+G*.25)*1.7);}`;
const PF=`precision mediump float;uniform mediump int K;uniform vec3 C,D;varying float o,m;varying vec2 v;void main(){vec2 q=gl_PointCoord-.5;q.y=-q.y;if(o<=0.)discard;
 if(K==4){vec2 r=mat2(cos(m*9.),-sin(m*9.),sin(m*9.),cos(m*9.))*q;float d=max(abs(r.x)*1.3,abs(r.y)+abs(r.x)*.4);if(d>.4)discard;vec3 c=mix(vec3(.16,.11,.07),vec3(.62,.46,.28),step(0.,r.y+r.x*.6)*(.5+m*.5));gl_FragColor=vec4(c*o,o);return;}
 if(K==1){vec2 r=vec2(dot(q,v),dot(q,vec2(-v.y,v.x)));float d=abs(r.x)*.9+abs(r.y)*2.6;if(d>.42)discard;vec3 c=mix(C,D,step(0.,r.y)*.7+.3);gl_FragColor=vec4(c*o,o*.8);return;}
 vec2 r=vec2(dot(q,v)*.75,dot(q,vec2(-v.y,v.x))*3.2);float f=smoothstep(.5,0.,length(r));f*=f;vec3 c=mix(C,D,f)*f*o*1.6;gl_FragColor=vec4(c,f*o*.35);}`;
let cv=null,gl=null,P=null,Q=null,raf=0,L=[],host=null,sc=(navigator.hardwareConcurrency||8)<=4?.7:1,slow=0,warm=0,dead=false,last=0;
const NP=150;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link '+gl.getProgramInfoLog(p));const u={};return{p,u:k=>u[k]===undefined?u[k]=gl.getUniformLocation(p,k):u[k]}}
function init(){if(gl||dead)return!!gl;try{cv=document.createElement('canvas');cv.className='fxc';cv.setAttribute('aria-hidden','true');gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});if(!gl)throw new Error('no webgl');
  P=prog(VS,FS);Q=prog(PV,PF);P.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,P.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const s=new Float32Array(NP*4);for(let i=0;i<s.length;i++)s[i]=Math.random();Q.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,Q.b);gl.bufferData(gl.ARRAY_BUFFER,s,gl.STATIC_DRAW);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);gl=null;L=[];if(cv)cv.remove()});return true}catch(e){console.warn('Effects are off:',e.message);dead=true;gl=null;return false}}
function size(){const w=host.clientWidth,h=host.clientHeight,k=Math.min(devicePixelRatio||1,1.5,1100/w)*sc;const W=Math.max(2,w*k|0),H=Math.max(2,h*k|0);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}return k}
function draw(x,now,k){const W=cv.width,H=cv.height,t=(now-x.t0)/1000;const un=Math.min(H*1.05,W*.95,560*k)*x.scale;
  /* only touch the part of the picture the effect can reach */
  const im=t-x.ti,ax=x.a[0]*k,ay=H-x.a[1]*k,bx=x.b[0]*k,by=H-x.b[1]*k,m=un*(im>.22?.95:.6),box=im<0?[Math.min(ax,bx)-m,Math.min(ay,by)-m,Math.max(ax,bx)+m,Math.max(ay,by)+m]:im>.22?[bx-m,by-m,bx+m,by+m]:null;
  if(box){const X=Math.max(0,box[0]|0),Y=Math.max(0,box[1]|0);gl.enable(gl.SCISSOR_TEST);gl.scissor(X,Y,Math.max(0,Math.min(W,box[2])-X),Math.max(0,Math.min(H,box[3])-Y))}else gl.disable(gl.SCISSOR_TEST);
  for(const p of[P,Q]){gl.useProgram(p.p);gl.uniform2f(p.u('R'),W,H);gl.uniform2f(p.u('A'),x.a[0]*k,H-x.a[1]*k);gl.uniform2f(p.u('B'),x.b[0]*k,H-x.b[1]*k);gl.uniform1f(p.u('T'),t);gl.uniform1f(p.u('Tc'),x.tc);gl.uniform1f(p.u('Ti'),x.ti);gl.uniform1f(p.u('S'),un);gl.uniform1f(p.u('G'),x.big?1:0);gl.uniform1i(p.u('K'),K[x.el]);gl.uniform1f(p.u('L'),x.lead?1:0);gl.uniform3fv(p.u('C'),COL[x.el][0]);gl.uniform3fv(p.u('D'),COL[x.el][1]);
    if(p===P){gl.uniform1f(p.u('N'),x.n);gl.uniform1f(p.u('Z'),x.z);gl.bindBuffer(gl.ARRAY_BUFFER,p.b);const l=gl.getAttribLocation(p.p,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3)}
    else{gl.bindBuffer(gl.ARRAY_BUFFER,p.b);const l=gl.getAttribLocation(p.p,'s');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0);gl.drawArrays(gl.POINTS,0,x.big?NP:90)}}}
function frame(now){raf=0;if(!gl||!host||!host.isConnected){L=[];return}L=L.filter(x=>now-x.t0<x.end*1000);const k=size();gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);for(const x of L)draw(x,now,k);
  /* a device that cannot keep up gets a coarser picture, then none: the battle itself must stay quick */
  if(last&&now-last>42){slow+=now-last>110?3:1;if(slow>5){slow=0;if(sc>.45)sc*=.7;else{dead=true;gl=null;L=[];cv.remove();return}}}else if(slow)slow--;last=now;if(L.length)raf=requestAnimationFrame(frame);else{last=0;cv.style.display='none'}}
return{
 on(el){host=el;if(RM()||!init())return;el.append(cv);cv.style.display='none';if(!warm){/* the first draw makes the chip prepare the effect; do it before the fight, not during it */warm=1;try{cv.width=cv.height=2;gl.viewport(0,0,2,2);draw({t0:0,a:[0,0],b:[1,1],el:'fire',big:false,lead:true,n:6,z:1,tc:.4,ti:.5,end:1,scale:1},450,1);gl.finish()}catch(e){}}},
 off(){cancelAnimationFrame(raf);raf=0;L=[];if(cv)cv.remove();host=null},
 /* o: el, a [x,y] hand, b [x,y] target, big, lead (draw the gathering too), n. Returns seconds until impact. */
 cast(o){const tc=o.tc||.4,ti=tc+(o.el==='storm'?.07:o.el==='claw'?.05:o.big?.2:.17);if(!gl||!host||RM())return{ti:RM()?.06:ti,up(){}};if(!cv.isConnected)host.append(cv);
   if(L.length>4)L.shift();const x={t0:performance.now(),a:o.a,b:o.b,el:K[o.el]===undefined?'light':o.el,big:!!o.big,lead:o.lead!==false,n:o.n===undefined?6:o.n,z:Math.random()*40,tc,ti,end:ti+(o.big?1.45:1.15),scale:o.scale||1};L.push(x);cv.style.display='block';if(!raf)raf=requestAnimationFrame(frame);return{ti,up(){x.big=true;x.end=ti+1.45}}},
 ready:()=>!!gl}
})();
