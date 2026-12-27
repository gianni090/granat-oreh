const fs=require('fs'),assert=require('assert');
const h=fs.readFileSync('LV119_3D_11.html','utf8'),code=h.split('<script>')[1].split('</script>')[0];
const el=()=>({classList:{toggle(){}},dataset:{},style:{},setAttribute(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false;this.onclose?.()},append(){},querySelectorAll(){return[]},getContext(){return new Proxy({},{get:()=>()=>{}})}});
const ids=new Map(Array.from(h.split('<script>')[0].matchAll(/ id="(.*?)"/g),v=>[v[1],el()]));
for(const m of h.matchAll(/id="(view\d+)">([^<]+)<\/script>/g))ids.get(m[1]).textContent=m[2];
const document={body:el(),getElementById(id){assert(ids.has(id),id);return ids.get(id)},createElement:el,addEventListener(){}};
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
 assert.equal((await inflate('lights')).length,4*144*256*40);
 preparePaths(mesh.clear);events();draw=()=>[1,1];
 for(let i=0;i<26;i++){
  jump(i);ui();$('album').onclick();
  assert.equal(page+1,pairs[i],'gallery '+i+' '+page);
  $('leaveBook').onclick()
 }
 for(let i=0;i<36;i++){
  showFrame(i); assert(imageHolder.src.length>12000);$('goToView').onclick();
  assert.equal(roomAt(S.x,S.y),lvFrames[i][0])
 }
 jump(7);ui();$("finish").onclick();assert.equal(S.hallOak,1);$("finish").onclick();assert.equal(S.hallOak,0);$("light").onclick();assert(!dark);
 $('model').onclick();assert(S.model);$('model').onclick();assert(!S.model);
 $('floorMenu').onclick();assert(dialog.open);$('dismiss').onclick();
 jump(0);$('play').onclick();assert(auto>=0);$('stop').onclick();
 const stick=$('stick');
 stick.setPointerCapture=()=>{};
 stick.getBoundingClientRect=()=>({width:100,height:100,left:0,top:0});
 jump(7); S.x=7.575; S.a=Math.PI; S.y=10.62;
 stick.onpointerdown({pointerId:1,clientX:50,clientY:16});
 for(let i=0;i<60;i++)manual(1/60);
 assert(S.y>11.94);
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
