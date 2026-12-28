#include "art.h"
/* usage: people out.pam W H spp pose id-params... : see build.sh. Generic illustrated busts, not likeness copies of photographs. */
typedef struct{const char*id;unsigned skin,hair;int hs;/*0 swept 1 receding 3 wild 4 bun 5 waves 6 side part*/int beard;/*0 none 1 moustache 2 full 3 short full 4 goatee*/unsigned bc;int fem;
 unsigned suit,shirt;int tie;/*0 none 1 tie 2 bow*/unsigned tc;int gl;/*1 thick round 2 thin wire 3 heavy square 4 browline 5 pince-nez*/unsigned gc;int barong;
 float age,wide,nose,jaw,brow,len,eye;int pat;/*0 plain 1 tweed 2 herringbone 3 pinstripe*/int vest;unsigned vc;int acc;/*1 watch chain 2 pearls 4 brooch 8 pocket square 16 beret 32 knit*/}P;
enum{CH=1,PE=2,BR=4,PS=8,BE=16,KN=32};
static P L[]={
{"freud",0xd6a585,0xa9a59e,1,3,0xc9c5bd,0,0x4b4238,0xe6e0d3,1,0x23201f,1,0x1c1714,0,.78,.05,.35,.1,.6,.15,0,1,1,0x4b4238,CH},
{"anna",0xe0b396,0x4a3b31,4,0,0,1,0x5b6a60,0xe4dccb,0,0,0,0,0,.35,-.2,.25,-.3,.1,.35,.2,1,0,0,PE},
{"rogers",0xdcab8b,0xb9b4ab,1,0,0,0,0x59543f,0xe3e6e4,1,0x3c4f49,4,0x3a2f26,0,.7,.35,.45,.1,-.1,-.05,.1,2,0,0,0},
{"may",0xd8a788,0xd3cfc8,6,0,0,0,0x3f4b52,0xe6e4dc,1,0x6a3a34,0,0,0,.68,-.35,.45,.25,.5,.6,.1,2,0,0,PS},
{"jung",0xd8a383,0xe2dfd8,1,1,0xdeDBD3,0,0x55503f,0xe9e8e2,1,0x3b2c26,2,0x9a8458,0,.75,.55,.45,.55,.4,.1,-.05,1,1,0x55503f,CH},
{"adler",0xd7a381,0x332822,6,1,0x2d231e,0,0x3a3c42,0xe9e8e2,2,0x23252b,5,0x8f7c50,0,.45,.6,.2,-.1,.2,-.35,.05,3,1,0x3a3c42,CH},
{"maslow",0xcf9a77,0x5c544c,6,1,0x4f4740,0,0x5a4a38,0xdfe3e4,1,0x3d4c57,0,0,0,.5,.1,.65,.35,.55,.1,.1,2,0,0,0},
{"skinner",0xdfae8e,0xaaa69f,6,0,0,0,0x46505c,0xeceeee,1,0x54342f,3,0x2a231f,0,.6,-.25,.55,.1,.1,.5,0,0,0,0,PS},
{"piaget",0xdcac8c,0xeae7e1,3,0,0,0,0x5d5546,0xe2dccc,2,0x3c4a3f,1,0x4a3a2a,0,.8,.45,.45,-.1,.2,-.15,0,1,1,0x7a6242,BE},
{"erikson",0xdaa888,0xefece6,3,1,0xeae7e0,0,0x6a5743,0xd9e0e4,1,0x46323a,0,0,0,.72,.3,.4,.3,.35,.1,.1,2,0,0,0},
{"bandura",0xd8a483,0x9c968e,1,0,0,0,0x2c3644,0xeef0f0,1,0x5a4632,0,0,0,.58,.35,.45,.5,.35,.0,.05,3,0,0,PS},
{"beck",0xdfb091,0xf1eee8,0,0,0,0,0x414a50,0xe8edf0,2,0x9a2a2c,4,0x33291f,0,.78,-.05,.35,-.15,.0,.2,.1,0,0,0,PS},
{"enriquez",0xad7b56,0x17130f,6,0,0,0,0xe4dcc6,0xf2ecdc,0,0,3,0x1f1a17,1,.25,.4,.15,.1,.2,-.2,.05,0,0,0,0},
{"horney",0xdfb294,0xa19a91,5,0,0,1,0x2f4448,0xe2e0d6,0,0,0,0,0,.6,.25,.3,.15,.15,-.05,.1,0,0,0,BR|PE},
{"james",0xd5a07e,0x6f675f,1,2,0x7a7067,0,0x4a453d,0xe8e4da,2,0x4a2f2c,0,0,0,.6,-.15,.55,.1,.7,.25,.05,2,1,0x6b5f48,CH},
{"allport",0xdcab8b,0x6b6259,1,0,0,0,0x4a4e52,0xeceeec,1,0x2f4356,1,0x2a2420,0,.55,.3,.35,.35,.2,.05,0,3,0,0,0},
{"pavlov",0xdaa888,0xe8e5df,1,2,0xece9e3,0,0x35373a,0xe9e7e0,1,0x26282c,0,0,0,.82,.05,.45,0,.8,.2,-.05,0,1,0x35373a,CH},
{"vygotsky",0xd4a17e,0x1f1814,6,0,0,0,0x4c4f49,0xe4e2d8,1,0x2c2f36,0,0,0,.15,-.2,.3,.1,.45,.15,.2,1,0,0,0},
{"binet",0xd7a585,0x43382f,0,4,0x4b3f35,0,0x2d2b2c,0xe9e6dc,2,0x1f2026,5,0x8a7a58,0,.45,-.05,.3,.0,.35,.2,.1,0,1,0x2d2b2c,CH},
{"wundt",0xdba989,0xd0ccc4,1,2,0xd6d2ca,0,0x26262a,0xeceae4,2,0x17171a,2,0x4a4034,0,.88,.15,.4,.1,.4,.1,-.1,0,1,0x26262a,CH},
{"watson",0xdcab8a,0x463b32,6,0,0,0,0x3f4650,0xf0f0ec,1,0x4e2a2c,0,0,0,.32,.05,.3,.75,.4,.2,.1,3,1,0x3f4650,PS},
{"ellis",0xdaa786,0x8b867f,0,0,0,0,0x3d4a42,0xe8e8e2,1,0x6a552e,3,0x1c1815,0,.7,-.55,.7,.0,.3,.7,-.05,0,0,0,0},
{"ainsworth",0xe0b294,0x85725f,5,0,0,1,0x6c4048,0xeae2da,0,0,4,0x5a4636,0,.52,.2,.25,.05,.1,.1,.1,1,0,0,PE},
{"frankl",0xd8a686,0xc9c5be,0,0,0,0,0x33353a,0xecedec,1,0x37424f,3,0x1f1b18,0,.72,.2,.45,.1,.5,.1,.05,3,0,0,PS},
{"kohlberg",0xd8a382,0x4a3e34,3,3,0x54473b,0,0x6a5a42,0xb9c3c9,0,0,1,0x3a2c20,0,.42,.3,.5,.15,.4,.1,0,1,0,0,0},
};
static P g;static int pose;/*0 idle 1 blink 2 smile 3 hurt 4 casting*/
enum{SKIN,HAIR,BEARD,EYE,LIP,SUIT,SHIRT,TIE,FRAME,BROW,LENS,BTN,VEST,GOLD,PEARL,FELT};
static float strands(f3 p,float s);
static float skullD(f3 p){float w=1+g.wide*.15f;f3 q=p;q.x/=w;
 float d=ell(q,V(0,.27f,-.12f),V(.7f,.76f,.84f));
 d=smin(d,ell(q,V(0,-.16f,.13f),V(.555f,.74f,.6f)),.18f);
 d=smin(d,ell(q,V(0,-.58f,.22f),V(.4f+g.jaw*.17f-(g.fem?.09f:0),.29f,.38f)),.22f);
 return d*.95f;}
