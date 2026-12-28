#include "art.h"
/* usage: people out.pam W H spp pose id-params... : see build.sh. Generic illustrated busts, not likeness copies of photographs. */
typedef struct{const char*id;unsigned skin,hair;int hs;/*0 short 1 recede 2 sides 3 wild 4 bun 5 bob*/int beard;/*0 none 1 moustache 2 full 3 short full 4 goatee*/unsigned bc;int fem;unsigned suit,shirt;int tie;/*0 none 1 tie 2 bow 3 scarf*/unsigned tc;int gl;unsigned gc;int barong;float age,wide,nose,jaw,brow;}P;
static P L[]={
{"freud",0xdba887,0xb4b0aa,1,3,0xc4c0ba,0,0x43392f,0xe9e4d8,1,0x26262a,1,0x2b241c,0,.8,.0,.25,.1,.4},
{"anna",0xe2b496,0x5b4a3e,4,0,0,1,0x5a5f58,0xe9e6de,0,0,0,0,0,.35,-.1,.1,-.2,0},
{"rogers",0xdfae8f,0xc4c0ba,1,0,0,0,0x4c6257,0xe8e6dc,0,0,1,0x4a3f33,0,.75,.1,.35,.2,0},
{"may",0xddab8b,0xd8d5d0,0,0,0,0,0x3a4550,0xe6e4dc,1,0x6d3230,0,0,0,.7,-.12,.3,.3,.35},
{"jung",0xdba685,0xe6e4e0,1,1,0xe2e0dc,0,0x4b4a45,0xeeeeea,1,0x2f3b46,1,0x9a8458,0,.8,.22,.3,.35,.3},
{"adler",0xdaa684,0x3a302a,0,1,0x352b26,0,0x55565a,0xecebe6,2,0x24262b,1,0x2a2520,0,.4,.28,.1,.1,.1},
{"maslow",0xd39e7a,0x4a423c,0,1,0x5a524c,0,0x54483c,0xe2dccb,1,0x4a5a4a,0,0,0,.5,.0,.3,.25,.3},
{"skinner",0xe0b090,0xb8b5b0,0,0,0,0,0x3d4a5c,0xf0f0ec,1,0x7a2f2c,1,0x3a342e,0,.65,-.2,.45,.05,.15},
{"piaget",0xdfb090,0xe8e6e2,3,0,0,0,0x6a5b45,0xe8e4d6,2,0x5a2c30,1,0x5a4a36,0,.85,.15,.25,-.05,.1},
{"erikson",0xdcaa8a,0xf0eeea,3,1,0xeceae6,0,0x5c5048,0xdfe3e6,1,0x7a3a30,0,0,0,.8,.12,.3,.15,.2},
{"bandura",0xdba786,0x8f8a84,1,0,0,0,0x2f3d52,0xf0f0ee,1,0x9a6a2c,0,0,0,.6,.2,.3,.25,.25},
{"beck",0xe1b394,0xf2f0ec,0,0,0,0,0x3d4a50,0xe6ecf0,2,0x9c2f2c,1,0x3a3530,0,.85,.0,.25,-.05,0},
{"enriquez",0xb07e58,0x17130f,0,1,0x17130f,0,0xe0d6bc,0xf2ecdc,0,0,1,0x2a2420,1,.25,.12,.15,.05,.1},
{"horney",0xe2b496,0x9a948c,5,0,0,1,0x39565a,0xe6ecea,0,0,0,0,0,.6,.1,.15,.1,.05},
{"james",0xd9a583,0x7a736b,1,2,0x6e675f,0,0x3c3d42,0xebe8de,2,0x1f2024,0,0,0,.6,-.1,.35,.1,.35},
{"allport",0xe0af8f,0x756e67,1,0,0,0,0x43474c,0xf0f0ec,1,0x2d4a63,1,0x2f2a26,0,.6,.1,.25,.3,.15},
{"pavlov",0xdeac8c,0xeeece8,1,2,0xecebe7,0,0x4e4d49,0xe9e7e0,1,0x26282c,0,0,0,.85,-.02,.3,0,.35},
{"vygotsky",0xd9a684,0x241d19,0,0,0,0,0x474a3f,0xe8e4d8,1,0x59302c,0,0,0,.15,-.08,.2,.05,.2},
{"binet",0xdcaa8a,0x4c423a,0,4,0x54493f,0,0x33302e,0xebe8de,2,0x24242c,2,0x8a7a58,0,.45,.0,.2,.0,.15},
{"wundt",0xdfae8e,0xd4d0ca,1,2,0xd0ccc6,0,0x2e2e33,0xf0eeea,2,0x1a1a1e,2,0x3a3630,0,.9,.1,.25,.1,.3},
{"watson",0xe0b090,0x4e443c,0,0,0,0,0x3e4753,0xf2f0ec,1,0x702c2a,0,0,0,.35,.02,.2,.4,.3},
{"ellis",0xdeac8c,0xa6a29c,0,0,0,0,0x34495c,0xeeeeea,1,0x8a6a30,1,0x26221e,0,.75,-.28,.5,.0,.1},
{"ainsworth",0xe3b698,0x8a7868,5,0,0,1,0x7a4048,0xf0e8e6,0,0,1,0x5a4a40,0,.55,.05,.15,.0,0},
{"frankl",0xdcaa8a,0xd6d3ce,1,0,0,0,0x3a3b3e,0xeeeeea,1,0x4a4a52,1,0x1f1c1a,0,.8,.05,.3,.05,.3},
{"kohlberg",0xdba786,0x5a4d42,3,3,0x54483e,0,0x55604a,0xe4e0d2,0,0,1,0x4a3a2a,0,.4,.1,.35,.1,.2},
};
static P g;static int pose;/*0 idle 1 blink 2 smile 3 hurt*/
enum{SKIN,HAIR,BEARD,EYE,LIP,SUIT,SHIRT,TIE,FRAME,BROW,LENS,BTN};
static float gHair;
static float skullD(f3 p){float w=1+g.wide*.12f;f3 q=p;q.x/=w;
 float d=ell(q,V(0,.27f,-.12f),V(.7f,.76f,.84f));
 d=smin(d,ell(q,V(0,-.16f,.13f),V(.555f,.74f,.6f)),.18f);
 d=smin(d,ell(q,V(0,-.58f,.22f),V(.4f+g.jaw*.1f-(g.fem?.05f:0),.3f,.4f)),.22f);
 return d*.95f;}
