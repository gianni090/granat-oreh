"use strict";
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=i=>String(i+1).padStart(2,'0');
const icons={
  diag:'M5 19 19 5M6 5h13v13', down:'M12 3v18M4 13l8 8 8-8',up:'M12 21V3M4 11l8-8 8 8',
  next:'M2 12h20m-8-8 8 8-8 8',prev:'M22 12H2m8-8-8 8 8 8',chev:'M5 9l7 7 7-7',
  cube:'M12 1 22 6.5v11L12 23 2 17.5v-11Zm0 22V12L2 6.5M12 12 22 6.5M7 3.75l10 5.5',
  menu:'M1 8h22M1 16h22',close:'M4 4l16 16M20 4 4 20',plus:'M4 12h16M12 4v16',
  expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'
};
const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const mark='<svg class="mark" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1 44 19 4l17 40M9 26h19M21 44 42 5v39M21 44V32"/><path stroke-width="2.6" d="M19 5 35 44M43 5V44"/></svg>';
let book,p,heroIndex,fullIndex,contact;
const preview=new URLSearchParams(location.search).has('preview') && window.parent!==window;
const pop=$('#popup');
const img=(photo,lazy=true)=>'<img src="'+esc(photo.src)+'" alt="'+esc(photo.alt)+'" '+(lazy?'loading="lazy"':'fetchpriority="high"')+'>';
const arrow=(k,label)=>'<button class="round" aria-label="'+label+'" data-step="'+(k==='prev'?-1:1)+'">'+icon(k)+'</button>';
const tourButton=(c='')=>p.tour?'<a class="tour '+c+'" href="'+esc(p.tour)+'" target="_blank" rel="noopener" data-tour>'+icon('cube')+'3D-прогулка</a>':'';
const count=()=>Math.min(6,p.photos.length);
const tag=(text)=>'<div class="tag">'+esc(text)+'</div>';
function drawPlan(){
 const f=window.floorPlan;
 return '<svg viewBox="30 -4 544 638" class="floor" aria-label="Схема помещений">'+
 f.paths.map((path,i)=>'<path d="'+path+'" data-room="'+i+'"><title>'+esc(p.rooms[i][0])+'</title></path>').join('')+
 '<g pointer-events="none" fill="#53483e">'+f.walls.map(([x,y,a,b])=>'<rect x="'+x+'" y="'+y+'" width="'+(a-x+1)+'" height="'+(b-y+1)+'"/>').join('')+'</g>'+
 '<g pointer-events="none" stroke="#ab9e8d" fill="#fffdf8" stroke-width="2">'+f.furniture.map(([x,y,w,h,r])=>'<rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="'+(r||3)+'"/>').join('')+'</g>'+
 f.labels.map(([x,y],i)=>'<text data-room="'+i+'" x="'+x+'" y="'+(y+8)+'" text-anchor="middle" font-size="24">'+n(i)+'</text>').join('')+'</svg>';
}
function showRoom(i){
 const [title,area,index]=p.rooms[i];
 $$('[data-room]').forEach(el=>{const sel=Number(el.dataset.room)===i;el.classList.toggle('chosen',sel);if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',sel)});
 $('#roomView').innerHTML='<button data-img="'+index+'">'+img(p.photos[index],false)+icon('expand')+'</button><p>'+esc(title)+'<span>'+esc(area)+' м²</span></p>';
}
function showHero(i){
 heroIndex=(i+count())%count();
 const pic=p.photos[heroIndex];
 $('#cover').innerHTML=img(pic,false);
 $('#cover').dataset.current=heroIndex;
 if($('#current')){
  $('#current').textContent=n(heroIndex);
  $('#progress').style.width=((heroIndex+1)/count()*100)+'%';
  $('#slideTitle').textContent=pic.alt;
 }
}
function selectDecision(i){
 const d=p.decisions[i];
 $$('.choice').forEach((el,j)=>{el.setAttribute('aria-expanded',i===j);el.nextElementSibling.hidden=i!==j});
 $('#reasonPhoto').innerHTML=img(p.photos[d.photo],false)+icon('expand');
 $('#reasonPhoto').dataset.img=d.photo;
}
function contactBtn(label){return '<a class="pill contact" href="'+contact+'" target="_blank" rel="noopener">'+label+icon('diag')+'</a>'}
function render(){
 const id=new URLSearchParams(location.search).get('project');
 p=book.projects.find(a=>a.id===id)||book.projects[0];
 contact='https://t.me/'+encodeURIComponent(book.telegram);
 const h=esc(p.title).replace(/ и /g,' <i>и</i> ');
 const nav='<button data-list>Проекты '+icon('chev')+'</button>'+(p.plan?'<a href="#layout">Планировка</a>':'')+'<a href="#about">О дизайнере</a>';
 document.title=p.title+' · '+book.name+' — Дизайн интерьера';
 $('#site').innerHTML=`
 <main><section id="top" class="hero" aria-label="Фотографии проекта">
  <div id="cover"></div>
  <header><a class="brand" href="./">${mark}<span>${esc(book.name)}<small>Дизайн интерьера</small></span></a>
  <nav>${nav}</nav>${contactBtn('Обсудить проект')}<button id="menu" data-list aria-label="Меню">${icon('menu')}</button></header>
  <div class="heroBase">
   <div class="intro">
    <div class="meta">${[p.type,p.area?p.area+' м²':'',p.city].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join('')}</div>
    <h1 class="${p.title.length>20?'long':''}">${h}</h1>
    <div class="actions"><a class="pill solid" href="#project">Смотреть проект ${icon('down')}</a>${tourButton()}</div>
   </div>
   ${count()>1?`<div class="sliders"><span id="slideTitle" class="sr" aria-live="polite"></span><span id="current"></span><div class="bar"><span id="progress"></span></div><span class="max">${n(count()-1)}</span>${arrow('prev','Предыдущий кадр')}${arrow('next','Следующий кадр')}</div>`:''}
  </div>
 </section>
 <section class="frame overview" id="project">
  <div class="aside">${tag('О проекте')}<div class="facts">${[['Объект',p.place],['Город',p.city],['Площадь',p.area?p.area+' м²':''],['Формат',p.status],['Год',p.year]].filter(a=>a[1]).map(([a,b])=>'<div><span>'+a+'</span><span>'+esc(b)+'</span></div>').join('')}</div></div>
  <div class="story"><h2>${esc(p.intro)}</h2><p>${esc(p.description)}</p></div>
 </section>
 ${p.decisions.length?`<section class="frame solutions" id="solutions">
   <button id="reasonPhoto" class="picture" aria-label="Увеличить изображение"></button>
   <div><h2>Дизайн-решения</h2>
   ${p.decisions.map((d,i)=>`<button class="choice" data-choice="${i}"><small>${n(i)}</small>${esc(d.title)}${icon('plus')}</button><p hidden>${esc(d.reason)}</p>`).join('')}</div>
 </section>`:''}
 ${p.plan?`<section class="layout" id="layout"><div class="frame">
   <div class="layoutHead">${tag('Планировка')}<h2>${p.plan==='granat'?'Семь помещений':'План проекта'}</h2></div>
   ${p.plan==='granat'?`<div class="rooms"><div class="roomList">${p.rooms.map(([name,area],i)=>'<button data-room="'+i+'"><small>'+n(i)+'</small>'+esc(name)+'<span>'+esc(area)+' м²</span></button>').join('')}</div>${drawPlan()}<div id="roomView"></div></div><p class="note">Выберите помещение на схеме или в списке. Площади комнат указаны по плану. Общая площадь взята с титульного листа проекта.</p>`:`<button class="customPlan" data-enlarge>${img({src:p.plan,alt:'Планировка'})}</button>`}
   ${p.tour?`<div class="walk"><h3>Прогуляйтесь по ${p.type==='Квартира'?'квартире':'интерьеру'}</h3>${tourButton('pill dark')}</div>`:''}
  </div></section>`:''}
 <section class="frame gallery" id="gallery">
  <div class="heading"><h2>Галерея проекта</h2><button data-img="0">Смотреть все (${p.photos.length}) ${icon('diag')}</button></div>
  <div class="grid">${(p.id==='granat-oreh'&&p.photos.length>=12?[7,6,3,5,9,11]:p.photos.slice(0,6).map((_,i)=>i)).map(i=>'<button class="picture" data-img="'+i+'">'+img(p.photos[i])+icon('expand')+'</button>').join('')}</div>
  ${p.id==='granat-oreh'?'<p class="note credit">Концептуальные визуализации. Часть изображений доработана с помощью ИИ.</p>':''}
 </section>
 ${book.projects.length>1?`<section class="frame more"><div class="heading"><h2>Другие проекты</h2><button data-list>Все проекты ${icon('diag')}</button></div><div class="other">${book.projects.filter(a=>a!==p).slice(0,4).map(a=>`<a href="?${preview?'preview=1&':''}project=${encodeURIComponent(a.id)}">${img(a.photos[0])}<h3>${esc(a.title)}</h3><span>${esc([a.type,a.area?a.area+' м²':'',a.city].filter(Boolean).join(' · '))}</span></a>`).join('')}</div></section>`:''}
 <section id="about"><div class="frame bio"><div>${tag('О дизайнере')}<h2>${esc(book.name)}</h2></div><div><p>${esc(book.about)}</p>${contactBtn('Обсудить проект')}</div></div></section>
 </main>
 <footer class="frame"><div>${mark}<span>© ${esc(book.name)}</span></div><a href="${contact}" target="_blank" rel="noopener">Telegram ${icon('diag')}</a><a href="#top">Наверх ${icon('up')}</a></footer>`;
 showHero(0);if(p.decisions.length)selectDecision(0);if(p.plan==='granat')showRoom(0);
 swipe($('.hero'),i=>showHero(heroIndex+i));
}
function openPop(mode,title,content){
 pop.className=mode;pop.setAttribute('aria-label',title);
 pop.innerHTML='<button class="round dismiss" data-close aria-label="Закрыть">'+icon('close')+'</button>'+content;
 if(!pop.open)pop.showModal();document.documentElement.classList.add('locked');
}
pop.addEventListener('close',()=>{pop.replaceChildren();document.documentElement.classList.remove('locked')});
function gallery(i){
 fullIndex=(i+p.photos.length)%p.photos.length;
 const photo=p.photos[fullIndex];
 if(!pop.open){
  openPop('viewer','Галерея','<figure></figure><div class="controls">'+arrow('prev','Назад')+'<span aria-live="polite"></span>'+arrow('next','Вперёд')+'</div>');
  swipe(pop.querySelector('figure'),j=>gallery(fullIndex+j));
 }
 pop.querySelector('figure').innerHTML=img(photo,false)+'<figcaption>'+esc(photo.alt)+'</figcaption>';
 pop.querySelector('.controls span').textContent=n(fullIndex)+' / '+n(p.photos.length-1);
}
function list(){
 const types=[...new Set(book.projects.map(a=>a.type))];
 openPop('drawer','Проекты',`<h2>Проекты</h2>
 ${types.length>1?`<div class="filters">${['Все',...types].map((x,i)=>'<button data-filter="'+i+'" aria-pressed="'+(i===0)+'">'+esc(x)+'</button>').join('')}</div>`:''}
 <div class="items">${book.projects.map(a=>`<a data-type="${types.indexOf(a.type)+1}" href="${a.id===p.id?'#project':(preview?'?preview=1&':'?')+'project='+encodeURIComponent(a.id)}">${img(a.photos[0])}<div><h3>${esc(a.title)}</h3><span>${esc([a.type,a.area?a.area+' м²':'',a.city].filter(Boolean).join(' · '))}</span></div>${icon('diag')}</a>`).join('')}</div>
 <div class="links"><a href="#solutions" ${p.decisions.length?'':'hidden'}>Дизайн-решения</a>${p.plan?'<a href="#layout">Планировка</a>':''}<a href="#gallery">Галерея проекта</a><a href="#about">О дизайнере</a>${contactBtn('Обсудить проект')}</div>`);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a,[data-room]');
 if(!b){if(e.target===pop&&pop.classList.contains('drawer')&&e.clientX<pop.getBoundingClientRect().left)pop.close();return}
 const d=b.dataset;
 if('close' in d||pop.contains(b)&&b.matches('a[href^="#"]'))pop.close();
 if('step' in d)pop.open?gallery(fullIndex+Number(d.step)):showHero(heroIndex+Number(d.step));
 if('list' in d)list();
 if('room' in d)showRoom(Number(d.room));
 if('choice' in d){
  const wasOpen=b.getAttribute('aria-expanded')==='true';
  if(wasOpen){b.setAttribute('aria-expanded','false');b.nextElementSibling.hidden=true}
  else selectDecision(Number(d.choice));
 }
 if('img' in d)gallery(Number(d.img));
 if('enlarge' in d)openPop('viewer','Планировка','<figure>'+img({src:p.plan,alt:'Планировка'},false)+'</figure>');
 if('tour' in d&&p.tour.startsWith('https://gianni090.github.io/granat-oreh/')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
  e.preventDefault();openPop('tourFrame','3D-прогулка','<div class="tourBar"><a href="'+esc(p.tour)+'" target="_blank" rel="noopener">Открыть в новой вкладке '+icon('diag')+'</a></div><iframe title="3D-прогулка по квартире" allowfullscreen src="'+esc(p.tour)+'"></iframe>');
 }
 if('filter' in d){
  $$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$('[data-type]').forEach(x=>x.hidden=d.filter!=='0'&&x.dataset.type!==d.filter);
 }
});
document.addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 const delta=e.key==='ArrowRight'?1:-1;
 if(pop.open){if(pop.querySelector('.controls'))gallery(fullIndex+delta)}
 else if(scrollY<innerHeight*.6)showHero(heroIndex+delta);
});
function swipe(el,fn){
 let point;
 el.addEventListener('touchstart',e=>point=e.touches.length===1?e.touches[0]:null,{passive:true});
 el.addEventListener('touchend',e=>{if(!point)return;const x=point.clientX-e.changedTouches[0].clientX;if(Math.abs(x)>55&&Math.abs(x)>Math.abs(point.clientY-e.changedTouches[0].clientY)*1.5)fn(x<0?1:-1);point=null},{passive:true});
}
(async()=>{
 try{
  if(preview){
   book=await new Promise(resolve=>{
    window.addEventListener('message',e=>{
     if(e.origin===location.origin && e.source===parent && e.data?.catalog)resolve(e.data.catalog);
    });
    parent.postMessage('portfolio-preview',location.origin);
   });
  }else book=await fetch('catalog.json',{cache:'no-cache'}).then(r=>r.json());
  render();
  if(preview)$('.brand').href='?preview=1';
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
 }catch(e){console.error(e);$('#site').innerHTML='<p class="loading">Не удалось загрузить портфолио. <a href="./">Обновить</a> · <a href="../#hall">Открыть 3D-тур</a></p>'}
})();
