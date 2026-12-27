#include <cstdio>
#include <cmath>
#include <algorithm>
using namespace std;
constexpr int X=144,Y=256,Z=40,N=X*Y*Z;
unsigned char V[8*N],L[N],out[N*4];
float sky[N],soft[N],dim[N];
int main(){
 fread(V,1,8*N,fopen("vox.bin","rb"));fread(L,1,N,fopen("light.bin","rb"));
 const int M=112;
 float dx[M],dy[M],dz[M];
 for(int j=0;j<M;j++){
  float a=j*2.39996323, b=(j+.5)/M*1.35-.35;
  dx[j]=-abs(cos(a))*sqrt(1-b*b);dy[j]=sin(a)*sqrt(1-b*b);
  if(j%4==0)dx[j]=-dx[j],dy[j]=-abs(dy[j]);dz[j]=b;
 }
 #pragma omp parallel for schedule(dynamic)
 for(int i=0;i<N;i++){
 int x=(i%X)*2+1,y=(i/X%Y)*2+1,z=(i/(X*Y))*2+1;
 float sun=0,lit=0,ao=0;
 if(z>6&&z<76&&x<279&&y<486)for(int j=0;j<M;j++){
  float a=x+.1,b=y+.1,c=z+.1;
  float lum=0;
  int k=0;
  for(;k<220;k++){
   a+=dx[j];b+=dy[j];c+=dz[j];
   if(a<39&&b>41||b<30&&a<278){sun+=1;break;}
   if(a<1||b<1||c<1||c>=79||a>=287||b>=511)break;
   int u=a,v=b,w=c;
   if(k%2==0&&k>2)lum=max(lum,L[((w/2)*Y+v/2)*X+u/2]/(255.f+.58f*k*k));
   if(V[(w*512+v)*288+u])break;
  }
  ao+=min(1.f,k*.057f);lit+=lum;
 }
 sky[i]=sun/M;soft[i]=lit/M;dim[i]=ao/M;
 }
 fwrite(sky,4,N,fopen("sky.bin","wb"));fwrite(soft,4,N,fopen("soft.bin","wb"));fwrite(dim,4,N,fopen("dim.bin","wb"));
}