static float headD(f3 p,int fine,int*m){
 f3 a=V(fabsf(p.x),p.y,p.z);float ag=g.fem?g.age*.55f:g.age,sm=pose==2?1:0,hu=pose==3?1:pose==4?.55f:0;
 float d=skullD(p);
 /* cheekbones, chin, jaw corner */
 d=smin(d,ell(a,V(.35f,-.13f+.03f*sm,.44f),V(.18f,.13f,.17f)),.16f);
 d=smin(d,ell(p,V(0,-.8f,.47f),V(.16f+.04f*g.jaw,.12f,.13f)),.18f);
 if(!g.fem)d=smin(d,sph(a,V(.4f,-.55f,.05f),.1f+.05f*g.jaw),.22f);
 /* hollow under the cheekbone */
 if(!g.fem)d=smax(d,-ell(a,V(.56f,-.42f,.5f),V(.13f,.2f,.13f)),.22f);else d=smin(d,ell(a,V(.3f,-.36f,.38f),V(.2f,.24f,.2f)),.2f);
 /* eye sockets */
 d=smax(d,-ell(a,V(.255f,.045f,.83f),V(.17f,.115f,.17f)),.13f);
 /* brow ridge */
 float br=.045f+.03f*g.brow-(g.fem?.02f:0);
 d=smin(d,cap(a,V(.1f,.165f-hu*.04f,.7f),V(.38f,.2f+hu*.02f,.58f),br,br*.8f),.11f);
 /* nose */
 float nl=g.nose*.13f-(g.fem?.06f:0);
 float n=cap(p,V(0,.13f,.665f),V(0,-.16f,.83f+nl),.05f,.066f);
 n=smin(n,sph(p,V(0,-.2f,.825f+nl),.083f),.05f);
 n=smin(n,ell(a,V(.082f,-.225f,.755f+nl*.5f),V(.056f,.05f,.075f)),.045f);
 n=smax(n,-ell(a,V(.045f,-.275f,.79f+nl),V(.025f,.03f,.04f)),.02f);
 d=smin(d,n,.075f);
 /* muzzle and lips */
 d=smin(d,ell(p,V(0,-.44f,.55f),V(.24f,.17f,.17f)),.12f);
 float cy=-.455f+a.x*a.x*(1.3f*sm-.12f-.9f*(pose==3)),wd=.2f+.035f*sm;
 float cz=.71f-a.x*a.x*1.5f;
 f3 up=V(a.x*.12f,p.y-(cy+.03f)+a.x*.05f,p.z-cz),lo=V(a.x*.14f,p.y-(cy-.04f),p.z-cz+.004f);
 float lip=smin(len(up)-(.038f-.09f*a.x),len(lo)-(.046f-.14f*a.x),.012f);lip=mx(lip,a.x-wd);
 float ld=smin(d,lip*.7f,.035f);
 /* mouth line */
 float ml=len(V(mx(a.x-wd,0),p.y-cy,mx(fabsf(p.z-cz-.02f)-.05f,0)))-.007f;
 ld=smax(ld,-ml,.022f);int mat=SKIN;
 if(lip<.016f&&a.x<wd*.96f)mat=LIP;
 d=ld;
 /* folds */
 float nf=cap(a,V(.12f,-.23f,.77f),V(.25f+.02f*sm,-.46f+.04f*sm,.63f),.006f,.01f);
 d=smax(d,-nf,.05f+.03f*ag+.03f*sm);
 if(ag>.3f){float bag=cap(a,V(.16f,-.07f,.735f),V(.34f,-.05f,.64f),.004f,.004f);d=smax(d,-bag,.035f*ag+.01f);
  if(p.y>.25f&&p.z>.2f)d+=.006f*ag*sinf(p.y*62+3*noise(p*4))*ss(.27f,.36f,p.y)*ss(.68f,.56f,p.y)*ss(.45f,.2f,a.x);
  d=smax(d,-cap(a,V(.03f,.13f,.8f),V(.045f,.24f,.77f),.004f,.004f),.03f*ag+.008f);
  if(a.x>.4f)d+=.004f*ag*sinf(atan2f(p.y-.04f,a.x-.3f)*14)*ss(.62f,.5f,a.x)*ss(.4f,.46f,a.x)*ss(.2f,.05f,fabsf(p.y-.04f));}
 /* ears */
 f3 e=ry(a-V(.715f*(1+g.wide*.15f),-.03f,-.08f),-.45f);
 float er=ell(e,V(0,0,0),V(.055f,.185f,.115f));er=smax(er,-ell(e,V(.05f,.02f,.01f),V(.045f,.125f,.07f)),.03f);
 er=smin(er,ell(e,V(.02f,-.14f,.02f),V(.035f,.05f,.045f)),.03f);
 d=smin(d,er,.03f);
 /* neck */
 float nk=cap(p,V(0,-.62f,-.12f),V(0,-1.5f,-.22f),g.fem?.29f:.36f,g.fem?.33f:.42f);
 nk=smin(nk,cap(a,V(.3f,-.6f,-.1f),V(.06f,-1.35f,.13f),.05f,.05f),.1f);
 d=smin(d,nk,.12f);
 if(fine)d+=.0016f*(noise(p*38)-.5f)+.0014f*(noise(p*90)-.5f);
 *m=mat;return d;}
