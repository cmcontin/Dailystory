"""Run from repository root with Python 3.10+ and curl. Pass a cache directory."""
import html, json, re, subprocess, sys, time
from pathlib import Path
cache=Path(sys.argv[1])
cache.mkdir(exist_ok=True,parents=True)
base='https://maplestorywiki.net/w/'
def page(job):
    path=cache/job
    if not path.exists():
        time.sleep(1)
        subprocess.run(['curl','-fsSL','--max-time','40',base+job+'/Skills','-o',str(path)],check=True)
    return path.read_text()
jobs=sorted(set(re.findall(r'href="https://maplestorywiki.net/w/([^"/]+)/Skills"',page('Hero'))))
def entries(block):
    out=[]
    for icon,tail in re.findall(r'<img [^>]*?src="(https://media\.maplestorywiki\.net/[^"]*Skill_[^"]+\.png)"[^>]*>(.*?)(?=<img |$)',block,re.S):
        link=re.search(r'<a [^>]*href="https://maplestorywiki.net/w/(?!File:)[^"]+"[^>]*>(.*?)</a>',tail,re.S)
        if link:
            name=html.unescape(re.sub('<[^>]*>','',link[1])).strip()
            if name and name not in [item['name'] for item in out]:out.append(dict(name=name,icon=html.unescape(icon)))
    return out
catalog={}
for job in jobs:
    s=page(job)
    nodes={}
    for section,key in [('Common_6th_Job_Skills','common'),('Class-Specific_6th_Job_Skills','skill'),('Mastery_Skills','mastery'),('6th_Job_Enhancements','boost')]:
        if 'id="'+section+'"' not in s: continue
        part=re.split('<h[23] ',s.split('id="'+section+'"',1)[1])[0]
        if key=='boost':
            headers=re.findall(r'<th\b[^>]*>(.*?)</th>',part,re.S)
            nodes[key]=[[x] for x in entries(''.join(h for h in headers if '<img' in h))]
            if not nodes[key]:
                from urllib.parse import quote
                for raw in re.findall('"skillName":{"wt":"([^"]+)',part):
                    file=raw.split('File:')[1].split(']]')[0]
                    nodes[key].append([dict(name=raw.split('|')[-1].rstrip(']'),icon='https://media.maplestorywiki.net/yetidb/'+quote(file.replace(' ','_')))])
        else:
            nodes[key]=[entries(x) for x in re.findall(r'<td\b[^>]*>(.*?)</td>',part.split('</table>')[0],re.S)]
    if not nodes:continue
    catalog[job.replace('_',' ')]=dict(source=base+job+'/Skills',**nodes)
    print(job,*(len(nodes.get(k,[])) for k in ['common','skill','mastery','boost']),sum(not x for group in nodes.values() for x in group))
Path('public/hexa.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n')
