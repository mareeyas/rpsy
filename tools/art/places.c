#include "art.h"
/* usage: places out.pam W H spp scene */
static int K,nobl;static f3 SUN,SC,SKY,HOR,FOG;static float FD;
static inline float rep(float x,float s){return x-s*floorf(x/s+.5f);}
static inline float cyl(f3 p,f3 c,float r,float h){p-=c;float d=sqrtf(p.x*p.x+p.z*p.z)-r;return mx(d,fabsf(p.y)-h);}
enum{GRND,STONE,WATER,GRASS,WOOD,PLASTER,MIRROR,GOLD,DARK,PAPER,LAMP,LEAF,METAL,GREEN,FLOOR,CLOTH};
#define U(D,M) {float _d=(D);if(_d<b){b=_d;m=M;}}
static float arch(float x,float y,float w,float h){/* 2d opening: negative inside */return y>h?sqrtf(x*x+(y-h)*(y-h))-w:mx(fabsf(x)-w,-y);}
static float map(f3 p,int*mm){float b=1e9f;int m=0;
 switch(K){
 case 0:{/* marsh: standing stones in the shape of a normal curve */
  float g=-.32f+.75f*fbm(V(p.x*.35f,0,p.z*.35f),4)-.25f*ss(3,0,fabsf(p.x-.4f*sinf(p.z*.4f)));U((p.y-g)*.6f,GRND);U(p.y-.0f,WATER);
  float i=floorf(p.x/1.25f+.5f);if(i<-7)i=-7;if(i>7)i=7;for(int k=-1;k<2;k++){float j=cl(i+k,-7,7);float h=5.2f*expf(-j*j/11)+.35f;f3 q=p-V(j*1.25f,0,9+.4f*hash(j,1,1));q=rz(q,(hash(j,2,2)-.5f)*.09f);float d=box(q,V(0,h*.5f-.4f,0),V(.42f,h*.5f+.4f,.4f),.09f)+.09f*(fbm(p*2.3f,3)-.5f);U(d*.7f,STONE);}
  {f3 q=p;float cx=rep(q.x,1.3f),id=floorf(q.x/1.3f+.5f),iz=floorf(q.z/1.3f+.5f),cz=rep(q.z,1.3f);if(fabsf(p.x)>2.2f&&hash(id,iz,4)>.35f){f3 r=V(cx+.25f*(hash(id,iz,1)-.5f),p.y,cz+.25f*(hash(id,iz,2)-.5f));float h=.7f+.8f*hash(id,iz,3);float bl=1;for(int k=0;k<5;k++){float a=k*1.26f+id;f3 e=V(.32f*cosf(a),h*(.7f+.3f*hash(k,id,iz)),.32f*sinf(a));bl=mn(bl,cap(r,V(.07f*cosf(a),0,.07f*sinf(a)),e,.022f,.004f));}U(bl*.55f,GRASS);}else U(.45f,GRASS*0+m);}
  break;}
 case 1:{/* rice terraces */
  float base=.55f*mx(p.z-3,0)*.62f+.9f*sinf(p.x*.33f+.6f)*ss(2,9,p.z)+.5f*sinf(p.x*.8f+p.z*.4f)*ss(3,8,p.z);base+=1.1f*fbm(V(p.x*.23f,1,p.z*.23f),2)*ss(2,10,p.z);
  float st=.42f,q=base/st,fl=floorf(q),fr=q-fl;float h=(fl+ss(.78f,1,fr))*st;float lip=ss(.6f,.72f,fr)*(1-ss(.78f,.86f,fr))*.07f;U((p.y-h-lip)*.42f,(fr<.6f)?(hash(fl,3,1)>.45f?WATER:GREEN):GRND);
  /* hut */{f3 c=V(3.1f,0,9.2f);f3 r=p-c;r.y-=3.05f;U(box(r,V(0,0,0),V(.5f,.33f,.5f),.02f),WOOD);float rf=mx((fabsf(r.x)+fabsf(r.z))*.62f+(r.y-1.25f)*.72f,.28f-r.y);U(rf*.7f,GRASS);}
  /* tree */{f3 c=V(-3.4f,.2f,5.2f);f3 r=p-c;U(cap(r,V(0,-.5f,0),V(.35f,2.3f,0),.16f,.08f),WOOD);float t=mn(sph(r,V(.4f,2.8f,0),1.05f),mn(sph(r,V(-.5f,2.5f,.3f),.75f),sph(r,V(1.2f,2.5f,-.2f),.7f)));t+=.55f*(fbm(p*2.7f,4)-.5f);U(t*.5f,LEAF);}
  break;}
 case 2:{/* mirror village */
  U(p.y+.02f*noise(p*3),FLOOR);float id=floorf(p.z/2.6f+.5f);id=cl(id,0,7);for(int k=0;k<2;k++){float z=id*2.6f+1.6f*0;float s=k?1:-1;float off=hash(id,k,1);f3 q=p-V(s*(2.15f+off*.5f),0,z+off*.9f);q=ry(q,s*(.12f+.3f*hash(id,k,5)));float w=.62f+.25f*hash(id,k,3),h=1.5f+.9f*hash(id,k,2);float fr;int sh=hash(id,k,7)>.5f;f3 r=q;r.y-=.35f;float in=sh?arch(r.x,r.y,w,h):mx(fabsf(r.x)-w,fabsf(r.y-h*.5f)-h*.5f);fr=mx(fabsf(in-.07f)-.08f,fabsf(q.z)-.09f)-.02f;U(fr*.9f,GOLD);U(mx(in,fabsf(q.z)-.03f),MIRROR);U(box(q,V(0,.12f,0),V(w*.8f,.14f,.22f),.03f),WOOD);}
  /* houses behind */{float hz=floorf(p.z/3.4f+.5f);float s=p.x>0?1:-1;f3 q=V(fabsf(p.x)-6.3f,p.y,rep(p.z,3.4f));float hh=2.5f+1.4f*hash(hz,s,9);float w=box(q,V(0,hh*.5f,0),V(1.6f,hh*.5f,1.45f),.03f);w=smax(w,-box(q,V(-1.6f,1.5f,.1f),V(.2f,.45f,.33f),.02f),.01f);U(w,PLASTER);U(box(q,V(-1.45f,1.5f,.1f),V(.05f,.44f,.32f),.0f),LAMP);float rf=mx(fabsf(q.x)*.6f+(q.y-hh-1.1f)*.8f,fabsf(q.z)-1.65f);rf=mx(rf,hh-q.y);U(rf*.8f,DARK);}
  break;}
 case 3:{/* ward corridor */
  U(p.y,FLOOR);U(3.2f-p.y,PLASTER);float zc=rep(p.z,3.2f);float s=p.x>0?1:-1;float w=2.0f-fabsf(p.x);{float dr=box(V(fabsf(p.x),p.y,zc),V(2.6f,1.05f,0),V(.9f,1.07f,.55f),.01f);w=smax(w,-dr,.02f);}U(w,PLASTER);if(s>0){U(box(V(fabsf(p.x),p.y,zc),V(2.24f,1.05f,0),V(.04f,1.05f,.55f),.0f),WOOD);U(box(V(fabsf(p.x),p.y,zc),V(2.18f,1.55f,0),V(.03f,.2f,.2f),.0f),LAMP);}else{/* left doors open to light */U(3.4f-fabsf(p.x)+0,LAMP);}
  U(mx(fabsf(fabsf(p.x)-1.98f)-.035f,fabsf(p.y-1.0f)-.05f)+(fabsf(zc)<.62f?.1f:0),WOOD);
  U(box(V(p.x,p.y,rep(p.z,3.2f)),V(0,3.15f,1.6f*0),V(.09f,.06f,.5f),.02f),DARK);U(p.z>18?18.6f-p.z:18.6f-p.z,DARK);
  {f3 q=p-V(1.15f,0,5.6f);U(box(q,V(0,.62f,0),V(.42f,.1f,.95f),.06f),PAPER);U(box(q,V(0,.45f,0),V(.45f,.03f,1.0f),.02f),METAL);f3 a=V(fabsf(q.x),q.y,fabsf(q.z));U(cap(a,V(.42f,0,.95f),V(.42f,.95f,.95f),.025f,.025f),METAL);U(cap(a,V(0,.95f,.95f),V(.42f,.95f,.95f),.025f,.025f),METAL);U(cap(a,V(.2f,.45f,.95f),V(.2f,.95f,.95f),.015f,.015f),METAL);}
  {/* wheelchair-like chair */f3 q=p-V(-1.0f,0,4.0f);q=ry(q,-.7f);f3 a=V(fabsf(q.x),q.y,q.z);U(box(q,V(0,.5f,0),V(.25f,.03f,.25f),.02f),WOOD);U(box(q,V(0,.88f,.25f),V(.25f,.16f,.02f),.02f),WOOD);U(cap(a,V(.23f,0,-.23f),V(.23f,.5f,-.23f),.02f,.02f),WOOD);U(cap(a,V(.23f,0,.27f),V(.23f,1.0f,.25f),.02f,.02f),WOOD);}
  break;}
 case 4:{/* archive hall */
  U(p.y,FLOOR);float ax=fabsf(p.x);float zc=rep(p.z,3.f);U(cyl(V(ax,p.y,zc),V(2.7f,2.5f,1.5f),.26f+.02f*cosf(atan2f(zc-1.5f,ax-2.7f)*14),2.6f),STONE);U(cyl(V(ax,p.y,rep(p.z+1.5f,3.f)),V(2.7f,.12f,0),.4f,.14f),STONE);U(cyl(V(ax,p.y,rep(p.z+1.5f,3.f)),V(2.7f,4.95f,0),.42f,.16f),STONE);
  /* shelves */{float sx=ax-4.1f;float sh=box(V(sx,p.y,zc),V(0,2.4f,0),V(.45f,2.4f,1.38f),.02f);float yy=rep(p.y,.55f);float hole=mx(mx(-sx-.6f,fabsf(yy)-.23f),fabsf(zc)-1.28f);hole=mx(hole,sx-.2f);sh=mx(sh,-hole);U(sh,WOOD);
   float bi=floorf(zc/.085f+.5f);float ly=floorf(p.y/.55f+.5f);float bh=.13f+.08f*hash(bi,ly,floorf(p.z/3+.5f));float bk=box(V(sx,yy,zc-bi*.085f),V(-.14f,-.23f+bh,0),V(.2f,bh,.036f),.008f);if(p.y<4.6f)U(mx(bk,fabsf(zc)-1.26f)*.9f,PAPER);}
  /* vault */{float v=5.1f-p.y;float r=2.95f-sqrtf(p.x*p.x+(p.y-5.1f)*(p.y-5.1f));float c=p.y>5.1f?r:(ax>2.95f?v:9);U(c*.9f,PLASTER);U(p.y>5.1f?mx(r-.14f,fabsf(rep(p.z+1.5f,3.f))-.17f):9,STONE);U(mx(5.55f-ax*0-5.55f+4.65f-ax,-9),PLASTER);}
  /* balance scale */{f3 q=p-V(0,0,8.2f);U(cyl(q,V(0,.15f,0),.6f,.15f),GOLD);U(cap(q,V(0,.2f,0),V(0,2.5f,0),.07f,.045f),GOLD);f3 e=V(1.15f,2.62f,0),f=V(-1.15f,2.2f,0);U(cap(q,e,f,.04f,.04f),GOLD);U(sph(q,V(0,2.5f,0),.1f),GOLD);for(int k=0;k<2;k++){f3 t=k?e:f;float y=t.y-1.25f;f3 r=q-V(t.x,y,0);float bowl=mx(fabsf(len(r-V(0,.35f,0))-.55f)-.015f,r.y);U(bowl,GOLD);f3 rr=V(fabsf(r.x),r.y,r.z);U(cap(rr,V(.42f,0,0),V(0,1.25f,0),.01f,.01f),GOLD);}}
  /* back wall with rose window */{float w=16.5f-p.z;float o=sqrtf(p.x*p.x+(p.y-4.6f)*(p.y-4.6f))-1.7f;U(mx(w,-o),STONE);U(17.f-p.z,LAMP);float a=atan2f(p.x,p.y-4.6f);U(mx(fabsf(p.z-16.5f)-.1f,mn(fabsf(sinf(a*4))*fabsf(o+1.7f)*.25f-.04f,fabsf(o+.8f)-.06f)),STONE);}
  break;}
 case 5:{/* cloister: arcade with lamps around a garden */
  U(p.y,FLOOR);float zc=rep(p.z,2.4f);{float w=fabsf(p.x+1.7f)-.2f;w=mx(w,p.y-3.6f);w=smax(w,-arch(zc,p.y-.75f*0,.88f,1.75f),.03f);U(w*.9f,STONE);U(mn(cyl(V(p.x+1.7f,p.y,rep(p.z+1.2f,2.4f)),V(0,1.75f,0),.36f,.07f),cyl(V(p.x+1.7f,p.y,rep(p.z+1.2f,2.4f)),V(0,.1f,0),.38f,.1f)),STONE);U(cyl(V(p.x+1.7f,p.y,rep(p.z+1.2f,2.4f)),V(0,.9f,0),.23f,.9f),STONE);}
  U(2.2f-p.x,PLASTER);{float y0=p.y-2.7f,xx=p.x-.25f;float r=2.02f-sqrtf(xx*xx+y0*y0);if(p.x>-1.7f)U((y0>0?r:9)*.9f,PLASTER);if(p.x>-1.7f&&y0>0)U(mx(r-.12f,fabsf(rep(p.z+1.2f,2.4f))-.13f),STONE);}
  /* lamps */{f3 q=V(p.x-.25f,p.y,rep(p.z,4.8f));U(cap(q,V(0,4.7f,0),V(0,3.2f,0),.012f,.012f),DARK);U(sph(q,V(0,3.02f,0),.17f),LAMP);U(torz(rx(q-V(0,3.02f,0),1.57f),V(0,0,0),.19f,.02f),DARK);}
  /* two chairs facing each other */for(int k=0;k<2;k++){f3 q=p-V(k?1.25f:-.45f,0,5.0f);q=ry(q,k?-1.2f:1.2f);U(box(q,V(0,.42f,0),V(.33f,.1f,.32f),.07f),CLOTH);U(box(rx(q-V(0,.85f,.3f),-.15f),V(0,0,0),V(.33f,.42f,.08f),.07f),CLOTH);f3 a=V(fabsf(q.x),q.y,q.z);U(box(a,V(.34f,.6f,.02f),V(.06f,.06f,.3f),.04f),WOOD);U(cap(a,V(.28f,0,-.25f),V(.28f,.4f,-.25f),.03f,.03f),WOOD);U(cap(a,V(.28f,0,.28f),V(.28f,.4f,.28f),.03f,.03f),WOOD);}
  /* garden */{float t=1e9f;f3 q=p-V(-5.5f,0,7);t=sph(q,V(0,2.6f,0),1.7f)+.7f*(fbm(p*2.2f,4)-.5f);U(t*.5f,LEAF);U(cap(q,V(0,0,0),V(.2f,2,0),.2f,.12f),WOOD);U(box(V(p.x,p.y,rep(p.z,5)),V(-3.6f,.35f,0),V(.45f,.4f,2.1f),.1f)+.12f*(fbm(p*6,2)-.5f),LEAF);U(p.x+9.5f+.3f*fbm(p*1.5f,3),PLASTER);}
  U(19-p.z,PLASTER);break;}
 case 6:{/* bridge over a misty gorge */
  float c=.9f*sinf(p.z*.0f);float ax=fabsf(p.x-c);float top=.12f*sinf(p.z*.25f);float dk=box(V(ax,p.y,0),V(0,top-.35f,0),V(1.35f,.35f,1),.02f);dk=mx(ax-1.35f,mx(p.y-top,-(p.y-top+.7f)));U(dk,STONE);U(mx(fabsf(ax-1.25f)-.13f,fabsf(p.y-top-.33f)-.34f),STONE);U(box(V(ax,p.y,rep(p.z,2.6f)),V(1.25f,top+.5f,0),V(.2f,.55f,.2f),.03f),STONE);U(sph(V(ax,p.y,rep(p.z,5.2f)),V(1.25f,top+1.24f,0),.15f),LAMP);
  {float zc=rep(p.z,5.2f);float w=mx(ax-1.1f,p.y+.6f);w=mx(w,-(arch(zc,p.y+7.2f,2.05f,4.2f)));U(w*.9f,STONE);}
  {float cd=4.6f+3.6f*fbm(p*V(.3f,.16f,.3f),4)+.1f*mx(p.y,0)-ax;U(mn(cd*.5f,3),GRND);}
  {float g=24-p.z;float ar=arch(p.x-c,p.y,1.0f,2.4f);float w=mx(g,p.y-5.5f);w=mx(w,ax-2.6f);w=mx(w,-ar);U(w,STONE);U(box(V(ax,p.y,p.z),V(2.9f,3.2f,25),V(.9f,4.2f,1.2f),.05f),STONE);}
  break;}
 case 7:{/* citadel with a long stair */
  float zz=mx(p.z-2,0);float st=.24f;float sl=zz*.42f;float h=mn((floorf(sl/st)*st),4.6f);float stair=mx((p.y-h)*.7f,fabsf(p.x)-1.8f);U(mx(stair,-20),STONE);U(p.y+.25f*0,FLOOR);
  float hill=(p.y-mn(sl*1.02f,4.7f)+.5f*mx(0,2.4f-fabsf(p.x)*0)*0+1.5f*fbm(V(p.x*.4f,2,p.z*.4f),4)-.55f-.0f);U(mx(hill*.55f,1.8f-fabsf(p.x)),GRND);
  U(mx(fabsf(fabsf(p.x)-1.95f)-.16f,mx(p.y-mn(sl,4.6f)-.55f,-(p.y-mn(sl,4.6f)+1.5f))*.8f),STONE);
  f3 q=p-V(0,4.5f,17.5f);float ax=fabsf(q.x);{float w=box(q,V(0,1.8f,0),V(6.2f,2.0f,.7f),.02f);w=mx(w,-mx(arch(q.x,q.y,.95f,1.7f),-9));float cr=box(V(rep(q.x,.8f),q.y,q.z),V(0,4.0f,0),V(.24f,.25f,.7f),.01f);w=mn(w,mx(cr,ax-6.2f));U(w,STONE);}
  U(mx(box(q,V(0,1.7f,.8f),V(1.2f,1.9f,.1f),0),-9),LAMP);
  {f3 a=V(ax,q.y,q.z);U(cyl(a,V(2.0f,2.8f,-.1f),.85f,3.0f),STONE);U(cyl(a,V(2.0f,5.95f,-.1f),1.0f,.3f),STONE);U(cyl(a,V(6.1f,2.6f,.2f),1.1f,3.3f),STONE);U(mx(sqrtf((a.x-2)*(a.x-2)+a.z*a.z)*.85f+(a.y-8.6f)*.5f,6.2f-a.y),DARK);U(mx(sqrtf((a.x-6.1f)*(a.x-6.1f)+a.z*a.z)*.85f+(a.y-8.6f)*.5f,5.9f-a.y),DARK);f3 t=q-V(0,0,4);U(box(t,V(0,5,0),V(1.7f,5.2f,1.7f),.05f),STONE);U(mx((mx(fabsf(t.x),fabsf(t.z)))*.86f+(t.y-13.6f)*.5f,10.1f-t.y),DARK);U(box(V(fabsf(t.x)-.6f,t.y,t.z),V(0,8.2f,-1.7f),V(.2f,.55f,.06f),.0f),LAMP);}
  break;}
 default:{/* exam room */
  U(p.y,FLOOR);U(3.5f-p.y,PLASTER);U(11.5f-p.z,PLASTER);U(4.6f-p.x,PLASTER);
  {float zc=rep(p.z,2.3f);float w=p.x+4.0f;w=mx(w,-1);float o=mx(fabsf(p.y-1.95f)-.85f,fabsf(zc)-.92f);w=mx(p.x+4.0f,-9);float wall=mx(-(p.x+4.0f)*-1.f,-9);(void)wall;(void)w;float in=p.x+4.f;/*>0 room*/float sl=mx(-in*-1,0);(void)sl;float d=mx(fabsf(p.x+4.12f)-.12f,-o);U(d,PLASTER);/* jalousie blades */float yy=rep(p.y,.17f);f3 q=V(p.x+4.12f,yy,zc);q=rz(q,.65f);if(!nobl)U(mx(box(q,V(0,0,0),V(.085f,.008f,1.f),.004f),o)*.9f,WATER);U(mx(fabsf(p.x+4.12f)-.05f,mx(o,fabsf(fabsf(zc)-.0f)-.03f)),WOOD);}
  /* blackboard */U(box(p,V(.2f,1.9f,11.45f),V(2.7f,.85f,.06f),.01f),GREEN);U(box(p,V(.2f,1.9f,11.47f),V(2.8f,.95f,.05f),.01f),WOOD);U(box(p,V(.2f,.98f,11.35f),V(2.7f,.03f,.09f),.01f),WOOD);
  /* fan */{f3 q=p-V(.6f,2.95f,5.6f);U(cap(q,V(0,.6f,0),V(0,0,0),.03f,.03f),DARK);U(cyl(q,V(0,0,0),.14f,.07f),DARK);for(int k=0;k<3;k++){f3 r=ry(q,k*2.094f+.4f);U(box(r,V(.6f,-.02f,0),V(.45f,.012f,.09f),.01f),WOOD);}}
  /* tablet arm chairs */{float ix=cl(floorf((p.x-.35f)/1.55f+.5f),-2,2),iz=cl(floorf((p.z-5.2f)/1.55f+.5f),0,3);if(!(ix==0&&iz==0)){f3 q=p-V(ix*1.55f+.35f,0,iz*1.55f+5.2f);q=ry(q,(hash(ix,iz,3)-.5f)*.25f);q.x=-q.x;q.z=-q.z;f3 a=V(fabsf(q.x),q.y,q.z);U(box(q,V(0,.45f,0),V(.23f,.02f,.22f),.01f),WOOD);U(box(rx(q-V(0,.85f,-.25f),.12f),V(0,0,0),V(.23f,.13f,.012f),.01f),WOOD);U(cap(a,V(.21f,0,-.26f),V(.21f,.98f,-.27f),.016f,.016f),METAL);U(cap(a,V(.21f,0,.2f),V(.21f,.45f,.2f),.016f,.016f),METAL);U(cap(a,V(.21f,.45f,.2f),V(.21f,.45f,-.25f),.016f,.016f),METAL);U(box(ry(q-V(-.17f,.72f,.17f),-.1f),V(0,0,0),V(.15f,.014f,.27f),.01f),WOOD);U(cap(q,V(-.24f,.45f,.2f),V(-.24f,.72f,.2f),.014f,.014f),METAL);if(hash(ix,iz,8)>.3f)U(box(ry(q-V(-.17f,.74f,.18f),.12f),V(0,0,0),V(.105f,.004f,.148f),.0f),PAPER);}else{float dd=len(V(p.x-.35f,0,p.z-5.2f));U(mx(.35f,.8f-dd),WOOD);}}
  break;}}
 *mm=m;return b;}
