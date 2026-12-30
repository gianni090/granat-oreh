let lift=0,pace=0,throttle=0;
const rates=[1,1.35,.72];
let gait=0;
function cycleRate(){
 gait=(gait+1)%rates.length;
 $('rate').textContent=['1×','1,35×','0,72×'][gait];
 toast(['Обычный шаг','Быстрый шаг','Медленный осмотр'][gait])
}
let angular=0,glideX=0,glideY=0,glideYaw=0,panTarget=null,zoomTarget=null;
let lastMini=0,renderMode=null;
const viewScale=i=>i===25?1.45:([0,2,6,14].includes(i) ? .918:[3,4,8,10,11,13,22].includes(i) ? .84:1);
function resetInertia(){
 angular=glideX=glideY=glideYaw=0;panTarget=zoomTarget=null;
}
function turnTo(a,dt){
 const diff=angle(S.a,a);
 const desired=clamp(diff*3.4,-1.34,1.34);
 angular+=clamp(desired-angular,-dt*4.9,dt*4.9);
 S.a+=angular*dt
}

const state={x:6.18,y:7.53,a:0,b:-.1,z:1.55,model:false,hallOak:1,zoom:1,dusk:0,open:new Array(10).fill(0),panel:0,wash:0,desk:0};
const S=state,dialog=$('rooms'),keys=new Set();
let draw,lens,planPose,dirty=true,last=0,goal=null,action='',dark=0,panel=0,wash=0,desk=0,padX=0,padY=0,step=0,walk=null,auto=-1,rest=0,chooseWalk=false,room=0,speed=0,turn={a:0,b:0},wide=true,toastTimer,look=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const yaw=s=>atan2(s[4]-s[2],s[3]-s[5]);
function toast(t,ms=2600){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,ms)}
function nearDoor(i){const d=info.doors[i];let dx=Math.abs(d[0]-S.x),dy=Math.abs(d[1]-S.y);if(d[2])dx=Math.max(0,dx-Math.abs(d[2])*.46);else dy=Math.max(0,dy-Math.abs(d[3])*.46);return hypot(dx,dy)}
function setStopLink(i){
 const h='#'+stops[i][0];
 if(location.hash!==h)try{history.replaceState(null,'',h)}catch{}
}
function cancel(){
 requestedDoor=-1;goal=null;walk=null;auto=-1;rest=0;$('journey').hidden=true;$('play').setAttribute('aria-pressed','false');
 speed=0;resetInertia();dirty=true
}
function jump(i){
 cancel();if(S.model)overview(false);
 const t=stops[i];Object.assign(S,{x:t[2],y:t[3],a:yaw(t),b:t[6],z:1.55,zoom:viewScale(i)});lift=0;pace=0;throttle=0;
 syncDoors();
 wash=S.wash=Number(i===19);desk=S.desk=Number(i===21);
 panel=S.panel=0;
 setStopLink(i);dirty=true
}
function go(k,ix=null){
 if(S.model)overview(false);
 const r=pathfind(S.x,S.y,k);
 if(!r){cancel();toast('Выберите свободное место на полу');return}
 if(S.wash>0)wash=0;desk=0;resetInertia();walk=r.slice(1);goal=ix;rest=0;
 $('journey').hidden=false;
 $('destination').textContent=(auto>=0?pad(auto+1)+' / '+itinerary.length+'  ·  ':'')+(ix!==null?titleFor(ix):'К выбранной точке');
 dirty=true
}
function toStop(i){const s=stops[i];go(cell(s[2],s[3]),i)}
function play(){
 if(auto>=0){cancel();return}
 cancel();if(S.model)overview(false);
 auto=0;$('play').setAttribute('aria-pressed','true');toStop(itinerary[0])
}
let releaseControls=()=>{},bound=false;
function overview(on=!S.model){
 if(on===S.model)return;
 releaseControls();cancel();room=0;S.model=on;
 $('hint').hidden=true;$('toast').hidden=true;$('mapEnter').hidden=true;
 if(on){
  planPose=[S.a,S.b,S.zoom];modelReset()
 }else if(planPose)[S.a,S.b,S.zoom]=planPose;
 const title=on?(flatView?'Назад':'Внутрь'):'Макет';
 $('model').classList.toggle('on',on);$('model').setAttribute('aria-pressed',String(on));
 $('modelLabel').textContent=title;$('model').title=title;$('model').setAttribute('aria-label',title);
 document.body.classList.toggle('model',on);
 if(!on&&flatView){
  flatView=false;document.body.classList.remove('flat','ready');$('error').hidden=false
 }
 dirty=true
}
function resetCamera(){
 releaseControls();
 if(S.model)modelReset();
 else{S.zoom=1;S.b=-.1;dirty=true}
}
function routeStep(dt){
 if(walk?.length){
  let x=S.x,y=S.y,remain=0,aim=[x,y],lookLen=1.19;
  for(let i=0;i<walk.length;i++){
   let l=dist(aim,walk[i]);
   if(l<lookLen){lookLen-=l;aim=walk[i]}
   else{aim=[mix(aim[0],walk[i][0],lookLen/l),mix(aim[1],walk[i][1],lookLen/l)];break}
  }
  for(let j=0;j<walk.length;j++)remain+=dist(j?walk[j-1]:[x,y],walk[j]);
  const heading=atan2(aim[0]-x,y-aim[1]),da=angle(S.a,heading);
  turnTo(heading,dt);
  S.b=mix(S.b,-.065,1-Math.exp(-dt*2.7));
  const cap=(auto>=0 ? 1.21:1.53)*rates[gait];
  const limit=Math.min(cap,Math.sqrt(Math.max(0,3.2*remain)),remain*4.7)*clamp(1.19-Math.abs(da)*.63,.02,1);
  speed+=clamp(limit-speed,-dt*2.9,dt*2.13);
  S.zoom=mix(S.zoom,1,1-Math.exp(-dt*2.85));
  let advance=Math.max(.00016,speed*dt);
  while(walk.length&&advance>0){
   const t=walk[0],l=hypot(S.x-t[0],S.y-t[1]);
   const portion=l>0?Math.min(1,advance/l):1;
   if(!doorClear(mix(S.x,t[0],portion),mix(S.y,t[1],portion),false)){speed=0;break}
   if(l<=advance){S.x=t[0];S.y=t[1];advance-=l;walk.shift()}
   else{S.x+=(t[0]-S.x)*advance/l;S.y+=(t[1]-S.y)*advance/l;advance=0}
  }
  dirty=true;
 }else if(walk){
  if(goal===null){cancel();return}
  S.zoom=mix(S.zoom,viewScale(goal),1-Math.exp(-dt*4));
  let s=stops[goal],da=angle(S.a,yaw(s));
  turnTo(yaw(s),dt);S.b=mix(S.b,s[6],1-Math.exp(-dt*4));dirty=true;
  if(Math.abs(da)<.008&&Math.abs(angular)<.035&&Math.abs(S.b-s[6])<.009&&Math.abs(S.zoom-(viewScale(goal)))<.01){
   setStopLink(goal);walk=null;angular=speed=0;
   desk=Number(goal===21);if(goal===19)wash=1;else if(goal===16)wash=0;
   
   if(auto<0)cancel();else rest=goal===3?3.75:2.18
  }
 }else if(auto>=0){
  rest-=dt;
  if(goal===3&&rest<1.6)panel=0;
  if(rest<=0){
   if(++auto>=itinerary.length){cancel();toast('Вся квартира пройдена');return}
   toStop(itinerary[auto])
  }
 }
}
function mini(){
 const c=$('mini'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);
 g.save();g.scale(c.width/447,c.height/581);
 const pt=(x,y)=>[44+(437-13960*558/24710)/2+2160*558/24710-40+x*558/24.71,10+(1.91+y)*558/24.71];
 let [x,y]=pt(S.x,S.y);
 if(walk?.length){
  g.lineWidth=7;g.strokeStyle='#a03442';g.beginPath();g.moveTo(x,y);walk.forEach(p=>g.lineTo(...pt(...p)));g.stroke()
 }
 g.translate(x,y);g.rotate(S.a);g.fillStyle='rgba(167,45,43,.35)';g.beginPath();g.moveTo(0,0);g.lineTo(-53,-85);g.lineTo(53,-85);g.fill();
 g.fillStyle='#872633';g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(0,0,15,0,PI*2);g.fill();g.stroke();g.restore()
}
function ui(){
 const id=roomAt(S.x,S.y),r=rooms[id-1];
 let label=S.model?'Лаврушинский':r[0];
 if(id===1&&!S.model)label=S.y<4.96&&(S.x>6.97||S.x>5.5&&sin(S.a)>.55)?'Кухня':S.y<4.16?'Столовая':'Гостиная';
 if($('name').textContent!==label)$('name').textContent=label;
 if(room!==id||S.model){
  room=id;$('meta').textContent=S.model?'3D  /  Обзор квартиры':pad(id)+'   /   '+r[1]+' м²'+(id===1?'   ·   Кухня-гостиная':'')
 }
 let a=S.model||walk||auto>=0?'':id===14&&cos(S.a)<-.15?'wash':'';
 if(id===1&&S.y<4.2&&S.x<6.7&&cos(S.a)>.05&&!S.model&&!walk&&auto<0)a=location.hash==='#setting'?'wide':'setting';
 if(id===6&&!S.model&&!walk&&auto<0)a='desk';
 action=a;$('object').hidden=!a;
 if(a)$('object').textContent=a==='desk'?(desk?'Закрыть секретер':'Открыть секретер'):a==='setting'?'Детали стола':a==='wide'?'Вся столовая':(wash?'Закрыть шкаф':'Открыть постирочную');
 $('finish').hidden=!(S.model||id===4||id===5);
 if(!S.model&&(performance.now()-lastMini>80||!S.inMotion||!lastMini)){mini();lastMini=performance.now()}
}
function objectToggle(){
 if(action==='setting'||action==='wide'){jump(action==='wide'?1:25);return}
 if(action==='panel')panel=1-panel;
 if(action==='desk'){
  if(!desk&&S.x>2.54&&S.y>10.42&&S.y<12.35){toast('Отойдите от пуфа на шаг');return}
  desk=1-desk
 }
 if(action==='wash'){
  if(!wash&&S.y>20.44&&S.x<5.61){toast('Отойдите от шкафа на шаг');return}
  wash=1-wash
 }dirty=true
}
function daylight(){dark=1-dark;$('light').setAttribute('aria-pressed',!!dark);$('lightLabel').textContent=dark?'День':'Вечер';$('light').title=dark?'Включить дневной свет':'Включить вечерний свет';dirty=true}
function allowed(x,y){
 if(!walkable[cell(x,y)]||!doorClear(x,y,true))return false;
 if(S.desk>.01&&x>2.53&&y>10.48&&y<11.38)return false;
 if(S.wash>.08&&y>20.56&&x>4.54&&x<5.61)return false;
 return true
}
function manual(dt){
 if(S.model)return;
 const key=k=>Number(keys.has(k));
 let f=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')-padY,side=key('KeyD')-key('KeyA')+padX;
 const ease=reduced?1:1-Math.exp(-dt*10.8);
 glideX=mix(glideX,side,ease);glideY=mix(glideY,f,ease);
 glideYaw=mix(glideYaw,(key('ArrowRight')-key('ArrowLeft'))*1.15,ease);
 if(panTarget){
  const k=reduced?1:1-Math.exp(-dt*18);
  S.a=mix(S.a,panTarget[0],k);S.b=mix(S.b,panTarget[1],k);dirty=true;
  if(Math.abs(S.a-panTarget[0])+Math.abs(S.b-panTarget[1])<.0004)panTarget=null
 }
 if(zoomTarget){
  S.zoom=mix(S.zoom,zoomTarget,reduced?1:1-Math.exp(-dt*15));dirty=true;
  if(Math.abs(S.zoom-zoomTarget)<.001)zoomTarget=null
 }
 if(Math.abs(glideX)+Math.abs(glideY)+Math.abs(glideYaw)<.001)return;
 f=glideY;side=glideX;
 S.a+=glideYaw*dt;
 let delta=dt*((keys.has('ShiftLeft')||keys.has('ShiftRight'))?2.36:1.5*rates[gait])/Math.max(1,hypot(f,side));
 const dx=(f*sin(S.a)+side*cos(S.a))*delta,dy=(-f*cos(S.a)+side*sin(S.a))*delta;
 let k=Math.max(1,Math.ceil(hypot(dx,dy)/.012));
 for(let j=0;j<k;j++){
  if(allowed(S.x+dx/k,S.y))S.x+=dx/k;
  if(allowed(S.x,S.y+dy/k))S.y+=dy/k
 }
 dirty=true
}
function smooth(v,target,dt){
 const diff=target-v;if(Math.abs(diff)<.001)return target;
 dirty=true;return reduced?target:v+clamp(diff,-dt,dt)
}
// Only count real draws in a continuous movement, never idle rAF ticks.
let sampleStart=null,sampleCount=0;
function sampleFPS(now,rendered){
 const meter=$('meter');
 if(meter.hidden)return;
 if(!rendered){sampleStart=null;sampleCount=0;return}
 if(sampleStart===null){sampleStart=now;return}
 sampleCount++;
 if(now-sampleStart>=900){
  const fps=1000*sampleCount/(now-sampleStart);
  meter.textContent='WebGL 2 · '+fps.toFixed(1)+' FPS · '+canvas.width+'×'+canvas.height;
  sampleCount=0;sampleStart=now
 }
}
function update(now){
 const dt=last?Math.min(.062,Math.max(0,(now-last)*.001)):1/60;last=now;
 if(!book.open&&!dialog.open&&!document.hidden){
  const n=Math.max(1,Math.ceil(dt/.025));
  for(let i=0;i<n;i++){advanceDoors(dt/n);manual(dt/n);routeStep(dt/n)}
  if(S.y>20.44&&S.y<21.12&&S.x<5.61&&S.x>4.56)wash=0;
  S.dusk=smooth(S.dusk,dark,dt*.81);S.panel=smooth(S.panel,panel,dt*.67);S.wash=smooth(S.wash,wash,dt);S.desk=smooth(S.desk,desk,dt*1.13);
  if(renderMode)renderMode(now,dirty);
  sampleFPS(now,dirty);
  if(dirty){lens=draw(S);ui();dirty=false}
 }else sampleFPS(now,false);
 requestAnimationFrame(update)
}
function selectPoint(px,py){
 const [pitch,off]=architecturalView(S.b);
 const u=(px/innerWidth*2-1)/lens[0],v=(1-py/innerHeight*2)/lens[1]-off;
 let dx=sin(S.a)*cos(pitch)+u*cos(S.a)-v*sin(S.a)*sin(pitch),dy=-cos(S.a)*cos(pitch)+u*sin(S.a)+v*cos(S.a)*sin(pitch),dz=sin(pitch)+v*cos(pitch);
 if(enterDoor(doorRay(dx,dy,dz)))return;
 if(action==='panel'&&dy>.01){
  const t=(8.26-S.y)/dy,z=S.z+t*dz,x=S.x+t*dx;
  if(t>0&&Math.abs(x-3.36)<1.50+1.194*S.panel&&z>1.09&&z<2.54){objectToggle();return}
 }
 if(action==='wash'&&dy>.01){
  const t=(21.07-S.y)/dy,z=S.z+t*dz,x=S.x+t*dx;
  if(t>0&&x>4.68&&x<5.48&&z>0&&z<1.9){objectToggle();return}
 }
 if(dz>=-.035){toast('Нажмите на пол, чтобы подойти. Потяните, чтобы осмотреться.');return}
 let t=-S.z/dz;
 if(t>18){toast('Выберите точку ближе');return}
 let k=nearest(S.x+dx*t,S.y+dy*t,.52);cancel();
 if(k<0){toast('Выберите свободное место на полу');return}
 const [X,Y]=pos(k);
 if(roomAt(X,Y)!==roomAt(S.x,S.y)&&!line([S.x,S.y],[X,Y])){toast('Для перехода в другую комнату откройте план');return}
 go(k)
}
function events(){
 if(bound)return;bound=true;
 const map=bindModel();
 for(const event of ['gesturestart','gesturechange']){
  canvas.addEventListener(event,e=>{if(S.model)e.preventDefault()},{passive:false})
 }
 const fingers=new Map(),length=()=>dist(...fingers.values());let gap=0;
 canvas.onpointerdown=e=>{
  if(S.model)return map.down(e);
  canvas.setPointerCapture(e.pointerId);if(walk||auto>=0)cancel();panTarget=zoomTarget=null;fingers.set(e.pointerId,[e.clientX,e.clientY]);$('hint').hidden=true;
  look={x:e.clientX,y:e.clientY,a:S.a,b:S.b,drag:false};
  if(fingers.size>1){gap=length();look=null}
 };
 canvas.onpointermove=e=>{
  if(S.model)return map.move(e);
  if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size>=2){let n=length();if(gap>0)S.zoom=clamp(S.zoom*n/gap,.76,2.4);gap=n;dirty=true;return}
  if(!look)return;
  const dx=e.clientX-look.x,dy=e.clientY-look.y;
  if(hypot(dx,dy)<4&&!look.drag)return;
  look.drag=true;
  panTarget=[look.a-dx*2.02/Math.max(480,innerWidth)/S.zoom,clamp(look.b+dy*1.67/Math.max(450,innerHeight)/S.zoom,-1.39,1.39)];
  dirty=true
 };
 canvas.onpointerup=e=>{if(S.model)return map.end(e,true);if(look&&!look.drag)selectPoint(e.clientX,e.clientY);fingers.delete(e.pointerId);look=null};
 canvas.onpointercancel=e=>{if(S.model)return map.end(e,false);fingers.delete(e.pointerId);look=null};
 canvas.onwheel=e=>{e.preventDefault();if(S.model)return map.wheel(e);const initial=zoomTarget||S.zoom;cancel();zoomTarget=clamp(initial*Math.exp(-e.deltaY*.001),.73,2.6);dirty=true};
 const stick=$('stick'),nub=$('nub');let touch=-1;
 function joystick(e){
  if(e.pointerId!==touch)return;
  let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  let d=Math.max(1,hypot(x,y)/(r.width*.336));
  nub.style.transform='translate('+x/d+'px,'+y/d+'px)';padX=x/d/(r.width*.336);padY=y/d/(r.width*.336);
  const pressure=hypot(padX,padY), ease=pressure<.09?0:(pressure-.09)*(.88+.12*pressure)/(.91*pressure);
  padX*=ease;padY*=ease;
 }
 stick.onpointerdown=e=>{touch=e.pointerId;stick.setPointerCapture(touch);if(walk||auto>=0)cancel();joystick(e);$('hint').hidden=true};
 stick.onpointermove=joystick;
 function release(){modelTouchReset();resetInertia();padX=padY=0;nub.style.transform='';touch=-1;keys.clear();look=null;fingers.clear()}
 // Lifting the thumb must leave the other finger free to look around.
 function releaseStick(e){
  if(e&&e.pointerId!==touch)return;
  padX=padY=0;nub.style.transform='';touch=-1
 }
 stick.onpointerup=stick.onlostpointercapture=releaseStick;
 stick.onpointercancel=e=>{releaseStick(e);glideX=glideY=0};
 releaseControls=release;window.onblur=release;
 document.addEventListener('visibilitychange',()=>{last=0;release()});
 canvas.onlostpointercapture=e=>{if(S.model)return map.end(e,false);fingers.delete(e.pointerId);if(!fingers.size)look=null};
 window.onkeydown=e=>{
  if(book.open||dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(S.model){
   const moves={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1],KeyW:[0,1],KeyS:[0,-1],KeyA:[1,0],KeyD:[-1,0]};
   const d=moves[e.code];
   if(d){e.preventDefault();mapMove(32*d[0],32*d[1]);return}
   if(['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(e.code)){
    e.preventDefault();mapZoom(['Equal','NumpadAdd'].includes(e.code)?1.16:1/1.16);return
   }
   if(e.code==='Escape'){overview(false);return}
   if(e.code==='KeyR'){resetCamera();return}
   if(flatView)return
  }
  if(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(e.code)){
   e.preventDefault();if(keys.has(e.code))return;if(walk||auto>=0)cancel();keys.add(e.code);$('hint').hidden=true;return
  }
  if(e.repeat)return;
  if(e.code==='Escape'){if(S.model)overview(false);else cancel()}
  if(e.code==='KeyM')menu();if(e.code==='KeyL')daylight();if(e.code==='KeyE'&&!S.model&&!enterDoor(doorRay(sin(S.a),-cos(S.a),Math.tan(S.b))))objectToggle();
  if(e.code==='KeyR')resetCamera()
 };
 window.onkeyup=e=>keys.delete(e.code);
 function menu(){
  release();$('hint').hidden=true;dialog.showModal();$('list').scrollTop=0;
  dialog.querySelectorAll('[data-room]').forEach(el=>el.classList.toggle('current',+el.dataset.room===room))
 }
 $('floorMenu').onclick=$('menu').onclick=$('floor').onclick=menu;
 $('dismiss').onclick=()=>dialog.close();
 $('model').onclick=()=>{overview();room=0};
 $('play').onclick=play;$('stop').onclick=cancel;$('object').onclick=objectToggle;$('light').onclick=daylight;
 $('full').hidden=!document.fullscreenEnabled;
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Полный экран недоступен в этом браузере')}};
 $('fit').onclick=resetCamera;
 $('finish').onclick=()=>{
  S.hallOak=S.hallOak?0:1;dirty=true;
  $('finish').setAttribute('aria-pressed',String(!!S.hallOak));
  $('finish').title=S.hallOak?'Уложить плитку в коридоре':'Показать ёлочку в коридоре';
  toast(S.hallOak?'Коридор · дубовая ёлочка':'Коридор · камень с тёмными вставками')
 };
 $('rate').onclick=cycleRate;
 $('toggleMeter').onclick=()=>{
  const meter=$('meter');meter.hidden=!meter.hidden;
  meter.textContent='WebGL 2 · Начните движение';
  $('toggleMeter').setAttribute('aria-pressed',String(!meter.hidden));
  $('toggleMeter').textContent=meter.hidden?'Показать FPS':'Скрыть FPS';
  sampleStart=null;sampleCount=0
 };
 $('help').onclick=()=>{
  if(S.model){toast('Потяните макет, чтобы сдвинуть. Приближайте колёсиком или двумя пальцами. Поворот — кнопками со стрелками. Нажмите на комнату для входа.',5100);return}
  $('hint').hidden=!$('hint').hidden
 };
 $('hint').onclick=()=>{$('hint').hidden=true};
 let html='';rooms.forEach(([name,area,x,y],k)=>{
  html+='<button data-room="'+(k+1)+'"><small>'+pad(k+1)+'</small>'+name+'<span>'+area+' м²</span></button>';
  let b=document.createElement('button');b.textContent=pad(k+1);b.dataset.room=k+1;b.title=name;b.setAttribute('aria-label',name);b.style.left=(x/447*100)+'%';b.style.top=((y+.45)/581*100)+'%';$('pins').append(b)
 });
 $('list').innerHTML=html;
 $('views').innerHTML=[2,1,25,3,24,23,19,20,21,22].map(i=>'<button data-go="'+i+'">'+titleFor(i)+'</button>').join('');
 dialog.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.mode){chooseWalk=b.dataset.mode==='walk';$('walk').setAttribute('aria-pressed',chooseWalk);$('jump').setAttribute('aria-pressed',!chooseWalk);return}
  if(b.dataset.room||b.dataset.go){
   const i=b.dataset.room?stops.findIndex(s=>s[1]===+b.dataset.room):+b.dataset.go;
   dialog.close();cancel();if(chooseWalk)toStop(i);else jump(i)
  }
 };
 window.onhashchange=()=>{if(draw)beginAtHash()};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('error').hidden=false;$('reason').textContent='Браузер приостановил 3D. Обновите страницу для продолжения.'});
 canvas.addEventListener('webglcontextrestored',()=>location.reload())
}
function beginAtHash(){
 const h=location.hash.slice(1),key={tv:'panel',closed:'utility',evening:'living'}[h]||h;
 const i=stops.findIndex(s=>s[0]===key);jump(Math.max(0,i));
 // The review links enter normal walk mode at a reproducible view.
 const detailView={
  door:[4.53,6.51,8.25,6.12,-.155],
  corner:[6.425,6.525,8.17,9.20,.190],
  skirting:[6.425,6.525,8.17,9.20,-.295],
  cornice:[7.50,7.63,8.17,9.20,.687]
 }[h];
 if(Array.isArray(detailView)){
  const [x,y,tx,ty,pitch]=detailView;
  const k=nearest(x,y,.85,1);
  if(k>=0){
   [S.x,S.y]=pos(k);S.a=atan2(tx-S.x,S.y-ty);S.b=pitch;S.zoom=1;
   syncDoors();$('hint').hidden=true;try{history.replaceState(null,'','#'+h)}catch{}
  }
 }
 if(h==='closed')wash=S.wash=0;if(h==='evening'&&!dark)daylight()
}
async function start(){
 $('fallbackModel').onclick=async()=>{
  const img=$('mapPhoto'),button=$('fallbackModel');
  button.disabled=true;
  try{
   if(!img.hasAttribute('src'))img.src='__PLAN_STILL__';
   await img.decode();events();flatView=true;
   $('error').hidden=true;document.body.classList.add('flat','ready');overview(true)
  }catch(e){$('reason').textContent='Не удалось загрузить вид сверху.'}
  finally{button.disabled=false}
 };
 try{
  if(typeof DecompressionStream==='undefined')throw Error('Откройте файл в современной версии браузера с WebGL 2.');
  const startOnMap=location.hash==='#model',context=getSceneContext();
  $('progress').value=.2;
  let [data,lights]=await Promise.all([inflate('scene'),inflate('lights')]);const mesh=unpack(data);
  pickingVolume=mesh.den;preparePaths(mesh.clear);$('progress').value=.66;
  draw=await gpu(mesh,lights,context);events();
  // Hysteresis prevents resize oscillation. Never use a moving frame as
  // the final image. The user can also lock the resolution in motion.
  const floorPixels=compactGPU?985000:1480000,ceilingPixels=compactGPU?2080000:3840000;
  let dynamic=false,settle=0,motionBudget=compactGPU?1640000:ceilingPixels,slow=0,fast=0,tick=0,hold=0;
  let ultra=false;
  try{ultra=localStorage.getItem('lv119.quality')==='fine'}catch{}
  const quality=$('quality');
  function qualityLabel(){
   quality.textContent=ultra?'Чёткость · Максимум':'Чёткость · Авто';
   quality.setAttribute('aria-pressed',String(ultra));
   $('qualityHint').textContent=ultra?'Разрешение сохраняется в движении. Если повороты замедляются, включите «Авто».':'При остановке чёткость повышается. Нажмите, чтобы закрепить максимум и во время прогулки.';
  }
  qualityLabel();
  quality.onclick=()=>{
   ultra=!ultra;qualityLabel();tick=slow=fast=0;dynamic=false;motionBudget=ceilingPixels;S.inMotion=false;
   try{localStorage.setItem('lv119.quality',ultra?'fine':'auto')}catch{}
   resize();dirty=true
  };
  renderMode=(now,moving)=>{
   if(ultra){S.inMotion=false;return}
   if(moving){
    const ms=now-tick;
    if(dynamic&&tick&&now>hold&&ms>0&&ms<340){
     slow=ms>34?slow+1:Math.max(0,slow-2);
     fast=ms<22?fast+1:Math.max(0,fast-3);
     if((slow>=12&&motionBudget>floorPixels)||(fast>=48&&motionBudget<ceilingPixels)){
      motionBudget=clamp(motionBudget*(slow>=12 ? .78 : 1.22),floorPixels,ceilingPixels);
      slow=fast=0;hold=now+875;resize()
     }
    }
    if(!dynamic){dynamic=true;S.inMotion=true;resize()}
    settle=now+300;tick=now
   }else if(dynamic&&now>settle){
    dynamic=false;S.inMotion=false;tick=0;slow=0;resize();dirty=true
   }else if(!dynamic&&now>settle+4000&&motionBudget<ceilingPixels){
    motionBudget=Math.min(ceilingPixels,motionBudget*1.14);settle=now
   }
  };
  const maxSide=Math.min(context.getParameter(context.MAX_RENDERBUFFER_SIZE),context.getParameter(context.MAX_TEXTURE_SIZE));
  function resize(){
   if(!innerHeight||!innerWidth)return;
   const budget=ultra?(compactGPU?3350000:8294400):dynamic?motionBudget:(compactGPU?2450000:5450000);
   const ratio=Math.max(devicePixelRatio||1,ultra?1.85:1.5);
   const cap=maxSide;
   const scale=Math.min(ratio,3,Math.sqrt(budget/innerWidth/innerHeight),cap/Math.max(innerWidth,innerHeight));
   const w=Math.max(1,Math.round(innerWidth*scale)),h=Math.max(1,Math.round(innerHeight*scale));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;dirty=true}
  }
  window.addEventListener('resize',resize);resize();beginAtHash();if(startOnMap)overview(true);
  lens=draw(S);ui();$('progress').value=1;$('loading').hidden=true;
  document.body.classList.add('ready');requestAnimationFrame(update);
  setTimeout(()=>{$('hint').hidden=true},8500)
 }catch(e){$('loading').hidden=true;$('error').hidden=false;$('reason').textContent=e.message;console.error(e);
  if(!draw){
   $('goToView').textContent='К макету сверху';
   $('fallbackGallery').textContent='Смотреть альбом';
   if(location.hash==='#model')await $('fallbackModel').onclick();
   else if(fallbackFrame()!==null)showBook()
  }
 }
}
