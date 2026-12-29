#include <cmath>
#include <algorithm>
using namespace std;
struct P{float x,y,z;
 P operator-(P a){return {x-a.x,y-a.y,z-a.z};}
 P operator+(P a){return {x+a.x,y+a.y,z+a.z};}
 P operator*(float f){return {x*f,y*f,z*f};}
 float len(){return sqrt(x*x+y*y+z*z);}
};
extern "C" void draw(unsigned char *vol,unsigned char *block, float *s,unsigned char *ink,int n,int flags,int mat){
 for(int i=0;i<n;i++,s+=18){
 P a=*(P*)s,b=*(P*)(s+6),c=*(P*)(s+12);
 if((c-b).len()>(a-b).len()) swap(a,c);
 if((c-a).len()>(a-b).len()) swap(b,c);
 P d=b-a,t=c-a; int k=1+int(d.len()*47);
 for(int j=0;j<=k;j++){
  float u=j/float(k); P v=a+t*u;
  for(int l=0;l<=k-j;l++){
   P p=v+d*(l/float(k));
   int x=int((p.x+2.5f)*20),y=int((p.y+2)*20),z=int((p.z+.4f)*20);
   if(x<0||x>=288||y<0||y>=512||z<0||z>=80)continue;
   if(flags&1){int cell=(z*512+y)*288+x;vol[cell]=255;ink[cell]=mat;}
   if((flags&2)&&p.z>.155f&&p.z<1.88f)block[y*288+x]=255;
  }
 }
 }
}
