#version 300 es
precision highp float;
precision highp sampler3D;
precision highp sampler2DShadow;
in vec3 P,N,B,T;
flat in int M;
flat in float seed;
in float visibility;
uniform vec3 eye;
uniform vec4 clipper;
uniform vec2 viewport;
uniform float dusk,mapMode,moving;
uniform sampler2D botany,art,noiseMap,mirror,sky;
uniform sampler3D density,lamps;
uniform sampler2DShadow shade;
uniform vec4 mirrorPlane;
out vec4 outColor;
float rnd(vec2 p){return texture(noiseMap,p/256.).r-.5;}
float occ(vec3 v,float level){
 float base=textureSize(density,0).y==256?1.:0.;
 return textureLod(density,v,max(0.,level-base)).r;
}
// Two stacked 10 cm fields. Clamp in texel space so their edges never bleed.
vec4 sampleField(vec3 q,float layer){
 return textureLod(lamps,vec3(q.xy,.5*(layer+clamp(q.z,.0125,.9875))),0.);
}
vec4 lightAt(vec3 q){return sampleField(q,0.);}
float sunshadow(vec3 p){
 vec3 k=vec3((p.y-p.x*.43+8.)/32.,(p.z+p.x*.58+2.5)/12.,(p.x+3.)/16.);
 vec2 r=1./vec2(textureSize(shade,0));
 k.z-=.00085;
 float vis=0.;
 // Even disc in light space. Match the penumbra width across texture sizes.
 float radius=mix(1.55,5.4,smoothstep(.12,5.6,p.x))*float(textureSize(shade,0).x)/4096.;
 int samples=moving>.5?5:14;
 for(int i=0;i<samples;i++){
   float ang=(float(i)+.23)*2.399963,dr=sqrt((float(i)+.5)/float(samples))*radius;
   vis+=texture(shade,k+vec3(r*vec2(cos(ang),sin(ang))*dr,0.));
 }
 return vis/float(samples);
}
uniform highp sampler2D veneer,fabric,toile,stone,ornament;
uniform float hallOak;
vec3 swatch(highp sampler2D atlas,vec2 a,vec2 tile){
 vec2 p=1.-abs(mod(a,2.)-1.);
 float inset=.024;
 vec2 slope=(.5-2.*inset)*(1.-2.*step(vec2(1.),mod(a,2.)));
 vec2 dx=dFdx(a)*slope,dy=dFdy(a)*slope;
 // Limit only the atlas boundary footprint, retaining the anisotropy direction.
 dx*=min(1.,.049/max(.000001,length(dx)));
 dy*=min(1.,.049/max(.000001,length(dy)));
 return textureGrad(atlas,.5*tile+inset+(.5-2.*inset)*p,dx,dy).rgb;
}
uniform highp sampler2D roomMaps,contactMap,nightMaps;
uniform float localSpec;
// Parallax-corrected scene colour from 16 local probes in the actual mesh.
vec3 roomReflection(vec3 origin,vec3 ray,float lod){
 vec3 p=origin;
 int i=0;
 vec3 c=vec3(3.43,5.95,1.43);
 vec4 b=vec4(-.1,-.1,7.06,8.36);
 if(p.y<8.5&&p.x<7.06){
   if(p.y<4.1){i=1;c=vec3(3.48,2.1,1.48);}
 }else if(p.y<4.87){i=2;c=vec3(8.64,2.4,1.47);b=vec4(7.,0.,11.25,4.87);}
 else if(p.y<7.&&p.x>8.22){i=3;c=vec3(9.42,5.79,1.41);b=vec4(8.24,4.87,10.64,7.);}
 else if(p.y<9.12&&p.x>8.22){i=4;c=vec3(9.49,8.35,1.47);b=vec4(8.2,7.,10.72,9.12);}
 else if(p.y<11.63&&p.x>7.){i=5;c=vec3(8.67,10.48,1.37);b=vec4(7.,9.1,10.14,11.63);}
 else if(p.y<17.25&&p.x>(p.y<13.6?7.:6.22)){
   i=p.y<13.6?6:7;c=i==6?vec3(7.562,12.42,1.47):vec3(7.075,15.34,1.47);b=vec4(i==6?7.04:6.25,9.2,8.14,17.2);
 }else if(p.y<17.25){
   if(p.x<3.8){i=p.y<12.88?8:10;c=i==8?vec3(1.97,10.05,1.55):vec3(1.85,15.96,1.46);b=vec4(0.,i==8?8.5:12.9,3.8,i==8?12.9:17.2);}
   else if(p.y<10.9||p.y>14.83){i=15;c=vec3(5.,9.67,1.38);b=vec4(3.8,8.5,6.99,10.9);if(p.y>14.83)p.y-=6.37;}
   else{i=p.y<12.9?9:11;c=i==9?vec3(5.14,11.67,1.5):vec3(5.12,14.01,1.48);b=vec4(3.8,i==9?10.9:12.9,6.37,i==9?12.9:14.83);}
 }else if(p.x<4.6){i=12;c=vec3(2.32,19.58,1.49);b=vec4(0.,17.26,4.54,21.8);}
 else if(p.y<19.63){i=13;c=vec3(6.36,18.42,1.53);b=vec4(4.6,17.26,7.94,19.63);}
 else{i=14;c=vec3(6.21,20.78,1.44);b=vec4(4.6,19.63,7.96,21.85);}
 vec3 lo=vec3(b.xy,0.),hi=vec3(b.zw,3.32);
 vec3 hit=(mix(lo,hi,step(vec3(0.),ray))-clamp(p,lo+.005,hi-.005))/(ray+mix(vec3(-.0001),vec3(.0001),step(vec3(0.),ray)));
 vec3 d=normalize(p+min(hit.x,min(hit.y,hit.z))*ray-c);
 vec2 uv=vec2(.5+atan(d.y,d.x)*.15915494,.5-asin(clamp(d.z,-1.,1.))*.31830989);
 vec2 pad=vec2(.00099,.00196)*exp2(max(2.,lod));
 vec2 at=(vec2(i%4,i/4)+clamp(uv,pad,1.-pad))*.25;
 float level=max(0.,lod+log2(float(textureSize(roomMaps,0).x)/4096.));
 if(dusk<.001)return textureLod(roomMaps,at,level).rgb;
 float nightLevel=max(0.,lod+log2(float(textureSize(nightMaps,0).x)/4096.));
 vec3 night=textureLod(nightMaps,at,nightLevel).rgb;
 if(dusk>.999)return night;
 return mix(textureLod(roomMaps,at,level).rgb,night,dusk);
}
float hashBoard(vec2 cell){
 vec3 p=fract(vec3(cell.xyx)*vec3(.1031,.103,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float lineAA(float d,float halfWidth,float pixel){
 float p=max(.00001,pixel);
 return clamp((halfWidth+.5*p-d)/p,0.,min(1.,2.*halfWidth/p));
}
float roomEdge(vec2 p,vec2 lo,vec2 hi){
 vec2 v=min(p-lo,hi-p);return min(v.x,v.y);
}
void main(){
 if(M==8&&P.x>6.41&&P.x<7.09&&P.y>4.83&&P.y<5.51&&P.z>.19&&P.z<3.13)discard;
 if(dot(vec4(P,1.),clipper)<-.002)discard;
 if(mapMode>.5&&(P.z>2.65||M==4))discard;
 vec3 n=normalize(N+vec3(0.,0.,.000001)),v=normalize(eye-P);
 if(dot(v,n)<0.)n=-n;
 vec3 refl=reflect(-v,n);
 float nv=clamp(dot(n,v),0.,1.);
 float fr=pow(1.-nv,4.);
 bool cloth=M==61||M==62||M==50||M==1||M==6||M==10||M==11||M==31||M==33||M==39||M==44;
 float pile=0.;
 bool top=abs(n.z)>.65;
 vec2 uv=top?T.xy:vec2(abs(n.x)>.65?T.y:T.x,T.z);
 vec3 col=B;
 // Feather the light over the foyer, not the physical border of the inlay.
 float hallMix=smoothstep(8.34,10.04,P.y)*(1.-smoothstep(17.06,17.4,P.y))
    *smoothstep(6.11,6.37,P.x)*(1.-smoothstep(7.94,8.52,P.x));
 float foyerMix=smoothstep(7.89,8.71,P.x)*smoothstep(8.98,9.64,P.y)*(1.-smoothstep(11.45,11.86,P.y));
 float sheen=.04;
 float opacity=1.;float bump=0.;float relief=0.;
 // Single floor plane. Only the zone mask chooses the finish.
 bool floorSurface=M==35&&top&&P.z<.02;
 bool kitchen=P.y<4.87&&P.x>=7.06;
 bool entry=P.x>=8.19&&P.y>=9.13&&P.y<11.63;
 bool gallery=P.y>=9.13&&P.y<17.25&&P.x>=(P.y<12.91?6.985:6.2)&&P.x<8.19;
 bool runner=entry||(hallOak<.5&&gallery);
 bool bath=(P.y>=4.87&&P.y<6.94&&P.x>8.25)||(P.x>3.78&&P.y>10.9&&P.y<14.855&&P.x<(P.y<12.9?6.985:6.2))||(P.x>4.6&&P.y>19.62);
 // Widths refer to the normal across a board or to a stone joint in metres.
 // Derivatives come from world position before any repeated or mirrored UV.
 vec2 px=max(fwidth(P.xy),vec2(.00003));
 if(floorSurface&&(runner||kitchen||bath)){
  vec2 root=runner?vec2(8.192,9.13):kitchen?vec2(7.265,.515):vec2(4.68,19.70);
  vec2 size=runner?vec2(.4):kitchen?vec2(.81,1.005):vec2(.60,.90);
  vec2 tile=(P.xy-root)/size;
  vec2 pos=abs(fract(tile+.5)-.5)*size;
  float variation=hashBoard(floor(tile));
  float grout=max(lineAA(pos.x,.00095,px.x),lineAA(pos.y,.00095,px.y));
  vec3 ivory=swatch(stone,P.xy*.45,vec2(1.,0.));
  col=mix(vec3(.952,.926,.879),ivory,.52)*(1.+.046*(variation-.5));
  vec3 portoro=swatch(stone,P.xy*.86,vec2(1,1))*.89+vec3(.092,.061,.042);
  if(runner){
   vec2 q=abs(fract(tile)-.5);
   float aa=clamp((px.x+px.y)*1.25,.0001,.085);
   float curve=length(vec2(q.x,.426-q.y));
   float mask=smoothstep(.424-aa,.424+aa,curve)*(1.-smoothstep(.413-aa,.413+aa,max(q.x,q.y)));
   col=mix(col,portoro,mask);
   grout*=.72*smoothstep(.417-aa,.427+aa,curve);
   col*=1.-.11*lineAA(abs(curve-.424)*.4,.0011,(px.x+px.y)*.65);
  }else if(kitchen){
   float edge=min(min(P.x-7.265,10.578-P.x),min(4.576-P.y,P.y-.515));
   float aa=clamp(fwidth(edge)*.67,.0006,.03);
   float trim=smoothstep(-aa,aa,edge)*(1.-smoothstep(.075-aa,.075+aa,edge));
   col=mix(col,portoro,trim);
   grout*=1.-trim;
   col=mix(col,vec3(.694,.512,.296),lineAA(abs(edge-.089),.0025,aa*1.5));
  }
  col=mix(col,vec3(.48,.428,.369),.55*grout);
  bump=.00054;relief=.32*(ivory.g-.75)-.21*grout;
  sheen=(.235+.035*variation)*(1.-.82*grout);
 }else if(floorSurface){
  // Matched French chevrons. The existing spine, direction and module stay fixed.
  float u=(P.x-7.604)/.592;
  float dir=mod(floor(u),2.)<.5?1.:-1.;
  float t=(P.y+(fract(u)-.5)*.592*dir)/.1696;
  vec2 board=floor(vec2(u,t));
  float variation=hashBoard(board),tone=hashBoard(board+vec2(17.,8.));
  vec2 crossway=vec2(dir,1.)*.70710678,along=vec2(1.,-dir)*.70710678;
  vec2 wood=vec2(dot(P.xy,crossway)*2.12,dot(P.xy,along)*.816)+vec2(variation,tone)*6.;
  vec2 mirror=1.-abs(mod(wood,2.)-1.);
  mat2 weave=mat2(crossway*2.12,along*.816);
  vec2 grad=.452*(1.-2.*step(vec2(1.),mod(wood,2.)));
  vec3 oak=textureGrad(veneer,vec2(.524,.024)+.452*mirror,(dFdx(P.xy)*weave)*grad,(dFdy(P.xy)*weave)*grad).rgb;
  float growth=.035*rnd(wood*vec2(6.,1.4));
  float cut1=abs(fract(u+.5)-.5)*.592;
  float cut2=abs(fract(t+.5)-.5)*.119925;
  float across=dot(px,vec2(.70710678));
  float joint=max(lineAA(cut1,.00072,px.x),lineAA(cut2,.00068,across));
  float bevel=max(lineAA(cut1,.00225,px.x),lineAA(cut2,.00205,across));
  float bevelSide=cut1<cut2?sign(fract(u)-.5):sign(fract(t)-.5)*dir;
  float pores=.032*rnd(wood*vec2(358.,12.))+.024*rnd(wood*vec2(122.,3.));
  float fiber=clamp(oak.g-.644,-.22,.19);
  vec3 plank=mix(vec3(.628,.468,.337),vec3(.715,.559,.419),variation);
  plank*=1.+.092*(tone-.5)+growth+.022*dir+1.71*fiber+pores;
  col=plank*(1.-.45*joint-.10*bevel+.084*bevelSide*(bevel-joint));
  relief=fiber*.71+pores-.26*bevel;bump=.0008;
  sheen=(.09+.049*tone+.014*dir)*(1.-.77*bevel);
 }else if((M>=21&&M<=27)||M>=52&&M<=54){
  bool floorboard=M>=23&&M<=27;
  if(floorboard){
   float k=mod(floor((T.y+.35)/1.20),2.)<.5?1.:-1.;
   uv=vec2(uv.x*k+uv.y,uv.x*k-uv.y)*.707;
   col=mix(col,vec3(.64,.485,.371),.27);
  }
  if(M==52||M==22||top)uv=uv.yx;
  uv+=seed*2.7;
  float ring=rnd(uv*vec2(5.,1.4))+.35*rnd(uv*vec2(13.,2.));
  float u=uv.x+.013*ring+.004*sin(uv.y*3.);
  float grain=.14*rnd(vec2(u*68.,uv.y*2.6))+.17*rnd(vec2(u*295.,uv.y*6.))+.11*rnd(vec2(u*850.,uv.y*15.))+.077*ring+.037*sin(u*390.+ring*6.);
  bool walnut=M>=52;
  vec3 m=swatch(veneer,uv*(walnut?vec2(1.47,.72):vec2(2.52,1.19)),vec2(walnut?0.:1.,0.));
  relief=walnut?m.r-.455:m.g-.645;
  if(walnut)col*=vec3(.85,.913,.999);
  col*=1.015+.27*grain+(walnut?1.67:1.55)*relief;
  bump=.0008;
  if(M>=52)col=col*1.08+vec3(.048,.038,.028);
  sheen=.13;
 }else if(M==35||M==40||M==46||M==47||M==48||M==0){
  vec2 u=uv*(M==48?vec2(1.,4.):vec2(1.));
  float a=rnd(u*1.73)+.5*rnd(u*3.1)+.25*rnd(u*6.7)+.095*rnd(u*16.)+.058*rnd(u*45.)+.022*rnd(u*129.);
  bool marble=M==46||M==0;
  vec3 m=swatch(veneer,uv*(marble?vec2(.36,.44):vec2(.67,.92))+.095*a,vec2(marble?0.:1.,1.));
  relief=m.g-(marble?.89:.78);
  bump=marble?.00025:.001;
  if(marble)col+=vec3(.063,.078,.099)+1.15*(m-vec3(.926,.89,.837))+.037*a;
  else col+=vec3(.98,.95,.89)*relief*(M==48?1.09:.78)+.052*a;
  if(M==35||M==47||M==48){
   vec2 f=abs(fract(uv*vec2(.92,.92))-.5);
   vec2 aa=fwidth(uv)+.0001;
   col-=.083*max(smoothstep(.498-aa.x*.55,.5,f.x)*min(1.,.004/aa.x),smoothstep(.498-aa.y*.55,.5,f.y)*min(1.,.004/aa.y));
  }
  sheen=.115;
 }else if(M==19){
  vec2 coord=T.x>7.?vec2((T.y-12.51)/1.62,1.-(T.z-1.195)/.83):vec2((T.x-1.897)/2.926,1.-(T.z-1.146)/1.34);
  col=texture(art,coord).rgb;
  if(T.y>12.&&T.x<3.)col=texture(botany,vec2((T.x-1.052)/1.62,1.-(T.z-1.223)/1.62)).rgb;
 }else if(M==3||M==2||M==7||M==17){
  float light=.32*refl.z;
  vec3 q=refl;
  float bar=smoothstep(.04,.12,abs(fract(q.y*3.1+q.x*.95)-.5));
  float roomLight=(.31+.8*bar)*smoothstep(.26,.41,max(-q.x,-q.y))*smoothstep(-.73,-.6,q.z)*(1.-smoothstep(.52,.75,q.z));
  if(M==17&&P.y<3.&&P.x<5.4&&P.z<.805)col=vec3(.83,.815,.784);
  col*=.48+.165*light+.22*abs(refl.x)+.29*fr+.52*roomLight+.057*rnd(uv*vec2(900.,9.));
  col+=.13*fr;
  sheen=.51;
 }else if(M==15||M==16){
  col+=.068*rnd(uv*9.)+.055*rnd(uv*35.);
  sheen=.24;
 }else if(M==20||M==51||M==37){
  opacity=M==51?.24:M==37?.36:.029;
  col=M==20?vec3(.65,.82,.9):B;
  opacity+=fr*.15;
  if(M==20&&P.x>2.&&P.x<5.&&P.y>1.5&&P.y<2.8&&P.z>.777){
   opacity=.084+.45*fr+.18*smoothstep(.75,1.,abs(refl.x));col+=vec3(.19,.084,.013);
  }
  if(M==51){
   float thread=rnd(uv*vec2(430.,32.));
   opacity=.18+.115*(1.-nv)+.12*thread+.11*(1.-smoothstep(.06,.069,P.z));
   col=vec3(.965,.948,.923);
  }
  sheen=.19;
 }else if(M==61||M==62||M==50||M==31||M==39||M==44||M==1||M==6||M==56||M==42||M==49||M==11||M==12||M==10){
  // Metric, blended projections avoid the sharp axis change on a bolster.
  bool wool=M==56,curl=M==1,vel=M==50;
  vec2 tile=vec2(vel||(!wool&&!curl)?1.:0.,wool||(!vel&&!curl)?1.:0.);
  float scale=curl?5.4:wool?3.2:vel?1.28:3.85;
  vec3 coord=T*scale;
  vec3 weight=n*n;weight*=weight;
  weight/=dot(weight,vec3(1.));
  vec3 m=swatch(fabric,coord.yz,tile)*weight.x+
         swatch(fabric,coord.xz,tile)*weight.y+
         swatch(fabric,coord.xy,tile)*weight.z;
  vec2 warp=vec2(T.x+.7*T.y,T.z-.61*T.y);
  float fine=rnd(warp*vec2(726.,520.));
  float nap=.56*rnd(warp*vec2(6.,4.))+.28*rnd(warp*vec2(17.,21.))+.16*rnd(warp*76.);
  relief=vel?m.r-.30:m.g-(wool?.709:curl?.802:.75);
  relief+=.08*fine;
  bump=wool?.0019:vel?.0011:curl?.0024:.0013;
  if(vel){
   col=vec3(.304,.047,.082);
   // Dye follows the pile. The broad sheen lobe is lit below, never emissive.
   pile=nap+.21*dot(n,normalize(vec3(.1,.45,.9)));
   col*=1.+.37*nap+1.16*relief;
  }else{
   if(curl)col=vec3(.887,.819,.738);
   if(M==11&&P.x>7.&&P.y<5.)col=vec3(.519,.398,.316);
   if(M==11&&P.y>19.38&&P.y<20.8)col=vec3(.413,.302,.232);
   col*=1.+relief*(curl?.74:wool?.98:.78)+.084*nap;
  }
  sheen=.006;
 }else if(M==33&&P.y>17.&&P.y<21.8&&P.z<1.20){
   col=vec3(.93,.862,.785)+.045*rnd(uv*380.);
   sheen=.01;
 }else if(M==43) {
  vec3 c=vec3(.52,.46,.39)+.18*refl.z;
  if(abs(dot(mirrorPlane,vec4(P,1.)))<.035&&length(mirrorPlane.xyz)>.5)
   c=texture(mirror,gl_FragCoord.xy/viewport).rgb*.955+.025;
  outColor=vec4(c,1.);return;
 }else if(M==32||M==55){
  if(M==32&&P.x>8.5&&P.x<9.1&&P.y<3.4&&P.z>2.&&P.z<2.33){
    outColor=vec4(mix(vec3(.686,.664,.623),vec3(1.,.924,.776),dusk),1.);
    return;
  }
  float pearly=pow(nv,.62);
  vec3 milk=mix(vec3(.929,.779,.581),vec3(1.,.975,.893),pearly);
  if(M==32){
   milk*=.956+.039*max(.0,-n.z)+.043*dusk;
   if(P.z>2.66&&P.y>19.1&&P.y<20.1&&P.x>1.82&&P.x<2.8){
    float radius=length(P.xy-vec2(2.31,19.614));
    milk*=.87+.09*exp(-40.*abs(radius-.204))+.055*dusk;
   }
  }
  else milk+=vec3(.03,.022,.01);
  outColor=vec4(milk+.04*max(n.z,0.),1.);return;
 }else if(M==28||M==45){
  col+=vec3(.039,.032,.025)*(refl.z+.7);sheen=.21;
 }else if(M<72&&M!=18&&M!=8&&M!=41&&M!=4){col+=.013*rnd(uv*228.)+.007*rnd(uv*5.);if(M==9||M==14)col*=vec3(1.45,1.06,.87);}

 if(M==18||M==41||M==8||M==4||M==68){
   float tooth=.006*rnd(uv*197.)+.0038*rnd(uv*36.);
   if(M!=4&&M!=68)col=mix(col,M==8?vec3(.971,.933,.87):vec3(.904,.852,.791),hallMix);
   col*=1.+tooth;
   relief=tooth;bump=.00058;sheen=M==4?.009:.027;
 }
 if(M==76||M==77) sheen=M==76?.091:.02;
 if(M==79){
   vec3 slab=swatch(stone,uv*.45,vec2(1,0));
   col=mix(col,slab,.55);relief=slab.g-.78;bump=.00045;sheen=.14;
 }
 if(M==70){
  relief=.039*rnd(uv*115.);
  col=vec3(.43,.542,.569)*(.942+.092*P.z+relief);
  bump=.00065;sheen=.27;
 }
 if(M==63||M==69){
   relief=rnd(uv*520.)*.12+.063*rnd(uv*89.)+.032*rnd(uv*26.);
   col*=1.+relief;sheen=.124;bump=.0014;
 }
 if(M==67){col*=1.08;sheen=.27;}
 if(M==65){
   vec2 q=vec2(P.y,P.z);
   float rim=abs(length((q-vec2(14.53,.042))*vec2(.75,1.))-1.174);
   if(P.y<12.)rim=abs(P.z-.88-.045*sin(P.y*21.));
   col+=vec3(.4,.55,.69)*exp(-45.*rim);sheen=.10;
 }
 if(M==31&&P.y>20.6&&P.y<21.23)col=vec3(.785,.716,.645)+relief*.63;
 if(M==53&&P.x>10.23&&P.y>10.50&&P.y<11.63){col=vec3(.895,.843,.771);bump=0.;sheen=.046;}
 if(M==15&&P.y>10.9&&P.y<12.88){col=vec3(.557,.712,.717)*(.947+.053*cos(uv.x*98.));}
 if(M==46&&P.y<4.6&&P.x>10.3&&P.z>.925)col=mix(col,vec3(.233,.147,.115),smoothstep(.06,.232,-relief));
 if(M==9&&P.x>8.28&&P.y>4.99&&P.y<6.87&&P.z>1.18)col=texture(toile,fract(vec2((uv.x-.04)/2.12,(3.33-P.z)/2.16))).rgb;
 if(M==18&&P.x>8.28&&P.y>4.99&&P.y<6.87){col=vec3(.895,.84,.733)*(.93+.07*cos(uv.x*143.));sheen=.16;}
 if(M>=57&&M<=60){
   float u=uv.x/.73,h=(3.292-P.z)/.172;int row=1;
   if(M==57){row=0;u=atan((P.y-5.92)/1.934,(P.x-3.36)/2.608)*3.18310;h=(3.321-P.z)/.157;}
   if(M==59)row=3;
   if(M==60){row=2;u=(P.y-1.8655)/1.157;h=(3.3275-P.z)/.285;}
   vec2 at=vec2(.004+.992*(1.-abs(mod(u,2.)-1.)),.25*(float(row)+.014+.968*clamp(h,0.,1.)));
   vec3 plaster=texture(ornament,at).rgb;
   col=mix(vec3(.892,.844,.77),plaster*vec3(1.026,1.055,1.08),.89);
   relief=plaster.g-.79;bump=.0014;sheen=.024;
 }
 if(M==46&&P.y<4.87&&P.x>11.30&&P.z>.89){
  col=swatch(stone,vec2((P.y-1.15)/2.45,(1.6-P.z)/2.45+.303),vec2(0,0))*1.026;
  sheen=.17;
 }
 if(M==46&&P.x<6.&&P.y>8.30&&P.y<8.45&&P.z>.2)
   col=mix(vec3(.94,.889,.815),swatch(stone,vec2((P.x-1.725)/3.27,(3.33-P.z)/3.31),vec2(0)),.23);
 if(M>=52&&M<=54&&P.z>.01&&!(P.x>10.23&&P.y>10.50&&P.y<11.63)){
  vec2 uvw=top?P.yx:vec2(abs(n.x)>.65?P.y:P.x,P.z);
  vec3 nut=swatch(stone,uvw*vec2(1.21,.44)+vec2(.031,.17)*seed,vec2(0,1));
  if(M==52&&top&&P.x<5.4&&P.y<7.2){
    vec2 slab=vec2(.71*P.y,.26*P.x);
    slab.x+=.051*sin(3.2*P.x+2.7*P.y)+.015*rnd(slab*5.);
    nut=swatch(veneer,slab,vec2(0,0))*.92;
  }
  float amount=M==54?.32:M==53?.84:.68;
  col=mix(col,nut*(M==52?1.355:1.04)+vec3(.024,.022,.021),amount);sheen=.144;
 }
 if(M==45&&P.x<6.&&P.y>4.7&&P.y<5.35){col=vec3(.018,.051,.131)+vec3(.06,.13,.25)*fr+.12*pow(abs(refl.y),10.);sheen=.85;}
 if(M==34&&P.y<3.&&P.x<6.){
  float blush=.5+.46*sin(P.x*62.+P.y*58.+P.z*39.);
  col=mix(vec3(.287,.014,.028),vec3(.68,.077,.049),blush)+rnd(uv*135.)*.028;
  sheen=.31;
 }
 // Continuous stone from the top to the splashback. Irregular vein
 // widths, mineral inclusions and secondary strands at real-world scale.
 bool redStone=P.x>10.14&&P.x<10.76&&P.y>5.19&&P.y<6.63&&P.z<1.17;
 bool blueStone=P.y>13.&&P.y<13.85&&P.x>4.88&&P.x<6.1;
 if(M==46&&(redStone||blueStone)){
  vec2 q=redStone?vec2(P.y-5.91,P.z-P.x+9.64):vec2(P.x-5.41,P.z+P.y-14.08);
  float branch=rnd(q*3.47)+.4*rnd(q*11.31)+.17*rnd(q*39.4)+.07*rnd(q*121.);
  float grain=rnd(q*190.);
  float mainVein=q.y+(redStone?.35:-.41)*q.x+.24*branch;
  float t=abs(mainVein+(redStone?.11:-.09));
  float trace=abs(mainVein+.086+.093*rnd(q*7.)-.061*rnd(q*24.));
  float hair=abs(q.x+.52*q.y+.37*branch-.37);
  float strength=.63+.33*rnd(q*14.)+.30*grain;
  float width=(redStone?.013:.032)*max(.23,.87+branch);
  float line=1.-smoothstep(.002,width+.013+fwidth(t),t);
  float pigment=strength*(line+.47*exp(-20.*t)+.72*exp(-103.*trace)+.55*exp(-125.*hair));
  pigment+=.36*smoothstep(.04,.22,-relief);
  vec3 base=mix(col,vec3(.931,.894,.853),.50)+.04*grain;
  col=mix(base,redStone?vec3(.398,.082,.135):vec3(.075,.143,.225),clamp(pigment,0.,.94));sheen=.156;
 }
 if(M==74){col*=1.+.006*rnd(uv*164.);sheen=.017;}
 if(M==72||M==75){sheen=.085+.071*fr;}
 if(M==71){col=vec3(.332,.154,.049)+vec3(.12,.06,.02)*fr;sheen=.36;}
 if(M==5&&P.x>9.8&&P.y<5.){col=vec3(.56,.65,.696);sheen=.14;}

 if(M==10&&P.z>.012&&P.z<3.23&&(P.x<.27||P.y<.27)){
   col*=.92+.08*smoothstep(.077,.081,P.z);
 }
 if(M==16&&P.y>13.&&P.y<14.8){
 if(P.x>4.85){col=vec3(.077,.13,.228)*(.92+.08*cos(uv.x*318.));sheen=.19;}
 else col=vec3(.812,.736,.665)*(.932+.068*cos(uv.x*140.));
 }

 if(bump>0.){
  vec3 u=dFdx(P),w=dFdy(P);
  vec3 a=cross(w,n),b=cross(n,u);
  float area=dot(a,u);
  vec3 grad=(a*dFdx(relief)+b*dFdy(relief))*sign(area)/max(abs(area),.00000001);
  float amt=1.-smoothstep(.20,.42,length(grad)*bump);
  n=normalize(n-bump*grad*amt);
  refl=reflect(-v,n);
  sheen*=clamp(1.+relief*1.6,.6,1.45);
 }
 vec3 scl=vec3(1./14.4,1./25.6,1./4.);
 vec3 loc=(P+vec3(2.5,2.,.4))*scl;
 vec3 r=n*scl;
 float ao1=occ(loc+r*.084,1.1);
 float ao2=occ(loc+r*.167,2.13);
 float ao3=occ(loc+r*.356,3.2);
 float ao4=occ(loc+r*.725,4.2);
 float ao=clamp(1.086-.4*ao1-.51*ao2-.67*ao3-.74*ao4,.5,1.);
 vec3 tangent=normalize(cross(n,abs(n.z)>.72?vec3(1.,0.,0.):vec3(0.,0.,1.))),binormal=cross(n,tangent);
 float sideOccl=0.;
 int sides=moving>.5?2:4;
 for(int i=0;i<sides;i++){
   float theta=6.283185*(float(i)+.19)/float(sides);
   vec3 ray=scl*(.72*n+tangent*cos(theta)+binormal*sin(theta));
   sideOccl+=.60*occ(loc+ray*.113,.56)+.4*occ(loc+ray*.26,1.66);
 }
 ao*=clamp(1.026-.332*sideOccl/float(sides),.754,1.);
 ao=pow(ao,.81);
 vec4 lightMap=lightAt(loc+r*.104);
 float glow=lightAt(loc+r*.038).r;
 float bounce=lightMap.g,indirect=lightMap.b,access=lightMap.a;
 ao*=mix(.856,1.026,smoothstep(.07,.88,access));
 vec3 lightDir=normalize(vec3(-1.,-.43,.58));
 float facing=max(0.,dot(n,lightDir));
 float sun=facing>.01&&dusk<.99?sunshadow(P+n*.012)*facing:0.;
 float edge=min(P.x+.35,P.y+.35);
 float nearW=exp(-max(edge,0.)*.29);
 float day=.036+nearW*.185+.78*bounce;
 float ceiling=.5+.5*n.z;
 float side=max(0.,dot(n,normalize(vec3(-.84,-.43,.14))));
 float window=day*(.292+.50*side+.237*ceiling);
 // Sample the diffuse field towards each window bank to recover direction.
 float across=lightAt(loc+vec3(-.34,0.,.11)*scl).g;
 float along=lightAt(loc+vec3(0.,-.34,.11)*scl).g;
 window+=.14*(max(-n.x,0.)*(across-bounce)+max(-n.y,0.)*(along-bounce));
 float lamp=.50*glow+.18*ceiling+.59*indirect;
 lamp*=mix(1.,mix(.48,1.,dusk),smoothstep(6.75,7.44,P.x)*(1.-smoothstep(4.67,4.99,P.y)));
 if(P.x>8.3&&P.x<10.75&&P.y>7.02&&P.y<9.05)lamp+=.23+.46*exp(-abs(P.y-7.5)*1.6);
 if(P.x>8.3&&P.x<10.75&&P.y>5.02&&P.y<6.86)lamp+=.21;
 vec3 dayCol=vec3(.488,.462,.442)+window*vec3(1.24,1.28,1.36)+lamp*vec3(.53,.43,.315);
 dayCol+=sun*vec3(.731,.653,.516);
 vec3 evening=vec3(.285,.245,.21)+vec3(.15,.202,.328)*window+vec3(1.16,.85,.53)*(lamp+.17);
 // Soft directional fill from the long and return banks of glazing
 vec3 fromSide=normalize(vec3(-1.,.04,.42));
 float facingGlass=max(0.,.26+.74*dot(n,fromSide));
 float skyAccess=clamp(bounce*1.83,0.,1.);
 dayCol+=skyAccess*(facingGlass-.36)*vec3(.174,.187,.219);
 dayCol+=vec3(.15,.102,.069)*max(0.,-n.z)*(.25+.75*access);
 // Soft pool below the three suspended fixtures.
 vec2 fixture=P.y>17.25?vec2(2.31,19.614):kitchen?vec2(8.799,2.47):vec2(3.36,6.318);
 vec3 toLamp=vec3(fixture-P.xy,(P.y>17.25?2.93:kitchen?2.19:2.5)-P.z);
 float spill=max(0.,dot(n,normalize(toLamp)))/(1.+dot(toLamp,toLamp)*.78);
 evening+=vec3(.65,.465,.277)*spill*step(.01,toLamp.z);
 float pool=indirect;
 evening+=pool*vec3(.106,.061,.023);
 // Local bounce from the opal globes and concealed strips in LV06 and LV09.
 if(P.x<3.7&&P.y>8.62&&P.y<17.17){
  bool rose=P.y<12.9;
  vec3 lampPt=rose?vec3(1.82,10.616,2.694):vec3(1.893,15.148,3.29);
  vec3 ray=lampPt-P;
  float ceilingFill=(.20+max(0.,dot(n,normalize(ray))))/(1.+.42*dot(ray,ray));
  float cove=rose?exp(-6.*abs(P.y-8.74)-4.*abs(P.z-.50))*step(abs(P.x-1.744),1.004):0.;
  float halo=rose?exp(-12.*abs(P.y-12.72)-15.*abs(length(P.xz-vec2(3.068,1.457))-.421)):0.;
  vec3 niche=vec3(P.x-3.59,max(0.,abs(P.y-14.31)-1.),P.z-1.87);
  float led=rose?0.:exp(-4.5*length(niche))*(1.-smoothstep(1.86,1.93,P.z));
  vec3 extra=vec3(1.,.693,.405)*(cove*1.35+halo*1.9+led*2.7+.51*ceilingFill);
  dayCol+=extra*.77+vec3(.069,.048,.027);
  evening+=extra;
 }
 // Bounce colour is traced against the albedo of the actual hit, including
 // the oak floor, walnut, rose fabric and smoked glass. Decode square-root RGB.
 vec3 transfer=sampleField(loc+r*.135,1.).rgb*(255./435.);
 float yTransfer=dot(transfer,vec3(.25,.63,.12));
 vec3 tintBounce=(transfer-yTransfer)*.93+vec3(.29*yTransfer);
 dayCol+=tintBounce+vec3(.038,.041,.046);
 evening+=tintBounce*.24+vec3(.021,.016,.012);
 // Grazing daylight and directional relief on cornice returns.
 if(M==8||M==18||M==41||M==68||M==4||M>=72){
  float edgeLight=dot(n,normalize(vec3(-.72,-.44,-.38)));
  dayCol+=vec3(.067,.064,.061)+.084*edgeLight+vec3(.018,.021,.028)*facingGlass;
  evening+=vec3(.062,.048,.032)*(.68+edgeLight);
 }
 // Prevent the coarse room volume from tinting pale paint at skirting height.
 if(M==8||M==18||M==41||M==4||M>=72){
   ao=mix(ao,1.,M>=72?.46:.31);
   dayCol*=vec3(.985,1.005,1.044);
 }
 vec3 lit=mix(dayCol,evening,dusk);
 if(cloth){
  // Reduce the coarse grid shadow on cloth, replace near occlusion with
  // precomputed visibility over 64 rays, including adjacent cushions.
  ao=mix(ao,1.,.36)*mix(.56,1.,sqrt(max(0.,visibility)));
 }
 vec3 spec=vec3(1.,.92,.79)*(.63*pow(max(0.,dot(refl,lightDir)),13.)+.23*fr);
 float wi=smoothstep(.62,1.,max(-refl.x,-refl.y))*smoothstep(-.05,.42,refl.z);
 spec+=vec3(.86,.95,1.)*wi*day*(1.-dusk*.8);
 float gold=smoothstep(.87,.999,abs(refl.z)*.74+abs(refl.x)*.69);
 spec+=vec3(1.,.77,.54)*gold*(.17+.77*indirect+.35*glow);

 if(M==15||M==16){
  vec2 grout=abs(fract(uv*vec2(14.,4.))-.5);
  col+=smoothstep(.458,.499,max(grout.x,grout.y))*.12;
 }
 if(M==36){sheen=.24;col+=.063;
  if(P.z<.895&&P.z>.647)lit+=vec3(.12,.123,.137);
 }
 if(hallMix>.0001){
  // Separate warm spill from picture rail, wall sconces and skirting
  vec3 A=P-vec3(7.145,11.,1.69),D=P-vec3(6.361,14.61,1.69);
  A*=vec3(3.1,3.8,1.78);D*=vec3(3.1,3.8,1.78);
  float candle=1./(1.+dot(A,A))+1./(1.+dot(D,D));
  vec3 E=(P-vec3(8.06,13.32,2.067))*vec3(3.,1.51,2.35);
  float beam=exp(-dot(E,E));
  float skirting=exp(-P.z*10.)*exp(-min(abs(P.x-(P.y<13.6?7.065:6.28)),abs(P.x-(P.y<14.89?8.17:7.96)))*5.);
  float down=.5+.5*cos((P.y-12.40)*3.29);
  lit+=hallMix*vec3(.96,.75,.49)*(.318*candle+.39*beam+.48*skirting+.095*down);
  lit+=hallMix*vec3(.083,.084,.085)*(1.-dusk);
  ao=mix(ao,1.,.165*hallMix);
 }
 if(foyerMix>.0001){
   vec3 down=(P-vec3(9.05,10.43,2.4))*vec3(1.38,1.37,.51);
   lit+=foyerMix*(vec3(.41,.364,.298)/(.82+dot(down,down))+.036);
 }
 // Tight contact on the painted profiles. The broad diffuse term stays soft.
 if(M==76||M==75||M==77||M==79){
   float under=1.-smoothstep(.001,.043,P.z);
   ao*=1.-.19*under;
   lit*=1.+.052*n.z;
 }
 if((M==18||M==74||M==41)&&abs(n.z)<.2){
   float plinth=exp(-max(.0,P.z-.171)*43.)*smoothstep(.155,.172,P.z);
   float shadow=exp(-max(.0,3.069-P.z)*15.)*(1.-smoothstep(3.069,3.111,P.z));
   ao*=1.-.095*plinth-.078*shadow;
 }
 if(M==4&&n.z<-.5){
   // Diffuse spill on the inner ceiling, following the actual room edges.
   float boundary=-1.;
   if(P.x<3.70&&P.y>8.62&&P.y<12.82)boundary=roomEdge(P.xy,vec2(.141,8.62),vec2(3.7,12.82));
   if(P.x<3.70&&P.y>12.98&&P.y<17.17)boundary=roomEdge(P.xy,vec2(.141,12.98),vec2(3.7,17.17));
   if(P.x<4.51&&P.y>17.33)boundary=roomEdge(P.xy,vec2(.142,17.418),vec2(4.51,21.824));
   if(P.x>8.33&&P.y>5.04&&P.y<6.85)boundary=roomEdge(P.xy,vec2(8.33,5.059),vec2(10.706,6.822));
   float cove=exp(-abs(boundary-.226)*14.)*smoothstep(.147,.213,boundary);
   float oval=length((P.xy-vec2(3.36,5.92))/vec2(2.608,1.934));
   cove+=exp(-abs(oval-.938)*32.)*(1.-smoothstep(.944,1.07,oval));
   lit+=vec3(1.,.756,.494)*cove*mix(.24,.59,dusk);
   ao=mix(ao,1.,.16);
 }
 vec3 result=(col*lit+sheen*spec)*ao;
 if(cloth){
  float skyLobe=pow(1.-nv,2.35)*(.44+.56*facingGlass);
  float napLobe=pow(max(0.,dot(n,normalize(v+fromSide*.76))),6.);
  float grazing=skyLobe*(.72+.35*side)+napLobe*(.11+.095*pile);
  result+=(M==50?vec3(.247,.127,.122):vec3(.108,.10,.093))*grazing*lit*ao;
  if(M==50){
    float rim=pow(1.-nv,1.8);
    float broad=pow(max(0.,dot(n,normalize(vec3(-.57,.14,.81)))),2.);
    result*=.96+.12*pile+.075*side;
    result+=vec3(.146,.073,.064)*ao*(.33*rim+.69*broad+.23*max(n.z,0.))*(1.-.65*dusk);
  }
  if(M==6&&P.y>19.42&&P.y<21.16&&P.z<.74&&P.x<3.37){
   float rib=P.x/.054+.05*sin(P.y*16.);
   float stitch=pow(.5-.5*cos(rib*6.283),5.)*(1.-smoothstep(.19,.62,fwidth(rib)));
   result*=vec3(.78,.744,.712)*(1.-.14*stitch);
  }
  if(M==10&&(P.x<.29||P.y<.29))result+=vec3(.102,.079,.057)*(1.-dusk)*ao;
 }
 if(P.y>8.62 && P.y<17.16 && P.x<3.71){
   if(M==6)result*=.916;
   if(M==61)result*=vec3(.874,.865,.904);
   if(M==62)result+=.026*pow(1.-nv,1.8);
 }
 if(M==37&&P.z>1.92){
   float facet=pow(1.-nv,2.);
   opacity=.266+.55*facet;
   vec3 tint=mix(vec3(.69,.718,.746),vec3(.92,.771,.592),dusk);
   result=tint*(.81+.22*facet)+.17*spec;
 }
 if(M>=57&&M<=60)result=mix(result,col*vec3(1.,.959,.887)*mix(.919,.734,dusk),.52);
 if(M==56&&P.y<8.46)result=result*1.07+vec3(.105,.103,.096)*ao;
 // Multi-scale grazing highlights on the glossy blue side tables.
 if(M==45&&P.x<6.&&P.y>4.7&&P.y<5.35){
  float thickness=pow(max(0.,1.-nv),1.25);
  result+=vec3(.008,.066,.132)*(.34+thickness+.28*n.z);
 }
 if(M==35&&kitchen&&top)result+=max(0.,refl.z)*.056;
 result+=vec3(.083,.059,.030)*glow;
 // Horizontal receivers only. The contact mask comes from the same
 // furniture as the visibility bake and follows both sides of each rug.
 if(top&&P.z<.055&&(floorSurface||M==56||M==10||M==11||M==44||M==47)){
   float contact=texture(contactMap,(P.xy+vec2(2.5,2.))*vec2(72./1024.,80./2048.)).r;
   result*=1.-.78*contact;
 }
 if(localSpec>.5 && mapMode<.5){
   bool metal=M==3||M==2||M==7||M==17;
   bool screen=M==28||M==65||M==67,glass=M==20||M==37||M==45;
   bool wood=M==52||M==53||M==54;
   bool stoneTop=M==46||M==40||M==48;
   bool ceramic=M==36||M==16||M==15;
   if(metal||screen||glass||wood||stoneTop||ceramic||floorSurface){
     float lod=screen?1.57:glass?1.24:metal?2.16:wood?4.7:floorSurface?(runner||kitchen||bath?3.12:4.36):3.62;
     lod+=clamp(-relief*2.35,-.52,.62);
     vec3 env=roomReflection(P,refl,lod);
     float fres=pow(max(0.,1.-abs(dot(n,v))),4.5);
     float shine=dot(env,vec3(.25,.62,.13));
     vec3 hdr=env*env*(1.+smoothstep(.76,.998,shine)*1.78);
     if(metal){
       vec3 metalColour=B*vec3(1.,1.043,1.27);
       result=mix(result,metalColour*(.122+1.06*env+.39*hdr)*mix(ao,1.,.27),.72);
     }else if(screen)result=result*.58+.184*env+.039*hdr;
     else if(glass){
       if(M==45)result=result*.46+env*(.099+.21*fres)+.092*hdr;
       if(M==37){
         float sparkle=pow(max(0.,dot(refl,normalize(vec3(-.6,.24,.77)))),26.);
         vec3 transmitted=moving>.5?env:roomReflection(P,refract(-v,n,.659),1.25);
         result=mix(result,transmitted,.46);
         if(P.y<7. && P.y>5.5 && P.x>2.&&P.x<4.8){
          // Edge reflections follow the cuts in each suspended pane.
          float rim=abs(P.z-2.49);
          vec3 here=vec3(P.x-3.36,P.y-6.318,P.z-2.49);
          float t=atan(here.y/.348,here.x/.818);
          t=.08+.52359878*floor((t-.08)/.52359878+.5);
          vec2 off=here.xy-vec2(.818*cos(t),.348*sin(t));
          float edge=abs((here.z-.049*sin(t*3.+.4))/.236);
          float spin=.52*cos(t)+.25*sin(t*4.);
          float along=abs(dot(off,vec2(cos(spin),sin(spin)))/.226);
          float cut=1.-smoothstep(.014,.036+fwidth(along),abs(along+edge-1.));
          float darkFace=smoothstep(.15,.55,abs(refl.x));
          result*=.78+.22*darkFace;
          opacity+=cut*.36;
          sparkle+=cut*.48;
          sparkle+=.38*exp(-21.*rim)*(.26+.74*abs(n.y));
         }
         result=mix(result,env+.68*hdr,.49)+vec3(1.,.869,.702)*(.125+.82*sparkle+.34*fres);
         opacity=min(.96,opacity+.38*smoothstep(.61,.93,shine)+.29*sparkle);
       }
       if(M==20)result=mix(result,env,.62);
     }else{
       float weight=wood?.064+.15*fres:stoneTop?.114+.255*fres:floorSurface?(runner||kitchen||bath?.111+.29*fres:.038+.139*fres):.068+.147*fres;
       result=mix(result,env,weight)+weight*.24*hdr;
     }
   }
 }
 if(P.x<3.77&&P.y>8.62&&P.y<17.17){
  if(M==66&&P.x>3.595&&P.z<1.87&&P.y<15.38&&P.y>13.23)result+=vec3(.45,.259,.095)*exp(-3.7*(1.87-P.z))*max(0.,-n.x);
  if(M==61||M==62||M==63)result+=col*(.065+.09*fr)*ao;
 }
 if(mapMode>.5)result=col*(.92+.19*n.z)*ao;
 result=max(result*1.114-.051,vec3(.0));
 result=mix(result,vec3(dot(result,vec3(.28,.61,.11))),.012);
 result*=mix(vec3(.995,1.005,1.021),vec3(1.),dusk);
 vec3 shoulder=max(result-.718,vec3(0.));
 result=min(result,vec3(.718))+shoulder/(1.+shoulder/.282);
 outColor=vec4(result,opacity);
}
