#include "art.h"
/* usage: monsters out.pam W H spp kind pose(0 idle,1 attack,2 hurt) */
static int K,pose;
enum{FLESH,TOOTH,EYE,CLOTH,PALE,STONE,GLOW,GUM,CLAW};
static f3 eyeC[24];static float eyeR[24];static int nEye;static f3 look;
#define U(D,M) {float _d=(D);if(_d<best){best=_d;m=M;}}
static float claws(f3 p,f3 w,f3 dir,f3 side,float L,float s,int*m,float best,int mm){/* hand with four long fingers + claws */
 float h=ell(p,w,V(.12f*s,.1f*s,.12f*s));
 for(int i=0;i<4;i++){float k=(i-1.5f);f3 d=nrm(dir+side*k*.28f);f3 up=cross3(side,dir);f3 a=w+side*k*.055f*s,b=a+d*L*.42f+up*.09f*L,c=b+nrm(d-up*.35f)*L*.36f,e=c+nrm(d-up*1.1f)*L*.32f;
  float f=cap(p,a,b,.042f*s,.032f*s);f=smin(f,cap(p,b,c,.036f*s,.026f*s),.02f);f=smin(f,sph(p,b,.043f*s),.02f);f=smin(f,sph(p,c,.034f*s),.015f);h=smin(h,f,.05f*s);
  float cw=cap(p,c,e,.027f*s,.004f);if(cw<best){best=cw;*m=CLAW;}}
 if(h<best){best=h;*m=mm;}return best;}