static float headD(f3 p,int fine,int*m){
 f3 a=V(fabsf(p.x),p.y,p.z);float ag=g.fem?g.age*.55f:g.age,sm=pose==2?1:0,hu=pose==3?1:0;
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
 float nl=g.nose*.09f-(g.fem?.035f:0);
 float n=cap(p,V(0,.13f,.665f),V(0,-.16f,.83f+nl),.05f,.066f);
 n=smin(n,sph(p,V(0,-.2f,.825f+nl),.083f),.05f);
 n=smin(n,ell(a,V(.082f,-.225f,.755f+nl*.5f),V(.056f,.05f,.075f)),.045f);
 n=smax(n,-ell(a,V(.045f,-.275f,.79f+nl),V(.025f,.03f,.04f)),.02f);
 d=smin(d,n,.075f);
 /* muzzle and lips */
 d=smin(d,ell(p,V(0,-.44f,.55f),V(.24f,.17f,.17f)),.12f);
 float cy=-.455f+a.x*a.x*(1.3f*sm-.25f-.9f*hu),wd=.2f+.035f*sm;
 float cz=.71f-a.x*a.x*1.5f;
 f3 up=V(a.x*.55f,p.y-(cy+.028f)+a.x*.05f,p.z-cz),lo=V(a.x*.6f,p.y-(cy-.038f),p.z-cz+.004f);
 float lip=smin(len(up)-.036f,len(lo)-.042f,.012f);lip=mx(lip,a.x-wd);
 float ld=smin(d,lip*.7f,.035f);
 /* mouth line */
 float ml=len(V(mx(a.x-wd,0),p.y-cy,mx(fabsf(p.z-cz-.02f)-.05f,0)))-.007f;
 ld=smax(ld,-ml,.022f);int mat=SKIN;
 if(lip<.012f&&a.x<wd*.98f)mat=LIP;
 d=ld;
 /* folds */
 float nf=cap(a,V(.12f,-.23f,.77f),V(.25f+.02f*sm,-.46f+.04f*sm,.63f),.006f,.01f);
 d=smax(d,-nf,.05f+.03f*ag+.03f*sm);
 if(ag>.3f){float bag=cap(a,V(.16f,-.07f,.735f),V(.34f,-.05f,.64f),.004f,.004f);d=smax(d,-bag,.035f*ag+.01f);
  if(p.y>.25f&&p.z>.2f)d+=.006f*ag*sinf(p.y*62+3*noise(p*4))*ss(.27f,.36f,p.y)*ss(.68f,.56f,p.y)*ss(.45f,.2f,a.x);
  d=smax(d,-cap(a,V(.03f,.13f,.8f),V(.045f,.24f,.77f),.004f,.004f),.03f*ag+.008f);
  if(a.x>.4f)d+=.004f*ag*sinf(atan2f(p.y-.04f,a.x-.3f)*14)*ss(.62f,.5f,a.x)*ss(.4f,.46f,a.x)*ss(.2f,.05f,fabsf(p.y-.04f));}
 /* ears */
 f3 e=ry(a-V(.715f*(1+g.wide*.12f),-.03f,-.08f),-.45f);
 float er=ell(e,V(0,0,0),V(.055f,.185f,.115f));er=smax(er,-ell(e,V(.05f,.02f,.01f),V(.045f,.125f,.07f)),.03f);
 er=smin(er,ell(e,V(.02f,-.14f,.02f),V(.035f,.05f,.045f)),.03f);
 d=smin(d,er,.03f);
 /* neck */
 float nk=cap(p,V(0,-.62f,-.12f),V(0,-1.5f,-.22f),g.fem?.29f:.36f,g.fem?.33f:.42f);
 nk=smin(nk,cap(a,V(.3f,-.6f,-.1f),V(.06f,-1.35f,.13f),.05f,.05f),.1f);
 d=smin(d,nk,.12f);
 if(fine)d+=.0035f*(noise(p*38)-.5f)+.002f*(noise(p*90)-.5f);
 *m=mat;return d;}
