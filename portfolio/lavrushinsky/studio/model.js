// Orthographic apartment view. Keep the floor under the cursor in world space.
// Scale uses the CSS viewport, never the temporary WebGL drawing-buffer resolution.
const modelOrigin=[4.83,10.45],modelTilt=-1.34;
let flatView=false,modelTouchReset=()=>{};
function modelScale(s,w,h){
 const wide=s.wideMap;
 const pad=Math.min(h*.238,64+clamp(.05*h,18,65));
 return Math.min(w*.922/(wide?25.45:14.65),(h-2*pad)/(wide?14.65:25.45))*s.zoom
}
function modelLens(s,w,h){
 const px=modelScale(s,w,h);
 return [2*px/w,2*px/h]
}
// Inverse of the basis in engine.js restricted to z=0. Screen Y points down.
function modelOffset(px,py){
 const q=modelScale(S,innerWidth,innerHeight);
 const u=(px-innerWidth/2)/q,v=(py-innerHeight/2)/(-sin(S.b)*q);
 return [u*cos(S.a)-v*sin(S.a),u*sin(S.a)+v*cos(S.a)]
}
function modelPoint(px,py){
 const [x,y]=modelOffset(px,py);return [S.mapX+x,S.mapY+y]
}
function modelChanged(){
 dirty=true;
 const label=Math.round(100*S.zoom)+'%';
 if($('mapScale').textContent!==label)$('mapScale').textContent=label;
 $('mapPlus').disabled=S.zoom>=8;$('mapMinus').disabled=S.zoom<=.8;
 $('mapTilt').textContent=S.b===-PI/2?'3D':'Сверху';
 $('mapTilt').title=S.b===-PI/2?'Наклонить макет':'Вид строго сверху';
 if(flatView){
  const q=modelScale(S,innerWidth,innerHeight),dx=modelOrigin[0]-S.mapX,dy=modelOrigin[1]-S.mapY;
  const x=q*(dx*cos(S.a)+dy*sin(S.a)),y=q*(dy*cos(S.a)-dx*sin(S.a));
  $('mapPhoto').style.transform='translate('+x+'px,'+y+'px) rotate('+(-S.a)+'rad) scale('+(q/128)+') translate(-50%,-50%)'
 }
}
function modelReset(){
 modelTouchReset();resetInertia();
 S.wideMap=innerWidth>=innerHeight;
 S.a=S.wideMap?PI/2:0;S.b=flatView?-PI/2:modelTilt;
 S.zoom=1;[S.mapX,S.mapY]=modelOrigin;
 $('mapEnter').hidden=true;modelChanged()
}
function placeModel(anchor,x,y,zoom){
 S.zoom=clamp(zoom,.8,8);
 const [dx,dy]=modelOffset(x,y);
 S.mapX=clamp(anchor[0]-dx,-1.96,11.62);
 S.mapY=clamp(anchor[1]-dy,-1.72,22.63);
 $('mapEnter').hidden=true;modelChanged()
}
function mapZoom(factor,x=innerWidth/2,y=innerHeight/2){
 placeModel(modelPoint(x,y),x,y,S.zoom*factor)
}
function mapMove(dx,dy){
 placeModel([S.mapX,S.mapY],innerWidth/2+dx,innerHeight/2+dy,S.zoom)
}
function turnModel(delta){
 modelTouchReset();
 // Quarter turns about the visible centre. Do not silently refit or change pitch.
 S.a=((Math.round(S.a/(PI/2))+delta+4)%4)*PI/2;
 modelChanged()
}
function chooseModelRoom(x,y){
 const [px,py]=modelPoint(x,y);
 const button=$('mapEnter');button.hidden=true;
 if(px< -2||px>11.65||py< -1.75||py>22.65)return;
 if(flatView){
  const zone=roomAt(px,py),first=lvFrames.findIndex(f=>f[0]===zone);
  if(first<0)return;
  button.textContent='Смотреть · '+rooms[zone-1][0]+' ↗';
  button.hidden=false;
  button.onclick=()=>{showFrame(first);book.showModal()};
  return
 }
 const k=nearest(px,py,.84);
 if(k<0)return;
 const id=roomAt(...pos(k)),i=stops.findIndex(s=>s[1]===id);
 if(i<0)return;
 button.textContent='Войти · '+rooms[id-1][0]+' ↗';
 button.hidden=false;button.onclick=()=>jump(i)
}
// A gesture keeps its original anchor. On adding or releasing a finger, rebase
// from the current view. A pinch or a cancelled drag can never count as a tap.
function bindModel(){
 const points=new Map();
 let drag=null;
 const midpoint=()=>{
  const [a,b]=points.values();
  return b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:a
 };
 function begin(tappable){
  if(!points.size){drag=null;return}
  const p=midpoint();
  drag={start:p,anchor:modelPoint(...p),zoom:S.zoom,gap:points.size===2?dist(...points.values()):0,tappable}
 }
 modelTouchReset=()=>{points.clear();drag=null};
 function down(e){
  if(e.button>0||points.size>=2)return;
  canvas.setPointerCapture(e.pointerId);
  points.set(e.pointerId,[e.clientX,e.clientY]);begin(points.size===1);
  $('hint').hidden=true
 }
 function move(e){
  if(!drag||!points.has(e.pointerId))return;
  points.set(e.pointerId,[e.clientX,e.clientY]);
  const p=midpoint();
  if(drag.tappable&&dist(drag.start,p)<5)return;
  drag.tappable=false;
  if(points.size===2&&drag.gap<8){begin(false);return}
  const zoom=points.size===2?drag.zoom*dist(...points.values())/drag.gap:drag.zoom;
  placeModel(drag.anchor,...p,zoom)
 }
 function end(e,tap){
  if(!points.has(e.pointerId))return;
  if(tap&&drag?.tappable&&dist(drag.start,[e.clientX,e.clientY])<5)chooseModelRoom(e.clientX,e.clientY);
  points.delete(e.pointerId);begin(false)
 }
 function wheel(e){
  if(points.size||!e.deltaY)return;
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
  mapZoom(Math.exp(clamp(-delta*(e.ctrlKey ? .009 : .00155),-.21,.21)),e.clientX,e.clientY)
 }
 $('mapMinus').onclick=()=>mapZoom(.8);
 $('mapPlus').onclick=()=>mapZoom(1.25);
 $('mapScale').onclick=modelReset;
 $('mapLeft').onclick=()=>turnModel(1);
 $('mapRight').onclick=()=>turnModel(-1);
 $('mapTilt').onclick=()=>{
  modelTouchReset();S.b=S.b===-PI/2?modelTilt:-PI/2;modelChanged()
 };
 window.addEventListener('resize',()=>{if(S.model){modelTouchReset();modelChanged()}});
 return {down,move,end,wheel}
}