static float hairT(f3 p){/* scalp hair thickness mask */
 float ax=fabsf(p.x),t=0;float back=ss(.25f,-.15f,p.z);
 float top; /* front hairline height as function of |x| */
 switch(g.hs){
 case 6:{top=.61f-.1f*ss(.1f,.5f,ax);float pt=p.x-.3f;t=.11f+.08f*ss(.45f,.95f,p.y)*ss(.1f,-.35f,pt)-.075f*ss(.05f,.0f,fabsf(pt))*ss(.5f,.6f,p.y)+.012f*sinf(p.x*14+p.z*5);break;}
 case 0:top=.63f-.12f*ss(.1f,.5f,ax);t=.1f+.07f*ss(.5f,.95f,p.y);break;
 case 1:top=.8f+.12f*ss(.05f,.4f,ax)*ss(-.2f,.4f,p.z);t=.07f+.02f*back;break;
 case 2:top=2;t=.09f;break;
 case 3:top=.68f;t=.17f+.1f*fbm(p*3,2);break;
 case 4:top=.6f-.2f*ss(.0f,.5f,ax);t=.1f+.02f*sinf(p.z*8+p.y*4);break;
 default:top=.6f-.2f*ss(.1f,.5f,ax);t=.12f+.05f*sinf(p.y*9+p.z*3+p.x*2)*.6f;}
 float temple=g.hs==4||g.hs==5?.46f:.53f;
 float hv=p.y+(p.z<.2f?(.2f-p.z)*.9f:0)+.09f*(noise(V(p.x*9,3,1))-.5f)+.05f*(noise(V(p.x*28,3,1))-.5f);float m=.3f*ss(top-.03f,top+.09f,hv+.05f*(strands(p,1)-.5f))+.7f*ss(top,top+(g.hs==1?.34f:.24f),hv);
 if(g.hs==1){m*=mixf(.45f,1,back);}
 if(g.hs==2)m=0;
 /* sides and back */
 float zlim=.34f-.25f*ss(-.05f,-.3f,p.y);if(g.fem)zlim=.4f-.62f*ss(.12f,-.32f,p.y);
 float sb=ss(zlim,zlim-(g.fem?.3f:.2f),p.z)*ss(temple-.06f,temple+.03f,ax+(p.z<0?-p.z*.9f:0));
 float ylow=(g.fem?(g.hs==5?-.72f:-.4f):-.28f)-(p.z<-.2f?.25f:0);
 sb*=ss(ylow-.05f,ylow+.08f,p.y);
 if(g.hs==2)sb*=ss(.5f,.3f,p.y);
 /* keep the ear clear */
 if(!g.fem){float er=len((p-V(p.x,-.04f,-.07f))/V(1,.24f,.17f));sb*=ss(.85f,1.25f,er);}
 if(g.acc&BE){m*=.25f;t*=mixf(1,.35f,ss(.3f,.55f,p.y));}return t*mx(m,sb);}
static float beardT(f3 p){if(g.beard<2)return 0;float ax=fabsf(p.x),jit=.05f*(noise(V(p.x*11,p.y*3,p.z*9))-.5f);
 float line=-.35f+.5f*ss(.32f,.66f,ax)+jit;/* rises to the sideburn */
 float m=ss(line+.06f,line-.16f,p.y)*ss(-.1f,.2f,p.z+(p.y<-.7f?.3f:0));
 if(g.beard==4)m*=ss(.27f,.13f,ax+jit)*ss(-.44f,-.56f,p.y);
 /* the lower lip stays visible */
 m*=ss(.75f,1.3f,len(V(p.x/.15f,(p.y+.485f)/.052f,0)));
 float t=g.beard==2?.2f:g.beard==3?.1f:.13f;
 t*=mixf(.42f,1.2f,ss(-.35f,-.8f,p.y));if(g.beard==2)t+=.12f*ss(-.6f,-.95f,p.y)*ss(.4f,.1f,ax);
 return t*m*ss(-1.1f,-.88f,p.y+jit*2);}
static float strands(f3 p,float s){float a=atan2f(p.x+.05f*sinf(p.y*5+p.z*4),p.y+.2f);return noise(V(a*22*s,p.z*3,p.y*2.5f))*.4f+noise(V(a*52*s,p.z*5,p.y*4))*.35f+noise(V(a*120*s,p.z*7,p.y*6))*.25f;}
static float bstr(f3 p){float wv=sinf(p.y*7+p.x*9)*.045f+sinf(p.y*15)*.012f;return noise(V((p.x+wv)*17,p.y*3.5f,p.z*13))*.38f+noise(V((p.x+wv)*48,p.y*6,p.z*34))*.36f+noise(V((p.x+wv)*110,p.y*11,p.z*80))*.26f;}
static float torso(f3 p){f3 a=V(fabsf(p.x),p.y,p.z);float d=ell(p,V(0,-2.5f,-.22f),V(g.fem?1.2f:1.32f,1.02f,.62f));
 float sw=g.fem?.98f:1.13f;d=smin(d,cap(a,V(.28f,-1.46f,-.27f),V(sw,-1.80f,-.24f),.17f,.25f),.24f);
 d=smin(d,ell(a,V(.45f,-2.2f,.1f),V(.5f,.5f,.36f)),.25f);
 if(!(pose==4&&p.x<0)){float ar=cap(a,V(sw+.07f,-1.9f,-.24f),V(sw+.25f,-3.3f,-.1f),.27f,.27f);d=smin(d,ar,.045f);}return d;}