static float hairT(f3 p){/* scalp hair thickness mask */
 float ax=fabsf(p.x),t=0;float back=ss(.25f,-.15f,p.z);
 float top; /* front hairline height as function of |x| */
 switch(g.hs){
 case 0:top=.6f-.1f*ss(.1f,.5f,ax)*1.f;t=.1f+.07f*ss(.5f,.95f,p.y);break;
 case 1:top=.8f+.12f*ss(.05f,.4f,ax)*ss(-.2f,.4f,p.z);t=.07f+.02f*back;break;
 case 2:top=2;t=.09f;break;
 case 3:top=.68f;t=.17f+.1f*fbm(p*3,2);break;
 case 4:top=.6f-.2f*ss(.0f,.5f,ax);t=.1f+.02f*sinf(p.z*8+p.y*4);break;
 default:top=.6f-.2f*ss(.1f,.5f,ax);t=.12f+.05f*sinf(p.y*9+p.z*3+p.x*2)*.6f;}
 float temple=g.hs==4||g.hs==5?.46f:.53f;
 float hv=p.y+(p.z<.2f?(.2f-p.z)*.9f:0)+.05f*(noise(V(p.x*9,3,1))-.5f);float m=.3f*ss(top-.02f,top+.05f,hv)+.7f*ss(top,top+(g.hs==1?.34f:.24f),hv);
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
 return t*mx(m,sb);}
