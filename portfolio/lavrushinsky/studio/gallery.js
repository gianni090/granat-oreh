const book=$('book'),lvFrames=__FRAMES__,pairs=__PAIRS__;
let page=0,touchBook;
const imageHolder=$('picture');
function showFrame(i){
 page=(i+lvFrames.length)%lvFrames.length;
 const f=lvFrames[page];
 $('caption').textContent=f[1];
 $('counter').textContent=pad(page+1)+' / '+lvFrames.length;
 imageHolder.alt=f[1]; imageHolder.src='data:image/webp;base64,'+$('view'+page).textContent;
}
// Extra matching camera angles for the album only. Preserve the 26-stop itinerary.
const sideViews=[
 [2,4,8.48,10.48,8.83,11.44,-.37,1.35],
 [4,1,6.34,7.88,2.77,5.75,-.042,.857],
 [5,1,4.87,7.526,3.30,5.12,.021,.793],
 [9,1,6.72,3.94,8.69,2.52,-.217,1.02],
 [10,1,7.19,2.76,8.56,2.27,-.55,1.46],
 [13,2,9.45,5.52,10.476,5.94,-.58,1.61],
 [15,5,7.22,15.92,7.59,10.47,-.063,.87],
 [22,8,5.24,11.572,5.60,12.541,-.22,1.1],
 [29,11,5.23,14.18,5.423,13.245,-.609,1.48],
 [30,12,2.32,18.013,2.31,21.82,.129,.748],
 [31,12,4.11,19.498,.12,19.61,-.028,.899],
 [34,14,5.65,20.28,5.85,21.77,-.085,.754],
 [36,1,4.87,7.526,3.30,5.12,.021,.793],
 [17,6,.61,11.444,1.744,8.74,-.055,1],
 [24,9,.49,14.92,3.44,14.78,-.056,.94],
 [25,9,1.38,16.46,1.38,13.50,-.15,1.76]
];
function fallbackFrame(){
 const h=location.hash.slice(1);
 if(h==='evening')return 36;
 if(h==='closed')return 34;
 const index=stops.findIndex(s=>s[0]===(h==='tv'?'panel':h));
 return index<0?null:pairs[index]
}
function showBook(){
 keys.clear();padX=padY=0;
 if(!draw){showFrame((fallbackFrame()||1)-1);book.showModal();return}
 const zone=roomAt(S.x,S.y);
 let best=Infinity,index=0;
 stops.forEach((s,i)=>{
  if(s[1]!==zone)return;
  const d=dist([S.x,S.y],s.slice(2,4))+.81*Math.abs(angle(S.a,yaw(s)));
  if(d<best){best=d;index=i}
 });
 let target=pairs[index]||1;
 if(zone===6&&index===21)target=desk?19:18;
 for(const s of sideViews){
  if(zone!==s[1]||s[0]===36&&!dark||s[0]===5&&dark)continue;
  const d=dist([S.x,S.y],s.slice(2,4))+.81*Math.abs(angle(S.a,yaw(s)));
  if(d<best){best=d;target=s[0]}
 }
 if(zone===1&&dark&&target===5)target=36;
 if(zone===14)target=wash?35:34;
 showFrame(S.model?0:target-1);book.showModal()
}
$('album').onclick=$('fallbackGallery').onclick=showBook;
$('leaveBook').onclick=()=>book.close();
$('previous').onclick=()=>showFrame(page-1);
$('next').onclick=()=>showFrame(page+1);
book.addEventListener('keydown',e=>{if(e.key==='ArrowRight')showFrame(page+1);if(e.key==='ArrowLeft')showFrame(page-1)});
imageHolder.addEventListener('touchstart',e=>{touchBook=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
imageHolder.addEventListener('touchend',e=>{if(touchBook==null||e.touches.length)return;const d=e.changedTouches[0].clientX-touchBook;if(Math.abs(d)>55)showFrame(page+(d>0?-1:1));touchBook=null});
$('goToView').onclick=()=>{
 if(!draw){book.close();if(!flatView)$('fallbackModel').onclick();return}
 const idx=pairs.indexOf(page+1),n=idx<0?stops.findIndex(s=>s[1]===lvFrames[page][0]):idx;
 book.close();jump(page===17?21:Math.max(0,n));
 if(page===17){desk=S.desk=0;dirty=true}
 const view=sideViews.find(s=>s[0]===page+1);
 if(view){
  const safe=nearest(view[2],view[3],.48,view[1]);
  if(safe>=0){
   const [x,y]=pos(safe);
   Object.assign(S,{x,y,a:Math.atan2(view[4]-x,y-view[5]),b:view[6],zoom:view[7]});
  }
  S.open=info.doors.map((d,k)=>nearDoor(k)<.77?1:0);
  dirty=true
 }
 if((page===35&&!dark)||(page===4&&dark))daylight()
};
book.onclose=()=>{last=0;dirty=true};
