"""Deterministic second-club labels using existing attributed GeoNames rows."""
import csv,json,re,unicodedata
from pathlib import Path
root=Path(__file__).resolve().parents[1]
rows=list(csv.DictReader((root/'catalog/geonames-v1.tsv').open(),delimiter='\t'))
p=root/'js/world-editor.js'; s=p.read_text()
aliases=json.loads(re.search(r'const nationalIdentity = new Map\((\[[\s\S]*?\])\);',s)[1])
def fold(s): return ''.join(c for c in unicodedata.normalize('NFKD',s.casefold()) if c.isalnum())
used={fold(x) for r in rows for x in (r['engine_name'],r['display_name'])}|{fold(v) for _,v in aliases}
patterns={'ENG':['{p} Wanderers','{p} County','{p} Albion'],'GER':['SG {p}','TSG {p}','VfL {p}'],'ESP':['CF {p}','AD {p}','SD {p}'],'ITA':['US {p}','AS {p}','Polisportiva {p}'],'FRA':['ES {p}','US {p}','Olympique {p}'],'BRA':['{p} EC','{p} AC','{p} SC'],'ARG':['CA {p}','CS {p}','Deportivo {p}'],'POR':['AD {p}','GD {p}','SC {p}'],'NED':['SV {p}','VV {p}','SC {p}'],'JPN':['{p} SC','{p} United','{p} Athletic']}
depths=dict(ENG=6,GER=4,ESP=4,ITA=4,FRA=4,BRA=4,ARG=4,POR=3,NED=3,JPN=3)
result=[]
for code,depth in depths.items():
 pool=[r for r in rows if r['association']==code and r['status']=='small_populated_place']
 for i in range((depth-2)*12):
  div,pos=3+i//12,1+i%12; r=pool[i%len(pool)]; place=r['locality']
  for pattern in patterns[code]+['{p} 1908','{p} 1912','{p} 1924','{p} 1936']:
   label=pattern.format(p=place)
   if len(label)<=48 and fold(label) not in used: break
  else: raise ValueError(place)
  used.add(fold(label)); result.append({'key':f'global:{code}:{div}:{pos}','engine_name':f'{code} Regional {div}-{pos:02}','display_name':label,'association':code,'division':div,'position':pos,'locality':place,'geonames_id':r['geonames_id'],'source_archive':r['source_archive'],'consulted':r['consulted'],'status':'shared_locality','source_engine_name':r['engine_name']})
(root/'catalog/expansion-identity.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
block='// BEGIN EXPANSION IDENTITY\nconst expansionIdentity = '+json.dumps([[r['engine_name'],r['display_name']] for r in result],ensure_ascii=False,indent=2)+';\nfor(const [key,label] of expansionIdentity) geographic.set(key,label);\n// END EXPANSION IDENTITY'
if '// BEGIN EXPANSION IDENTITY' in s: s=re.sub(r'// BEGIN EXPANSION IDENTITY[\s\S]*?// END EXPANSION IDENTITY',lambda _:block,s)
else: s=s.replace('for(const [key,label] of nationalIdentity) geographic.set(key,label);','for(const [key,label] of nationalIdentity) geographic.set(key,label);\n'+block)
p.write_text(s)