static float beardT(f3 p){if(g.beard<2)return 0;float ax=fabsf(p.x);
 float line=-.33f+.42f*ss(.3f,.62f,ax);/* rises to the sideburn */
 float m=ss(line+.03f,line-.07f,p.y)*ss(-.02f,.12f,p.z+ (p.y<-.7f?.3f:0));
 if(g.beard==4)m*=ss(.27f,.16f,ax)*ss(-.42f,-.52f,p.y);
 /* leave the lips open */
 float mo=len(V(ax*.75f,(p.y+.46f)*1.25f,0));m*=ss(.1f,.17f,mo);
 float t=g.beard==2?.17f:g.beard==3?.085f:.12f;
 t*=mixf(.5f,1.25f,ss(-.35f,-.75f,p.y));
 return t*m*ss(-1.05f,-.85f,p.y);}
static float strands(f3 p,float s){float a=atan2f(p.x+.05f*sinf(p.y*5+p.z*4),p.y+.2f);return noise(V(a*26*s,p.z*4,p.y*3))*.6f+noise(V(a*60*s,p.z*7,p.y*5))*.4f;}
static float bstr(f3 p){return noise(V(p.x*34+sinf(p.y*5)*1.5f,p.y*5,p.z*22))*.6f+noise(V(p.x*75,p.y*10,p.z*50))*.4f;}
static float torso(f3 p){float d=ell(p,V(0,-2.45f,-.22f),V(1.42f,.98f,.62f));
 f3 a=V(fabsf(p.x),p.y,p.z);d=smin(d,cap(a,V(.3f,-1.47f,-.25f),V(1.08f,-1.86f,-.22f),.2f,.3f),.3f);
 d=smin(d,cap(a,V(1.2f,-1.95f,-.22f),V(1.42f,-3.2f,-.1f),.3f,.3f),.15f);return d;}
static f3 headPose(f3 p){/* rotate head around the neck */
 float yw=pose==2?.1f:pose==3?-.3f:0,pt=pose==3?.18f:pose==2?-.03f:0,rl=pose==2?-.09f:pose==3?.14f:.0f;
 float k=ss(-1.25f,-.75f,p.y);f3 c=V(0,-.9f,-.15f);f3 q=p-c;q=ry(q,-yw*k);q=rx(q,pt*k);q=rz(q,rl*k);return q+c;}
