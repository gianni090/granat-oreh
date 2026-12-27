#version 300 es
precision highp float;
precision highp sampler3D;
precision highp sampler2DShadow;
in vec3 P,N,B,T;
flat in int M;
flat in float seed;
uniform vec3 eye;
uniform vec4 clipper;
uniform vec2 viewport;
uniform float dusk,mapMode;
uniform sampler2D botany,art,noiseMap,mirror,sky;
uniform sampler3D density,lamps;
uniform sampler2DShadow shade;
uniform vec4 mirrorPlane;
out vec4 outColor;
float rnd(vec2 p){return texture(noiseMap,p/256.).r-.5;}
float occ(vec3 v,float level){return textureLod(density,v,level).r;}
float sunshadow(vec3 p){
 vec3 k=vec3((p.y-p.x*.43+8.)/32.,(p.z+p.x*.58+2.5)/12.,(p.x+3.)/16.);
 vec2 r=vec2(1./4096.,1./2048.);
 k.z-=.00085;
 float vis=0.;
 for(int i=0;i<8;i++){
   float ang=float(i)*2.399963,dr=sqrt(float(i)+.5)*.94;
   vis+=texture(shade,k+vec3(r*vec2(cos(ang),sin(ang))*dr,0.));
 }
 return vis*.125;
}
uniform highp sampler2D veneer,fabric,toile,stone,ornament;
uniform float hallOak;
vec3 swatch(highp sampler2D atlas,vec2 a,vec2 tile){
 vec2 p=1.-abs(mod(a,2.)-1.);
 vec2 dx=dFdx(a)*.477,dy=dFdy(a)*.477;
 if(length(dx)>.056)dx=vec2(.007,0.);
 if(length(dy)>.056)dy=vec2(0.,.007);
 float inset=.024;
 return textureGrad(atlas,.5*tile+inset+(.5-2.*inset)*p,dx,dy).rgb;
}
uniform highp sampler2D roomMaps;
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
   if(p.x<3.8){i=p.y<12.88?8:10;c=i==8?vec3(2.14,10.75,1.55):vec3(1.96,15.33,1.46);b=vec4(0.,i==8?8.5:12.9,3.8,i==8?12.9:17.2);}
   else if(p.y<10.9||p.y>14.83){i=15;c=vec3(5.,9.67,1.38);b=vec4(3.8,8.5,6.99,10.9);if(p.y>14.83)p.y-=6.37;}
   else{i=p.y<12.9?9:11;c=i==9?vec3(5.14,11.67,1.5):vec3(5.12,14.01,1.48);b=vec4(3.8,i==9?10.9:12.9,6.37,i==9?12.9:14.83);}
 }else if(p.x<4.6){i=12;c=vec3(2.32,19.58,1.49);b=vec4(0.,17.26,4.54,21.8);}
 else if(p.y<19.63){i=13;c=vec3(6.36,18.42,1.53);b=vec4(4.6,17.26,7.94,19.63);}
 else{i=14;c=vec3(6.21,20.78,1.44);b=vec4(4.6,19.63,7.96,21.85);}
 vec3 lo=vec3(b.xy,0.),hi=vec3(b.zw,3.32);
 vec3 hit=(mix(lo,hi,step(vec3(0.),ray))-clamp(p,lo+.005,hi-.005))/(ray+mix(vec3(-.0001),vec3(.0001),step(vec3(0.),ray)));
 vec3 d=normalize(p+min(hit.x,min(hit.y,hit.z))*ray-c);
 vec2 uv=vec2(.5+atan(d.y,d.x)*.15915494,.5-asin(clamp(d.z,-1.,1.))*.31830989);
 vec2 pad=vec2(.00099,.00196)*exp2(lod);
 vec2 at=(vec2(i%4,i/4)+clamp(uv,pad,1.-pad))*.25;
 return textureLod(roomMaps,at,lod).rgb*mix(vec3(1.),vec3(.66,.57,.46),dusk);
}
void main(){
 if(M==8&&P.x>6.41&&P.x<7.09&&P.y>4.83&&P.y<5.51&&P.z>.19&&P.z<3.13)discard;
 if(dot(vec4(P,1.),clipper)<-.002)discard;
 if(mapMode>.5&&(P.z>2.65||M==4))discard;
 vec3 n=normalize(N),v=normalize(eye-P);
 if(dot(v,n)<0.)n=-n;
 vec3 refl=reflect(-v,n);
 float fr=pow(1.-max(0.,dot(n,v)),4.);
 bool top=abs(n.z)>.65;
 vec2 uv=top?T.xy:vec2(abs(n.x)>.65?T.y:T.x,T.z);
 vec3 col=B;
 bool passage=P.y>9.2&&P.y<17.31&&P.x>6.23&&P.x<8.194;
 float sheen=.04;
 float opacity=1.;float bump=0.;float relief=0.;
 // Single floor plane. Only the zone mask chooses the finish.
 bool floorSurface=M==35&&top&&P.z<.02;
 bool kitchen=P.y<4.87&&P.x>=7.06;
 bool entry=P.x>=8.19&&P.y>=9.13&&P.y<11.63;
 bool gallery=P.y>=9.13&&P.y<17.25&&P.x>=(P.y<12.91?6.985:6.2)&&P.x<8.19;
 bool runner=entry||(hallOak<.5&&gallery);
 bool bath=(P.y>=4.87&&P.y<6.94&&P.x>8.25)||(P.x>3.78&&P.y>10.9&&P.y<14.855&&P.x<(P.y<12.9?6.985:6.2))||(P.x>4.6&&P.y>19.62);
 if(floorSurface&&(runner||kitchen||bath)){
  vec3 ivory=swatch(stone,P.xy*.45,vec2(1.,0.));
  col=mix(vec3(.952,.926,.879),ivory,.52);
  vec3 portoro=swatch(stone,P.xy*.86,vec2(1,1))*.89+vec3(.092,.061,.042);
  if(runner){
   vec2 q=abs(fract((P.xy-vec2(8.192,9.13))/.4)-.5);
   float aa=clamp(fwidth(q.x)+fwidth(q.y),.004,.095)*.51;
   float mask=smoothstep(.424-aa,.424+aa,length(vec2(q.x,.426-q.y)))*(1.-smoothstep(.413-aa,.413+aa,max(q.x,q.y)));
   col=mix(col,portoro,mask);
  }else if(kitchen){
   float edge=min(min(P.x-7.265,10.578-P.x),min(4.576-P.y,P.y-.515));
   float aa=clamp(fwidth(edge)*.67,.0006,.03);
   float trim=smoothstep(-aa,aa,edge)*(1.-smoothstep(.075-aa,.075+aa,edge));
   col=mix(col,portoro,trim);
  }
  sheen=.25;
 }else if(floorSurface){
  float u=(P.x-7.604)/.592;
  float dir=mod(floor(u),2.)<.5?1.:-1.;
  float t=(P.y+(fract(u)-.5)*.592*dir)/.1696;
  vec2 panel=vec2(u,t),id=floor(panel);
  float variant=fract(sin(dot(mod(id,43.),vec2(12.32,34.65)))*1488.);
  vec2 wood=vec2(t*.112,(P.x-dir*P.y)*.7071)+variant*11.;
  float growth=rnd(wood*vec2(7.,.95));
  float gx=wood.x+.013*growth+.002*sin(wood.y*3.);
  float grain=.095*rnd(vec2(gx*62.,wood.y*2.6))+.127*rnd(vec2(gx*292.,wood.y*6.))+.058*rnd(vec2(gx*890.,wood.y*15.))+.045*growth+.021*sin(gx*392.+growth*6.);
  vec2 seam=abs(fract(panel)-.5),aa=max(fwidth(panel),vec2(.0001));
  vec2 gap=smoothstep(.5-aa*.61-vec2(.001,.004),vec2(.5),seam)*min(vec2(1.),vec2(.005,.016)/aa);
  col=vec3(.688,.536,.404)*(1.+grain+.214*(variant-.5)-.269*max(gap.x,gap.y)+.015*dir);
  vec3 oak=swatch(veneer,wood*vec2(2.2,1.08),vec2(1,0));
  relief=oak.g-.648;bump=.00072;col*=1.+1.74*relief;
  sheen=.12;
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
  float light=sin(refl.z*14.+sin(refl.x*6.))+.56*sin(refl.z*30.+refl.x*7.);
  vec3 q=refl;
  float bar=smoothstep(.04,.12,abs(fract(q.y*3.1+q.x*.95)-.5));
  float roomLight=(.31+.8*bar)*smoothstep(.26,.41,max(-q.x,-q.y))*smoothstep(-.73,-.6,q.z)*(1.-smoothstep(.52,.75,q.z));
  if(M==17&&P.y<3.&&P.x<5.4&&P.z<.805)col=vec3(.83,.815,.784);
  col*=.48+.165*light+.22*abs(refl.x)+.29*fr+.52*roomLight+.057*rnd(uv*vec2(900.,9.));
  col+=.21*smoothstep(.87,.985,sin(17.*q.z+3.*q.x));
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
  if(M==37)col*=1.+.34*sin(uv.x*376.);
  sheen=.19;
 }else if(M==50||M==31||M==39||M==44||M==1||M==6||M==56||M==42||M==49||M==11||M==12||M==10){
  if(M==50){
    float nap=.54*rnd(uv*vec2(8.,5.))+.29*rnd(uv*vec2(31.,22.))+.19*rnd(uv*94.);
    col=vec3(.339,.067,.117)*(1.+nap*.24)+vec3(.059,.026,.032)*pow(1.-abs(n.z),2.);
   }
  if(M==1)col+=vec3(.042,.065,.099);
  vec2 weave=uv*vec2(376.,456.);
  float twill=sin(weave.x*6.28)*sin(weave.y*6.28)*(1.-smoothstep(.21,.98,length(fwidth(weave))));
  float fuzz=.16*twill+rnd(uv*489.)+.6*rnd(uv*141.)+.48*rnd(uv*1711.);
  bool wool=M==56,curl=M==1,vel=M==50;
  vec2 tile=vec2(vel||(!wool&&!curl)?1.:0.,wool||(!vel&&!curl)?1.:0.);
  vec2 ab=uv*(curl?5.7:wool?4.7:vel?1.65:5.8);
  vec3 m=swatch(fabric,ab+seed*.63+vec2(.028*sin(ab.y*2.),.022*sin(ab.x*2.)),tile);
  relief=vel?m.r-.30:m.g-(wool?.709:curl?.802:.75);
  bump=wool?.0022:vel?.0008:.0014;
  col*=1.+fuzz*.063+.038*rnd(uv*9.)+relief*(curl?.69:wool?1.12:vel?1.42:.94);
  col+=sqrt(fr)*(M==50?vec3(.176,.099,.085):vec3(.127));
  sheen=.013;
 }else if(M==43) {
  vec3 c=vec3(.52,.46,.39)+.18*refl.z;
  if(abs(dot(mirrorPlane,vec4(P,1.)))<.035&&length(mirrorPlane.xyz)>.5)
   c=texture(mirror,gl_FragCoord.xy/viewport).rgb*.955+.025;
  outColor=vec4(c,1.);return;
 }else if(M==32||M==55){
  vec3 milk=mix(vec3(1.,.855,.653),vec3(1.,.976,.896),max(0.,dot(n,v)));
  outColor=vec4(milk+.04*max(n.z,0.),1.);return;
 }else if(M==28||M==45){
  col+=vec3(.039,.032,.025)*(refl.z+.7);sheen=.21;
 }else{col+=.025*rnd(uv*228.)+.011*rnd(uv*5.);if(M==9||M==14)col*=vec3(1.45,1.06,.87);}

 if(passage&&(M==18||M==41||M==8)){
  float paper=.033*rnd(uv*197.)+.013*rnd(uv*11.)+.011*rnd(uv*57.);
  col=(M==8?vec3(.973,.921,.847):vec3(.902,.837,.756))*(1.+paper);
  bump=.00065;relief=paper;sheen=.024;
 }
 if(M==31&&P.y>20.6&&P.y<21.23)col=vec3(.785,.716,.645)+relief*.63;
 if(M==53&&P.x>10.23&&P.y>10.50&&P.y<11.63){col=vec3(.895,.843,.771);bump=0.;sheen=.046;}
 if(M==15&&P.y>10.9&&P.y<12.88){col=vec3(.557,.712,.717)*(.947+.053*cos(uv.x*98.));}
 if(M==46&&P.y<4.6&&P.x>10.3&&P.z>.925)col=mix(col,vec3(.233,.147,.115),smoothstep(.06,.232,-relief));
 if(M==9&&P.x>8.28&&P.y>4.99&&P.y<6.87&&P.z>1.18)col=texture(toile,fract(vec2((uv.x-.04)/2.12,(3.33-P.z)/2.16))).rgb;
 if(M==18&&P.x>8.28&&P.y>4.99&&P.y<6.87){col=vec3(.895,.84,.733)*(.93+.07*cos(uv.x*143.));sheen=.16;}
 if(M>=57&&M<=60){
   float u=uv.x/.73,h=(3.298-P.z)/.182;int row=1;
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
  float amount=M==54?.32:M==53?.84:.68;
  col=mix(col,nut*(M==52?1.355:1.04)+vec3(.024,.022,.021),amount);sheen=.144;
 }
 if(M==45&&P.x<6.&&P.y>4.7&&P.y<5.35){col=vec3(.018,.051,.131)+vec3(.06,.13,.25)*fr+.12*pow(abs(refl.y),10.);sheen=.85;}
 if(M==34&&P.y<3.&&P.x<6.){col=vec3(.54,.048,.095)+rnd(P.xy*56.)*.05;sheen=.31;}
 if(M==5&&P.x>9.8&&P.y<5.){col=vec3(.56,.65,.696);sheen=.14;}
 if(M==11&&P.x>7.&&P.y<5.)col=vec3(.46,.305,.236)+.095*fr+.048*rnd(uv*1100.);
 if(M==37&&P.z>1.88){opacity=.30+.30*fr;col+=.18*pow(abs(sin(uv.x*318.+P.z*23.)),8.);}
 if(M==16&&P.y>13.&&P.y<14.8){
 if(P.x>4.85){col=vec3(.077,.13,.228)*(.92+.08*cos(uv.x*318.));sheen=.19;}
 else col=vec3(.812,.736,.665)*(.932+.068*cos(uv.x*140.));
 }
 if(M==46&&P.y>13.&&P.y<13.85&&P.x>4.88&&P.x<6.1)col=mix(col,vec3(.106,.151,.239),smoothstep(.052,.185,-relief));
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
 float ao=clamp(1.09-.49*ao1-.60*ao2-.76*ao3-.82*ao4,.44,1.);
 vec3 tangent=normalize(cross(n,abs(n.z)>.72?vec3(1.,0.,0.):vec3(0.,0.,1.))),binormal=cross(n,tangent);
 float sideOccl=0.;
 for(int i=0;i<4;i++){
   float theta=6.283185*(float(i)+.19)/4.;
   vec3 ray=scl*(.72*n+tangent*cos(theta)+binormal*sin(theta));
   sideOccl+=.60*occ(loc+ray*.113,.56)+.4*occ(loc+ray*.26,1.66);
 }
 ao*=clamp(1.026-.083*sideOccl,.754,1.);
 ao=pow(ao,.81);
 vec4 lightMap=texture(lamps,loc+r*.104);
 float glow=texture(lamps,loc+r*.038).r;
 float bounce=lightMap.g,indirect=lightMap.b,access=lightMap.a;
 ao*=mix(.856,1.026,smoothstep(.07,.88,access));
 vec3 lightDir=normalize(vec3(-1.,-.43,.58));
 float facing=max(0.,dot(n,lightDir));
 float sun=facing>.01&&dusk<.99?sunshadow(P+n*.012)*facing:0.;
 float edge=min(P.x+.35,P.y+.35);
 float nearW=exp(-max(edge,0.)*.29);
 float day=.064+nearW*.26+.85*bounce;
 float ceiling=.5+.5*n.z;
 float side=max(0.,dot(n,normalize(vec3(-.84,-.43,.14))));
 float window=day*(.41+.36*side+.13*ceiling);
 float lamp=.50*glow+.18*ceiling+.59*indirect;
 if(P.x>8.3&&P.x<10.75&&P.y>7.02&&P.y<9.05)lamp+=.23+.46*exp(-abs(P.y-7.5)*1.6);
 if(P.x>8.3&&P.x<10.75&&P.y>5.02&&P.y<6.86)lamp+=.21;
 vec3 dayCol=vec3(.546,.517,.499)+window*vec3(1.24,1.28,1.36)+lamp*vec3(.62,.49,.32);
 dayCol+=sun*vec3(.628,.573,.489);
 vec3 evening=vec3(.285,.245,.21)+vec3(.15,.202,.328)*window+vec3(1.16,.85,.53)*(lamp+.17);
 // Soft directional fill from the long and return banks of glazing
 vec3 fromSide=normalize(vec3(-1.,.04,.42));
 float facingGlass=max(0.,.26+.74*dot(n,fromSide));
 float skyAccess=clamp(bounce*1.83,0.,1.);
 dayCol+=skyAccess*(facingGlass-.36)*vec3(.174,.187,.219);
 dayCol+=vec3(.104,.069,.038)*max(0.,-n.z)*access;
 float pool=indirect;
 evening+=pool*vec3(.106,.061,.023);
 vec3 lit=mix(dayCol,evening,dusk);
 vec3 spec=vec3(1.,.92,.79)*(.63*pow(max(0.,dot(refl,lightDir)),13.)+.23*fr);
 float wi=smoothstep(.62,1.,max(-refl.x,-refl.y))*smoothstep(-.05,.42,refl.z);
 spec+=vec3(.86,.95,1.)*wi*day*(1.-dusk*.8);
 float gold=smoothstep(.87,.999,abs(refl.z)*.74+abs(refl.x)*.69);
 spec+=vec3(1.,.77,.54)*gold*(.17+.77*indirect+.35*glow);
 if(M==1||M==56||M==6)col*=1.+.11*rnd(uv*187.)+.041*rnd(uv*367.);
 if(M==15||M==16){
  vec2 grout=abs(fract(uv*vec2(14.,4.))-.5);
  col+=smoothstep(.458,.499,max(grout.x,grout.y))*.12;
 }
 if(M==36){sheen=.27;col+=.043;}
 if(passage){
  // Separate warm spill from picture rail, wall sconces and skirting
  vec3 A=P-vec3(7.145,11.,1.69),D=P-vec3(6.361,14.61,1.69);
  A*=vec3(3.1,3.8,1.78);D*=vec3(3.1,3.8,1.78);
  float candle=1./(1.+dot(A,A))+1./(1.+dot(D,D));
  vec3 E=(P-vec3(8.06,13.32,2.067))*vec3(3.,1.51,2.35);
  float beam=exp(-dot(E,E));
  float skirting=exp(-P.z*10.)*exp(-min(abs(P.x-(P.y<13.6?7.065:6.28)),abs(P.x-(P.y<14.89?8.17:7.96)))*5.);
  float down=.5+.5*cos((P.y-12.40)*3.29);
  lit+=vec3(.96,.75,.49)*(.318*candle+.39*beam+.64*skirting+.095*down);
  lit+=vec3(.083,.084,.085)*(1.-dusk);
  ao=mix(ao,1.,.112);
 }
 vec3 result=(col*lit+sheen*spec)*ao;
 if(M==50){
  float edgeVel=pow(1.-clamp(dot(n,v),0.,1.),2.);
  float stroke=.5+.5*sin(n.x*3.6+n.z*3.1+.44*rnd(P.xz*163.));
  result+=vec3(.128,.067,.058)*ao*(edgeVel+.38*stroke)*(.25+.75*max(0.,n.z));
 }
 if((M==50||M==1)&&P.y>4.65&&P.y<5.55&&P.z<.523){
  float rad=min(min(abs(P.x-2.45),abs(P.x-4.15)),abs(P.x-4.65));
  float shadeP=exp(-pow(rad*3.92,2.)-pow(abs(P.y-5.01)*6.,2.));
  result*=1.-.39*shadeP;
 }
 if(M==37&&P.z>1.92&&P.y<7.95){
   float facets=.5+.5*sin(18.*atan(n.y,n.x)+refl.z*7.);
   opacity=.29+.18*fr+.12*facets;
   result=mix(vec3(.71,.71,.692),vec3(.998,.97,.915),facets+fr*.36)+.047*spec;
 }
 if(M>=57&&M<=60)result=mix(result,col*vec3(1.,.959,.887)*mix(.919,.734,dusk),.52);
 if(M==50)result+=vec3(.049,.026,.023)*pow(1.-max(0.,dot(n,v)),1.6);
 if(M==56&&P.y<8.46){result=result*1.12+vec3(.118,.115,.111)*ao;}
 if(M==50&&P.y>4.1&&P.y<5.68){result+=vec3(.025,.013,.024)*ao;}
 if(M==37&&P.z>1.92&&P.y<7.95){opacity*=.72;}
 if(M==35&&kitchen&&top)result+=max(0.,refl.z)*.056;
 result+=vec3(.083,.059,.030)*glow;
 // Preserve grounding of furniture at scales below the 50 mm occupancy field.
 if(P.z<.061&&P.y<8.51&&P.x<6.57){
   vec2 underSeat=abs(P.xy-vec2(3.355,4.987))-vec2(1.622,.417);
   vec2 tableA=abs(P.xy-vec2(2.898,6.484))-vec2(.208,.224);
   vec2 tableB=abs(P.xy-vec2(3.769,6.484))-vec2(.308,.224);
   float leg=min(length(max(vec2(0.),tableA)),length(max(vec2(0.),tableB)));
   float contact=length(max(vec2(0.),underSeat));
   float shadow=.8*exp(-contact*9.)+.52*exp(-leg*9.);
   shadow+=.51*exp(-14.*max(0.,min(distance(P.xy,vec2(1.26,5.023)),distance(P.xy,vec2(5.567,5.023)))-.139));
   result*=1.-min(shadow,.7);
 }
 if(M==50&&P.y>4.1&&P.y<5.68&&P.z<.59){
   float occlusion=exp(-max(.0,P.z-.099)*10.)*.44;
   float gap=min(abs(P.x-2.612),abs(P.x-3.823));
   result*=1.-.265*exp(-26.*gap)-occlusion;
 }
 if(M==50&&P.y>4.5&&P.y<5.6&&P.z>.41){
   float grazing=pow(max(0.,dot(n,normalize(vec3(-.69,.13,.78)))),2.45);
   result*=.936+.255*grazing+.042*rnd(uv*vec2(170.,53.));
   result+=vec3(.081,.039,.037)*grazing*(1.-dusk);
 }
 if(localSpec>.5 && mapMode<.5){
   bool metal=M==3||M==2||M==7||M==17;
   bool screen=M==28,glass=M==20||M==37||M==45;
   bool wood=M==52||M==53||M==54;
   bool stoneTop=M==46||M==40||M==48;
   bool ceramic=M==36||M==16||M==15;
   if(metal||screen||glass||wood||stoneTop||ceramic||floorSurface){
     float lod=screen?1.57:glass?1.24:metal?2.16:wood?4.7:floorSurface?(runner||kitchen?3.12:4.71):3.62;
     vec3 env=roomReflection(P,refl,lod);
     float fres=pow(max(0.,1.-abs(dot(n,v))),4.5);
     float shine=dot(env,vec3(.25,.62,.13));
     vec3 hdr=env*env*(1.+smoothstep(.76,.998,shine)*1.78);
     if(metal){
       vec3 metalColour=B*vec3(1.08,1.02,.93);
       result=mix(result,metalColour*(.17+.99*env+.29*hdr)*mix(ao,1.,.27),.72);
     }else if(screen)result=result*.58+.184*env+.039*hdr;
     else if(glass){
       if(M==45)result=result*.46+env*(.099+.21*fres)+.092*hdr;
       if(M==37)result=mix(result,env+.31*hdr,.36);
       if(M==20)result=mix(result,env,.62);
     }else{
       float weight=wood?.047+.116*fres:stoneTop?.083+.235*fres:floorSurface?(runner||kitchen||bath?.111+.29*fres:.033+.11*fres):.068+.147*fres;
       result=mix(result,env,weight)+weight*.21*hdr;
     }
   }
 }
 if(mapMode>.5)result=col*(.92+.19*n.z)*ao;
 result=max(result*1.045-.024,vec3(.0));
 result=mix(result,vec3(dot(result,vec3(.28,.61,.11))),.034);
 result+=.0032*rnd(gl_FragCoord.xy);
 result=mix(result,.776+.224*(1.-exp(-max(result-.776,vec3(0.))*4.465)),step(.776,result));
 outColor=vec4(result,opacity);
}
