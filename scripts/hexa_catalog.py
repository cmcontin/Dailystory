"""Refresh the HEXA catalog and local PNGs. Run from the repo root with a wiki page cache directory, Pillow and curl."""
import re,json,html,sys
from urllib.parse import unquote
from pathlib import Path
import subprocess
cache=Path(sys.argv[1])
cache.mkdir(exist_ok=True,parents=True)
db=json.load(open('public/hexa.json'))
def parse(cell):
 out=[]
 for img in re.finditer('<img [^>]*src="(https://media.maplestorywiki.net/[^"]+?\\.png)"',cell):
  url=html.unescape(img[1])
  tail=cell[img.end():]
  m=re.search('<a [^>]*href="https://maplestorywiki.net/w/(?!File:)[^"]+"[^>]*>(.*?)</a>',tail,re.S)
  name=html.unescape(re.sub('<[^>]*>','',m[1])).strip() if m else ''
  if not name:name=unquote(url.split('/')[-1][:-4]).replace('_',' ').removeprefix('Skill ')
  if not any(o['icon']==url for o in out):out.append(dict(name=name,icon=url))
 return out
for job,d in db.items():
 f=cache/job.replace(' ','_')
 if not f.exists():subprocess.run(['curl','--retry','2','-fsSL',d['source'],'-o',str(f)],check=True)
 s=f.read_text()
 for section,key in [('Common_6th_Job_Skills','common'),('Class-Specific_6th_Job_Skills','skill'),('Mastery_Skills','mastery'),('6th_Job_Enhancements','boost')]:
  p=re.split('<h[23] ',s.split('id="'+section+'"',1)[1])[0]
  if key=='boost':
   nodes=[]
   for h in re.findall(r'<th\b[^>]*>(.*?)</th>',p,re.S):
    a=parse(h)
    if a and a not in nodes:nodes.append(a)
  else:nodes=[parse(h) for h in re.findall(r'<td\b[^>]*>(.*?)</td>',p.split('</table>')[0],re.S)]
  if not nodes and key=='boost':
   from urllib.parse import quote
   for raw in re.findall('"skillName":{"wt":"([^"]+)',p):
    nodes.append([dict(name=raw.split('|')[-1].rstrip(']'),icon='https://media.maplestorywiki.net/yetidb/'+quote(file.replace(' ','_'))) for file in re.findall(r'File:([^\]]+)',raw)])
  assert len(nodes)==len(d[key]),(job,key)
  for i,(old,new) in enumerate(zip(d[key],nodes)):
   if old and not any(o['icon']==n['icon'] for o in old for n in new):print('changed',job,key,i,old[0]['name'],new[0]['name'])
  d[key]=nodes
from urllib.parse import unquote
import base64,subprocess,io
from PIL import Image
bundle=json.load(open('public/guide-icons.json'))
previous=Path('public/guide-icons-extra.json')
cached=json.loads(previous.read_text()) if previous.exists() else {}
extra={}
for job,d in db.items():
 for key in ['skill','mastery','boost','common']:
  for idx,group in enumerate(d[key]):
   if not group:
    assert job in ('Sia Astelle','Erel Light') and key=='mastery' and idx in (2,3)
   if job=='Blaster' and key=='mastery' and idx==2:
    group.append(dict(name='HEXA Hammer Smash Blast',icon='https://media.maplestorywiki.net/yetidb/Skill_HEXA_Hammer_Smash_Blast.png'))
   seen=set()
   for item in group:
    name,url=item['name'],item['icon']
    if name in seen:
     variant=unquote(url.split('/')[-1][:-4]).removeprefix('Skill_').replace('_',' ')
     if variant.startswith(name+' '):variant=variant[len(name):].strip()
     if variant.startswith('Rising Azure Dragon Heartbound Verse - '):variant=variant.split(' - ')[-1]
     if variant.endswith(')') and '(' in variant:variant=variant.rsplit('(',1)[1][:-1]
     item['name']=name+' – '+('Form '+variant if variant.isdigit() else variant)
    seen.add(name)
    if url in bundle or url in extra:continue
    raw=base64.b64decode(cached[url].split(",")[1]) if url in cached else subprocess.check_output(['curl','--retry','2','-fsSL','--max-time','25',url])
    img=Image.open(io.BytesIO(raw));img.load()
    assert img.format=='PNG'
    extra[url]='data:image/png;base64,'+base64.b64encode(raw).decode()
Path('public/hexa.json').write_text(json.dumps(db,ensure_ascii=False,indent=2)+'\n')
Path('public/guide-icons-extra.json').write_text(json.dumps(extra,sort_keys=True,separators=(',',':')))
