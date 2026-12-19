"use strict";
const $=q=>document.querySelector(q);
const fields=['title','type','city','area','place','year','status','tour','intro','description'];
const profile=['name','about','telegram'];
const msg=t=>$('#msg').textContent=t;
const imageSource=s=>String(s).startsWith('assets/')?'../'+s:s;
const allowedImage=s=>typeof s==='string'&&(/^(assets\/[A-Za-z0-9_-]+\.webp|data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+)$/.test(s));
let catalog,project,dirty=false,busy=false;
const edit=$('#edit');
function node(parent,tag,text){
 const e=document.createElement(tag);parent.append(e);if(text!=null)e.textContent=text;return e;
}
function action(parent,label,fn){
 const b=node(parent,'button',label);b.type='button';b.onclick=()=>{dirty=true;fn()};return b;
}
function field(parent,title,obj,key,multi=false){
 const el=node(node(parent,'label',title),multi?'textarea':'input');
 el.value=obj[key]||'';el.required=true;if(multi)el.rows=3;
 el.oninput=()=>{obj[key]=el.value;dirty=true};return el;
}
function fillList(){
 const list=$('#projects');list.replaceChildren();
 catalog.projects.forEach((v,i)=>list.add(new Option(v.title||'Новый проект',i,false,v===project)));
}
function render(v){
 project=v;edit.hidden=false;
 $('#homeText').value=catalog.intro||'Проектирую интерьеры квартир, загородных домов и коммерческих пространств.';fillList();
 for(const k of fields)$('#'+k).value=v[k]||'';
 for(const k of profile)$('#'+k).value=catalog[k]||'';
 $('#first').hidden=catalog.projects[0]===v;
 $('#removeProject').hidden=catalog.projects.length<2;
 $('#planField').hidden=v.plan==='granat';
 renderPlan();renderPhotos();renderReasons();msg('');
}
function renderPlan(){
 const el=$('#planBox');el.replaceChildren();
 if(project.plan==='granat'){node(el,'p','Схема семи помещений связана с фотографиями этого проекта.');return}
 if(project.plan){node(el,'img').src=imageSource(project.plan);action(el,'Убрать план',()=>{project.plan='';renderPlan()})}
}
function movePhoto(i,j){
 const old=project.photos.slice();
 project.photos.splice(j,0,project.photos.splice(i,1)[0]);
 const index=k=>project.photos.indexOf(old[k]);
 project.decisions.forEach(d=>d.photo=index(d.photo));
 project.rooms?.forEach(r=>r[2]=index(r[2]));
 renderPhotos();renderReasons();
}
function renderPhotos(){
 const panel=$('#photos');panel.replaceChildren();
 project.photos.forEach((v,i)=>{
  const box=node(panel,'div');node(box,'img').src=imageSource(v.src);
  const title=field(box,i===0?'1 · Обложка':(i+1)+' · Подпись',v,'alt');
  title.onchange=renderReasons;
  if(i)action(box,'На обложку',()=>movePhoto(i,0));
  if(i+1<project.photos.length)action(box,'Дальше →',()=>movePhoto(i,i+1));
  action(box,'Удалить',()=>{
   if(project.rooms?.some(r=>r[2]===i))return alert('Этот кадр связан с планировкой. Чтобы сохранить схему, оставьте его в галерее.');
   if(project.decisions.some(d=>d.photo===i)&&project.photos.length>1)return alert('Сначала выберите другой кадр для связанного решения.');
   project.photos.splice(i,1);project.decisions.forEach(d=>{if(d.photo>i)d.photo--});
   project.rooms?.forEach(r=>{if(r[2]>i)r[2]--});
   renderPhotos();renderReasons();
  });
 });
}
function renderReasons(){
 const panel=$('#decisions');panel.replaceChildren();
 project.decisions.forEach((d,i)=>{
  const box=node(panel,'div');box.className='reason';
  field(box,'Решение '+(i+1),d,'title').placeholder='Например, стол у окна';
  field(box,'Почему выбрали этот вариант и что он даёт?',d,'reason',true);
  const pic=node(node(box,'label','Иллюстрация'),'select');
  project.photos.forEach((v,k)=>pic.add(new Option((k+1)+' · '+v.alt,k,false,d.photo===k)));
  pic.onchange=()=>{d.photo=Number(pic.value);dirty=true};
  if(project.decisions.length>1)action(box,'Удалить решение',()=>{project.decisions.splice(i,1);renderReasons()});
 });
}
function valid(data){
 if(!data.projects?.length||!data.name?.trim()||!data.about?.trim()||!/^[a-zA-Z0-9_]{5,32}$/.test(data.telegram))throw Error('Проверьте имя, описание и Telegram в профиле.');
 for(const v of data.projects){
  const prefix=(v.title||'Новый проект')+'. ';
  if(![v.title,v.type,v.description,v.intro].every(s=>s?.trim()))throw Error(prefix+'Заполните название, тип, короткое описание и замысел.');
  if(!/^[a-z0-9-]+$/.test(v.id)||v.tour&&(!/^https:\/\//.test(v.tour)||!new URL(v.tour).hostname))throw Error(prefix+'Проверьте адрес 3D-прогулки.');
  if(!v.photos?.length||!v.photos.every(photo=>allowedImage(photo.src)&&photo.alt?.trim()))throw Error(prefix+'Добавьте фотографии и заполните подписи.');
  if(v.plan==='granat'?(v.rooms?.length!==7||v.rooms.some(r=>!v.photos[r[2]])):(v.plan&&!allowedImage(v.plan)))throw Error(prefix+'Проверьте план.');
  if(!v.decisions?.length||!v.decisions.every(d=>d.title?.trim()&&d.reason?.trim()&&Number.isInteger(d.photo)&&v.photos[d.photo]))throw Error(prefix+'Заполните решения и укажите фотографии.');
 }
 return true;
}
function check(){
 if(!catalog||busy){alert('Дождитесь загрузки.');return false}
 if(!edit.checkValidity()){$('details').open=true;edit.reportValidity();return false}
 try{return valid(catalog)}catch(e){alert(e.message);return false}
}
async function resize(file){
 if(!['image/jpeg','image/webp','image/png'].includes(file.type))throw Error('Поддерживаются JPG, PNG и WebP.');
 const bmp=await createImageBitmap(file),canvas=document.createElement('canvas');
 const scale=Math.min(1,1920/Math.max(bmp.width,bmp.height));
 canvas.width=Math.max(1,Math.round(bmp.width*scale));canvas.height=Math.max(1,Math.round(bmp.height*scale));
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingQuality='high';
 ctx.drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close();
 return canvas.toDataURL('image/webp',.86);
}
async function importImages(e){
 const input=e.target,forPlan=input.id==='plan',files=[...input.files];if(!files.length)return;
 const owner=project;
 busy=true;$('#projects').disabled=$('#add').disabled=$('#load').disabled=true;
 try{
  for(const [j,file] of files.entries()){
   msg('Обработка '+(j+1)+' из '+files.length);
   const src=await resize(file);dirty=true;
   if(forPlan)owner.plan=src;
   else owner.photos.push({src,alt:owner.title+' · Вид '+(owner.photos.length+1)});
  }
  msg('Готово. Перед публикацией проверьте подписи к кадрам.');
 }catch(err){alert('Не удалось добавить изображение. '+err.message)}
 finally{busy=false;$('#projects').disabled=$('#add').disabled=$('#load').disabled=false;input.value='';renderPlan();renderPhotos();renderReasons()}
}
$('#plan').onchange=$('#images').onchange=importImages;
$('#addReason').onclick=()=>{dirty=true;project.decisions.push({title:'',reason:'',photo:0});renderReasons();$('#decisions').lastElementChild.querySelector('input').focus()};
for(const k of fields.concat(profile)){
 $('#'+k).oninput=e=>{(profile.includes(k)?catalog:project)[k]=e.target.value;dirty=true;if(k==='title')fillList()};
}
$('#homeText').oninput=e=>{catalog.intro=e.target.value;dirty=true};
edit.onsubmit=e=>e.preventDefault();
$('#projects').onchange=e=>render(catalog.projects[+e.target.value]);
$('#add').onclick=()=>{
 if(!catalog||busy)return;
 const v={id:'p-'+Date.now().toString(36),title:'',type:'Квартира',year:String(new Date().getFullYear()),status:'Дизайн-концепция',photos:[],decisions:[{title:'',reason:'',photo:0}]};
 catalog.projects.push(v);dirty=true;render(v);$('#title').focus();
};
$('#first').onclick=()=>{catalog.projects=catalog.projects.filter(a=>a!==project);catalog.projects.unshift(project);dirty=true;render(project);msg('Первым в каталоге будет «'+project.title+'».')};
$('#removeProject').onclick=()=>{
 if(catalog.projects.length>1&&confirm('Убрать этот проект из черновика? На сайте ничего не изменится до публикации.')){
  catalog.projects=catalog.projects.filter(v=>v!==project);dirty=true;render(catalog.projects[0]);
 }
};
$('#publish').onclick=()=>$('#help').showModal();
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function showPreview(view){
 $('#screen iframe').src='../?preview=1'+(view==='project'?'&project='+encodeURIComponent(project.id):'');
}
document.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>showPreview(btn.dataset.view));
$('#preview').onclick=()=>{
 if(!check())return;
 $('#screen').showModal();showPreview('project');
};
$('#screen').onclose=()=>$('#screen iframe').src='about:blank';
window.addEventListener('message',e=>{
 if(e.origin===location.origin&&e.source===$('#screen iframe').contentWindow&&e.data==='portfolio-preview'){
  const view=new URL(e.source.location.href).searchParams.has('project')?'project':'home';
  document.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.view===view)));
  e.source.postMessage({catalog},location.origin);
 }
});
$('#download').onclick=()=>{
 if(!check())return;
 const blob=new Blob([JSON.stringify(catalog,null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='catalog.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);dirty=false;
 if(blob.size>24000000){msg('Файл сохранён как резервная копия. Для загрузки через браузер уменьшите число фотографий или их размер.');return}
 msg('Файл готов. Сайт обновится после загрузки на GitHub.');$('#help').showModal();
};
$('#load').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  const v=JSON.parse(await file.text());valid(v);
  if(dirty&&!confirm('Заменить текущий черновик содержимым файла?'))return;
  catalog=v;render(catalog.projects[0]);dirty=false;
 }catch(err){alert('Файл не подходит. '+err.message)}
 finally{e.target.value=''}
};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
$('#add').disabled=$('#load').disabled=true;
fetch('../catalog.json?edit='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(data=>{
 valid(data);catalog=data;render(catalog.projects[0]);
}).catch(()=>msg('Не удалось открыть каталог. Обновите страницу или загрузите сохранённую копию.')).finally(()=>{$('#add').disabled=$('#load').disabled=false});
