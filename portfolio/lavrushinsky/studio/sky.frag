#version 300 es
precision highp float;
uniform vec3 eye,rightV,upV,fwd;
uniform vec2 lens;
uniform float dusk,rise;
uniform sampler2D sky;
in vec2 uv;
out vec4 outColor;
void main(){
 vec3 dir=normalize(fwd+rightV*uv.x/lens.x+upV*(uv.y-rise)/lens.y);
 float garden=smoothstep(.04,.44,-dir.x+min(0.,dir.y+.52))*smoothstep(4.,9.,eye.y);
 float h=dir.z;
 vec3 top=vec3(.69,.80,.885),haze=vec3(1.,.992,.957);
 vec3 ground=mix(vec3(.84,.80,.755),vec3(.665,.716,.572),garden);
 vec3 col=mix(ground,haze,smoothstep(-.40,.035,h));
 col=mix(col,top,smoothstep(.04,.85,h));
 vec3 eve=mix(vec3(.136,.161,.215),vec3(.52,.355,.265),exp(-abs(h)*8.));
 float az=atan(dir.x,-dir.y);
 float u=.74+.305*az;
 if(az>1.0)u=1.045-(az-1.)*.305;
 u=abs(fract(u*.5)*2.-1.);
 u=1.-u;
 if(eye.y>8.5)u=.32+.265*sin(az+1.4);
 float v=.488-.90*asin(clamp(h,-1.,1.));
 vec3 city=texture(sky,vec2(clamp(u,.003,.997),v)).rgb;
 float mixSky=smoothstep(-.86,-.47,h)*(1.-smoothstep(.37,.80,h));
 col=mix(col,city*.82+.175,mixSky);
 eve=mix(eve,city*vec3(.39,.347,.37)+vec3(.035,.024,.016),mixSky*(1.-smoothstep(-.04,.05,h)));
 outColor=vec4(mix(col,eve,dusk),1.);
}
