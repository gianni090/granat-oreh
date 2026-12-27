"""Side-by-side release QA. Before and after use identical cameras."""
from pathlib import Path
from PIL import Image
import json, base64, sys
root=Path(__file__).resolve().parent
old=Path(sys.argv[1]) # qa/ rendered from aa5e656 with extra.py and details.py
out=root.parent/'compare11'
out.mkdir(exist_ok=True)
items=[
 ('lounge',5,'Гостиная','Дневной свет, бархат и светлая обивка кресла'),
 ('arm',5,'Диван','Стыки секций, кант и складки у шва'),
 ('chair',6,'Кресло','Линия спинки и тень под поворотной опорой'),
 ('pendant',5,'Подвес','Складки стекла и отражения в лепестках'),
 ('reverse',6,'Медиазона','Отражение остекления в экране, шпон и камень'),
 ('dine',7,'Столовая','Восемь кресел, вертикальные швы и волокна ореха'),
 ('cabinet',8,'Кухня','Фасады, свет у окна и подвес над островом'),
 ('island',10,'Остров','Изгиб спинок, швы и блики на латуни'),
 ('master',30,'Спальня','Букле, стёганое покрывало и складки пледа'),
 ('chandelier',31,'Окно спальни','Ось люстры и портьеры'),
 ('corridor',14,'Коридор','Каменная дорожка, мягкий свет и профиль стен'),
 ('night',36,'Вечер','Отражения и свет над журнальным столом')]
data=[]
for i,(key,frame,title,note) in enumerate(items):
 refs=[]
 for prefix,folder in [('a',old),('b',root/'qa')]:
  with Image.open(folder/(key+'.jpg')) as im:
   assert im.size==(1440,900),(key,im.size)
   f=out/f'{prefix}{i:02}.webp'
   im.save(f,quality=91)
   refs.append(f.name)
 data.append([title,note,*refs,f'../v09/album/{frame:02}.webp',frame])
template=(root/'review.html').read_text()
(out/'index.html').write_text(template.replace('DATA_HERE',json.dumps(data,ensure_ascii=False)))
for item in data:
 for i in [2,3,4]:
  item[i]='data:image/webp;base64,'+base64.b64encode((out/item[i]).read_bytes()).decode()
(root/'LV119_Review_11.html').write_text(template.replace('DATA_HERE',json.dumps(data,ensure_ascii=False)))
