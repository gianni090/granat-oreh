// Test the actual bundled handlers and navigation grid with the smoke DOM.
const fs=require('fs');
const harness=fs.readFileSync('smoke.cjs','utf8').split('const test=')[0];
const script=String.raw`
(async()=>{
 const mesh=unpack(await inflate('scene'));
 pickingVolume=mesh.den;preparePaths(mesh.clear);events();
 const timestep=1/60;
 let crossed=0,steps=0;
 function stepWalk(dt=timestep){
  const px=S.x,py=S.y;
  advanceDoors(dt);manual(dt);routeStep(dt);
  for(let i=0;i<8;i++){
   const [before]=doorCoords(i,px,py),[after,u,w]=doorCoords(i,S.x,S.y);
   if(before*after<=0&&before!==after&&Math.abs(u)<w/2){
    assert(S.open[i]>.90,'Door '+(i+1)+' crossed early at '+S.open[i]);crossed++
   }
  }
  assert(hypot(S.x-px,S.y-py)<.083,'Camera jump');
  steps++
 }
 for(let i=0;i<8;i++){
  const [x,y,tx]=info.doors[i];
  for(const s of [-1,1]){
   jump(0);const k=nearest(x+(tx?0:s*.99),y+(tx?s*.99:0),.44);
   assert(k>=0,'approach '+i+' '+s);
   [S.x,S.y]=pos(k);S.a=atan2(x-S.x,S.y-y);S.b=0;
   syncDoors();S.open[i]=latched[i]=phase[i]=0;
   const hit=doorRay(sin(S.a),-cos(S.a),0);
   assert.equal(hit,i,'Picking '+(i+1)+' from '+s+' '+[S.x,S.y]+' hit '+(hit+1));
   lens=[1,1];selectPoint(innerWidth/2,innerHeight/2);
   assert(requestedDoor===i&&walk,'No route '+i+' '+s);
   const count=crossed;let angle=0;
   for(let f=0;f<450&&walk;f++){
    stepWalk();assert(S.open[i]>=angle&&S.open[i]-angle<.05);angle=S.open[i]
   }
   assert(!walk&&crossed>count&&doorCoords(i,S.x,S.y)[0]*s<-.16,'Failed crossing '+(i+1)+' '+s+' '+[S.x,S.y]);
   for(let f=0;f<100;f++)stepWalk();
   assert.equal(S.open[i],1);
   S.x=1.44;S.y=7.835;
   for(let f=0;f<60;f++)stepWalk();
   assert.equal(S.open[i],0)
  }
 }
 console.log('Both sides of 8 doors, tap, approach, passage, hold, close OK');
 for(let i=0;i<8;i++){
  const [x,y,tx]=info.doors[i];
  for(const s of [-1,1]){
   jump(0);const k=nearest(x+(tx?0:s*1.14),y+(tx?s*1.14:0),.44);
   assert(k>=0,'approach '+i+' '+s);
   [S.x,S.y]=pos(k);S.a=atan2(x-S.x,S.y-y);S.b=0;
   syncDoors();S.open[i]=latched[i]=phase[i]=0;
   const count=crossed;padY=-1;keys.add('ShiftLeft');
   for(let f=0;f<125&&crossed===count;f++)stepWalk(1/30);
   keys.clear();padY=0;
   assert(crossed>count,'Failed fast manual crossing '+(i+1)+' '+s+' '+[S.x,S.y]);
  }
 }
 console.log('Joystick sprint in both directions OK');
 for(const anchor of ['corner','skirting','cornice']){
  location.hash='#'+anchor;beginAtHash();assert.equal(location.hash,'#'+anchor);
  assert(walkable[cell(S.x,S.y)]&&roomAt(S.x,S.y)===1);
  if(anchor!=='cornice')assert(hypot(S.x-6.425,S.y-6.525)<.001)
 }
 location.hash='#door';beginAtHash();console.log('Reference view',S.x,S.y,S.a,S.b);
 let u=atan2(8.25-S.x,S.y-5.845);
 assert.equal(doorRay(sin(u),-cos(u),-.12),0);
 assert.equal(doorRay(-sin(u),cos(u),0),-1);
 assert.equal(doorRay(sin(u),-cos(u),.7),-1);
 assert(enterDoor(0));
 for(let f=0;f<600&&walk;f++)stepWalk();
 assert(S.x>8.35&&!walk);
 jump(0);gait=1;play();
 let seen=new Set();
 for(let f=0;f<60*540&&auto>=0;f++){seen.add(auto);stepWalk()}
 assert(auto<0&&seen.size===itinerary.length,'Autotour stalled at '+auto+' '+[S.x,S.y]+', stops '+seen.size);
 console.log('Autotour complete',seen.size,'stops, total crossings',crossed,'frames',steps);
 let saved=0,sum=0;
 for(const [_,room,x,y] of stops)for(const obj of drawGroups()){
  sum+=obj.l;
  if(obj.indoor&&behindWall([x,y],obj.lo,obj.hi))saved+=obj.l
 }
 console.log('Whole scene indices culled by solid walls only, mean across stops',Math.round(saved*100/sum)+'%');
})().catch(err=>{console.error(err.message,err.stack.split('\n').slice(0,4));process.exit(1)})`;
eval(harness+"\neval(code.slice(0,code.lastIndexOf('\\nstart()'))+script)")