static float map(f3 p,int*mm,int fine){
 float best=1e9f;int m=FLESH;f3 a=V(fabsf(p.x),p.y,p.z);float at=pose==1,hu=pose==2;
 if(K==0){/* wraith */
  f3 q=p;q.y+=.03f;float an=atan2f(q.x,q.z),y=q.y;float R=mixf(.95f,.34f,ss(-1.9f,.55f,y));float fold=.05f*sinf(an*13+y*2.2f)*ss(.6f,-1.2f,y)+.035f*sinf(an*7-y*3)+.03f*sinf(an*29+y*5)*ss(0,-1.5f,y);
  float cl0=sqrtf(q.x*q.x*.8f+q.z*q.z*1.3f)-R-fold;cl0=smax(cl0,y-.6f,.5f);
  float sh=cap(a,V(0,.5f,-.02f),V(.72f,.2f+.1f*at,.0f),.33f,.2f)-.02f*sinf(a.x*40+y*8)*.6f;float cloth=smin(cl0,sh,.3f);
  float hood=ell(q,V(0,1.03f,-.05f),V(.47f,.62f,.5f))-.018f*sinf(an*17+y*9);cloth=smin(cloth,hood,.22f);
  float hole=ell(q,V(0,.97f,.42f),V(.31f,.45f,.42f));cloth=smax(cloth,-hole,.05f);
  /* sleeves */f3 el=V(1.02f,-.25f+.35f*at,.3f),wr=V(.78f-.1f*at,-.35f+.65f*at,.85f+.25f*at);
  float sl=smin(cap(a,V(.7f,.2f,0),el,.21f,.22f),cap(a,el,wr,.2f,.27f),.1f);sl+=.025f*sinf(a.y*26+a.x*13);float sin_=cap(a,el,wr+(wr-el)*.3f,.1f,.2f);sl=smax(sl,-sin_,.03f);
  sl=mx(sl,-(a.y+ .9f-.4f*at+.12f*sinf(a.x*40)));cloth=smin(cloth,sl,.08f);
  /* shredded hem */float hem=-(y+1.55f+.28f*fabsf(sinf(an*6.5f))+.16f*noise(V(an*9,1,1)));cloth=mx(cloth,hem*.6f);
  if(fine)cloth-=.012f*(fbm(p*V(16,5,16),3)-.4f);U(cloth*.55f,CLOTH);
  /* long drowned face */
  float f=ell(p,V(0,1.0f,.19f),V(.235f,.33f,.24f));f=smin(f,ell(p,V(0,.72f-.1f*at,.24f),V(.15f,.2f+.08f*at,.17f)),.1f);
  f=smax(f,-ell(a,V(.1f,1.04f,.44f),V(.088f,.075f+.02f*at,.13f)),.05f);f=smax(f,-ell(p,V(0,.71f-.09f*at,.42f),V(at?.085f:.115f,at?.21f:.014f,.16f)),.04f);
  f=smin(f,cap(p,V(0,1.02f,.415f),V(0,.9f,.45f),.018f,.026f),.05f);f=smax(f,-ell(a,V(.19f,.82f,.36f),V(.09f,.16f,.12f)),.08f);for(int i=0;i<5;i++){float sx=(i-2)*.042f;if(!at)f=smin(f,cap(p,V(sx-.008f,.745f,.405f-.9f*sx*sx),V(sx+.008f,.67f,.405f-.9f*sx*sx),.0065f,.0065f),.004f);}
  if(fine)f+=.006f*(fbm(p*22,3)-.5f)+.004f*sinf(p.x*90+noise(p*20)*5)*ss(.95f,.6f,p.y);U(f*.8f,PALE);
  best=claws(a,wr+V(-.02f,-.02f,.05f),nrm(V(-.15f,-.35f+.8f*at,1)),V(1,0,.15f),.62f,1.1f,&m,best,PALE);
  U(sph(a,V(.1f,1.035f,.34f),.022f),GLOW);
 }else if(K==1){/* spider with a face */
  float bz=noise(p*9)*.03f;float ab=ell(p,V(0,.62f,-.95f),V(.78f,.72f,.85f))-bz;float th=ell(p,V(0,.1f,.0f),V(.5f,.4f,.55f))-bz*.6f;float b=smin(ab,th,.2f);
  if(fine)b-=.03f*powf(noise(p*V(46,46,20)),3);
  for(int i=0;i<4;i++){float s=i;float kx=.95f+.22f*(i==1||i==2),kz=.95f-.62f*s,ky=1.15f+.1f*(i==1)-.06f*s;if(at&&i==0){ky=1.65f;kz=1.05f;kx=.8f;}if(hu)ky-=.35f;
   f3 r=V(.38f,.05f,.3f-.2f*s),k=V(kx,ky,kz*.8f),f=V(kx+.42f+(i==3?.2f:0),-1.35f,kz*1.35f+.1f);if(at&&i==0)f=V(.62f,.75f,2.1f);f3 md=mix3(k,f,.52f)+V(.12f,.05f,0);
   float l=cap(a,r,k,.13f,.085f);l=smin(l,sph(a,k,.115f),.05f);float l2=cap(a,k,md,.085f,.055f);l2=smin(l2,sph(a,md,.07f),.04f);float l3=cap(a,md,f,.055f,.012f);l=smin(l,smin(l2,l3,.03f),.03f);
   if(fine){l-=.028f*powf(noise(a*V(55,55,55)),4);}b=smin(b,l,.07f);}
  U(b*.75f,FLESH);
  /* the mask-like human face */
  f3 q=p-V(0,.16f,.42f);q=rx(q,-.12f);f3 qa=V(fabsf(q.x),q.y,q.z);float f=ell(q,V(0,.05f,0),V(.33f,.42f,.24f));f=smin(f,ell(q,V(0,-.3f,.05f),V(.2f,.17f,.17f)),.12f);
  f=smin(f,cap(q,V(0,.1f,.2f),V(0,-.08f,.28f),.03f,.045f),.07f);f=smax(f,-ell(qa,V(.13f,.1f,.27f),V(.09f,.055f,.1f)),.05f);
  float gy=-.24f+qa.x*qa.x*2.6f;float mo=mx(fabsf(q.y-gy+(at?.05f:0))-(.045f+.1f*at)*ss(.27f,.1f,qa.x),qa.x-.25f);mo=mx(mo,-(q.z-.05f));f=smax(f,-mx(mo,-(q.z-.06f)),.02f);if(fine)f+=.004f*(noise(q*40)-.5f)-.0f;U(f*.75f,PALE);
  U(ell(q,V(0,-.23f,.08f),V(.2f,.13f,.08f)),GUM);
  {float ph=a.x*26;float tx=(ph-floorf(ph)-.5f)/26;float ty=fabsf(q.y-gy)-(.03f+.06f*at);float te=len(V(tx,mx(ty,0),(q.z-.17f+qa.x*qa.x*1.5f)))-.017f;if(qa.x<.21f)U(te*.6f,TOOTH);}
  /* fangs */f3 fa=V(.17f,-.28f,.62f),fb=V(.2f,-.52f-.1f*at,.8f+.1f*at),fc=V(.07f,-.85f,.72f+.15f*at);float fg=smin(cap(a,fa,fb,.085f,.07f),cap(a,fb,fc,.065f,.006f),.03f);U(fg*.9f,CLAW);
  for(int i=0;i<nEye;i++)U(sph(a,eyeC[i],eyeR[i]),EYE);
 }else if(K==2){/* ghoul */
  float br=noise(p*6)*.02f;f3 hp=p-V(0,.95f-.12f*at,.45f+.2f*at);if(hu){hp=rz(hp,.3f);hp=ry(hp,.35f);}else hp=rz(hp,-.13f);f3 h=V(fabsf(hp.x),hp.y,hp.z);
  float jaw=at?.24f:.0f;
  float d=ell(hp,V(0,.2f,-.12f),V(.42f,.44f,.5f));d=smin(d,ell(hp,V(0,-.1f,.12f),V(.32f,.3f,.3f)),.12f);d=smin(d,ell(h,V(.25f,-.02f,.2f),V(.1f,.07f,.12f)),.08f);
  d=smax(d,-ell(h,V(.165f,.08f,.42f),V(.115f,.1f,.17f)),.06f);d=smax(d,-ell(h,V(.05f,-.09f,.44f),V(.03f,.055f,.08f)),.03f);d=smax(d,-ell(h,V(.34f,-.27f,.22f),V(.1f,.2f,.15f)),.1f);
  d=smin(d,cap(h,V(.05f,.2f,.36f),V(.29f,.26f-hu*.05f,.24f),.05f,.04f),.06f);
  float jw=ell(hp,V(0,-.36f-jaw,.12f),V(.27f,.14f,.24f));d=smin(d,jw,.1f);
  float cy=-.27f-jaw*.5f+h.x*h.x*1.6f;float ope=(.085f+jaw*.55f)*ss(.36f,.12f,h.x);float mo=mx(fabsf(hp.y-cy)-ope,h.x-.31f);d=smax(d,-mx(mo,-(hp.z-.02f)),.03f);
  if(fine)d+=.012f*(fbm(hp*14,3)-.5f)+.004f*sinf(hp.y*70+4*noise(hp*9))*ss(.2f,.5f,hp.y);
  /* emaciated body */
  float bd=ell(p,V(0,-.75f,-.1f),V(.62f,.95f,.36f));bd=smin(bd,cap(a,V(0,.2f,-.1f),V(.82f,.2f+.12f*at,-.05f),.16f,.17f),.2f);bd=smin(bd,cap(p,V(0,.1f,.0f),V(0,.7f,.28f),.14f,.13f),.12f);bd=smin(bd,cap(a,V(.08f,.62f,.42f),V(.05f,.08f,.18f),.03f,.03f),.05f);
  bd=smin(bd,cap(a,V(.06f,.12f,.24f),V(.7f,.3f,.1f),.04f,.035f),.06f);
  {float rb=sinf((p.y-a.x*.55f)*24);bd-=.03f*rb*ss(-1.35f,-.95f,p.y)*ss(.05f,-.12f,p.y)*ss(.07f,.2f,a.x);bd=smax(bd,-ell(p,V(0,-1.35f,.3f),V(.32f,.36f,.25f)),.15f);}
  f3 el=V(1.18f,-.55f+.9f*at,.15f),wr=V(.86f-.2f*at,-.5f+1.0f*at,.95f+.15f*at);float ar=smin(cap(a,V(.8f,.18f+.1f*at,-.03f),el,.125f,.085f),cap(a,el,wr,.09f,.065f),.05f);ar=smin(ar,sph(a,el,.11f),.06f);bd=smin(bd,ar,.08f);
  if(fine)bd+=.014f*(fbm(p*9,3)-.5f);d=smin(d,bd-br*0,.06f);U(d*.72f,FLESH);best=claws(a,wr,nrm(V(-.25f,-.15f+.6f*at,1)),V(1,0,.2f),.72f,1.2f,&m,best,FLESH);
  U(ell(hp,V(0,-.27f-jaw*.5f,.03f),V(.25f,.13f+jaw*.4f,.17f)),GUM);
  {float n=17;float ph=hp.x*n;float id=floorf(ph);float tx=(ph-id-.5f)/n;float lz=.335f-hp.x*hp.x*2.f;float L=.05f+.05f*hash(id,3,1)+.04f*(fabsf(id+.5f)>1&&fabsf(id+.5f)<3);float up=cap(V(tx,hp.y-(cy+ope),hp.z-lz),V(0,.03f,0),V(.004f,-L,.02f),.026f,.005f);float lo=cap(V(tx,hp.y-(cy-ope),hp.z-lz+.02f),V(0,-.03f,0),V(0,L*.9f,.015f),.025f,.005f);if(h.x<.3f)U(mn(up,lo)*.6f,TOOTH);}
  U(sph(h,V(.16f,.08f,.27f),.055f),EYE);
 }else if(K==3){/* horror: eyes, tentacles, vertical maw */
  f3 w=p+V(.05f*sinf(p.y*3+1),0,.0f);float d=ell(w,V(0,.0f,-.1f),V(.86f,1.12f,.62f));d=smin(d,sph(a,V(.55f,.55f,-.05f),.42f),.25f);d=smin(d,sph(a,V(.62f,-.45f,.05f),.4f),.25f);
  for(int i=0;i<5;i++){float s=i;float ph=s*1.7f;f3 A=V(.45f+.05f*i,-.7f+.36f*s,.1f),B=V(1.15f+.1f*sinf(ph),-.95f+.6f*s+.15f*at,.3f+.35f*at*(i<3)),C=V(1.35f+.22f*cosf(ph)-(at?.3f:0),-.55f+.55f*s+.35f*sinf(ph*1.3f),.55f+.6f*at*(i<3)),Dd=V(1.02f+.3f*sinf(ph*2),-.35f+.55f*s+.3f*cosf(ph),.75f+.8f*at*(i<3));
   float t=cap(a,A,B,.23f,.15f);t=smin(t,cap(a,B,C,.15f,.09f),.1f);t=smin(t,cap(a,C,Dd,.09f,.02f),.08f);if(fine)t-=.012f*sinf(len(a-A)*42);d=smin(d,t,.14f);}
  for(int i=0;i<nEye;i++){float e=sph(p,eyeC[i],eyeR[i]*1.32f);d=smin(d,e,.1f);}
  float ow=(.1f+.13f*at-.04f*hu)*ss(.62f,.1f,fabsf(p.y+.18f));float mz=.0f;(void)mz;float mo=mx(a.x-ow-.02f*sinf(p.y*17),fabsf(p.y+.18f)-.62f);d=smax(d,-mx(mo,-(p.z-.05f)),.07f);
  for(int i=0;i<nEye;i++){f3 q=p-eyeC[i];float s=len(q);f3 c2=nrm(eyeC[i]-V(0,0,-.4f));float op=hu?.93f:.62f;float cone=dot3(q/(s+1e-6f),c2);d=mx(d,mn((cone-op)*.55f*s,(1.75f*eyeR[i]-s)*.8f));}
  if(fine)d+=.03f*(fbm(p*7,4)-.5f)-.02f*powf(noise(p*11),3);U(d*.62f,FLESH);U(ell(p,V(0,-.18f,.18f),V(.2f+.1f*at,.6f,.2f)),GUM);
  {float n=11;float ph=(p.y+.18f)*n;float id=floorf(ph);float ty=(ph-id-.5f)/n;float yc=(id+.5f)/n;float o2=(.1f+.13f*at-.04f*hu)*ss(.62f,.1f,fabsf(yc));float zf=.5f*sqrtf(mx(0,1-yc*yc*1.1f));float t=cap(V(a.x,ty,p.z-zf+.02f),V(o2+.05f,0,-.02f),V(mx(o2-.1f-.05f*hash(id,2,2),.0f),0,.06f),.036f,.005f);if(fabsf(yc)<.56f)U(t*.6f,TOOTH);}
  for(int i=0;i<nEye;i++)U(sph(p,eyeC[i],eyeR[i]),EYE);
 }else{/* colossus: cracked stone giant */
  f3 q=p;float d=box(q,V(0,1.0f,.1f),V(.42f,.52f,.42f),.16f);f3 qa=a;d=smin(d,box(qa,V(.0f,.62f-.12f*at,.2f),V(.34f,.2f,.38f),.1f),.05f);d=smin(d,box(qa,V(0,1.22f-.03f*at,.42f),V(.4f,.09f,.16f),.05f),.05f);
  d=smin(d,box(q,V(0,1.0f,.52f),V(.08f,.17f,.1f),.04f),.05f);d=smax(d,-box(rz(a-V(.21f,1.06f,.6f),.22f-.15f*hu),V(0,0,0),V(.115f,.055f-.02f*hu,.2f),.02f),.03f);
  d=smax(d,-box(p,V(0,.7f-.07f*at,.6f),V(.25f,.04f+.11f*at,.2f),.02f),.03f);
  float b=box(rz(a-V(.72f,.1f,-.05f),.18f),V(0,0,0),V(.62f,.5f,.46f),.2f);b=smin(b,box(p,V(0,-.75f,-.1f),V(.72f,.9f,.45f),.2f),.12f);d=smin(d,b,.06f);d=smin(d,box(p,V(0,.5f,-.05f),V(.4f,.3f,.35f),.1f),.05f);
  f3 el=V(1.62f,-.62f+.7f*at,.05f),wr=V(1.28f-.3f*at,-1.0f+1.55f*at,.65f+.35f*at);float ar=smin(cap(a,V(1.28f,.15f,-.05f),el,.36f,.28f),cap(a,el,wr,.27f,.3f),.08f);d=smin(d,ar,.06f);
  float fi=box(a-wr,V(0,0,.12f),V(.32f,.27f,.27f),.1f);{f3 k=a-wr;float s=fabsf(fmodf(k.x+2.f,.16f)-.08f);fi=smax(fi,-(mx(.012f-0-s*0,0)+len(V(s-.08f,0,mx(.3f-k.z,0)*.5f))-.02f),.03f);}d=smin(d,fi,.05f);
  /* blocks and cracks */
  if(1){f3 c=p*2.1f+V(.4f*fbm(p*2,2),.5f*fbm(p*2+7,2),0);float f1=9,f2=9;f3 ip=V(floorf(c.x),floorf(c.y),floorf(c.z));for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){f3 o=ip+V(i,j,k);f3 z=o+V(hash(o.x,o.y,o.z),hash(o.x+7,o.y,o.z),hash(o.x,o.y+9,o.z))-c;float dd=dot3(z,z);if(dd<f1){f2=f1;f1=dd;}else if(dd<f2)f2=dd;}float cr=sqrtf(f2)-sqrtf(f1);d+=.075f*ss(.14f,.0f,cr);if(fine)d+=.03f*(fbm(p*8,4)-.5f);
   if(cr<.03f&&noise(p*1.7f+3)>.42f&&fine>1)m=GLOW;}
  int gm=m;m=FLESH;U(d*.6f,STONE);if(gm==GLOW&&m==STONE&&fine>1)m=GLOW;
  U(box(p,V(0,1.05f,.32f),V(.33f,.1f,.12f),.02f),GLOW);if(1)U(box(p,V(0,.68f,.32f),V(.25f,.16f,.1f),.02f),GLOW);
 }
 *mm=m;return best;}
