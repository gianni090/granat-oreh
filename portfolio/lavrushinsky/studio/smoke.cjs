const fs=require('fs'),assert=require('assert');
const h=fs.readFileSync('LV119_3D_09.html','utf8'),code=h.split('<script>')[1].split('</script>')[0];
const el=()=>({classList:{toggle(){}},dataset:{},style:{},setAttribute(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false;this.onclose?.()},append(){},querySelectorAll(){return[]},getContext(){return new Proxy({},{get:()=>()=>{}})}});
const ids=new Map(Array.from(h.split('<script>')[0].matchAll(/ id="(.*?)"/g),v=>[v[1],el()]));
for(const m of h.matchAll(/id="(view\d+)">([^<]+)<\/script>/g))ids.get(m[1]).textContent=m[2];
const document={body:el(),getElementById(id){assert(ids.has(id),id);return ids.get(id)},createElement:el,addEventListener(){}};
const window={addEventListener(){}},location={hash:''},history={replaceState(a,b,h){location.hash=h}},matchMedia=()=>({matches:false}),setTimeout=()=>0;
const test=`
(async()=>{
 const mesh=unpack(await inflate('scene'));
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
 console.log('Navigation, 36 album links, 26 stop links, model toggle, light, plan and start/stop OK');
})().catch(err=>{console.error(err.message,err.stack.split('\\n').slice(0,4));process.exit(1)})`
eval(code.slice(0,code.lastIndexOf('\nstart()'))+test)
