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
function showBook(){
 keys.clear();padX=padY=0;
 const zone=roomAt(S.x,S.y);
 let best=Infinity,index=0;
 stops.forEach((s,i)=>{
  if(s[1]!==zone)return;
  const d=dist([S.x,S.y],s.slice(2,4))+.81*Math.abs(angle(S.a,yaw(s)));
  if(d<best){best=d;index=i}
 });
 let target=pairs[index]||1;
 if(zone===1&&dark&&index===0)target=36;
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
 if(!draw){book.close();return}
 const idx=pairs.indexOf(page+1),n=idx<0?stops.findIndex(s=>s[1]===lvFrames[page][0]):idx;
 book.close();jump(Math.max(0,n));if(page===35&&!dark)daylight()
};
book.onclose=()=>{last=0;dirty=true};
