/* Small signed-distance-field renderer used to make the RPsy artwork. Build: see build.sh */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef float f3 __attribute__((ext_vector_type(3)));
#define V(a,b,c) ((f3){(a),(b),(c)})
#define PI 3.14159265f
static inline float dot3(f3 a,f3 b){f3 c=a*b;return c.x+c.y+c.z;}
static inline float len(f3 a){return sqrtf(dot3(a,a));}
static inline f3 nrm(f3 a){return a/(len(a)+1e-9f);}
static inline f3 cross3(f3 a,f3 b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float mx(float a,float b){return a>b?a:b;}
static inline float mn(float a,float b){return a<b?a:b;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline float mixf(float a,float b,float t){return a+(b-a)*t;}
static inline f3 mix3(f3 a,f3 b,float t){return a+(b-a)*t;}
static inline float smin(float a,float b,float k){float h=mx(k-fabsf(a-b),0)/k;return mn(a,b)-h*h*k*.25f;}
static inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
static inline float hash(float x,float y,float z){unsigned h=(unsigned)(int)x*374761393u+(unsigned)(int)y*668265263u+(unsigned)(int)z*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777215.f;}
static float noise(f3 p){float ix=floorf(p.x),iy=floorf(p.y),iz=floorf(p.z);float x=p.x-ix,y=p.y-iy,z=p.z-iz;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
#define H(a,b,c) hash(ix+a,iy+b,iz+c)
 return mixf(mixf(mixf(H(0,0,0),H(1,0,0),x),mixf(H(0,1,0),H(1,1,0),x),y),mixf(mixf(H(0,0,1),H(1,0,1),x),mixf(H(0,1,1),H(1,1,1),x),y),z);}
static float fbm(f3 p,int n){float a=.5f,s=0;for(int i=0;i<n;i++){s+=a*noise(p);p=p*2.03f+V(3.1f,1.7f,5.3f);a*=.5f;}return s;}
static inline float sph(f3 p,f3 c,float r){return len(p-c)-r;}
static inline float ell(f3 p,f3 c,f3 r){p-=c;float k0=len(p/r),k1=len(p/(r*r));return k0*(k0-1)/(k1+1e-9f);}
static inline float cap(f3 p,f3 a,f3 b,float r1,float r2){f3 pa=p-a,ba=b-a;float h=cl(dot3(pa,ba)/dot3(ba,ba),0,1);return len(pa-ba*h)-mixf(r1,r2,h);}
static inline float box(f3 p,f3 c,f3 b,float r){p-=c;f3 q=V(fabsf(p.x),fabsf(p.y),fabsf(p.z))-b+r;f3 m=V(mx(q.x,0),mx(q.y,0),mx(q.z,0));return len(m)+mn(mx(q.x,mx(q.y,q.z)),0)-r;}
static inline float torz(f3 p,f3 c,float R,float r){p-=c;float a=sqrtf(p.x*p.x+p.y*p.y)-R;return sqrtf(a*a+p.z*p.z)-r;}
static inline f3 rx(f3 p,float a){float c=cosf(a),s=sinf(a);return V(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
static inline f3 ry(f3 p,float a){float c=cosf(a),s=sinf(a);return V(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
static inline f3 rz(f3 p,float a){float c=cosf(a),s=sinf(a);return V(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
static inline f3 hex(unsigned h){f3 c=V(((h>>16)&255)/255.f,((h>>8)&255)/255.f,(h&255)/255.f);return V(powf(c.x,2.2f),powf(c.y,2.2f),powf(c.z,2.2f));}
static inline f3 aces(f3 x){f3 r=(x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f);return V(cl(r.x,0,1),cl(r.y,0,1),cl(r.z,0,1));}
/* output: PAM RGBA on stdout */
static void pam(const char*fn,float*px,int W,int H){FILE*f=fopen(fn,"wb");fprintf(f,"P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n",W,H);for(int i=0;i<W*H;i++){float a=px[i*4+3];for(int k=0;k<3;k++){float v=a>0?px[i*4+k]/a:0;fputc((int)(powf(cl(v,0,1),1/2.2f)*255+.5f),f);}fputc((int)(cl(a,0,1)*255+.5f),f);}fclose(f);}