static f3 headPose(f3 p){/* rotate head around the neck */
 float yw=pose==2?.1f:pose==3?-.3f:pose==4?-.12f:0,pt=pose==3?.18f:pose==2?-.03f:pose==4?.1f:0,rl=pose==2?-.09f:pose==3?.14f:.0f;
 float k=ss(-1.25f,-.75f,p.y);f3 c=V(0,-.9f,-.15f);f3 q=p-c;q=ry(q,-yw*k);q=rx(q,pt*k);q=rz(q,rl*k);return q+c;}
static float map(f3 w,int*mat,int fine){
 float best;int m;f3 p=headPose(w);if(p.y<.1f)p.y=.1f+(p.y-.1f)/(1+g.len*.085f*ss(-1.5f,-.9f,p.y));
 float bnd=len(w-V(0,-1.2f,0));if(bnd>3.6f){*mat=SKIN;return bnd-3.4f;}
 int low=w.y<-1.95f;if(low){best=-1.8f-w.y;m=SKIN;}else{
 best=headD(p,fine,&m);f3 a=V(fabsf(p.x),p.y,p.z);
 float sk=skullD(p);
 float ht=hairT(p);if(ht>.004f){float h=sk-ht-(strands(p,1)-.5f)*(g.hs==3?.1f:g.fem?.05f:.05f)*ss(0,.06f,ht);h=h*.7f;if(h<best){best=h;m=HAIR;}else best=mn(best,h);}
 if(g.hs==4){float b=ell(p,V(0,.3f,-1.0f),V(.32f,.3f,.24f))+.02f*(strands(p,2)-.5f);if(b*.8f<best){best=b*.8f;m=HAIR;}}
 float bt=beardT(p);if(bt>.004f){int mm;float h=mn(sk,ell(p,V(0,-.72f,.42f),V(.26f,.2f,.2f)))-.03f*ss(0,.06f,bt)-bt-(bstr(p)-.5f)*.075f*ss(0,.09f,bt);h*=.6f;(void)mm;if(h<best){best=h;m=BEARD;}}
 if(g.beard){/* moustache */float full=g.beard==2?1:0;float h=smin(cap(a,V(.035f,-.33f,.765f),V(.2f,-.4f,.66f),.05f+.012f*full,.04f+.01f*full),cap(a,V(.2f,-.4f,.66f),V(.3f,-.47f-.05f*full,.54f),.036f,.014f+.02f*full),.03f)-(bstr(V(p.x*.7f+p.y*.5f*(p.x>0?1:-1),p.y,p.z))-.5f)*.034f;h*=.7f;if(h<best){best=h;m=BEARD;}}
 if(g.acc&BE){f3 q=rz(p-V(-.05f,.82f,-.16f),.2f);float h=ell(q,V(0,0,0),V(1.04f,.27f,1.04f));h=smax(h,-q.y-.09f,.08f);h=mn(h,cap(q,V(0,.2f,0),V(.02f,.31f,0),.03f,.02f));h=mn(h,len(V(mx(fabsf(len(V(q.x,0,q.z))-.79f)-.012f,0),mx(fabsf(q.y+.12f)-.05f,0),0))-.018f);h=(h+.006f*noise(p*30))*.85f;if(h<best){best=h;m=FELT;}}
 /* brows */
 float hu=pose==3?1:pose==4?(g.fem?.35f:.9f):0,sm=pose==2?1:0;if(g.fem&&pose!=3)sm=mx(sm,.45f);{float bw=(g.fem?.0125f:.017f+.012f*g.brow);float h=cap(a,V(.1f,.185f-hu*.05f+sm*.02f,.765f),V(.24f,.235f-hu*.01f+sm*.03f,.735f),bw,bw);h=mn(h,cap(a,V(.24f,.235f-hu*.01f+sm*.03f,.735f),V(.385f,.195f+hu*.02f+sm*.02f,.615f),bw,bw*.5f));h-=(noise(V((p.x*(p.x>0?1:-1)*.8f-p.y*1.2f)*90,p.y*18,2))-.5f)*(g.fem?.009f:.02f)*(1+g.brow);h*=.7f;if(h<best){best=h;m=BROW;}}
 /* eyes with lids */
 {f3 ec=V(.255f,.04f,.585f);float es=1+.35f*g.eye+.1f;float s=(len((a-ec)/V(es,es,1)));float ey=s-.142f;if(ey<best){best=ey;m=EYE;}
  float op=pose==1?-.35f:pose==3?.02f:pose==2?.4f:(g.fem?.6f:.5f),lw=pose==1?.42f:pose==3?.06f:pose==2?.2f:.26f;
  op-=.07f*g.age;if(pose==4)op-=.08f;f3 q=a-ec;float tilt=(a.x-ec.x)*-.12f;float almond=(a.x-ec.x)*(a.x-ec.x)*3.2f;
  float upv=q.y-tilt-op*mx(q.z,0)+almond,lov=-(q.y-tilt)-lw*mx(q.z,0)+almond*.8f;
  float lid=mn(mx(s-.163f,-upv*.8f),mx(s-.159f,-lov*.8f));lid=mx(lid,-(q.z-.02f));
  float r=smin(best,lid,.026f);if(lid<best){m=SKIN;}best=mn(best,r);}
 /* glasses */
 if(g.gl){float R=g.gl==2||g.gl==5?.165f:.18f,th=g.gl==1?.013f:g.gl==3?.019f:g.gl==4?.009f:.0075f;f3 q=a-V(.262f,.03f,.0f);q.z=p.z-(.825f-a.x*a.x*.35f);float rr;
  if(g.gl>=3&&g.gl<5){float hx=.185f,hy=.135f,rd=.075f;float qx=mx(fabsf(q.x)-hx+rd,0),qy=mx(fabsf(q.y)-hy+rd,0);rr=sqrtf(qx*qx+qy*qy)+mn(mx(fabsf(q.x)-hx+rd,fabsf(q.y)-hy+rd),0)-rd;if(g.gl==4&&q.y>.02f)th=.021f;}
  else rr=sqrtf(q.x*q.x/(1.1f*1.1f)+q.y*q.y/(.94f*.94f))-R;
  float rim=sqrtf(rr*rr+q.z*q.z)-th;
  rim=mn(rim,cap(a,V(0,.085f,.845f),V(.09f,.06f,.82f),th*.8f,th*.8f));
  if(g.gl!=5)rim=mn(rim,cap(a,V(.45f,.07f,.755f),V(.74f*(1+g.wide*.15f),.05f,-.05f),th*.85f,th*.85f));
  if(rim<best){best=rim;m=FRAME;}}
 }if(w.y>-.72f&&(pose!=4||w.x>-.25f)){float up=w.y+.95f;if(up<best)best=up;}else
 /* clothes hang from the shoulders and do not turn with the head */
 {f3 c=w;c.y-=.14f;f3 b=V(fabsf(c.x),c.y,c.z);float t=torso(c);float yv=g.vest?-2.3f:-2.5f,vx=mx((c.y-yv)*.40f,-.4f),r=len(V(c.x,0,c.z+.17f)),th=atan2f(b.x,c.z+.17f);
  /* cloth: long soft folds from the button and at the arm */
  float wr=.022f*(fbm(V(c.x*1.6f,c.y*2.4f,c.z*1.6f),2)-.45f)*ss(.35f,.8f,b.x)+.012f*sinf((c.y*1.2f+b.x*1.9f)*9)*ss(.95f,1.25f,b.x)*ss(-1.9f,-2.3f,c.y);
#define PUT(D,M) {float q_=(D);if(q_<best){best=q_;m=M;}}
  float shirt=smax(t-.03f,(g.fem?.47f:.36f)-r,.04f);PUT(shirt,SHIRT)
  float tb=t;if(!g.fem){float fl=mx(cap(c,V(0,-1.24f,-.17f),V(0,-1.75f,-.1f),.432f,.56f),c.y+(g.barong?1.22f:1.3f));PUT(fl,g.barong?SUIT:SHIRT)tb=smin(t,fl+.03f,.05f);}
  if(g.fem){/* blouse with a round neckline */float hy=-1.42f-.12f*cosf(th);PUT(smax(cap(c,V(0,-1.24f,-.17f),V(0,-1.8f,-.1f),.395f,.6f),c.y-hy,.02f),SHIRT)PUT((len(V(r-(.395f+(-1.24f-hy)*.366f),c.y-hy,0))-.02f)*.8f,SHIRT)}
  else{/* shirt collar: a stand and two folded points */
   float R=.45f+(-1.2f-c.y)*.4f,bot=-1.35f-.17f*ss(1.05f,.3f,th),front=(g.tie?.05f:.2f)+(-1.2f-c.y)*(g.tie?1.05f:1.7f);
   float lf=mx(fabsf(r-R)-.017f,mx(mx(c.y+1.2f,(bot-c.y)*.85f),(front-th)*r*.75f))*.75f-.004f;
   float st=mx(fabsf(r-.445f)-.014f,mx(fabsf(c.y+1.28f)-.1f,(front*.6f-th)*r))*.8f;
   if(g.barong)lf=mx(fabsf(r-.45f)-.02f,mx(fabsf(c.y+1.27f)-.1f,(.06f+(c.y+1.17f>-.0f?0:0)+mx(c.y+1.27f,0)*1.2f-th)*r))*.75f-.004f;
   PUT(mn(lf,st),g.barong?SUIT:SHIRT)}
  if(g.barong){PUT(smax(t-.055f-wr,.44f-r,.03f)*.95f,SUIT) for(int k=0;k<4;k++){float yb=-1.52f-.32f*k;f3 bp=V(0,yb,0);f3 q=c-bp;if(fabsf(q.y)<.1f&&fabsf(q.x)<.1f&&c.z>0)PUT(mx(len(V(q.x,q.y,0))-.03f,t-.075f)*.8f,PEARL)}}
  else{
   if(g.tie==1){float kw=.055f+.33f*mx(c.y+1.45f,-.02f);float kn=smax(ell(c,V(0,-1.39f,.33f),V(.115f,.12f,.07f)),(b.x-kw)*.9f,.02f);
    float bw=.055f+.075f*ss(-1.45f,-2.5f,c.y);float bl=smax(tb-.075f+.05f*(b.x/bw)*(b.x/bw),mx(b.x-bw,c.y+1.44f),.015f);bl=mx(bl,-c.z);PUT(mn(kn,bl*.8f),TIE)}
   if(g.tie==2){f3 q=c-V(0,-1.36f,.355f);float ax=fabsf(q.x);float kn=box(q,V(0,0,0),V(.042f,.05f,.04f),.022f);float hh=.032f+.33f*mn(ax,.2f)-.3f*mx(ax-.16f,0);
     float pl=.008f*sinf(q.y*70)*ss(.16f,.05f,ax);float wing=mx(mx(fabsf(q.y)-hh,ax-.225f),fabsf(q.z+ax*ax*1.3f)-.03f-pl)*.6f-.006f;PUT(mn(kn,wing),TIE)}
   float base=t-.03f;
   if(g.vest){float vo=(c.y+2.06f)*.62f-b.x;float v=smax(t-.062f,vo*.8f,.018f);v=smax(v,.5f-r,.03f);PUT(v,VEST)
     PUT(smax(t-.072f,mx(vo,-(vo+.035f))*.8f,.008f),VEST)
     for(int k=0;k<4;k++){f3 q=c-V(0,-2.14f-.2f*k,0);if(fabsf(q.y)<.12f&&c.z>0)PUT(mx(len(V(q.x,q.y,0))-.034f,t-.09f)*.8f,BTN)}
     if((g.acc&CH)&&c.z>0&&c.x<.62f&&c.x>-.05f){float cy=-2.36f-.55f*(c.x-.02f)*(.6f-c.x)*1.6f;float lk=.009f+.005f*sinf(c.x*110);PUT(len(V(0,c.y-cy,mx(t-.078f,0)))*.8f-lk,GOLD)}}
   (void)base;
   /* jacket body, then the lapel lying on it */
   float open=(vx-b.x)*.93f;if(c.z<-.15f)open=-1;
   float J=.085f;float j=smax(t-J-wr,open,.02f);j=smax(j,.5f-r,.05f);PUT(j*.95f,SUIT)
   if(g.fem&&(g.acc&KN||1)){PUT(smax(t-J-.018f-wr,mx(open,-(open+.055f)),.012f)*.85f,SUIT)
     for(int k=0;k<2;k++){f3 q=c-V(-.03f,-2.52f-.24f*k,0);if(c.z>0&&fabsf(q.y)<.12f)PUT(mx(len(V(q.x+.03f,q.y,0))-.045f,t-.135f)*.8f,BTN)}}
   else{float up=c.y+1.86f;float lw=c.y>-1.86f?.2f+.12f*ss(.0f,.3f,up)*0:.335f*ss(-2.55f,-1.95f,c.y)+.015f;
     float gorge=up-(b.x-vx)*.42f;/* seam between collar and lapel */
     float wdg=mx(fabsf(gorge+.012f)-.012f-.13f*mx(b.x-vx-.13f,0),0)<=0&&b.x>vx+.12f?1:0;
     lw=mixf(.335f*ss(-2.55f,-1.95f,c.y)+.012f,.235f,ss(-.03f,.03f,gorge));
     float side=-(open)-lw;float lp=smax(t-J-.034f-wr,mx(open-.004f,side),.014f);if(wdg)lp=mx(lp,.03f);
     lp+=.012f*ss(.014f,.0f,fabsf(gorge))*(b.x>vx?1:0);
     lp=smax(lp,.475f-r,.03f);if(c.z<-.15f)lp=mx(lp,r-.62f);PUT(lp*.8f,SUIT)
     /* breast pocket on the wearer's left */
     f3 q=rz(c-V(.86f,-2.18f,0),-.07f);if(c.z>0&&c.x>.5f){PUT(smax(t-J-.016f-wr,mx(fabsf(q.x)-.17f,fabsf(q.y)-.035f),.01f)*.85f,SUIT)
      if(g.acc&PS){float ed=.075f+.05f*fabsf(sinf((q.x+.02f)*19));PUT(smax(t-J-.012f,mx(fabsf(q.x)-.14f,mx(-q.y,q.y-ed)),.012f)*.7f,SHIRT)}}
     PUT(mx(len(V(c.x-.05f,c.y-yv+.06f,0))-.05f,mx(t-J-.05f,-c.z))*.8f,BTN)}
   if(g.acc&PE){float N=28,an=atan2f(c.x,c.z+.17f);float k=floorf(an/(2*PI)*N+.5f)*(2*PI/N);float hy=-1.5f-.15f*cosf(k),rr=.462f+(-1.24f-hy)*.366f;f3 bc=V(sinf(k)*rr,hy,cosf(k)*rr-.17f);if(cosf(k)>.62f)PUT(sph(c,bc,.042f)*.8f,PEARL)}
   if(g.acc&BR){if(c.z>0){float dx=(c.x-.7f)/.8f,dy=c.y+1.95f,rr=sqrtf(dx*dx+dy*dy);PUT(mx(rr-.095f,t-.135f)*.7f-.006f,GOLD)PUT(mx(rr-.055f,t-.155f)*.7f-.006f,PEARL)}}
  }
  if(pose==4){/* raised hand, palm forward, fingers open */
   int sl=g.barong?SUIT:SUIT;f3 sh=V(-1.12f,-1.95f,-.1f),el=V(-1.3f,-2.42f,.62f),wt=V(-.86f,-1.62f,1.17f);f3 dir=nrm(wt-el);
   float fw=.02f*sinf(dot3(c-el,dir)*26)*ss(.6f,.1f,dot3(c-el,dir));
   float ar=smin(cap(c,sh,el,.36f,.29f),cap(c,el,wt-dir*.07f,.29f,.205f),.1f)-fw-wr;ar=mx(ar,dot3(c-(wt-dir*.06f),dir));PUT(ar*.85f,sl)
   float cf=mx(cap(c,el,wt,.19f,.165f),dot3(c-(wt+dir*.03f),dir));PUT(cf*.9f,SHIRT)
   f3 q=c-wt,U=nrm(V(.02f,.97f,.1f)),N=nrm(V(-.42f,-.06f,.9f)),X=nrm(cross3(U,N));N=cross3(X,U);q=V(dot3(q,X),dot3(q,U),dot3(q,N));q/=1.1f;/* x to the thumb */
   float h=cap(q,V(0,-.12f,0),V(0,.1f,0),.115f,.12f);h=smin(h,box(q,V(0,.29f,0),V(.185f,.185f,.065f),.06f),.09f);
   h=smin(h,ell(q,V(.12f,.19f,.05f),V(.09f,.14f,.06f)),.06f);
   float fx[4]={.135f,.045f,-.05f,-.14f},fl[4]={.36f,.41f,.37f,.28f},sp[4]={.16f,.03f,-.1f,-.24f};
   for(int k=0;k<4;k++){f3 a0=V(fx[k],.44f,0),d1=nrm(V(sp[k],1,.1f+.05f*k)),d2=nrm(V(sp[k]*.8f,1,.42f+.12f*k));f3 a1=a0+d1*fl[k]*.5f,a2=a1+d2*fl[k]*.44f;float f=smin(cap(q,a0,a1,.05f,.044f),cap(q,a1,a2,.044f,.034f),.012f);h=smin(h,f,.03f);}
   {f3 a0=V(.15f,.16f,.03f),a1=V(.31f,.33f,.08f),a2=V(.35f,.5f,.12f);h=smin(h,smin(cap(q,a0,a1,.066f,.05f),cap(q,a1,a2,.05f,.037f),.015f),.05f);}
   h=smax(h,-cap(q,V(.02f,.16f,.1f),V(.1f,.33f,.1f),.004f,.004f),.02f);
   PUT(h*.99f,SKIN)}
 }
 *mat=m;return best;}
