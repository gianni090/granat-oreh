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
function lavLayout(){
 const pins=p.rooms.map(([name,area,index,x,y],i)=>'<button data-room="'+i+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+esc(name)+'">'+n(i)+'</button>').join('');
 const rows=p.rooms.map(([name,area],i)=>'<button data-room="'+i+'"><small>'+n(i)+'</small>'+esc(name)+'<span>'+esc(area)+' м²</span></button>').join('');
 return '<div class="rooms lvRooms"><div class="roomList">'+rows+'</div><div class="lvPlan"><img src="lavrushinsky/plan06.svg" alt="План квартиры с мебелью">'+pins+'</div><div id="roomView"></div></div><p class="note">Выберите номер на плане или название помещения. Площади приведены по экспликации застройщика. Общая площадь указана по карточке квартиры.</p>';
}
function linkView(tag){
 return '<a class="lvRoomLink" data-tour href="lavrushinsky/tour.html?v=11.1#'+encodeURIComponent(tag)+'">Открыть в 3D　↗</a>';
}

function showRoom(i){
 const [title,area,index]=p.rooms[i];
 $$('[data-room]').forEach(el=>{const sel=Number(el.dataset.room)===i;el.classList.toggle('chosen',sel);if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',sel)});
 const tech=!!p.modelViews;
 const model=(p.modelViews||p.photos)[index];
 const editorial=tech?p.photos.findIndex(x=>x.view===model.view):index;
 const pic=editorial>=0?p.photos[editorial]:model;
 const preview=editorial>=0?'<button data-img="'+editorial+'">'+img(pic,false)+icon('expand')+'</button>':'';
 $('#roomView').innerHTML=preview+'<p>'+esc(title)+'<span>'+esc(area)+' м²</span></p>';
 if(tech)$('#roomView').insertAdjacentHTML('beforeend','<div class="lvRoomActions">'+linkView(model.view)+'<button class="lvRoomLink" data-model="'+index+'">Вид из 3D-модели ↗</button></div>');
}
function showHero(i){
 heroIndex=(i+count())%count();
 const frame=p.covers?.[heroIndex]??heroIndex;
 const pic=p.photos[frame];
 $('#cover').innerHTML=img(pic,false);
 $('#cover').dataset.current=frame;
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
 const button=$('#reasonPhoto');
 delete button.dataset.model;delete button.dataset.img;
 if(p.modelViews&&i===1){
  const media=p.modelViews.findIndex(x=>x.view==='tv');
  button.innerHTML=img(p.photos[d.photo],false)+'<span class="lvDemo">Показать экран в 3D ↗</span>';
  button.dataset.model=media;
  button.setAttribute('aria-label','Показать экран в 3D-модели');
 }else{
  button.dataset.img=d.photo;
  button.setAttribute('aria-label','Увеличить изображение');
 }
}
function contactBtn(label){return '<a class="pill contact" href="'+contact+'" target="_blank" rel="noopener">'+label+icon('diag')+'</a>'}
function endPage(){return ` <section id="about"><div class="frame bio"><div>${tag('О дизайнере')}<h2>${esc(book.name)}</h2></div><div><p>${esc(book.about)}</p>${contactBtn('Обсудить проект')}</div></div></section>
 </main>
 <footer class="frame"><div>${mark}<span>© ${esc(book.name)}</span></div><a href="${contact}" target="_blank" rel="noopener">Telegram ${icon('diag')}</a><a href="#top">Наверх ${icon('up')}</a></footer>`;
}
const homeURL=()=>preview?'?preview=1':'./';
const projectURL=id=>(preview?'?preview=1&':'?')+'project='+encodeURIComponent(id);
const homeLinks='<a href="#projects">Проекты</a><a href="#approach">Подход</a><a href="#about">О дизайнере</a>';
const typesFor=()=>[...new Set(book.projects.map(a=>a.type))];
function projectFilters(types){
 const names={'Квартира':'Квартиры','Дом':'Дома','Коммерческий интерьер':'Коммерческие интерьеры','Творческий проект':'Творческие проекты'};
 return types.length<2?'':'<div class="filters" aria-label="Категории проектов">'+['Все',...types].map((x,i)=>'<button data-filter="'+i+'" aria-pressed="'+(i===0)+'">'+esc(names[x]||x)+'</button>').join('')+'</div>';
}
function projectCard(a,types){
 const address=projectURL(a.id);
 const facts=[a.type,a.area?a.area+' м²':'',a.city].filter(Boolean).map(esc).join(' · ');
 return `<article data-type="${types.indexOf(a.type)+1}" class="entry">
  <a class="entryImage" href="${address}" aria-label="Открыть проект «${esc(a.title)}»">${img(a.photos[a.covers?.[0]??0])}</a>
  <div class="entryText"><span class="entryFacts">${facts}</span>
   <h3><a href="${address}">${esc(a.title)}</a></h3>
   ${a.place?'<span class="location">'+esc(a.place)+'</span>':''}
   <p>${esc(a.intro)}</p>
   <div class="entryActions"><a href="${address}">Открыть проект ${icon('next')}</a>
   ${a.tour?`<a class="quickTour" href="${esc(a.tour)}" data-tour target="_blank" rel="noopener">${icon('cube')} 3D-прогулка</a>`:''}</div>
  </div>
 </article>`;
}
function home(){
 const types=typesFor();
 document.title=book.name+' · Дизайн интерьера';
 $('#site').innerHTML=`<main class="home" id="top">
  <header><a class="brand" href="${homeURL()}">${mark}<span>${esc(book.name)}</span></a>
  <nav>${homeLinks}</nav>${contactBtn('Обсудить проект')}<button id="menu" data-list aria-label="Меню">${icon('menu')}</button></header>
  <section class="welcome">
   <div class="welcomeCopy">${tag('Портфолио')}
   <h1>Дизайн<br><i>интерьеров</i></h1>
   <p>${esc(book.intro||'Проектирую интерьеры квартир, загородных домов и коммерческих пространств.')}</p>
   <a class="pill dark" href="#projects">Смотреть проекты ${icon('down')}</a></div>
   <img alt="Эскиз гостиной и образцы дерева, камня и льна" class="studioPhoto" src="assets/studio.webp" fetchpriority="high">
  </section>
  <section class="frame collection" id="projects">
   <div class="heading"><h2>Проекты</h2>${projectFilters(types)}</div>
   <div class="entries ${book.projects.length===1?'single':''}">${book.projects.map(a=>projectCard(a,types)).join('')}</div>
  </section>
  <section id="approach"><div class="frame">${tag('Подход')}<h2>Как я работаю</h2>
   <div class="steps">
    <article><h3>Задача</h3><p>Обсуждаем, кто будет пользоваться пространством и что в нём важно. Для квартиры это могут быть привычки семьи, для кафе — путь гостя от входа до столика.</p></article>
    <article><h3>Планировка</h3><p>Расставляю мебель на плане и проверяю проходы. Смотрю, удобно ли открыть шкаф, подойти к окну или разойтись в коридоре.</p></article>
    <article><h3>Материалы и свет</h3><p>Подбираю сочетания фактур и оттенков. На визуализациях показываю, как меняется интерьер при дневном свете и с включёнными светильниками.</p></article>
   </div>
  </div></section>
  ${endPage()}`;
}

function apartmentGallery(){
 const links=p.sections.map(({slug,title},i)=>'<a href="#'+esc(slug)+'"><small>'+n(i)+'</small>'+esc(title)+'</a>').join('');
 const chapters=p.sections.map(({slug,title,note,start},i)=>{
  const frames=p.photos.slice(start,p.sections[i+1]?.start);
  const pictures=frames.map((ph,j)=>'<button class="picture" data-img="'+(start+j)+'">'+img(ph)+icon('expand')+'</button>').join('');
  return '<section id="'+esc(slug)+'" class="lvChapter" aria-labelledby="title-'+esc(slug)+'"><div class="lvHeading"><h3 id="title-'+esc(slug)+'"><small>'+n(i)+'</small>'+esc(title)+'</h3><p>'+esc(note)+'</p></div><div class="grid'+(frames.length===2?' lvPair':'')+'">'+pictures+'</div><div class="lvFoot"><a href="#gallery">К разделам ↑</a><a href="#layout">План квартиры ↘</a></div></section>';
 }).join('');
 return '<div class="lvLinks" role="navigation" aria-label="Разделы галереи">'+links+'</div>'+chapters;
}
function render(){
 const id=new URLSearchParams(location.search).get('project');
 contact='https://t.me/'+encodeURIComponent(book.telegram);
 p=book.projects.find(a=>a.id===id);
 document.body.classList.toggle('lvAlbum',p?.id==='lavrushinsky');
 if(!p) return home();
 const h=esc(p.title).replace(/ и /g,' <i>и</i> ');
 const nav='<button data-list>Проекты '+icon('chev')+'</button>'+(p.modelViews?'<a href="#gallery">Галерея</a>':'')+(p.plan?'<a href="#layout">Планировка</a>':'')+'<a href="#about">О дизайнере</a>';
 document.title=p.title+' · '+book.name+' — Дизайн интерьера';
 $('#site').innerHTML=`
 <main><section id="top" class="hero" aria-label="Изображения проекта">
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
  <div class="story"><h2>${esc(p.intro)}</h2><p>${esc(p.description)}</p>${p.id==='lavrushinsky'?'<p class="lvSource">В 3D-прогулке открывается редакция 11.1 и Альбом II. Галерея на этой странице и панорамы 360° показывают предыдущую версию. Интерьерные визуализации созданы с помощью ИИ по ракурсам 3D-модели. Детали отделки могут отличаться от модели. Геометрия основана на плане застройщика, обмеров квартиры пока нет. Виды Москвы и двора воссозданы приблизительно. Направление можно сверить в разделе «Виды из окон» <a href="https://www.sminex.com/podbor-nedvizhimosti/lavrushinskiy-kvartira-119-000007709" target="_blank" rel="noopener noreferrer">на сайте застройщика</a>.</p>':''}</div>
 </section>
 ${p.decisions.length?`<section class="frame solutions" id="solutions">
   <button id="reasonPhoto" class="picture" aria-label="Увеличить изображение"></button>
   <div><h2>Дизайн-решения</h2>
   ${p.decisions.map((d,i)=>`<button class="choice" data-choice="${i}"><small>${n(i)}</small>${esc(d.title)}${icon('plus')}</button><p hidden>${esc(d.reason)}</p>`).join('')}</div>
 </section>`:''}
 ${p.plan?`<section class="layout" id="layout"><div class="frame">
   <div class="layoutHead">${tag('Планировка')}<h2>${p.plan==='granat'?'Семь помещений':'План проекта'}</h2></div>
   ${p.id==='lavrushinsky'?lavLayout():p.plan==='granat'?`<div class="rooms"><div class="roomList">${p.rooms.map(([name,area],i)=>'<button data-room="'+i+'"><small>'+n(i)+'</small>'+esc(name)+'<span>'+esc(area)+' м²</span></button>').join('')}</div>${drawPlan()}<div id="roomView"></div></div><p class="note">Выберите помещение на схеме или в списке. Площади комнат указаны по плану. Общая площадь взята с титульного листа проекта.</p>`:`<button class="customPlan" data-enlarge>${img({src:p.plan,alt:'Планировка'})}</button>`}
   ${p.tour?`<div class="walk"><h3>Прогуляйтесь по ${p.type==='Квартира'?'квартире':'интерьеру'}</h3>${p.id==='lavrushinsky'?'<div class="lvSwitch">'+tourButton('pill dark')+'<a href="lavrushinsky/360.html?v=7" data-tour target="_blank" rel="noopener">Панорамы 360° · архив</a><button type="button" class="viewModel" data-model="0">Архив 3D · 31 вид</button></div>':tourButton('pill dark')}</div>`:''}
  </div></section>`:''}
 <section class="frame gallery" id="gallery">
  <div class="heading"><h2>${p.modelViews?'Визуализации':'Галерея проекта'}</h2><button data-img="0">Смотреть все (${p.photos.length}) ${icon('diag')}</button></div>
  ${p.sections?apartmentGallery():`<div class="grid">${(p.id==='lavrushinsky'?p.photos.map((_,i)=>i):p.id==='granat-oreh'&&p.photos.length>=12?[7,6,3,5,9,11]:p.photos.slice(0,6).map((_,i)=>i)).map(i=>'<button class="picture" data-img="'+i+'">'+img(p.photos[i])+icon('expand')+'</button>').join('')}</div>`}
 </section>
 ${book.projects.length>1?`<section class="frame more"><div class="heading"><h2>Другие проекты</h2><button data-list>Все проекты ${icon('diag')}</button></div><div class="other">${book.projects.filter(a=>a!==p).slice(0,4).map(a=>`<a href="?${preview?'preview=1&':''}project=${encodeURIComponent(a.id)}">${img(a.photos[a.covers?.[0]??0])}<h3>${esc(a.title)}</h3><span>${esc([a.type,a.area?a.area+' м²':'',a.city].filter(Boolean).join(' · '))}</span></a>`).join('')}</div></section>`:''}
 <div class="return"><a href="${homeURL()}#projects">${icon('prev')} Все проекты</a></div>
 ${endPage()}`;
 if(p.modelViews)$('#project').after($('#gallery'));
 showHero(0);if(p.decisions.length)selectDecision(0);if(p.plan==='granat'||p.id==='lavrushinsky')showRoom(0);
 swipe($('.hero'),i=>showHero(heroIndex+i));
}
function openPop(mode,title,content){
 pop.className=mode;pop.setAttribute('aria-label',title);
 pop.innerHTML='<button class="round dismiss" data-close aria-label="Закрыть">'+icon('close')+'</button>'+content;
 if(!pop.open)pop.showModal();document.documentElement.classList.add('locked');
}
pop.addEventListener('close',()=>{pop.replaceChildren();document.documentElement.classList.remove('locked')});
let modelMode=false;
function gallery(i,model=pop.open&&modelMode){
 modelMode=!!model && !!p.modelViews;
 const shots=modelMode?p.modelViews:p.photos;
 fullIndex=(i+shots.length)%shots.length;
 const photo=shots[fullIndex];
 if(!pop.open){
  openPop('viewer',modelMode?'Виды 3D-модели':'Галерея','<figure></figure><div class="controls">'+arrow('prev','Назад')+'<span aria-live="polite"></span>'+arrow('next','Вперёд')+'</div>');
  swipe(pop.querySelector('figure'),j=>gallery(fullIndex+j));
 }
 pop.querySelector('figure').innerHTML=img(photo,false)+'<figcaption>'+(modelMode?'3D-модель · ':'')+esc(photo.alt)+'</figcaption>';
 if(p.modelViews&&!modelMode)pop.querySelector('figcaption').insertAdjacentHTML('beforeend','　<a class="lvCaption" target="_blank" rel="noopener" href="'+esc(photo.src)+'">Полный размер ↗</a>');
 if(p.id==='lavrushinsky'&&photo.view)pop.querySelector('figcaption').insertAdjacentHTML('beforeend','　<a class="lvCaption" href="lavrushinsky/360.html?v=7#'+encodeURIComponent(photo.view)+'" target="_blank" rel="noopener">Осмотреть в 360° ↗</a>');
 if(p.id==='lavrushinsky'&&!modelMode&&[2,14,17,21].includes(fullIndex))pop.querySelector('figcaption').insertAdjacentHTML('beforeend','　<a class="lvCaption" href="lavrushinsky/detail/sensor.webp" target="_blank" rel="noopener">Смеситель крупно ↗</a>');
 if(p.id==='lavrushinsky'&&photo.view==='dining')pop.querySelector('figcaption').insertAdjacentHTML('beforeend','　<a class="lvCaption" href="lavrushinsky/pictures/places7.webp" target="_blank" rel="noopener">Сверху ↗</a>　<a class="lvCaption" href="lavrushinsky/tour.html?v=11.1#setting" target="_blank" rel="noopener">Столовая в 3D ↗</a>');
 pop.querySelector('.controls span').textContent=n(fullIndex)+' / '+n(shots.length-1);
}
function list(){
 if(!p){
  openPop('drawer','Меню','<h2>Меню</h2><div class="links">'+homeLinks+contactBtn('Обсудить проект')+'</div>');
  return;
 }
 const types=typesFor();
 openPop('drawer','Проекты',`<h2>Проекты</h2>
 <div class="allLink"><a href="${homeURL()}#projects">${icon('prev')} К портфолио</a></div>
 ${projectFilters(types)}
 <div class="items">${book.projects.map(a=>`<a data-type="${types.indexOf(a.type)+1}" href="${a.id===p.id?'#project':projectURL(a.id)}">${img(a.photos[a.covers?.[0]??0])}<div><h3>${esc(a.title)}</h3><span>${esc([a.type,a.area?a.area+' м²':'',a.city].filter(Boolean).join(' · '))}</span></div>${icon('diag')}</a>`).join('')}</div>
 <div class="links"><a href="#solutions" ${p.decisions.length?'':'hidden'}>Дизайн-решения</a>${p.plan?'<a href="#layout">Планировка</a>':''}<a href="#gallery">Галерея проекта</a><a href="#about">О дизайнере</a>${contactBtn('Обсудить проект')}</div>`);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a,[data-room]');
 if(!b){if(e.target===pop&&pop.classList.contains('drawer')&&e.clientX<pop.getBoundingClientRect().left)pop.close();return}
 const d=b.dataset;
 if('close' in d||pop.contains(b)&&b.matches('a[href^="#"]'))pop.close();
 if('step' in d)pop.open?gallery(fullIndex+Number(d.step)):showHero(heroIndex+Number(d.step));
 if('list' in d)list();
 if('room' in d){
  showRoom(Number(d.room));
  if(p.id==='lavrushinsky'&&matchMedia('(max-width:730px)').matches)$('#roomView').scrollIntoView({block:'nearest',behavior:'smooth'});
 }
 if('choice' in d){
  const wasOpen=b.getAttribute('aria-expanded')==='true';
  if(wasOpen){b.setAttribute('aria-expanded','false');b.nextElementSibling.hidden=true}
  else selectDecision(Number(d.choice));
 }
 if('img' in d)gallery(Number(d.img),false);
 if('model' in d)gallery(Number(d.model),true);
 if('enlarge' in d)openPop('viewer','Планировка','<figure>'+img({src:p.plan,alt:'Планировка'},false)+'</figure>');
 if('tour' in d&&b.href.startsWith('https://gianni090.github.io/granat-oreh/')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
  e.preventDefault();openPop('tourFrame','3D-прогулка','<div class="tourBar"><a href="'+esc(b.href)+'" target="_blank" rel="noopener">Открыть в новой вкладке '+icon('diag')+'</a></div><iframe title="3D-прогулка по интерьеру" allowfullscreen src="'+esc(b.href)+'"></iframe>');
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
 else if(p&&scrollY<innerHeight*.6)showHero(heroIndex+delta);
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
  }else book=await fetch('catalog.json?v=lv111',{cache:'no-cache'}).then(r=>r.json());
  render();
  if(preview)$('.brand').href='?preview=1';
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
 }catch(e){console.error(e);$('#site').innerHTML='<p class="loading">Не удалось загрузить портфолио. <a href="./">Обновить</a> · <a href="../#hall">Открыть 3D-тур</a></p>'}
})();
