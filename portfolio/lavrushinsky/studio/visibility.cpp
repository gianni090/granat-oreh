// Bake short-range cosine-weighted visibility only on upholstered meshes.
// The third tag byte is a material seed elsewhere, interpolated visibility here.
// Triangle BVH in metres, world space. No extra vertex stride or WebGL sampler.
#include <algorithm>
#include <array>
#include <cmath>
#include <vector>
#include <cstdint>
using namespace std;
struct Vec {
 float x,y,z;
 float axis(int i)const{return i==0?x:i==1?y:z;}
 Vec operator+(Vec p)const{return {x+p.x,y+p.y,z+p.z};}
 Vec operator-(Vec p)const{return {x-p.x,y-p.y,z-p.z};}
 Vec operator*(float s)const{return {x*s,y*s,z*s};}
 float dot(Vec p)const{return x*p.x+y*p.y+z*p.z;}
 Vec cross(Vec p)const{return {y*p.z-z*p.y,z*p.x-x*p.z,x*p.y-y*p.x};}
 Vec unit()const{return *this*(1.f/sqrtf(max(1.e-14f,dot(*this))));}
};
struct Vertex {
 uint16_t p[3]; uint8_t n[3],m,g,t;
 Vec pos()const{return {p[0]/2400.f,p[1]/2400.f,p[2]/2400.f};}
 Vec norm()const{return Vec{n[0]-127.f,n[1]-127.f,n[2]-127.f}.unit();}
 bool fabric()const{return m==61||m==62||m==50||m==1||m==6||m==10||m==11||m==31||m==33||m==39||m==44;}
};
static_assert(sizeof(Vertex)==12);
struct Tri{Vec a,b,c,mid;};
struct Node {
 Vec lo{100,100,100},hi{-100,-100,-100};
 int start,end,left=-1,right=-1;
 void expand(Vec p){
  lo={min(lo.x,p.x),min(lo.y,p.y),min(lo.z,p.z)};
  hi={max(hi.x,p.x),max(hi.y,p.y),max(hi.z,p.z)};
 }
};
struct Scene {
 vector<Node> nodes;
 vector<Tri> tris;
 int build(int begin,int end){
  int id=nodes.size();
  nodes.emplace_back();
  Node b;b.start=begin;b.end=end;
  for(int i=begin;i<end;i++){auto& t=tris[i];b.expand(t.a);b.expand(t.b);b.expand(t.c);}
  if(end-begin>8){
   Vec d=b.hi-b.lo;
   int ax=d.x>d.y?0:1;if(d.z>d.axis(ax))ax=2;
   int mid=(begin+end)/2;
   nth_element(tris.begin()+begin,tris.begin()+mid,tris.begin()+end,
     [ax](const Tri& a,const Tri& b){return a.mid.axis(ax)<b.mid.axis(ax);});
   b.left=build(begin,mid);b.right=build(mid,end);
  }
  nodes[id]=b;return id;
 }
 void trace(int id,Vec o,Vec d,Vec inv,float& limit)const{
  auto& b=nodes[id];
  float near=0,far=limit;
  for(int k=0;k<3;k++){
   float a=(b.lo.axis(k)-o.axis(k))*inv.axis(k),e=(b.hi.axis(k)-o.axis(k))*inv.axis(k);
   near=max(near,min(a,e));far=min(far,max(a,e));
  }
  if(near>far)return;
  if(b.left>=0){trace(b.left,o,d,inv,limit);trace(b.right,o,d,inv,limit);return;}
  for(int i=b.start;i<b.end;i++){
   auto& t=tris[i];Vec edge=t.b-t.a,f=t.c-t.a,p=d.cross(f);
   float det=edge.dot(p);
   if(abs(det)<1.e-10f)continue;
   Vec a=o-t.a;float u=a.dot(p)/det;if(u<0||u>1)continue;
   Vec q=a.cross(edge);float v=d.dot(q)/det;if(v<0||v+u>1)continue;
   float hit=f.dot(q)/det;if(hit>.001f&&hit<limit)limit=hit;
  }
 }
};
extern "C" void bake_visibility(Vertex* v,int nv,const uint32_t* ix,int ni){
 Scene scene;
 for(int i=0;i<ni;i+=3){
  auto& p=v[ix[i]];
  if(p.g||p.m==37||p.m==51||p.m==20)continue;
  Vec a=p.pos(),b=v[ix[i+1]].pos(),c=v[ix[i+2]].pos();
  scene.tris.push_back({a,b,c,(a+b+c)*(1.f/3)});
 }
 scene.build(0,scene.tris.size());
 array<Vec,64> rays;
 for(int j=0;j<int(rays.size());j++){
  float r=sqrtf((j+.5f)/rays.size()),phi=j*2.39996323f;
  rays[j]={r*cosf(phi),r*sinf(phi),sqrtf(1-r*r)};
 }
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<nv;i++){
  if(!v[i].fabric())continue;
  Vec n=v[i].norm(),o=v[i].pos()+n*.002f;
  Vec u=n.cross(abs(n.z)<.92f?Vec{0,0,1}:Vec{1,0,0}).unit(),w=n.cross(u);
  float occl=0;
  for(auto a:rays){
   Vec d=u*a.x+w*a.y+n*a.z;
   auto inv=[](float x){return 1.f/(abs(x)<1.e-9f?1.e-9f:x);};
   float len=.24f;
   scene.trace(0,o,d,{inv(d.x),inv(d.y),inv(d.z)},len);
   occl+=(1-len/.24f)*(1-len/.24f);
  }
  v[i].t=uint8_t(roundf(255*(1-occl/rays.size())));
 }
}

// Orthographic height slices, for shadows below the 5 cm voxel resolution.
// Keep floors, rugs, moving doors, glass and the ceiling out of the caster set.
extern "C" void floor_mask(const Vertex* v,const uint32_t* ix,int ni,uint8_t* out){
 for(int i=0;i<ni;i+=3){
  auto& p=v[ix[i]];
  if(p.g||p.m==35||p.m==56||p.m==51||p.m==20||p.m==37)continue;
  Vec a=p.pos(),b=v[ix[i+1]].pos(),c=v[ix[i+2]].pos();
  float z=min({a.z,b.z,c.z})-3;
  if(z>.70f||max({a.z,b.z,c.z})<3.044f)continue;
  auto pixel=[](Vec d){return Vec{(d.x-.5f)*72.f,(d.y-1)*80.f,d.z-3};};
  a=pixel(a);b=pixel(b);c=pixel(c);
  Vec e=b-a,f=c-a;
  float det=e.x*f.y-e.y*f.x;
  if(abs(det)<1.e-6f)continue;
  int x0=max(0,int(min({a.x,b.x,c.x}))),x1=min(1023,int(max({a.x,b.x,c.x})));
  int y0=max(0,int(min({a.y,b.y,c.y}))),y1=min(2047,int(max({a.y,b.y,c.y})));
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
   float dx=x+.5f-a.x,dy=y+.5f-a.y;
   float u=(dx*f.y-dy*f.x)/det,w=(dy*e.x-dx*e.y)/det;
   if(u<0||w<0||u+w>1)continue;
   float h=a.z+u*e.z+w*f.z;
   if(h>=0&&h<.70f)out[y*1024+x]=min(out[y*1024+x],uint8_t(h*255));
  }
 }
}