static f3 normal(f3 p,float e){int m;float a=map(p+V(e,-e,-e),&m),b=map(p+V(-e,-e,e),&m),c=map(p+V(-e,e,-e),&m),d=map(p+V(e,e,e),&m);return nrm(V(1,-1,-1)*a+V(-1,-1,1)*b+V(-1,1,-1)*c+V(1,1,1)*d);}
static float shadow(f3 o,f3 d,float k){float r=1,t=.05f;for(int i=0;i<60&&t<16;i++){int m;float h=map(o+d*t,&m);if(h<.002f&&m==LAMP)return K==3?1:r;if(h<.002f)return 0;r=mn(r,k*h/t);t+=cl(h,.03f,.8f);}return r*r*(3-2*r);}
static float ao(f3 p,f3 n){float s=0,w=1;for(int i=1;i<=5;i++){float h=.09f*i*i*.6f;int m;s+=(h-map(p+n*h,&m))*w;w*=.6f;}return cl(1-.75f*s,0,1);}
static f3 sky(f3 d){float y=mx(d.y,0);f3 c=mix3(HOR,SKY,powf(cl(y*1.5f,0,1),.6f));float s=cl(dot3(d,SUN),0,1);c+=SC*(.05f*powf(s,6)+.12f*powf(s,60)+(s>.9994f?2.f:0));float cl1=fbm(V(d.x/(y+.12f)*.8f,1,d.z/(y+.12f)*.8f),5);c=mix3(c,mix3(HOR,V(1,1,1)*dot3(HOR,V(.4f,.4f,.4f)),.5f)*1.15f,ss(.5f,.75f,cl1)*ss(0,.2f,y)*.55f);return c;}
static f3 lampC,lampP[6];static int nL;
static f3 trace(f3 ro,f3 rd,int dep){float t=.02f;int m=0,hit=0;for(int i=0;i<(dep?110:260);i++){float d=map(ro+rd*t,&m);if(d<.0008f*t+.0006f){hit=1;break;}t+=d*.9f;if(t>60)break;}
 f3 sk=sky(rd);int indoor=K==3||K==4||K==8;f3 col=indoor?SC*.5f:sk;f3 p=ro+rd*t;
 if(hit){f3 n=normal(p,.0012f*t+.0008f);f3 al=V(.3f,.3f,.3f);float ro_=.8f,ref=0;f3 em=V(0,0,0);float nz=fbm(p*3,4),n2=fbm(p*14,3);
  switch(m){case GRND:al=mix3(V(.13f,.1f,.06f),V(.15f,.18f,.07f),ss(.35f,.6f,nz)*n.y)*(.5f+n2);break;case STONE:al=mix3(V(.34f,.32f,.28f),V(.2f,.21f,.2f),nz)*(.55f+.75f*n2);if(K<2||K==6)al=mix3(al,V(.12f,.17f,.07f),ss(.45f,.7f,fbm(p*1.7f,3))*cl(n.y*.7f+.3f,0,1)*.8f);if(K==7||K==4||K==6||K==5){float r=floorf(p.y/.42f);float u=fabsf(n.x)>.6f?p.z:p.x;float bx=fabsf(rep(u+(fmodf(fabsf(r),2)>.5f?.42f:0),.84f))-.41f,by=fabsf(rep(p.y,.42f))-.2f;if(mx(bx,by)>-.012f&&fabsf(n.y)<.5f)al*=.62f;al*=.85f+.3f*hash(floorf(u/.84f),r,2);}break;
   case WATER:al=V(.02f,.035f,.03f);ref=.9f;ro_=.1f;if(K!=8){n=nrm(n+V(.05f*(noise(p*V(5,1,2.2f))-.5f),0,.08f*(noise(p*V(5,1,2.2f)+9)-.5f)));}else{al=V(.35f,.42f,.42f);em=V(.35f,.42f,.42f)*SC*.25f;ref=.15f;}break;
   case GRASS:al=V(.26f,.23f,.09f)*(.6f+.8f*n2);break;case GREEN:if(K==8){al=V(.035f,.09f,.068f)*(.8f+.6f*nz);float ch=0;f3 q=p-V(.2f,1.9f,0);/* chalk bell curve */float cy=-.45f+1.0f*expf(-q.x*q.x*1.4f);if(fabsf(q.x)<2.1f&&fabsf(q.y-cy)<.017f+.02f*fabsf(q.x*expf(-q.x*q.x*1.4f)))ch=.8f;if(fabsf(q.y+.5f)<.012f&&fabsf(q.x)<2.3f)ch=.8f;for(int k=-2;k<3;k++)if(fabsf(q.x-k*.6f)<.01f&&q.y<-.42f&&q.y>-.57f)ch=.8f;if(fabsf(q.x)<.01f&&q.y<.55f&&q.y>-.5f&&sinf(q.y*50)>0)ch=.6f;al=mix3(al,V(.75f,.75f,.7f),ch*(.55f+.45f*n2));}else{float bl=sinf(p.x*34+noise(p*4)*3)*sinf(p.z*34);al=mix3(V(.09f,.2f,.035f),V(.24f,.36f,.07f),.5f+.4f*bl)*(.6f+.7f*nz);}break;
   case WOOD:al=V(.21f,.115f,.055f)*(.55f+.9f*noise(p*V(5,34,8)));ro_=.45f;break;case PLASTER:al=(K==3?V(.33f,.42f,.36f):K==8?V(.62f,.63f,.55f):V(.58f,.5f,.38f))*(.72f+.45f*nz);if(K==3&&p.y>1.05f)al=V(.55f,.56f,.48f)*(.6f+.6f*nz);if(K==3){float st=ss(.55f,.75f,fbm(p*V(1.6f,.5f,1.6f)+4,4));al*=1-.5f*st;}if(K==8&&p.y<1.0f&&fabsf(n.y)<.5f)al=V(.16f,.3f,.24f)*(.8f+.4f*nz);break;
   case MIRROR:al=V(.02f,.03f,.03f);ref=1;ro_=.02f;break;case GOLD:al=V(.42f,.26f,.08f)*(.6f+.7f*n2);ro_=.3f;ref=.25f;break;case DARK:al=V(.06f,.065f,.07f)*(.6f+.8f*n2);break;
   case PAPER:al=K==4?mix3(V(.3f,.1f,.06f),V(.12f,.2f,.17f),hash(floorf(p.z/.085f+.5f),floorf(p.y/.55f+.5f),4))*(.6f+hash(floorf(p.z/.085f+.5f),floorf(p.y/.55f+.5f),6)):V(.74f,.73f,.66f);break;
   case LAMP:return K==3?(p.x<0?V(2.6f,2.9f,2.7f):V(.35f,.42f,.36f)):K==4?V(3.2f,2.7f,1.8f):K==2?V(2.4f,1.35f,.45f):V(3.2f,1.8f,.7f);
   case LEAF:al=mix3(V(.05f,.12f,.025f),V(.2f,.27f,.06f),nz)*(.5f+n2);break;case METAL:al=V(.25f,.26f,.26f);ro_=.35f;ref=.12f;break;case CLOTH:al=V(.2f,.055f,.04f)*(.7f+.5f*n2);break;
   default:{if(K==3){float c=(((int)floorf(p.x*2+100)+(int)floorf(p.z*2+100))&1);al=c?V(.38f,.38f,.32f):V(.09f,.14f,.12f);ref=.28f;ro_=.2f;}else if(K==8){float c=hash(floorf(p.x*5),floorf(p.z*.7f+hash(floorf(p.x*5),1,1)*5),1);al=V(.25f,.14f,.07f)*(.6f+.5f*c)*(.7f+.5f*noise(p*V(30,1,3)));ref=.16f;}else if(K==2){al=V(.09f,.1f,.11f)*(.5f+nz);ref=.6f;n=nrm(n+V(.05f*(noise(p*6)-.5f),0,.05f*(noise(p*6+5)-.5f)));}else{float a=fabsf(rep(p.x,.7f))-.335f,c=fabsf(rep(p.z,.7f))-.335f;al=V(.3f,.27f,.22f)*(.6f+.7f*n2)*(mx(a,c)>0?.5f:1);ref=K==4?.25f:.1f;}}}
  float o=ao(p,n),s=shadow(p+n*.015f,SUN,K==8?90:K==3?40:14);if(K==8){nobl=1;s=shadow(p+n*.015f,SUN,60);nobl=0;float tt=(p.x+4.12f)/-SUN.x;float hy=p.y+SUN.y*tt;s*=.25f+.75f*ss(.02f,.05f,fabsf(rep(hy,.17f)));}f3 amb=mix3(HOR,SKY,n.y*.5f+.5f);
  col=al*(SC*cl(dot3(n,SUN),0,1)*s+amb*o*(indoor?.42f:.75f)*(.6f+.4f*n.y+.2f))+em;
  for(int i=0;i<nL;i++){f3 L=lampP[i]-p;float d2=dot3(L,L);L=nrm(L);col+=al*lampC*cl(dot3(n,L)*.7f+.3f,0,1)/(1+d2*.55f)*o;}
  f3 hv=nrm(SUN-rd);col+=SC*powf(cl(dot3(n,hv),0,1),mixf(120,8,ro_))*(1-ro_)*.35f*s;
  if(ref>0&&!dep){f3 r=rd-n*2*dot3(rd,n);float fr=ref*(m==MIRROR?1:mixf(.12f,1,powf(1-cl(-dot3(rd,n),0,1),3)));col=mix3(col,trace(p+n*.02f,r,1)*(m==MIRROR?V(.82f,.9f,.88f):V(1,1,1)),fr);}
  float f=1-expf(-FD*mx(t-(K==0||K==6?1.5f:3),0)*(K==6?mixf(2.6f,.7f,ss(-5,2.5f,p.y)):K==0?mixf(1.7f,.6f,ss(0,3,p.y)):1));f3 fc=FOG+SC*.06f*powf(cl(dot3(rd,SUN),0,1),5);col=mix3(col,fc,f);}
 else if(K==6||K==0||K==1||K==7)col=mix3(col,FOG,K==1?.12f:ss(.35f,-.1f,rd.y)*.85f);
 return col;}
