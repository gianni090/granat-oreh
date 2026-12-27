#version 300 es
layout(location=0) in vec3 XYZ;
void main(){
 vec3 p=XYZ/2400.-3.;
 vec3 k=vec3((p.y-p.x*.43+8.)/32.,(p.z+p.x*.58+2.5)/12.,(p.x+3.)/16.);
 gl_Position=vec4(k*2.-1.,1.);
}
