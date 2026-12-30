#version 300 es
precision highp float;
layout(location=0) in vec3 XYZ;
layout(location=1) in vec3 Normal;
layout(location=2) in vec3 tags;
uniform vec3 eye,rightV,upV,fwd;
uniform vec2 lens,shift[16];
uniform vec3 palette[57];
uniform float mapMode,rise;
out vec3 P,N,B,T;
flat out int M;
flat out float seed;
out float visibility;
uniform vec4 hinges[8];
void main(){
 T=XYZ/2400.-3.;
 P=T;
 int id=int(tags.y);
 mat2 leafRotation=mat2(1.);
 if(id>=1&&id<=8){
   vec4 pin=hinges[id-1];
   float a=pin.z*shift[id].x;
   leafRotation=mat2(cos(a),sin(a),-sin(a),cos(a));
   P.xy=pin.xy+leafRotation*(T.xy-pin.xy);
 }else if(id>=13&&id<=14){
  vec2 hinge=vec2(id==13?4.721:5.453,21.074);
  float q=shift[id].x*(id==13?-1.544:1.544);
  mat2 R=mat2(cos(q),sin(q),-sin(q),cos(q));
  P.xy=hinge+R*(T.xy-hinge);
 }else if(id>=15){
   // Flap and book-matched veneer pivot together at desk height.
   float phase=shift[15].x;
   float t=(phase-1.)*1.570796327;
   mat2 rot=mat2(cos(t),sin(t),-sin(t),cos(t));
   vec2 pivot=vec2(3.50,.750);
   if(id==15) P.xz=pivot+rot*(T.xz-pivot);
   if(id==16){
    vec2 anchor=vec2(3.554,1.075),foot=vec2(3.209,.768);
    float k=clamp(dot(T.xz-anchor,foot-anchor)/dot(foot-anchor,foot-anchor),0.,1.);
    P.xz+=k*(pivot+rot*(foot-pivot)-foot);
   }
   if(id==17 && phase<.999){gl_Position=vec4(3.,3.,3.,1.);return;}
   if(id==18) P.xy+=vec2(-.197,-1.047)*smoothstep(.0,.89,phase);
 }else P.xy+=shift[id];
 M=int(tags.x);
 seed=tags.z;
 visibility=tags.z/255.;
 N=Normal/127.-1.;
 if(id>=1&&id<=8)N.xy=leafRotation*N.xy;
 if(id>=13&&id<=14){
  float q=shift[id].x*(id==13?-1.544:1.544);
  N.xy=mat2(cos(q),sin(q),-sin(q),cos(q))*N.xy;
 }
 if(id==15){
  float t=(shift[15].x-1.)*1.570796327;
  N.xz=mat2(cos(t),sin(t),-sin(t),cos(t))*N.xz;
 }
 B=palette[min(M,56)];
 if(M==61)B=vec3(.653,.464,.454);
 if(M==62)B=vec3(.143,.201,.292);
 if(M==63)B=vec3(.504,.276,.163);
 if(M==64)B=vec3(.845,.684,.621);
 if(M==65)B=vec3(.045,.065,.09);
 if(M==66)B=vec3(.151,.134,.125);
 if(M==67)B=vec3(.226,.176,.141);
 if(M==68)B=vec3(.885,.815,.743);
 if(M==69)B=vec3(.377,.212,.109);
 if(M==70)B=vec3(.417,.552,.591);
 if(M==71)B=vec3(.269,.113,.042);
 if(M==72)B=vec3(.923,.891,.827);
 if(M==73)B=vec3(.618,.544,.43);
 if(M==74)B=vec3(.875,.838,.778);
 if(M==75)B=vec3(.962,.938,.878);
 if(M==76)B=vec3(.926,.894,.843);
 if(M==77)B=vec3(.679,.622,.552);
 if(M==79)B=vec3(.845,.805,.741);
 vec3 d=P-eye;
 float z=dot(d,fwd);
 vec2 q=vec2(dot(d,rightV),dot(d,upV))*lens;
 q.y+=rise*z;
 gl_Position=mapMode<.5?vec4(q,z*1.0012-.078,z):vec4(q,z/24.-1.,1.);
}
