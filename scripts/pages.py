from pathlib import Path
from shutil import copyfile
out=Path('docs')
for name in ['hexa.json','guide-icons.json','guide-icons-extra.json']:
 copyfile('public/'+name,out/name)
copyfile('app/globals.css',out/'globals.css')
s=Path('public/leaf.js').read_text()
s=s[:s.index('function reconcileOpening')] + s[s.index('function storeRoutine'):]
s=s.replace('reconcileOpening()','').replace("btn(cloud?'Cloud · Switch to Local':'Local · Use Account',2)","'<small>Saved in this browser</small>'").replace("btn('Add Manually',15)+btn('Find Character',31,'cta')","btn('Add Character',15,'cta')").replace("'/guide-icons","'./guide-icons").replace("'/hexa.json'","'./hexa.json'").replace("fetch('/plans').then","fetch('./plans.json').then").replace("admin=v.admin===true","admin=false").replace('window.leaf=async(k,i,j)=>{','window.leaf=async(k,i,j)=>{if([2,31,42].includes(k))return;')
(out/'leaf.js').write_text(s)
