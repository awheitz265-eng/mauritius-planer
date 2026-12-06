import concurrent.futures,urllib.request,urllib.parse,json,pathlib
base='https://routing.openstreetmap.de/routed-car/route/v1/driving/'
plans=json.loads(__import__('subprocess').check_output(['node','-e','const {plans,base}=require("./dist/app.js");console.log(JSON.stringify({plans,base}));']))
hotel=plans['base'][1:3]
existing=json.loads(pathlib.Path('dist/routes.json').read_text())
def req(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'MauritiusMapPlanner/1.1 (static route rendering)'}),timeout=14) as r:return json.load(r)
def make(p):
 ident=p['id']
 pts=[hotel]+[s[1:3] for s in p['stops']]
 if ident in existing:return ident,existing[ident]
 if p.get('boat') or p.get('onlyFirst') or ident=='islands': pts=pts[:2] # do not route across water
 if ident=='sugar': pts=pts[:2] # restaurant is in the complex
 if ident=='penny': pts=pts[:2] # museum and waterfront are a walking pair
 pts.append(hotel)
 q=';'.join(','.join(str(x) for x in xy) for xy in pts)
 u=q+'?overview=simplified&geometries=geojson&steps=true&alternatives=false'
 try:d=req(base+u)
 except Exception: d=req('https://router.project-osrm.org/route/v1/driving/'+u)
 assert d['code']=='Ok',(ident,d['code'])
 a=d['routes'][0]; locs=d['waypoints']
 assert max(w['distance'] for w in locs)<650,(ident,[(x['name'],x['distance']) for x in locs])
 names=[]
 for leg in a['legs']:
  for step in leg['steps']:
   for ref in (step.get('ref') or '').split(';'):
    k=ref.strip()
    if k and k not in names:names.append(k)
 return ident,{'line':[[round(t,5) for t in xy] for xy in a['geometry']['coordinates']],'km':round(a['distance']/1000),'minutes':round(a['duration']/60),'via':names[:7]}
def safe(p):
 try:return make(p)
 except Exception as e: print('Unverified',p['id'],str(e));return p['id'],None
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex: routes=dict(ex.map(safe,plans['plans']))
for k,v in routes.items():
 if v:print(k,v['km'],len(v['line']),v['via'])
pathlib.Path('dist/routes.json').write_text(json.dumps(routes,ensure_ascii=False,separators=(',',':'))+'\n')
