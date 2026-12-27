#version 300 es
precision highp float;
layout(location=0) in vec3 XYZ;
layout(location=1) in vec3 Normal;
layout(location=2) in vec3 tags;
uniform vec3 eye,rightV,upV,fwd;
uniform vec2 lens,shift[15];
uniform vec3 palette[57];
uniform float mapMode;
out vec3 P,N,B,T;
flat out int M;
flat out float seed;
out float visibility;
void main(){
 T=XYZ/2400.-3.;
 P=T;
 int id=int(tags.y);
 if(id>=13){
  vec2 hinge=vec2(id==13?4.721:5.453,21.074);
  float q=shift[id].x*(id==13?-1.544:1.544);
  mat2 R=mat2(cos(q),sin(q),-sin(q),cos(q));
  P.xy=hinge+R*(T.xy-hinge);
 }else P.xy+=shift[id];
 M=int(tags.x);
 seed=tags.z;
 visibility=tags.z/255.;
 N=Normal/127.-1.;
 if(id>=13){
  float q=shift[id].x*(id==13?-1.544:1.544);
  N.xy=mat2(cos(q),sin(q),-sin(q),cos(q))*N.xy;
 }
 B=palette[min(M,56)];
 vec3 d=P-eye;
 float z=dot(d,fwd);
 vec2 q=vec2(dot(d,rightV),dot(d,upV))*lens;
 gl_Position=mapMode<.5?vec4(q,z*1.0012-.078,z):vec4(q,z/24.-1.,1.);
}