static f3 normal(f3 p,float e){int m;float a=map(p+V(e,-e,-e),&m,1),b=map(p+V(-e,-e,e),&m,1),c=map(p+V(-e,e,-e),&m,1),d=map(p+V(e,e,e),&m,1);return nrm(V(1,-1,-1)*a+V(-1,-1,1)*b+V(-1,1,-1)*c+V(1,1,1)*d);}
static float shadow(f3 o,f3 d,float k){float r=1,t=.05f;for(int i=0;i<36&&t<3.5f;i++){int m;float h=map(o+d*t,&m,0);if(h<.002f)return 0;r=mn(r,k*h/t);t+=cl(h,.03f,.3f);}return r*r*(3-2*r);}
static float ao(f3 p,f3 n){float s=0,w=1;for(int i=1;i<=5;i++){float h=.07f*i*i*.5f;int m;s+=(h-map(p+n*h,&m,0))*w;w*=.6f;}return cl(1-1.1f*s,0,1);}
static float gg(f3 n,f3 rd,f3 l,float rough,float sp){f3 h=nrm(l-rd);float x=cl(dot3(n,h),0,1),a2=rough*rough;a2*=a2;float dd=x*x*(a2-1)+1;float fr=sp+(1-sp)*powf(1-cl(-dot3(rd,n),0,1),5)*.6f;return a2/(PI*dd*dd)*fr*.25f*cl(dot3(n,l),0,1);}
static f3 shade(f3 p,f3 rd,int m){int mg;map(p,&mg,2);if(K==4&&m==STONE&&mg==GLOW)m=GLOW;
 static const f3 baseC[5]={{.035f,.045f,.045f},{.05f,.028f,.02f},{.17f,.16f,.125f},{.1f,.028f,.032f},{.085f,.09f,.088f}};
 f3 n=normal(p,.006f);f3 Kd=nrm(V(-.45f,.85f,.5f)),R1=nrm(V(.95f,.25f,-.35f)),R2=nrm(V(-.95f,.1f,-.45f));f3 al=baseC[K];float ro=.38f,sp=.05f;f3 em=V(0,0,0);
 float nz=fbm(p*6,4);
 switch(m){case FLESH:al*=.55f+.95f*nz;if(K==3)al=mix3(al,V(.05f,.02f,.045f),ss(.3f,.7f,noise(p*3)));if(K==2){float vn=fabsf(fbm(p*8+3,3)-.45f);al=mix3(al,V(.06f,.02f,.03f),ss(.03f,.0f,vn)*.7f);al*=mixf(1,.45f,ss(.25f,.0f,len((V(fabsf(p.x),p.y,p.z)-V(.16f,1.03f,.8f)))));}ro=K==1?.33f:.3f;sp=.06f;break;
  case CLOTH:al=V(.018f,.024f,.026f)*(.5f+nz*1.1f);ro=.75f;break;case PALE:al=V(.3f,.33f,.29f)*(.25f+1.f*fbm(p*10,4));if(K==1){al=V(.47f,.39f,.31f)*(.4f+.8f*fbm(p*9,4));}ro=.36f;break;
  case TOOTH:al=V(.52f,.44f,.27f)*(.45f+.7f*noise(p*30));ro=.25f;break;case CLAW:al=V(.05f,.042f,.035f);ro=.18f;sp=.07f;break;case GUM:al=V(.12f,.008f,.012f);ro=.12f;sp=.07f;break;
  case STONE:al*=.5f+1.1f*nz;ro=.85f;break;
  case GLOW:return K==4?V(1.9f,.42f,.05f)*(.25f+1.3f*noise(p*5)):V(1.7f,2.3f,1.9f);
  case EYE:{f3 a=V(fabsf(p.x),p.y,p.z);f3 c=V(0,0,0);float bd=9,er=1;if(K==2){f3 hp=p-V(0,.95f-.12f*(pose==1),.45f+.2f*(pose==1));if(pose==2){hp=rz(hp,.3f);hp=ry(hp,.35f);}else hp=rz(hp,-.13f);c=V(copysignf(.16f,hp.x),.08f,.27f);f3 v=nrm(hp-c);float an=acosf(cl(v.z,-1,1));al=an<.2f?V(0,0,0):an<.55f?V(1.1f,.8f,.1f):V(.5f,.46f,.36f);if(an>=.2f&&an<.55f)em=V(.9f,.55f,.05f);ro=.08f;break;}
   f3 pp=K==1?a:p;for(int i=0;i<nEye;i++){float s=len(pp-eyeC[i]);if(s<bd){bd=s;c=eyeC[i];er=eyeR[i];}}
   if(K==1){al=V(.02f,.0f,.0f);em=V(.35f,.01f,.0f)*ss(.0f,1.f,dot3(n,V(0,0,1)));ro=.05f;sp=.12f;break;}
   f3 v=(pp-c)/er;f3 lk=nrm(nrm(c-V(0,0,-.4f))*.5f+V(0,-.05f,1));float an=acosf(cl(dot3(nrm(v),lk),-1,1));float vn=fabsf(noise(v*9)-.5f);al=mix3(V(.62f,.54f,.4f),V(.4f,.03f,.02f),ss(.09f,.0f,vn)*ss(.5f,.95f,an));if(an<.62f)al=V(.42f,.22f,.03f)*(.5f+noise(V(atan2f(v.x,v.y)*7,an*9,1)));if(an<.62f&&an>.54f)al=V(.03f,.02f,.01f);if(fabsf(v.x-lk.x)*2.6f+fabsf(v.y-lk.y)*.75f<.24f)al=V(0,0,0);ro=.05f;sp=.06f;break;}}
 float o=ao(p,n),s1=shadow(p+n*.02f,Kd,7),s2=shadow(p+n*.02f,R1,7),s3=shadow(p+n*.02f,R2,7);
 f3 kc=V(2.7f,2.75f,2.6f),r1=V(1.3f,2.5f,2.3f)*1.5f,r2=V(2.6f,1.2f,.8f)*1.1f;f3 col=em;
 col+=al*kc*cl(dot3(n,Kd),0,1)*s1+al*r1*cl(dot3(n,R1),0,1)*s2+al*r2*cl(dot3(n,R2),0,1)*s3+al*V(.42f,.5f,.5f)*o*(.6f+.4f*n.y);
 col+=(kc*gg(n,rd,Kd,ro,sp)*s1+r1*gg(n,rd,R1,ro,sp)*s2+r2*gg(n,rd,R2,ro,sp)*s3)*(m==CLOTH||m==STONE?.7f:1.25f);
 f3 r=rd-n*2*dot3(rd,n);float fz=powf(1-cl(-dot3(rd,n),0,1),3);col+=V(.25f,.34f,.33f)*ss(-.1f,.9f,r.y)*(.04f+.5f*fz)*o*(ro<.5f?1:.25f);
 return col;}
