const rooms=__ROOMS__,stops=[
 ['living',1,1.44,7.835,3.92,4.52,-.084,'Гостиная'],
 ['dining',1,5.65,4.15,3.51,2.1,-.221,'Столовая'],
 ['kitchen',1,5.91,2.445,11.3,2.445,-.022,'Кухня'],
 ['panel',1,3.43,5.77,3.36,8.22,.055,'Медиазона'],
 ['guest',2,8.48,5.85,10.43,5.91,-.08],
 ['coats',3,9.43,8.83,8.99,7.24,-.154],
 ['entrance',4,7.745,10.116,9.962,10.62,-.083],
 ['hall',5,7.56,11.78,7.453,16.33,-.073],
 ['botany',6,3.16,9.77,1.67,12.58,-.157],
 ['wardrobe1',7,6.52,9.72,3.82,9.72,-.09],
 ['bath1',8,5.47,11.21,5.414,12.638,-.136],
 ['wave',9,3.23,16.14,1.58,13.16,-.18],
 ['wardrobe2',10,5.77,16.13,3.78,16.1,-.106],
 ['bath2',11,5.26,14.48,5.409,13.16,-.16],
 ['suite',12,2.29,17.856,2.31,21.5,.04],
 ['wardrobe',13,7.31,18.47,4.3,18.45,-.08],
 ['bath',14,5.58,20.32,5.99,21.67,-.212],
 ['terrace',15,-.94,1.75,-.4,-1.34,-.18],
 ['sunset',16,-1.15,20.94,-1.15,17.92,-.136],
 ['utility',14,5.09,19.975,5.09,21.15,-.39,'Постирочная'],
 ['backpacks',3,9.54,8.55,8.39,8.32,-.392,'Хранение у входа'],
 ['study1',6,1.825,10.275,1.58,8.65,-.26,'Рабочее место у девочки'],
 ['study2',9,1.825,15.525,1.58,17.14,-.26,'Рабочее место у мальчика'],
 ['wine',1,8.93,4.52,8.94,3.47,-.74,'Винный шкаф'],
 ['appliances',1,9.79,3.67,10.74,3.84,-.38,'Техника на кухне'],
 ['setting',1,2.89,3.54,2.89,2.11,-.48,'Детали стола']
];
const itinerary=[6,5,20,4,0,3,1,25,17,2,24,23,7,9,8,21,10,12,11,22,13,15,14,18,16,19];
const titleFor=i=>stops[i][7]||rooms[stops[i][1]-1][0];
const pad=n=>String(n).padStart(2,'0');
function roomAt(x,y){
 if(x<-.39||y<-.37||x<.58&&y<.56&&hypot(x-1.42,y-1.45)>1.84)return y>16?16:15;
 if(y<8.535){
  if(x>8.25&&y>4.95)return y<6.94?2:3;
  return 1
 }
 if(y<9.12&&x>8.25)return 3;
 if(y>=17.25)return x<4.6?12:y<19.62?13:14;
 if(x<3.78)return y<12.9?6:9;
 if(y<12.9&&x<6.98)return y<10.91?7:8;
 if(y>=12.9&&x<6.20)return y<14.855?11:10;
 return y<11.63?4:5
}
const pos=i=>[(i%288+.5)/20-2.5,((i/288|0)+.5)/20-2],cell=(x,y)=>Math.floor((x+2.5)*20)+Math.floor((y+2)*20)*288;
let clear,walkable;const minClear=68;
function preparePaths(clearance){
 clear=clearance;
 const seen=new Uint8Array(blockCount),queue=new Int32Array(blockCount);
 let top=0,tail=1;queue[0]=cell(8.15,10.23);seen[queue[0]]=1;
 while(top<tail){let a=queue[top++];for(let j of [a-1,a+1,a-288,a+288])if(!seen[j]&&clear[j]>=minClear){seen[j]=1;queue[tail++]=j}}
 walkable=seen;
 for(let s of stops){
  const k=nearest(s[2],s[3],.65,s[1]);
  if(k<0)throw Error('Недоступная точка '+s[0]);
  [s[2],s[3]]=pos(k)
 }
}
function nearest(x,y,r=.48,id=0){
 let best=-1,dmin=100,k=cell(x,y),range=Math.ceil(20*r);
 for(let i=-range;i<=range;i++)for(let j=-range;j<=range;j++){
  const t=k+i*288+j;
  if(!walkable[t])continue;
  const [X,Y]=pos(t);if(id&&roomAt(X,Y)!==id)continue;
  const d=hypot(X-x,Y-y);
  if(d>r)continue;
  const w=d+Math.max(0,115-clear[t])*.004;
  if(w<dmin){dmin=w;best=t}
 }
 return best
}
function line(a,b,threshold=68){
 const steps=Math.ceil(dist(a,b)*95);
 for(let i=0;i<=steps;i++){
  const t=steps?i/steps:0,j=cell(mix(a[0],b[0],t),mix(a[1],b[1],t));
  if(!walkable[j]||clear[j]<threshold)return false
 }
 return true
}
function pathfind(x,y,goal){
 const start=cell(x,y);
 if(goal<0||!walkable[goal]||!walkable[start])return null;
 const prev=new Int32Array(blockCount),cost=new Float32Array(blockCount).fill(1e8),heap=[],seen=new Uint8Array(blockCount);
 const tx=goal%288,ty=goal/288|0;
 function add(i,d){
  const a=Math.abs(tx-i%288),b=Math.abs(ty-(i/288|0));
  const o=[i,d+Math.max(a,b)+.414*Math.min(a,b)];let n=heap.length;
  while(n&&heap[(n-1)>>1][1]>o[1]){heap[n]=heap[(n-1)>>1];n=(n-1)>>1}
  heap[n]=o
 }
 function take(){
  const o=heap[0],q=heap.pop();if(!heap.length)return o[0];
  let j=0;
  while(j*2+1<heap.length){let k=j*2+1;if(k+1<heap.length&&heap[k+1][1]<heap[k][1])k++;
   if(heap[k][1]>=q[1])break;heap[j]=heap[k];j=k
  }
  heap[j]=q;return o[0]
 }
 cost[start]=0;add(start,0);
 const deltas=[1,-1,288,-288,287,-287,289,-289];
 while(heap.length){
  const i=take();if(seen[i])continue;seen[i]=1;
  if(i===goal)break;
  for(let k=0;k<8;k++){
   let step=deltas[k],j=i+step;
   if(!walkable[j]||seen[j])continue;
   if(k>=4){let row=step>0?288:-288;if(!walkable[i+row]||!walkable[j-row])continue}
   let q=cost[i]+(k>=4?1.414:1)+Math.max(0,128-clear[j])*.034;
   if(q<cost[j]){cost[j]=q;prev[j]=i;add(j,q)}
  }
 }
 if(!seen[goal])return null;
 let a=[];for(let i=goal;i!==start;i=prev[i])a.push(pos(i));
 a.push(pos(start));a.push([x,y]);a.reverse();
 const route=[a[0]];let i=0;
 while(i<a.length-1){
  let j=Math.min(i+130,a.length-1);
  while(j>i+1&&!line(a[i],a[j],Math.min(clear[cell(...a[i])],clear[cell(...a[j])],92)))j--;
  if(!line(a[i],a[j]))return null;
  route.push(a[j]);i=j
 }
 return roundTurns(route)
}
// Sample quadratic bends only if each new segment respects the clearance grid.
function roundTurns(route){
 const output=[route[0]];
 for(let i=1;i<route.length-1;i++){
  const p=route[i-1],m=route[i],q=route[i+1];
  const d=dist(p,m),e=dist(m,q);
  if(d<.003||e<.003){output.push(m);continue}
  let radius=Math.min(.59,d*.44,e*.44),ok=false;
  while(radius>.025){
   const a=m.map((v,k)=>mix(v,p[k],radius/d)),b=m.map((v,k)=>mix(v,q[k],radius/e));
   let arc=[a];
   for(let j=1;j<=10;j++){let t=j/10;arc.push(m.map((v,k)=>mix(mix(a[k],v,t),mix(v,b[k],t),t)))}
   if(line(output.at(-1),a)&&arc.slice(1).every((v,k)=>line(arc[k],v))&&line(b,q)){
    output.push(...arc);ok=true;break
   }
   radius*=.5
  }
  if(!ok)output.push(m)
 }
 if(route.length>1)output.push(route.at(-1));
 return output.every((v,k)=>!k||line(output[k-1],v))?output:route
}
