#include <cstdio>
#include <cmath>
#include <algorithm>
using namespace std;
constexpr int X=144,Y=256,Z=40,N=X*Y*Z;
unsigned char V[8*N],ink[8*N],L[N],out[N*4];
float sky[N],soft[N],dim[N],diffuse[N],nextPass[N];
int main(){
 fread(V,1,8*N,fopen("vox.bin","rb"));fread(L,1,N,fopen("light.bin","rb"));
 fread(ink,1,8*N,fopen("ink.bin","rb"));
 const int M=144;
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
 // Two diffuse bounces on the occupied geometry. Retain the scalar sky 
 // channel for directional lighting and encode the coloured return separately.
 struct RGB {float r,g,b;};
 static RGB albedo[256],prevLight[N],nextLight[N];
 for(auto& c:albedo)c={.67,.62,.56};
 for(int m:{0,4,8,18,36,41,46,48,72,74,75,76,77,79})albedo[m]={.81,.765,.69};
 for(int m:{21,22,23,24,25,26,27})albedo[m]={.53,.32,.16};
 for(int m:{52,53,54,69})albedo[m]={.25,.115,.056};
 for(int m:{2,3,7,17,29,63,67})albedo[m]={.37,.19,.076};
 for(int m:{28,45,66})albedo[m]={.045,.04,.038};
 for(int m:{5,44})albedo[m]={.28,.39,.45};
 for(int m:{16,62})albedo[m]={.043,.069,.147};
 for(int m:{61,64})albedo[m]={.66,.35,.29};
 albedo[50]={.31,.026,.046};
 for(int m:{9,12,30,31})albedo[m]={.17,.23,.10};
 for(int i=0;i<N;i++)prevLight[i]={sky[i],sky[i],sky[i]};
 constexpr int samples=64;
 for(int pass=0;pass<2;pass++){
  #pragma omp parallel for schedule(dynamic,128)
  for(int i=0;i<N;i++){
   RGB sum{};
   if(dim[i]>.06f)for(int j=0;j<samples;j++){
    float a=(j+.5f)*2.39996323f+pass*1.25f,z=2*(j+.5f)/samples-1.f;
    float x=cos(a)*sqrt(1-z*z),y=sin(a)*sqrt(1-z*z);
    float u=(i%X)*2+1.1f,v=(i/X%Y)*2+1.1f,w=(i/(X*Y))*2+1.1f;
    int last=i,prev=i;
    for(int k=0;k<200;k++){
     u+=x;v+=y;w+=z;
     if(u<1||v<1||w<1||w>=79||u>=287||v>=511)break;
     int U=u,VV=v,W=w,cell=(W*512+VV)*288+U;
     if(V[cell]){
      if(k>1){
       auto c=albedo[ink[cell]],f=prevLight[prev];
       sum.r+=c.r*f.r;sum.g+=c.g*f.g;sum.b+=c.b*f.b;
      }
      break;
     }
     if((k&1)==0){prev=last;last=((W/2)*Y+VV/2)*X+U/2;}
    }
   }
   nextLight[i]={sky[i]+sum.r/samples,sky[i]+sum.g/samples,sky[i]+sum.b/samples};
  }
  copy(nextLight,nextLight+N,prevLight);
 }
 static float transfer[N];
 for(int i=0;i<N;i++)diffuse[i]=.25f*prevLight[i].r+.63f*prevLight[i].g+.12f*prevLight[i].b;
 for(int n=0;n<3;n++){
  for(int i=0;i<N;i++){
   auto rgb=prevLight[i];transfer[i]=max(0.f,(n==0?rgb.r:n==1?rgb.g:rgb.b)-sky[i]);
  }
  const char* names[]={"red.bin","green.bin","blue.bin"};
  fwrite(transfer,4,N,fopen(names[n],"wb"));
 }
 fwrite(diffuse,4,N,fopen("sky.bin","wb"));fwrite(soft,4,N,fopen("soft.bin","wb"));fwrite(dim,4,N,fopen("dim.bin","wb"));
}