static float map(f3 w,int*mat,int fine){
 float best;int m;f3 p=headPose(w);
 float bnd=len(w-V(0,-1.2f,0));if(bnd>3.6f){*mat=SKIN;return bnd-3.4f;}
 best=headD(p,fine,&m);f3 a=V(fabsf(p.x),p.y,p.z);
 float sk=skullD(p);
 float ht=hairT(p);if(ht>.004f){float h=sk-ht-(fine||1?(strands(p,1)-.5f)*(g.hs==3?.085f:g.fem?.05f:.045f)*ss(0,.05f,ht):0);h=h*.7f;if(h<best){best=h;m=HAIR;}else best=mn(best,h);}
 if(g.hs==4){float b=ell(p,V(0,.3f,-1.0f),V(.32f,.3f,.24f))+.02f*(strands(p,2)-.5f);if(b*.8f<best){best=b*.8f;m=HAIR;}}
 float bt=beardT(p);if(bt>.004f){int mm;float h=mn(sk,ell(p,V(0,-.72f,.42f),V(.26f,.2f,.2f)))-.045f-bt-(bstr(p)-.5f)*.055f*ss(0,.05f,bt);h*=.65f;(void)mm;if(h<best){best=h;m=BEARD;}}
 if(g.beard){/* moustache */float mw=.27f;float h=cap(a,V(.03f,-.335f,.765f),V(mw,-.42f,.6f),.052f,.026f)-(bstr(p)-.5f)*.03f;h*=.7f;if(h<best){best=h;m=BEARD;}}
 /* brows */
 float hu=pose==3?1:0,sm=pose==2?1:0;{float bw=(g.fem?.012f:.021f+.008f*g.age);float h=cap(a,V(.1f,.185f-hu*.05f+sm*.02f,.765f),V(.24f,.235f-hu*.01f+sm*.03f,.735f),bw,bw);h=mn(h,cap(a,V(.24f,.235f-hu*.01f+sm*.03f,.735f),V(.385f,.195f+hu*.02f+sm*.02f,.615f),bw,bw*.5f));h-=(noise(V(p.x*60,p.y*30,p.z*20))-.5f)*.022f;h*=.7f;if(h<best){best=h;m=BROW;}}
 /* eyes with lids */
 {f3 ec=V(.255f,.04f,.585f);float s=len(a-ec);float ey=s-.142f;if(ey<best){best=ey;m=EYE;}
  float op=pose==1?-.35f:pose==3?.02f:pose==2?.18f:(g.fem?.36f:.28f),lw=pose==1?.42f:pose==3?.06f:pose==2?.12f:.2f;
  op-=.06f*g.age;f3 q=a-ec;float tilt=(a.x-ec.x)*-.12f;float almond=(a.x-ec.x)*(a.x-ec.x)*3.2f;
  float upv=q.y-tilt-op*mx(q.z,0)+almond,lov=-(q.y-tilt)-lw*mx(q.z,0)+almond*.8f;
  float lid=mn(mx(s-.163f,-upv*.8f),mx(s-.159f,-lov*.8f));lid=mx(lid,-(q.z-.02f));
  float r=smin(best,lid,.018f);if(lid<best){m=SKIN;}best=mn(best,r);}
 /* glasses */
 if(g.gl){float R=g.gl==2?.17f:.185f;f3 q=a-V(.262f,.03f,.0f);q.z=p.z-(.815f-a.x*a.x*.35f);
  float ax=q.x/(g.gl==2?1:1.12f),ay=q.y/(g.gl==2?1:.92f);float rr=sqrtf(ax*ax+ay*ay)-R;float rim=sqrtf(rr*rr+q.z*q.z)-(g.gl==2?.008f:.0125f);
  float brg=cap(V(a.x,p.y,p.z),V(0,.075f,.83f),V(.09f,.06f,.815f),.009f,.009f);rim=mn(rim,brg);
  if(g.gl==1)rim=mn(rim,cap(a,V(.46f,.06f,.74f),V(.73f*(1+g.wide*.12f),.06f,-.05f),.009f,.009f));
  if(rim<best){best=rim;m=FRAME;}}
 /* clothes, not turned with the head */
 {f3 b=V(fabsf(w.x),w.y,w.z);float t=torso(w);float yv=-2.55f;float vx=(w.y-yv)*.42f;/* half width of the V */
  float wr=.018f*(noise(w*V(3,5,3))-.5f)+.03f*(fbm(w*2.2f,2)-.5f);
  float nh=len(V(w.x,0,(w.z+.17f)*.95f));/* neck hole */
  float shirt=t-.03f;shirt=smax(shirt,-(nh-.0f)+.30f,.05f);
  if(shirt<best){best=shirt;m=SHIRT;}
  /* collar */
  if(!g.fem&&!g.barong){f3 c=b-V(0,-1.28f,-.17f);float cr=len(V(c.x,0,c.z))-(.47f+c.y*-.12f);float col=mx(fabsf(cr)-.022f,fabsf(c.y+.02f)-.13f);
   float gap=c.z>0?(.07f-(c.y*-.55f))-b.x:-1;col=smax(col,gap*.7f,.02f);col*=.8f;if(col<best){best=col;m=SHIRT;}
   /* collar points */float fp=box(rz(b-V(.17f,-1.43f,.315f),.62f),V(0,0,0),V(.085f,.13f,.02f),.015f);if(fp*.8f<best){best=fp*.8f;m=SHIRT;}}
  if(g.fem){f3 c=b-V(0,-1.36f,-.17f);float cr=len(V(c.x,0,c.z*1.05f))-(.5f-c.y*.4f);float col=mx(fabsf(cr)-.028f,fabsf(c.y)-.12f);col=smax(col,c.z>0?(.11f+(-c.y)*1.f)-b.x:-1,.03f);col*=.75f;if(col<best){best=col;m=SHIRT;}}
  if(g.barong){f3 c=b-V(0,-1.25f,-.17f);float cr=len(V(c.x,0,c.z))-(.46f-c.y*.15f);float col=mx(fabsf(cr)-.025f,fabsf(c.y)-.1f);col=mx(col,c.z>0?(.035f-c.y*.25f)-b.x:-1)*.8f;if(col<best){best=col;m=SUIT;}
   float j=t-.06f-wr;j=smax(j,.42f-nh,.04f);if(j<best){best=j;m=SUIT;}}
  else{float open=vx-b.x;/* >0 inside V */float j=t-.085f-wr;j=smax(j,w.z>-.2f?open*.8f:-1,.03f);j=smax(j,.44f-nh,.05f);if(j<best){best=j;m=SUIT;}
   /* lapels */if(!g.fem||1){float lw=(.25f)*ss(-2.6f,-2.0f,w.y)+.05f;float notch=fabsf(w.y+1.93f+(b.x-.45f)*.35f)<.02f?.03f:0;float lp=t-.125f-wr+notch;float in=mx(open,-(open+lw));lp=smax(lp,in*.8f,.02f);lp=mx(lp,w.z>-.1f?-1:.2f);lp=smax(lp,.46f-nh,.04f);if(lp<best){best=lp;m=SUIT;}}
   if(g.tie==1){float kn=smax(ell(w,V(0,-1.45f,.32f),V(.1f,.13f,.075f)),fabsf(w.x)-(.045f+.5f*(w.y+1.5f)),.03f);float bw=.06f+.07f*ss(-1.45f,-2.4f,w.y);float bl=mx(t-.075f+.02f*ss(.02f,bw,b.x),mx(b.x-bw,w.y+1.47f));bl=mx(bl,-w.z);float ti=smin(kn,bl*.8f,.03f);if(ti<best){best=ti;m=TIE;}}
   if(g.tie==2){float kn=box(w,V(0,-1.42f,.35f),V(.045f,.05f,.04f),.03f);float wing=mx(ell(b,V(.15f,-1.42f,.335f),V(.14f,.1f+.0f,.045f)),-(b.x*.55f+.035f)+fabsf(w.y+1.42f)>0.05f?-1:-1);wing=smax(wing,fabsf(w.y+1.42f)-(.035f+b.x*.36f),.02f);float ti=smin(kn,wing,.02f);if(ti*.8f<best){best=ti*.8f;m=TIE;}}
   if(!g.fem){float bt2=sph(w,V(.05f,-2.72f,.52f),.04f);if(bt2<best){best=bt2;m=BTN;}}
  }}
 *mat=m;return best;}
