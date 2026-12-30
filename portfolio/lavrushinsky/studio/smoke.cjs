const fs=require('fs'),assert=require('assert');
const h=fs.readFileSync('LV119_3D_14.html','utf8'),code=h.split('<script>')[1].split('</script>')[0];
const el=()=>({classList:{toggle(){},add(){},remove(){}},dataset:{},style:{},setAttribute(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false;this.onclose?.()},append(){},querySelectorAll(){return[]},getContext(){return new Proxy({},{get:()=>()=>{}})}});
const ids=new Map(Array.from(h.split('<script>')[0].matchAll(/ id="(.*?)"/g),v=>[v[1],el()]));
for(const m of h.matchAll(/id="(view\d+)">([^<]+)<\/script>/g))ids.get(m[1]).textContent=m[2];
const document={body:el(),getElementById(id){assert(ids.has(id),id);return ids.get(id)},createElement:el,addEventListener(){}};
let innerWidth=1440,innerHeight=900;
const window={addEventListener(){}},location={hash:''},history={replaceState(a,b,h){location.hash=h}},clearTimeout=()=>{},matchMedia=()=>({matches:false}),setTimeout=()=>0;
const test=`
(async()=>{
 const mesh=unpack(await inflate('scene'));
 const vol=occlusionVolume(mesh.den,256);
 assert.strictEqual(occlusionVolume(mesh.den,512).bytes,mesh.den);
 assert.deepStrictEqual(vol.size,[144,256,40]);
 assert.equal(vol.bytes.length,144*256*40);
 for(let base=0;base<vol.bytes.length;base+=317){
  const x=base%144,y=Math.floor(base/144)%256,z=Math.floor(base/(144*256));
  let sum=0;
  for(let n=0;n<8;n++)sum+=mesh.den[2*x+(n&1)+288*(2*y+(n>>1&1)+512*(2*z+(n>>2)))];
  assert.equal(vol.bytes[base],Math.round(sum/8))
 }
 assert.equal((await inflate('lights')).length,4*144*256*80);
 preparePaths(mesh.clear);events();
 for(const [hash,n] of [['',1],['#botany',16],['#wave',23],['#study1',19],['#study2',26],['#evening',36]]){
  location.hash=hash;showBook();assert.equal(page+1,n);book.close()
 }
 flatView=true;overview(true);
 for(const [x,y,n] of [[1.94,10.22,16],[1.94,15.38,23]]){
  S.mapX=x;S.mapY=y;chooseModelRoom(innerWidth/2,innerHeight/2);
  assert(!$('mapEnter').hidden);$('mapEnter').onclick();assert.equal(page+1,n);
  $('goToView').onclick();assert(!book.open)
 }
 overview(false);flatView=false;location.hash='';
 console.log('Album deep links and plan selection without WebGL OK');
 draw=()=>[1,1];
 for(let i=0;i<26;i++){
  jump(i);ui();$('album').onclick();
  assert.equal(page+1,pairs[i],'gallery '+i+' '+page);
  $('leaveBook').onclick()
 }
 for(let i=0;i<36;i++){
  showFrame(i); assert(imageHolder.src.length>12000);$('goToView').onclick();
  assert.equal(roomAt(S.x,S.y),lvFrames[i][0]);assert(allowed(S.x,S.y),"blocked "+(i+1));console.log("pose",JSON.stringify([i+1,S.x,S.y,S.a,S.b,S.zoom,S.wash,S.desk,dark]));
  ui();$('album').onclick();assert.equal(page+1,i+1,'reverse album link '+(i+1));$('leaveBook').onclick();
 }
 for(const n of [16,17,18,19,23,24,25,26]){
  showFrame(n-1);$('goToView').onclick();ui();
  assert(allowed(S.x,S.y),'camera blocked on '+n);
  $('album').onclick();assert.equal(page+1,n,'round trip '+n);
  $('leaveBook').onclick()
 }
 jump(21);ui();assert.equal(action,'desk');assert.equal(desk,1);
 $('object').onclick();assert.equal(desk,0);
 S.desk=smooth(S.desk,desk,1);ui();assert.equal($('object').textContent,'Открыть секретер');
 $('album').onclick();assert.equal(page+1,18);$('leaveBook').onclick();
 $('object').onclick();assert.equal(desk,1);S.desk=smooth(S.desk,desk,1);
 assert(!allowed(2.85,10.96));
 $('album').onclick();assert.equal(page+1,19);$('leaveBook').onclick();
 jump(11);ui();assert.equal(S.desk,0);assert.notEqual(action,'desk');
 console.log('Both secretary states and eight bedroom angle pairs OK');
 jump(7);ui();assert.equal(S.hallOak,1);$("finish").onclick();assert.equal(S.hallOak,0);$("finish").onclick();assert.equal(S.hallOak,1);$("light").onclick();assert(!dark);
 // Map interaction validation in CSS pixels, independent of resolution.
 canvas.setPointerCapture=()=>{};
 const point=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0});
 const wheel=(clientX,clientY,deltaY,deltaMode=0)=>canvas.onwheel({clientX,clientY,deltaY,deltaMode,preventDefault(){}});
 const same=(a,b)=>assert(dist(a,b)<1e-8,JSON.stringify([a,b]));
 const pose=()=>[S.a,S.b,S.zoom,S.mapX,S.mapY];
 const startAt=[S.x,S.y,S.a,S.b,S.zoom];
 for(const [w,h] of [[1440,900],[390,844],[844,390],[320,640]]){
  innerWidth=w;innerHeight=h;
  const x=w/2,y=h/2;
  keys.add('KeyW');padX=1;panTarget=[2,1];zoomTarget=2;
  $('model').onclick();assert(S.model);const initial=pose();
  for(let i=0;i<80;i++){manual(1/40);routeStep(1/40)}
  assert.deepStrictEqual(pose(),initial);
  for(let k=0;k<4;k++){
   const [px,py]=[x+38,y-17];
   const p=modelPoint(px,py);
   const before=[S.a,S.b];
   wheel(px,py,-120);assert(S.zoom>1);same(modelPoint(px,py),p);
   const [lx,ly]=modelLens(S,w,h),dx=p[0]-S.mapX,dy=p[1]-S.mapY;
   same([x*(1+lx*(dx*cos(S.a)+dy*sin(S.a))),y*(1-ly*sin(S.b)*(-dx*sin(S.a)+dy*cos(S.a)))],[px,py]);
   wheel(px,py,120);same(modelPoint(px,py),p);
   canvas.onpointerdown(point(1,x,y));const pick=modelPoint(x,y);
   canvas.onpointermove(point(1,x+20,y+18));same(modelPoint(x+20,y+18),pick);
   canvas.onpointerup(point(1,x+20,y+18));assert(S.model&&$('mapEnter').hidden);
   same([S.a,S.b],before);
   const saved=pose();
   for(let i=0;i<60;i++)manual(1/60);
   assert.deepStrictEqual(pose(),saved);
   $('mapLeft').onclick();assert(Math.abs(S.zoom-1)<1e-8);same([S.mapX,S.mapY],saved.slice(3));
  }
  $('mapScale').onclick();assert.deepStrictEqual(pose(),initial);
  const mid=modelPoint(x,y);
  canvas.onpointerdown(point(8,x-40,y));canvas.onpointerdown(point(9,x+40,y));
  canvas.onpointermove(point(8,x-70,y+9));canvas.onpointermove(point(9,x+90,y+9));
  assert.equal(S.zoom,2);same(modelPoint(x+10,y+9),mid);
  const pinched=pose();
  canvas.onpointerup(point(8,x-70,y+9));canvas.onlostpointercapture(point(8,x-70,y+9));
  assert.deepStrictEqual(pose(),pinched);
  canvas.onpointermove(point(9,x+100,y+10));same(modelPoint(x+20,y+10),mid);
  canvas.onpointerup(point(9,x+100,y+10));
  assert(S.model&&$('mapEnter').hidden);
  $('mapTilt').onclick();assert.equal(S.b,-Math.PI/2);$('mapTilt').onclick();
  for(let i=0;i<40;i++)wheel(x,y,-999,1);
  assert.equal(S.zoom,8);for(let i=0;i<40;i++)wheel(x,y,333,2);
  assert.equal(S.zoom,.8);
  $('fit').onclick();assert.deepStrictEqual(pose(),initial);
  $('mapPlus').onclick();assert.equal(S.zoom,1.25);
  $('mapMinus').onclick();assert.equal(S.zoom,1);
  canvas.onpointerdown(point(12,x,y));window.onblur();canvas.onpointermove(point(12,x+20,y+8));
  canvas.onpointerup(point(12,x+20,y+8));assert.deepStrictEqual(pose(),initial);
  $('model').onclick();assert(!S.model);
  assert.deepStrictEqual([S.x,S.y,S.a,S.b,S.zoom],startAt)
 }
 $('model').onclick();
 S.mapX=7.56;S.mapY=14.32;
 const centre=point(22,innerWidth/2,innerHeight/2);
 canvas.onpointerdown(centre);canvas.onpointerup(centre);
 assert(S.model&&!$('mapEnter').hidden);
 $('mapEnter').onclick();assert(!S.model);assert.equal(location.hash,'#hall');
 assert.equal(S.hallOak,1);
 console.log('Map checks passed: 4 viewports, 4 rotations, wheel, drag, pinch, hold, reset, room entry and walk restore');

 $('floorMenu').onclick();assert(dialog.open);$('dismiss').onclick();
 jump(0);$('play').onclick();assert(auto>=0);$('stop').onclick();
 const stick=$('stick');
 stick.setPointerCapture=()=>{};
 stick.getBoundingClientRect=()=>({width:100,height:100,left:0,top:0});
 jump(7); S.x=7.575; S.a=Math.PI; S.y=10.62;
 stick.onpointerdown({pointerId:1,clientX:50,clientY:16});
 for(let i=0;i<60;i++)manual(1/60);
 assert(S.y>11.94);
 const paceBefore=glideY;
 canvas.onpointerdown(point(2,225,230));canvas.onpointermove(point(2,260,230));
 assert.equal(glideY,paceBefore);
 stick.onpointerup({pointerId:1});
 assert(look&&panTarget);const beforeDrag=panTarget[0];
 canvas.onpointermove(point(2,286,226));assert.notEqual(beforeDrag,panTarget[0]);canvas.onpointerup(point(2,286,226));
 stick.onpointercancel();
 assert.equal(padY,0);
 const meter=$('meter');
 meter.hidden=true; $('toggleMeter').onclick();
 for(let t=0;t<=1000;t+=20)sampleFPS(t,true);
 assert(meter.textContent.includes('50.0 FPS'));
 sampleFPS(1220,false);assert.equal(sampleCount,0);
 $('toggleMeter').onclick();assert(meter.hidden);
 console.log('Joystick press, forward, cancel, FPS and idle reset OK');
 const distance=(rate,hz,repeat)=>{
  jump(7);S.x=7.575;S.a=Math.PI;S.y=10.62;gait=rate;
  const down=()=>window.onkeydown({code:'KeyW',preventDefault(){}});
  down();
  for(let i=0;i<hz;i++){if(repeat)down();manual(1/hz)}
  window.onkeyup({code:'KeyW'});return S.y-10.62
 };
 const slow=distance(2,60,true),regular=distance(0,60,true),fast=distance(1,60,true);
 assert(slow<regular&&regular<fast&&regular>1.36);
 assert(Math.abs(regular-distance(0,60,false))<.001);
 assert(Math.abs(regular-distance(0,30,true))<.035);
 $('rate').onclick();assert.equal(gait,1);
 $('rate').onclick();assert.equal(gait,2);
 $('rate').onclick();assert.equal(gait,0);
 console.log('manual one second',slow,regular,fast);
 console.log('Navigation, 36 album links, 26 stop links, model toggle, light, plan and start/stop OK');
})().catch(err=>{console.error(err.message,err.stack.split('\\n').slice(0,4));process.exit(1)})`
eval(code.slice(0,code.lastIndexOf('\nstart()'))+test)