int main(int c,char**v){int W=atoi(v[2]),H=atoi(v[3]),S=atoi(v[4]);K=atoi(v[5]);pose=atoi(v[6]);
 if(K==1){float e[][4]={{.075f,.58f,.5f,.06f},{.19f,.56f,.42f,.05f},{.1f,.7f,.38f,.045f},{.27f,.65f,.3f,.035f},{.33f,.5f,.3f,.03f}};nEye=5;for(int i=0;i<5;i++){eyeC[i]=V(e[i][0],e[i][1]-.03f,e[i][2]+.03f);eyeR[i]=e[i][3];}}
 if(K==3){float e[][4]={{-.32f,.62f,.5f,.2f},{.36f,.5f,.52f,.15f},{.05f,.85f,.42f,.12f},{-.55f,.2f,.5f,.11f},{.55f,.1f,.52f,.17f},{-.5f,-.3f,.52f,.15f},{.48f,-.42f,.5f,.1f},{-.72f,.62f,.28f,.09f},{.72f,.75f,.22f,.1f},{-.34f,-.78f,.42f,.09f},{.3f,-.85f,.4f,.12f},{-.12f,1.12f,.2f,.08f}};nEye=12;for(int i=0;i<12;i++){eyeC[i]=V(e[i][0],e[i][1],e[i][2]);eyeR[i]=e[i][3];}}
 float*px=calloc(W*H*4,4);float fy[5]={.02f,-.0f,.5f,-.0f,.32f},zm[5]={5.f,4.6f,6.1f,4.35f,4.5f};f3 ro=V(0,fy[K]-.5f,8.5f),ta=V(0,fy[K]-.05f,0);if(K==1)ro=V(0,1.3f,8.4f);
 f3 f=nrm(ta-ro),r=nrm(cross3(f,V(0,1,0))),u=cross3(r,f);float asp=(float)W/H;
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){f3 acc=V(0,0,0);float al=0;for(int s=0;s<S*S;s++){float X=((x+(s%S+.5f)/S)/W*2-1)*asp,Y=1-(y+(s/S+.5f)/S)/H*2;f3 rd=nrm(f*zm[K]+r*X+u*Y);float t=5;int m=0,hit=0;for(int i=0;i<190;i++){float d=map(ro+rd*t,&m,1);if(d<.0014f){hit=1;break;}t+=d*.75f;if(t>12.5f)break;}if(hit){f3 q=aces(shade(ro+rd*t,rd,m)*.85f);acc+=q;al+=1;}}float n=S*S;if(K!=1&&K!=3)n/=ss(1.f,.8f,(float)y/H)+1e-4f;px[(y*W+x)*4]=acc.x/n;px[(y*W+x)*4+1]=acc.y/n;px[(y*W+x)*4+2]=acc.z/n;px[(y*W+x)*4+3]=al/n;}
 pam(v[1],px,W,H);return 0;}