static f3 normal(f3 p,float e){int m;float a=map(p+V(e,-e,-e),&m,1),b=map(p+V(-e,-e,e),&m,1),c=map(p+V(-e,e,-e),&m,1),d=map(p+V(e,e,e),&m,1);return nrm(V(1,-1,-1)*a+V(-1,-1,1)*b+V(-1,1,-1)*c+V(1,1,1)*d);}
static float shadow(f3 o,f3 d,float k){float r=1,t=.04f;for(int i=0;i<40&&t<3;i++){int m;float h=map(o+d*t,&m,0);if(h<.0015f)return 0;r=mn(r,k*h/t);t+=cl(h,.02f,.2f);}return r*r*(3-2*r);}
static float ao(f3 p,f3 n){float s=0,w=1;for(int i=1;i<=5;i++){float h=.05f*i*i*.5f;int m;s+=(h-map(p+n*h,&m,0))*w;w*=.62f;}return cl(1-1.5f*s,0,1);}
static f3 shade(f3 p,f3 rd,int m){
 f3 n=normal(p,m==EYE?.002f:.0045f);f3 K=nrm(V(-.62f,.62f,.78f)),R=nrm(V(.85f,.35f,-.55f)),F=nrm(V(.75f,.0f,.7f));
 f3 q=headPose(p);f3 alb;float rough=.5f,spec=.04f,sss=0;f3 a=V(fabsf(q.x),q.y,q.z);
 switch(m){
 case LIP:case SKIN:{alb=hex(g.skin);{float gy=dot3(alb,V(.3f,.55f,.15f));alb=mix3(alb,V(gy,gy,gy),.16f);}float red=ss(.3f,.08f,len((a-V(.34f,-.17f,.55f))/V(1,.8f,1)))*.5f+ss(.14f,.05f,len(q-V(0,-.2f,.85f)))*.5f+ss(.62f,.75f,a.x)*.5f*(q.z<.2f);
   alb=mix3(alb,alb*V(1.05f,.74f,.68f),red*.8f);alb*=.9f+.2f*fbm(q*7,3);if(g.age>.6f&&noise(q*13)>.83f)alb*=V(.9f,.82f,.76f);
   if(!g.fem&&g.beard<2&&q.y<-.3f&&q.z>.0f&&q.y>-.95f)alb=mix3(alb,alb*V(.8f,.82f,.86f),.35f*ss(-.3f,-.42f,q.y)*ss(.62f,.5f,a.x));
   if(m==LIP)alb=mix3(alb,g.fem?V(.44f,.13f,.11f):alb*V(.88f,.55f,.52f),.8f);
   float ed=len((a-V(.255f,.04f,.7f))/V(1.25f,.85f,1));alb=mix3(alb,alb*V(.72f,.58f,.55f),ss(.2f,.12f,ed)*.6f);
   rough=m==LIP?.35f:.48f;sss=1;break;}
 case HAIR:{alb=hex(g.hair)*(.55f+.75f*strands(q,1));rough=.42f;break;}
 case BEARD:{alb=hex(g.bc)*(.5f+.8f*bstr(q));rough=.5f;break;}
 case BROW:{alb=hex(g.hair)*.6f;rough=.6f;break;}
 case EYE:{f3 ec=V(.255f,.04f,.585f);f3 l=nrm(V(pose==2?.02f:-.03f,-.02f,1));f3 v=nrm(a-ec);if(q.x<0)l.x=-l.x;float an=acosf(cl(dot3(v,l),-1,1));alb=V(.66f,.6f,.55f);unsigned ic=(g.skin==0xb07e58||g.hair<0x303030)?0x3a2416:0x5a6a68;if(an<.47f){alb=hex(ic)*(.7f+1.2f*noise(V(atan2f(v.y,v.x-l.x)*9,an*12,2)));if(an>.4f)alb*=.35f;if(an<.19f)alb=V(.004f,.004f,.004f);}rough=.08f;spec=.05f;break;}
 case SUIT:{alb=hex(g.suit);{float gy=dot3(alb,V(.3f,.55f,.15f));alb=mix3(alb,V(gy,gy,gy),.35f);alb*=.8f;}float wv=.5f+.5f*sinf(p.x*190)*sinf(p.y*190);alb*=.82f+.25f*wv+.14f*noise(p*60);if(g.barong){float em=fabsf(fabsf(p.x)-.2f);float pt=ss(.13f,.1f,em)*(noise(V(p.x*34,p.y*34,1))>.5f?1:0)*(p.z>0);alb=mix3(alb,alb*V(.72f,.66f,.52f),pt*.75f);if(fabsf(p.x)<.012f&&p.z>0)alb*=.55f;}rough=.8f;break;}
 case SHIRT:alb=hex(g.shirt)*.7f;rough=.7f;break;
 case TIE:{alb=hex(g.tc);float st=sinf((p.x+p.y)*46);alb*=g.tie==1?(st>.55f?1.7f:.95f):1;rough=.45f;break;}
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