int main(int c,char**v){int W=atoi(v[2]),H=atoi(v[3]),S=atoi(v[4]);K=atoi(v[5]);
 f3 ro,ta;float zm=1.5f,ex=.8f;nL=0;lampC=V(0,0,0);
 switch(K){
 case 0:SUN=nrm(V(-.5f,.3f,.75f));SC=V(3.1f,2.5f,1.6f);SKY=V(.2f,.38f,.42f);HOR=V(.72f,.72f,.55f);FOG=V(.52f,.6f,.5f);FD=.07f;ro=V(0,1.5f,-3.2f);ta=V(0,2.15f,6);break;
 case 1:SUN=nrm(V(.75f,.5f,.15f));SC=V(3.6f,2.9f,1.8f);SKY=V(.2f,.42f,.62f);HOR=V(.75f,.8f,.72f);FOG=V(.66f,.74f,.68f);FD=.03f;ro=V(0,2.9f,-3.f);ta=V(0,2.9f,6);break;
 case 2:SUN=nrm(V(-.4f,.55f,-.35f));SC=V(.55f,.8f,.95f);SKY=V(.035f,.09f,.12f);HOR=V(.12f,.24f,.26f);FOG=V(.1f,.2f,.215f);FD=.055f;ro=V(.0f,1.55f,-3.6f);ta=V(0,1.75f,5);ex=1.5f;lampC=V(3.2f,1.7f,.6f);nL=4;lampP[0]=V(-4.2f,1.5f,3.4f);lampP[1]=V(4.2f,1.5f,3.4f);lampP[2]=V(-4.2f,1.5f,10);lampP[3]=V(4.2f,1.5f,10);break;
 case 3:SUN=nrm(V(-.8f,.42f,-.08f));SC=V(5.4f,5.6f,4.8f);SKY=V(.3f,.4f,.36f);HOR=V(.2f,.27f,.24f);FOG=V(.17f,.23f,.2f);FD=.075f;ro=V(-.1f,1.5f,-.6f);ta=V(0,1.5f,8);zm=1.25f;ex=.9f;break;
 case 4:SUN=nrm(V(.0f,.42f,1));SC=V(3.4f,2.7f,1.6f);SKY=V(.5f,.42f,.3f);HOR=V(.42f,.32f,.21f);FOG=V(.5f,.38f,.23f);FD=.035f;ro=V(0,1.55f,-1.4f);ta=V(0,2.35f,8);zm=1.3f;ex=1.f;lampC=V(1.6f,1.1f,.55f);nL=3;lampP[0]=V(0,4,3);lampP[1]=V(0,4,8);lampP[2]=V(0,4,13);break;
 case 5:SUN=nrm(V(-.72f,.42f,.12f));SC=V(3.7f,2.3f,1.15f);SKY=V(.16f,.27f,.4f);HOR=V(.75f,.5f,.32f);FOG=V(.5f,.38f,.27f);FD=.03f;ro=V(.35f,1.55f,-1.6f);ta=V(.1f,1.75f,6);zm=1.35f;ex=.95f;lampC=V(2.6f,1.4f,.5f);nL=4;for(int i=0;i<4;i++)lampP[i]=V(.25f,3.0f,i*4.8f);break;
 case 6:SUN=nrm(V(.45f,.42f,.75f));SC=V(3.2f,2.8f,2.1f);SKY=V(.32f,.48f,.52f);HOR=V(.72f,.77f,.72f);FOG=V(.6f,.68f,.65f);FD=.055f;ro=V(-.15f,1.95f,-2.5f);ta=V(0,1.75f,7);zm=1.35f;break;
 case 7:SUN=nrm(V(-.55f,.32f,-.45f));SC=V(3.9f,2.2f,1.1f);SKY=V(.14f,.24f,.36f);HOR=V(.85f,.55f,.36f);FOG=V(.6f,.44f,.35f);FD=.016f;ro=V(0,1.7f,-4.5f);ta=V(0,5.3f,12);zm=1.35f;ex=.95f;lampC=V(4,2.2f,.8f);nL=1;lampP[0]=V(0,6,15.5f);break;
 default:SUN=nrm(V(-.8f,.52f,-.25f));SC=V(5.6f,4.9f,3.6f);SKY=V(.62f,.66f,.6f);HOR=V(.5f,.52f,.45f);FOG=V(.6f,.6f,.48f);FD=.012f;ro=V(.75f,1.5f,2.3f);ta=V(-.35f,1.42f,8);zm=1.12f;ex=1.1f;}
 f3 f=nrm(ta-ro),r=nrm(cross3(V(0,1,0),f)),u=cross3(f,r);float asp=(float)W/H;float*px=calloc(W*H*4,4);
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){f3 a=V(0,0,0);for(int s=0;s<S*S;s++){float X=((x+(s%S+.5f)/S)/W*2-1)*asp,Y=1-(y+(s/S+.5f)/S)/H*2;f3 q=trace(ro,nrm(f*zm+r*X+u*Y),0);a+=aces(q*ex);}a/=(float)(S*S);px[(y*W+x)*4]=a.x;px[(y*W+x)*4+1]=a.y;px[(y*W+x)*4+2]=a.z;px[(y*W+x)*4+3]=1;}
 pam(v[1],px,W,H);return 0;}
