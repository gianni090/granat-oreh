const $=id=>document.getElementById(id),canvas=$('scene');
const compactGPU=matchMedia('(pointer:coarse)').matches;
const info=__INFO__,assets=__ASSETS__,shaders=__SHADERS__;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mix=(x,y,k)=>x+(y-x)*k,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),dot=(v,w)=>v[0]*w[0]+v[1]*w[1]+v[2]*w[2];
const {sin,cos,hypot,atan2,PI}=Math,angle=(a,b)=>atan2(sin(b-a),cos(b-a));
const mirrors=[[0,-1,0,12.685,3.068,12.685,.90],[0,-1,0,11.55,8.963,11.55,1.1],[-1,0,0,10.614,10.614,5.91,.92],[-1,0,0,7.867,7.867,18.5,.85],[0,-1,0,21.741,6.27,21.74,1.49],[0,-1,0,12.637,5.42,12.64,1.21],[0,1,0,-13.16,5.41,13.16,1.04]];
const dims=[288,512,80],blockCount=288*512;
function bytes(key){
 let b=atob(assets[key]),v=new Uint8Array(b.length);
 for(let i=0;i<b.length;i++)v[i]=b.charCodeAt(i);
 return v
}
async function inflate(k){
 const stream=new Blob([bytes(k)]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Uint8Array(await new Response(stream).arrayBuffer())
}
function unpack(buf){
 const {nv,ni}=info;
 let v=new Uint8Array(nv*12),idx=new Uint32Array(ni),at=0;
 for(let j=0;j<12;j++)for(let i=j;i<v.length;i+=12)v[i]=buf[at++];
 for(let j=0;j<4;j++)for(let i=0;i<ni;i++)idx[i]|=buf[at++]<<(8*j);
 for(let i=1;i<ni;i++)idx[i]+=idx[i-1];
 let den=buf.subarray(at,at+blockCount*80),clear=buf.slice(at+den.length);
 if(clear.length!==blockCount)throw Error('Повреждены данные геометрии');
 return {v,idx,den,clear}
}
// Reduce only the occlusion volume when a driver cannot hold its longest axis.
// Keep the original collision grid, indirect light and vertex positions.
function occlusionVolume(den,limit){
 if(limit>=512)return {size:dims,bytes:den};
 const size=[144,256,40],bytes=new Uint8Array(144*256*40);
 for(let z=0,k=0;z<80;z+=2)for(let y=0;y<512;y+=2)for(let x=0;x<288;x+=2){
  const i=z*blockCount+y*288+x,j=i+blockCount;
  bytes[k++]=(den[i]+den[i+1]+den[i+288]+den[i+289]+
              den[j]+den[j+1]+den[j+288]+den[j+289]+4)>>3
 }
 return {size,bytes}
}
// Vertical lens shift instead of tilting the sensor for ordinary interior
// photography. At steep angles blend back to a normal perspective camera.
function architecturalView(tilt){
 const q=clamp((Math.abs(tilt)-.235)/.51,0,1);
 const pitch=tilt*q*q*(3-2*q);
 return [pitch,Math.tan(pitch-tilt)]
}
function getSceneContext(){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(!gl)throw Error('Для этой сцены нужен WebGL 2. Проверьте аппаратное ускорение в браузере.');
 return gl
}
// An entire bounding rectangle must project inside a continuous solid wall.
// The projected extrema occur at its corners. Never cull across a doorway.
function behindWall(cam,lo,hi){
 for(let i=0;i<info.walls.length;i++){
  const w=info.walls[i],a=w[0],b=1-a,d=w[1]-cam[a];
  if(d>0?lo[a]<=w[1]:hi[a]>=w[1])continue;
  const u=cam[b],k=d/((d>0?lo:hi)[a]-cam[a]),j=d/((d>0?hi:lo)[a]-cam[a]);
  if(u+(lo[b]-u)*(lo[b]<u?k:j)>w[2]&&u+(hi[b]-u)*(hi[b]>u?k:j)<w[3])return true
 }
 return false
}
function drawGroups(){
 // Bounds include 20 mm padding plus the 3 mm overlap hidden inside the ceiling.
 return info.ranges.map(([a,s,l,x,y,z,X,Y,Z,id])=>{
  const pad=!id?0:id<=8?1.27:id<=10?1.55:1.45;
  return {a,s,l,ext:[(X-x)/2+pad,(Y-y)/2+pad,(Z-z)/2+(id>=15?pad:0)],c:[(x+X)/2,(y+Y)/2,(z+Z)/2],r:pad+hypot(X-x,Y-y,Z-z)*.5,
          lo:[x-pad,y-pad],hi:[X+pad,Y+pad],indoor:z>=-.03&&Z<=3.374}
 })
}
async function gpu(scene,lights,gl=getSceneContext()){
 const G=gl;
 function program(name){
  const p=G.createProgram();
  for(let t of ['vert','frag']){
   const s=G.createShader(t==='vert'?G.VERTEX_SHADER:G.FRAGMENT_SHADER);
   G.shaderSource(s,shaders[name+'.'+t]);G.compileShader(s);
   if(!G.getShaderParameter(s,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(s));
   G.attachShader(p,s);G.deleteShader(s)
  }
  G.linkProgram(p);
  if(!G.getProgramParameter(p,G.LINK_STATUS))throw Error(G.getProgramInfoLog(p));
  const loc={};
  return {p,u:k=>k in loc?loc[k]:(loc[k]=G.getUniformLocation(p,k))}
 }
 const main=program('main'),sky=program('sky'),shadow=program('shadow'),T=G.TEXTURE_2D;
 for(const prog of [main,shadow]){
  G.useProgram(prog.p);G.uniform4fv(prog.u('hinges[0]'),new Float32Array(info.hinges.flat()))
 }
 const vao=G.createVertexArray();G.bindVertexArray(vao);
 function buffer(t,b){G.bindBuffer(t,G.createBuffer());G.bufferData(t,b,G.STATIC_DRAW)}
 buffer(G.ARRAY_BUFFER,scene.v);buffer(G.ELEMENT_ARRAY_BUFFER,scene.idx);
 [0,6,9].forEach((o,i)=>{G.enableVertexAttribArray(i);G.vertexAttribPointer(i,3,i===0?G.UNSIGNED_SHORT:G.UNSIGNED_BYTE,false,12,o)});
 G.pixelStorei(G.UNPACK_ALIGNMENT,1);
 function texture(unit,key,type=T,wrap=G.CLAMP_TO_EDGE,mip=true){
  const obj=G.createTexture();G.activeTexture(G.TEXTURE0+unit);G.bindTexture(type,obj);
  G.texParameteri(type,G.TEXTURE_MAG_FILTER,G.LINEAR);
  G.texParameteri(type,G.TEXTURE_MIN_FILTER,mip?G.LINEAR_MIPMAP_LINEAR:G.LINEAR);
  G.texParameteri(type,G.TEXTURE_WRAP_S,wrap);G.texParameteri(type,G.TEXTURE_WRAP_T,key==='sky'?G.CLAMP_TO_EDGE:wrap);
  if(type!==T)G.texParameteri(type,G.TEXTURE_WRAP_R,G.CLAMP_TO_EDGE);
  for(const prog of [main,sky]){G.useProgram(prog.p);const loc=prog.u(key);if(loc!==null)G.uniform1i(loc,unit)}
  return obj
 }
 G.pixelStorei(G.UNPACK_ALIGNMENT,1);
 const keys=['art','botany','sky','veneer','fabric','toile','ornament','stone','roomMaps','contactMap','nightMaps'];
 const maxTexture=G.getParameter(G.MAX_TEXTURE_SIZE);
 async function decodeMap(k){
  const im=new Image();im.src='data:image/jpeg;base64,'+assets[k];await im.decode();return im
 }
 const pics=compactGPU?null:await Promise.all(keys.map(decodeMap));
 const aniso=G.getExtension('EXT_texture_filter_anisotropic');
 let fallback;
 for(const [i,k] of keys.entries()){
  let tex=texture([0,7,2,8,9,10,11,12,13,14,15][i],k,T,G.CLAMP_TO_EDGE);
  if(!i)fallback=tex;
  let src=pics?pics[i]:await decodeMap(k);
  const limit=Math.min(maxTexture,compactGPU?(['roomMaps','contactMap','sky','veneer','fabric','stone','ornament'].includes(k)?2048:1024):Infinity);
  const scale=limit/Math.max(src.width,src.height);
  if(scale<1){
   const tmp=document.createElement('canvas');
   tmp.width=Math.round(src.width*scale);tmp.height=Math.round(src.height*scale);
   tmp.getContext('2d').drawImage(src,0,0,tmp.width,tmp.height);
   src=tmp
  }
  G.texImage2D(T,0,G.RGB,G.RGB,G.UNSIGNED_BYTE,src);G.generateMipmap(T);
  if(pics)pics[i]=null;
  if(scale<1)src.width=src.height=1;
  if(aniso)G.texParameterf(T,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(compactGPU?4:16,G.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
 }
 texture(1,'noiseMap',T,G.REPEAT);const noise=new Uint8Array(65536);let seed=1234567;
 for(let i=0;i<noise.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;noise[i]=seed>>>24}
 G.texImage2D(T,0,G.R8,256,256,0,G.RED,G.UNSIGNED_BYTE,noise);G.generateMipmap(T);
 const volume=occlusionVolume(scene.den,G.getParameter(G.MAX_3D_TEXTURE_SIZE));
 texture(3,'density',G.TEXTURE_3D);
 G.texImage3D(G.TEXTURE_3D,0,G.R8,...volume.size,0,G.RED,G.UNSIGNED_BYTE,volume.bytes);
 G.generateMipmap(G.TEXTURE_3D);
 texture(4,'lamps',G.TEXTURE_3D,G.CLAMP_TO_EDGE,false);
 G.texImage3D(G.TEXTURE_3D,0,G.RGBA8,144,256,80,0,G.RGBA,G.UNSIGNED_BYTE,lights);
 G.useProgram(main.p);G.uniform1f(main.u('localSpec'),1);
 const sw=Math.min(compactGPU?2048:4096,maxTexture);
 let sunTex=texture(5,'shade',T,G.CLAMP_TO_EDGE,false);
 G.texImage2D(T,0,G.DEPTH_COMPONENT24,sw,sw/2,0,G.DEPTH_COMPONENT,G.UNSIGNED_INT,null);
 G.texParameteri(T,G.TEXTURE_COMPARE_MODE,G.COMPARE_REF_TO_TEXTURE);G.texParameteri(T,G.TEXTURE_COMPARE_FUNC,G.LEQUAL);
 const fb=G.createFramebuffer();G.bindFramebuffer(G.FRAMEBUFFER,fb);
 G.framebufferTexture2D(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,T,sunTex,0);G.drawBuffers([G.NONE]);G.readBuffer(G.NONE);
 function ok(){if(G.checkFramebufferStatus(G.FRAMEBUFFER)!==G.FRAMEBUFFER_COMPLETE)throw Error('Нет буфера для 3D-сцены')}
 ok();G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);
 G.viewport(0,0,sw,sw/2);G.useProgram(shadow.p);G.clear(G.DEPTH_BUFFER_BIT);
 const end=info.ranges.find(x=>x[0])[1];
 const shadowShift=new Float32Array(32);
 function castShadow(){
  G.bindFramebuffer(G.FRAMEBUFFER,fb);G.viewport(0,0,sw,sw/2);
  G.useProgram(shadow.p);G.clear(G.DEPTH_BUFFER_BIT);
  G.uniform2fv(shadow.u('shift[0]'),shadowShift);
  G.drawElements(G.TRIANGLES,end,G.UNSIGNED_INT,0);
  G.bindFramebuffer(G.FRAMEBUFFER,null)
 }
 castShadow();
 const mirror=texture(6,'mirror',T,G.CLAMP_TO_EDGE,false);
 const mf=G.createFramebuffer(),depth=G.createRenderbuffer();
 let mw=0,mh=0;
 function sizeMirror(w,h){
  G.bindFramebuffer(G.FRAMEBUFFER,mf);
  if(mw===w&&mh===h)return;
  mw=w;mh=h;G.bindTexture(T,mirror);
  G.texImage2D(T,0,G.RGBA8,w,h,0,G.RGBA,G.UNSIGNED_BYTE,null);
  G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,T,mirror,0);
  G.bindRenderbuffer(G.RENDERBUFFER,depth);G.renderbufferStorage(G.RENDERBUFFER,G.DEPTH_COMPONENT24,w,h);
  G.framebufferRenderbuffer(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.RENDERBUFFER,depth);ok()
 }
 sizeMirror(32,32);G.bindFramebuffer(G.FRAMEBUFFER,null);
 G.useProgram(main.p);G.uniform3fv(main.u('palette[0]'),new Float32Array(info.pal.flat()));
 const shifts=new Float32Array(32),zero=[0,0,0,0];
 const chunks=drawGroups();
 let economize=false;
 let currentHall=1,shiftY=0;function render(cam,right,up,forward,lens,dusk,model,plane,clip,w,h){
  G.viewport(0,0,w,h);G.clearColor(.949,.932,.892,1);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
  for(let prog of [sky,main]){
   if(model&&prog===sky)continue;
   G.useProgram(prog.p);G.uniform3fv(prog.u('eye'),cam);G.uniform3fv(prog.u('rightV'),right);
   G.uniform3fv(prog.u('upV'),up);G.uniform3fv(prog.u('fwd'),forward);G.uniform2fv(prog.u('lens'),lens);
   G.uniform1f(prog.u('rise'),shiftY);G.uniform1f(prog.u('dusk'),dusk);
  }
  G.uniform1f(main.u('moving'),economize?1:0);
  G.uniform2fv(main.u('shift[0]'),shifts);G.uniform1f(main.u('hallOak'),currentHall);G.uniform4fv(main.u('mirrorPlane'),plane);G.uniform4fv(main.u('clipper'),clip);G.uniform2f(main.u('viewport'),w,h);G.uniform1f(main.u('mapMode'),model?1:0);
  // Project each box onto the four view planes once per view.
  const sides=[[lens[0],0],[-lens[0],0],[0,lens[1]],[0,-lens[1]]].map(([tx,ty])=>{
   const n=forward.map((f,i)=>f*(1-(ty?Math.sign(ty)*shiftY:0))-tx*right[i]-ty*up[i]);
   return [n,n.map(Math.abs)]
  });
  const forwardAbs=forward.map(Math.abs);
  const items=chunks.filter(o=>{
   const d=o.c.map((q,j)=>q-cam[j]),z=dot(d,forward);
   if(model){
    o.z=z;
    return Math.abs(dot(d,right))<=1/lens[0]+o.r&&Math.abs(dot(d,up))<=1/lens[1]+o.r
   }
   const depth=dot(o.ext,forwardAbs);
   if(z+depth<.038||dot(o.c,clip)+clip[3]<-o.r)return false;
   for(const [normal,abs] of sides)if(dot(d,normal)+dot(o.ext,abs)<-.001)return false;
   if(o.indoor&&clip===zero&&behindWall(cam,o.lo,o.hi))return false;
   o.z=o.a?z:z-depth;return true
  });
  items.sort((a,b)=>a.a-b.a||(a.a?b.z-a.z:a.z-b.z));
  let j=0;
  for(;j<items.length&&!items[j].a;j++){
   const o=items[j];G.drawElements(G.TRIANGLES,o.l,G.UNSIGNED_INT,o.s*4)
  }
  // Shade the distant skyline only in pixels not covered by the apartment.
  if(!model){G.useProgram(sky.p);G.drawArrays(G.TRIANGLES,0,3);G.useProgram(main.p)}
  if(j<items.length){
   G.enable(G.BLEND);G.blendFunc(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA);G.depthMask(false);
   for(;j<items.length;j++){
    const o=items[j];G.drawElements(G.TRIANGLES,o.l,G.UNSIGNED_INT,o.s*4)
   }
   G.depthMask(true);G.disable(G.BLEND)
  }
 }
 const mirrorVec=(v,n,c=0)=>{let l=2*(dot(v,n)+c);return v.map((x,j)=>x-l*n[j])};
 return function draw(state){economize=compactGPU&&!!state.inMotion;currentHall=state.hallOak??1;
  const w=canvas.width,h=canvas.height,{x,y,a,b:tilt,z,model,zoom,dusk,open,panel,wash}=state;
  const [b,off]=model?[tilt,0]:architecturalView(tilt);
  let cam=[x,y,z],right=[cos(a),sin(a),0],up=[-sin(a)*sin(b),cos(a)*sin(b),cos(b)],forward=[sin(a)*cos(b),-cos(a)*cos(b),sin(b)];
  let lens=[zoom*clamp(h/w*1.6,.91,1.48),0];lens[1]=lens[0]*w/h;shiftY=off*lens[1];
  for(let i=0;i<10;i++){let k=model?1:open[i];shifts[i*2+2]=i<8?k:info.doors[i][2]*k;shifts[i*2+3]=i<8?0:info.doors[i][3]*k}
  shifts[22]=-1.194*panel;shifts[24]=1.194*panel;shifts[26]=shifts[28]=wash;shifts[30]=state.desk||0;
  // Refresh the sun map at the end of each hinge or sliding motion.
  // Never leave an invisible door casting shadows after opening it.
  if(!model && dusk<.995 && shifts.some((v,i)=>Math.abs(v-shadowShift[i])>.0001)){
   const stable=open.every(q=>q===0||q===1)&&[wash,panel,state.desk||0].every(q=>q===0||q===1);
   if(stable&&!economize){shadowShift.set(shifts);castShadow()}
  }
  let mirrorPlane=zero;
  if(model){
   lens=modelLens(state,innerWidth,innerHeight);
   cam=[state.mapX-forward[0]*22,state.mapY-forward[1]*22,-forward[2]*22]
  }else{
   const candidates=mirrors.map(m=>{let d=[m[4]-x,m[5]-y,0],l=hypot(...d),alignment=dot(d,forward)/l;return {m,l,score:alignment-l*.15,ok:l<4.2&&alignment>.14&&dot(cam,m)+m[3]>.03&&
    Math.abs(dot(d,right))*lens[0]<l*alignment+(.5*m[6]+.2)*hypot(1,lens[0])&&
    !behindWall(cam,[m[4]-.56*m[6]*Math.abs(m[1]),m[5]-.56*m[6]*Math.abs(m[0])],[m[4]+.56*m[6]*Math.abs(m[1]),m[5]+.56*m[6]*Math.abs(m[0])])}}).filter(c=>c.ok).sort((a,b)=>b.score-a.score);
   if(candidates.length){
    const n=candidates[0].m.slice(0,4);mirrorPlane=n;
    const ratio=Math.min(1,(compactGPU?1024:1800)/Math.max(w,h));sizeMirror(Math.ceil(w*ratio),Math.ceil(h*ratio));
    G.bindTexture(T,fallback);
    render(mirrorVec(cam,n,n[3]),mirrorVec(right,n),mirrorVec(up,n),mirrorVec(forward,n),lens,dusk,false,zero,[n[0],n[1],0,n[3]-.028],mw,mh);
    G.bindFramebuffer(G.FRAMEBUFFER,null);G.bindTexture(T,mirror)
   }
  }
  render(cam,right,up,forward,lens,dusk,model,mirrorPlane,zero,w,h);
  return lens
 }
}
