// The parameter is linear in time. Keep it separate from the eased angle
// so reversing direction cannot snap a partly open panel to an endpoint.
const phase=new Float64Array(10),latched=new Uint8Array(10);
let requestedDoor=-1,pickingVolume;
function syncDoors(){
 requestedDoor=-1;
 for(let i=0;i<10;i++)latched[i]=phase[i]=S.open[i]=Number(nearDoor(i)<.96)
}
function doorCoords(i,x,y){
 const [X,Y,dx,dy]=info.doors[i];
 return dx?[y-Y,x-X,Math.abs(dx)]:[x-X,y-Y,Math.abs(dy)]
}
function advanceDoors(dt){
 if(S.model)return;
 for(let i=0;i<10;i++){
  const d=info.doors[i],dx=d[0]-S.x,dy=d[1]-S.y;
  if(!phase[i]&&!latched[i]&&i!==requestedDoor&&(Math.abs(dx)>2.1||Math.abs(dy)>2.1))continue;
  const [offset,u,width]=doorCoords(i,S.x,S.y);
  const close=Math.abs(offset),side=Math.abs(u)-width/2;
  const preopen=close<1.74&&side<.36&&(walk||dx*sin(S.a)-dy*cos(S.a)>.32);
  if(i===requestedDoor)latched[i]=1;
  else if(latched[i])latched[i]=Number(close<1.96&&side<.81);
  else if((close<1.04&&side<.30||preopen)&&!behindWall([S.x,S.y],d,d))latched[i]=1;
  if(phase[i]===latched[i])continue;
  const t=phase[i]=reduced?latched[i]:clamp(phase[i]+dt*(latched[i]?1/.53:-1/.78),0,1);
  S.open[i]=t*t*(3-2*t);dirty=true
 }
}
// Keep the camera in front of a turning panel, including on fast diagonal
// approaches. Always allow retreat. The outside glass still slides.
function doorClear(x,y,freeWalk){
 for(let i=0;i<10;i++){
  const d=info.doors[i];
  if(Math.abs(x-d[0])>1.18||Math.abs(y-d[1])>1.18)continue;
  const [n,u,w]=doorCoords(i,x,y);
  if(Math.abs(u)>w/2+.11)continue;
  const h=info.hinges[i],previous=d[2]?S.y-d[1]:S.x-d[0];
  const swing=h&&n*(d[2]?h[1]-d[1]:h[0]-d[0])>0;
  if(S.open[i]<.91&&Math.abs(n)<(swing?w+.13:.205)&&Math.abs(n)<Math.abs(previous))return false;
  if(!h||!freeWalk||S.open[i]<.91)continue;
  const angle=h[2]*S.open[i],tx=d[2]?Math.sign(d[0]-h[0]):0,ty=d[3]?Math.sign(d[1]-h[1]):0;
  const vx=tx*cos(angle)-ty*sin(angle),vy=ty*cos(angle)+tx*sin(angle);
  const distance=(X,Y)=>{
   const a=X-h[0],b=Y-h[1],t=clamp(a*vx+b*vy,0,h[3]);
   return hypot(a-t*vx,b-t*vy)
  };
  const gap=distance(x,y);
  if(gap<.146&&gap<distance(S.x,S.y)-1e-8)return false
 }
 return true
}
function doorRay(dx,dy,dz){
 if(S.model)return -1;
 let best=-1,limit=6.5/hypot(dx,dy);
 for(let i=0;i<8;i++){
  const [X,Y,tx]=info.doors[i],h=info.hinges[i];
  const dir=tx?dy:dx;
  if(Math.abs(dir)<.00001)continue;
  const c=tx?Y:X,eye=tx?S.y:S.x;
  const center=c+(S.open[i]<.25?(h[tx?1:0]-c)*.64:0);
  const t=(center-eye)/dir,z=S.z+dz*t;
  if(t<=0||t>=limit||z<.018||z>2.42)continue;
  const x=S.x+dx*t,y=S.y+dy*t;
  if(Math.abs(tx?x-X:y-Y)>h[3]/2+.02||behindWall([S.x,S.y],[x,y],[x,y]))continue;
  // Sample the actual view ray above the floor so a chair or table in
  // front of the viewer does not invalidate a visible handle.
  let blocked=false;
  if(pickingVolume){
   const stride=.032/hypot(dx,dy,dz);
   for(let q=stride;q<t-.19/Math.abs(dir);q+=stride){
    const j=cell(S.x+dx*q,S.y+dy*q)+blockCount*Math.floor((S.z+dz*q+.4)*20);
    if(pickingVolume[j]){blocked=true;break}
   }
  }
  if(!blocked){best=i;limit=t}
 }
 return best
}
function enterDoor(i){
 if(i<0)return false;
 const [x,y,tx]=info.doors[i];
 const dir=Math.sign(tx?y-S.y:x-S.x)||1;
 const k=nearest(x+(tx?0:dir*.68),y+(tx?dir*.68:0),.44);
 if(k<0)return false;
 cancel();go(k);
 if(walk){
  requestedDoor=i;
  $('destination').textContent='Через дверь · '+rooms[roomAt(...pos(k))-1][0]
 }
 return true
}
