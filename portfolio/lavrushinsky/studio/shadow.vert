#version 300 es
layout(location=0) in vec3 XYZ;
layout(location=2) in vec3 tags;
uniform vec2 shift[16];
uniform vec4 hinges[8];
void main(){
 vec3 T=XYZ/2400.-3.;
 vec3 P=T;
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
 vec3 p=P;
 vec3 k=vec3((p.y-p.x*.43+8.)/32.,(p.z+p.x*.58+2.5)/12.,(p.x+3.)/16.);
 gl_Position=vec4(k*2.-1.,1.);
}