static f3 normal(f3 p,float e){int m;float a=map(p+V(e,-e,-e),&m,1),b=map(p+V(-e,-e,e),&m,1),c=map(p+V(-e,e,-e),&m,1),d=map(p+V(e,e,e),&m,1);return nrm(V(1,-1,-1)*a+V(-1,-1,1)*b+V(-1,1,-1)*c+V(1,1,1)*d);}
static float shadow(f3 o,f3 d,float k){float r=1,t=.04f;for(int i=0;i<40&&t<3;i++){int m;float h=map(o+d*t,&m,0);if(h<.0015f)return 0;r=mn(r,k*h/t);t+=cl(h,.02f,.2f);}return r*r*(3-2*r);}
static float ao(f3 p,f3 n){float s=0,w=1;for(int i=1;i<=5;i++){float h=.05f*i*i*.5f;int m;s+=(h-map(p+n*h,&m,0))*w;w*=.62f;}return cl(1-1.5f*s,0,1);}
static f3 shade(f3 p,f3 rd,int m){
 f3 n=normal(p,m==EYE?.002f:.0045f);f3 K=nrm(V(-.62f,.62f,.78f)),R=nrm(V(.85f,.35f,-.55f)),F=nrm(V(.75f,.0f,.7f));
 f3 q=headPose(p);if(q.y<.1f)q.y=.1f+(q.y-.1f)/(1+g.len*.085f*ss(-1.5f,-.9f,q.y));f3 alb;float rough=.5f,spec=.04f,sss=0;f3 a=V(fabsf(q.x),q.y,q.z);
 switch(m){
 case LIP:case SKIN:{alb=hex(g.skin);{float gy=dot3(alb,V(.3f,.55f,.15f));alb=mix3(alb,V(gy,gy,gy),.16f);}float red=ss(.3f,.08f,len((a-V(.34f,-.17f,.55f))/V(1,.8f,1)))*.5f+ss(.14f,.05f,len(q-V(0,-.2f,.85f)))*.5f+ss(.62f,.75f,a.x)*.5f*(q.z<.2f);
   alb=mix3(alb,alb*V(1.05f,.74f,.68f),red*.5f);alb*=.96f+.08f*fbm(q*7,3);if(g.age>.6f&&noise(q*13)>.83f)alb*=V(.9f,.82f,.76f);
   if(!g.fem&&g.beard<2&&q.y<-.3f&&q.z>.0f&&q.y>-.95f)alb=mix3(alb,alb*V(.8f,.82f,.86f),.35f*ss(-.3f,-.42f,q.y)*ss(.62f,.5f,a.x));
   if(m==LIP)alb=mix3(alb,g.fem?V(.42f,.1f,.09f):alb*V(.88f,.55f,.52f),.8f);
   float ed=len((a-V(.255f,.04f,.7f))/V(1.25f,.85f,1));alb=mix3(alb,alb*V(.8f,.68f,.64f),ss(.2f,.12f,ed)*.45f);
   if(g.fem&&m==SKIN&&pose!=1&&pose!=3){float lx=a.x-.255f,ey=q.y-(.082f-lx*lx*2.2f);alb*=1-.75f*ss(.02f,.006f,fabsf(ey))*ss(.16f,.12f,fabsf(lx))*(q.z>.5f);}
   if(pose==1||pose==3){float lx=a.x-.255f,ly=q.y-(-.018f+lx*lx*1.6f);alb*=1-.82f*ss(.013f,.004f,fabsf(ly))*ss(.15f,.12f,fabsf(lx))*(q.z>.5f);}
   rough=m==LIP?.4f:.5f;sss=1;break;}
 case HAIR:{float st=strands(q,1);alb=hex(g.hair)*(.32f+1.25f*st*st+.35f*st);rough=.42f;break;}
 case BEARD:{float st=bstr(q);alb=hex(g.bc)*(.4f+1.05f*st);rough=.5f;break;}
 case BROW:{alb=hex(g.hair)*.6f;rough=.6f;break;}
 case EYE:{f3 ec=V(.255f,.04f,.585f);f3 l=nrm(V(pose==2?.02f:-.03f,-.02f,1));f3 v=nrm(a-ec);if(q.x<0)l.x=-l.x;float an=acosf(cl(dot3(v,l),-1,1))*.92f;alb=V(.66f,.6f,.55f);unsigned ic=(g.skin==0xb07e58||g.hair<0x303030)?0x3a2416:0x5a6a68;if(an<.47f){alb=hex(ic)*(.7f+1.2f*noise(V(atan2f(v.y,v.x-l.x)*9,an*12,2)));if(an>.4f)alb*=.35f;if(an<.19f)alb=V(.004f,.004f,.004f);}rough=.08f;spec=.05f;break;}
 case VEST:case SUIT:{alb=hex(m==VEST?g.vc:g.suit);f3 c=p;{float gy=dot3(alb,V(.3f,.55f,.15f));alb=mix3(alb,V(gy,gy,gy),g.barong?0:.3f)*.86f;}float wv=.5f+.5f*sinf(p.x*150)*sinf(p.y*150);
   if(g.barong){float bx=fabsf(p.x);float vine=sinf(p.y*17+sinf(bx*40)*1.2f);float pt=ss(.3f,.26f,bx)*ss(.05f,.08f,bx)*ss(.25f,.0f,fabsf(vine*.5f+sinf(bx*52)*.5f))*(p.z>0);float dots=ss(.35f,.2f,len(V(fmodf(fabsf(p.x)*7,1)-.5f,fmodf(fabsf(p.y)*7,1)-.5f,0)))*.35f*(bx>.34f);alb*=.86f+.1f*wv;alb=mix3(alb,V(.36f,.26f,.11f),pt*.75f+dots*.45f);if(bx<.01f&&p.z>0)alb*=.6f;if(fabsf(bx-.3f)<.008f&&p.z>0)alb*=.72f;rough=.55f;break;}
   alb*=.88f+.16f*wv;
   if(g.pat==1){float n1=noise(p*70),n2=noise(p*V(41,90,41)+3);alb*=.72f+.56f*n1;if(n2>.84f)alb=mix3(alb,alb*2.2f+V(.03f,.025f,.02f),.45f);if(n2<.13f)alb=mix3(alb,V(.03f,.04f,.035f),.4f);}
   if(g.pat==2){float zz=fabsf(fmodf(fabsf(c.x+4)*7,2)-1);float hb=.5f+.5f*sinf((c.y*7+zz)*24);alb*=.76f+.44f*hb*ss(0,1,1);alb*=.9f+.2f*noise(p*60);}
   if(g.pat==3){float px=fabsf(fmodf(fabsf(c.x+8)*8.5f,1)-.5f);alb=mix3(alb,alb*2.1f+V(.03f,.03f,.03f),ss(.045f,.02f,px)*.55f);}
   if(g.pat==0)alb*=.92f+.16f*noise(p*50);
   rough=.75f;spec=.03f;break;}
 case SHIRT:alb=hex(g.shirt)*(.7f+.05f*sinf(p.x*220)*sinf(p.y*220));if(!strcmp(g.id,"kohlberg")){float ck=mx(ss(.12f,.06f,fabsf(fmodf(fabsf(p.x+4)*6,1)-.5f)),ss(.12f,.06f,fabsf(fmodf(fabsf(p.y-4)*6,1)-.5f)));alb=mix3(alb,V(.1f,.16f,.24f),ck*.6f);}rough=.7f;break;
 case TIE:{alb=hex(g.tc);float st=sinf((p.x+p.y)*30);if(g.tie==1&&(g.id[0]!='f'&&g.id[0]!='p'))alb=mix3(alb,alb*1.9f+V(.05f,.045f,.035f),ss(.82f,.92f,st)*.7f);else{float dx=fmodf(fabsf(p.x+4)*13,1)-.5f,dy=fmodf(fabsf(p.y-4)*13,1)-.5f;alb=mix3(alb,alb*2.f+V(.08f,.08f,.08f),ss(.2f,.12f,sqrtf(dx*dx+dy*dy))*.6f);}alb*=.9f+.2f*sinf((p.x-p.y)*260)*.5f;rough=.38f;spec=.06f;break;}
 case GOLD:alb=V(.62f,.42f,.14f);rough=.28f;spec=.35f;break;
 case PEARL:alb=V(.68f,.63f,.56f);rough=.22f;spec=.09f;break;
 case FELT:alb=hex(0x23272c)*(.8f+.4f*noise(p*60));rough=.9f;break;
 case FRAME:alb=hex(g.gc);rough=.2f;spec=.09f;break;
 default:alb=V(.05f,.04f,.035f);rough=.3f;}
 float o=ao(p,n),sh=shadow(p+n*.012f,K,9),shR=shadow(p+n*.012f,R,8);
 float nk=dot3(n,K);f3 col=V(0,0,0);f3 kc=V(2.9f,2.65f,2.35f),rc=V(1.35f,1.75f,1.9f),fc=V(.3f,.38f,.4f);
 f3 dif;if(sss){f3 w=V(cl((nk+.32f)/1.32f,0,1),cl((nk+.12f)/1.12f,0,1),cl((nk+.07f)/1.07f,0,1));f3 s3=V(powf(sh,.6f),sh,sh);dif=w*s3;}else dif=V(1,1,1)*cl(nk,0,1)*sh;
 col+=alb*kc*dif;col+=alb*rc*cl(dot3(n,R),0,1)*shR;col+=alb*fc*cl(dot3(n,F)*.5f+.5f,0,1)*o;
 col+=alb*mix3(V(.2f,.16f,.13f),V(.34f,.42f,.44f),n.y*.5f+.5f)*o;
 f3 h=nrm(K-rd);float ndh=cl(dot3(n,h),0,1),a2=rough*rough;a2*=a2;float dd=ndh*ndh*(a2-1)+1;float D=a2/(PI*dd*dd);float fr=spec+(1-spec)*powf(1-cl(-dot3(rd,n),0,1),5)*.5f;
 col+=kc*D*fr*.25f*cl(nk,0,1)*sh*(m==HAIR||m==BEARD?1.6f:1);
 f3 h2=nrm(R-rd);ndh=cl(dot3(n,h2),0,1);dd=ndh*ndh*(a2-1)+1;D=a2/(PI*dd*dd);col+=rc*D*fr*.25f*cl(dot3(n,R),0,1)*shR;
 if(m==EYE){f3 r=rd-n*2*dot3(rd,n);if(dot3(r,nrm(V(-.5f,.5f,.72f)))>.965f)col+=V(1.6f,1.6f,1.6f);col*=.9f;}
 return col;}
int main(int c,char**v){const char*out=v[1];int W=atoi(v[2]),H=atoi(v[3]),S=atoi(v[4]);pose=atoi(v[5]);int ok=0;for(unsigned i=0;i<sizeof L/sizeof*L;i++)if(!strcmp(L[i].id,v[6])){g=L[i];ok=1;}if(!ok)return 1;
 float*px=calloc(W*H*4,4);float yaw=.38f;f3 ro=V(0,-.5f,8.2f);
 ro=ry(ro,yaw);f3 ta=V(0,-.66f,0);f3 f=nrm(ta-ro),r=nrm(cross3(f,V(0,1,0))),u=cross3(r,f);float asp=(float)W/H;
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){f3 acc=V(0,0,0);float al=0;for(int s=0;s<S*S;s++){float sx=(s%S+.5f)/S,sy=(s/S+.5f)/S;float U=((x+sx)/W*2-1)*asp,Vv=1-(y+sy)/H*2;f3 rd=nrm(f*4.05f+r*U+u*Vv);
   float t=5;int m=0,hit=0;for(int i=0;i<150;i++){float d=map(ro+rd*t,&m,1);if(d<.0009f*1.4f){hit=1;break;}t+=d*.8f;if(t>13)break;}
   if(hit){f3 q=shade(ro+rd*t,rd,m);q=aces(q*.62f);acc+=q;al+=1;}}
  float n=S*S;px[(y*W+x)*4]=acc.x/n;px[(y*W+x)*4+1]=acc.y/n;px[(y*W+x)*4+2]=acc.z/n;px[(y*W+x)*4+3]=al/n;}
 pam(out,px,W,H);return 0;}
