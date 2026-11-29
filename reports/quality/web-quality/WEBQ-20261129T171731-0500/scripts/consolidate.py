from pathlib import Path
import json,csv,statistics,collections,urllib.parse
PUBLIC=Path(__file__).resolve().parents[1]
def write(name,data):(PUBLIC/name).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
def csvwrite(name,rows):
 with (PUBLIC/name).open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
index=json.loads((PUBLIC/'lighthouse/execution-index.json').read_text());assert len(index)==18
raw=[];diagnostics=[];groups=collections.defaultdict(list);network=[]
metrics={'FCP_ms':'first-contentful-paint','LCP_ms':'largest-contentful-paint','TBT_ms':'total-blocking-time','CLS':'cumulative-layout-shift','SpeedIndex_ms':'speed-index'}
for r in index:
 folder=PUBLIC/'lighthouse'/r['id'];d=json.loads((folder/'report.json').read_text(encoding='utf-8'));a=d['audits']
 row={'run':r['id'],'page':r['page'],'device':r['device'],'repetition':r['repetition'],'status':r['status'],'fetchTime':d['fetchTime'],'url':d.get('finalDisplayedUrl',d.get('finalUrl')),'Lighthouse':d['lighthouseVersion'],'Chrome':d['environment']['hostUserAgent'],'performance':d['categories']['performance']['score']*100,'accessibility':d['categories']['accessibility']['score']*100,'best_practices':d['categories']['best-practices']['score']*100,'SEO':d['categories'].get('seo',{}).get('score'),'transfer_bytes':a['total-byte-weight'].get('numericValue'),'requests':len(a.get('network-requests',{}).get('details',{}).get('items',[]))}
 if row['SEO'] is not None:row['SEO']*=100
 for k,v in metrics.items():row[k]=a[v].get('numericValue')
 raw.append(row);groups[(r['page'],r['device'])].append(row)
 for key,v in a.items():
  if v.get('score') is not None and v['score']<1 and ('details' in v or v.get('numericValue') is not None):
   details=v.get('details',{});diagnostics.append({'run':r['id'],'audit':key,'title':v['title'],'score':v['score'],'numericValue':v.get('numericValue'),'displayValue':v.get('displayValue'),'overallSavingsMs':details.get('overallSavingsMs'),'overallSavingsBytes':details.get('overallSavingsBytes'),'metricSavings':json.dumps(v.get('metricSavings',{})),'details_file':f'lighthouse/{r["id"]}/report.json'})
 for req in a.get('network-requests',{}).get('details',{}).get('items',[]):
  u=urllib.parse.urlsplit(req.get('url',''));network.append({'run':r['id'],'origin':u.scheme+'://'+u.netloc,'path':u.path,'status':req.get('statusCode'),'transferSize':req.get('transferSize'),'resourceSize':req.get('resourceSize'),'mimeType':req.get('mimeType')})
medians=[]
for (page,device),rows in groups.items():
 out={'page':page,'device':device,'n':len(rows)}
 for key in ['performance','accessibility','best_practices','SEO',*metrics,'transfer_bytes','requests']:
  vals=[r[key] for r in rows if r.get(key) is not None];out[key+'_median']=statistics.median(vals) if vals else None;out[key+'_min']=min(vals) if vals else None;out[key+'_max']=max(vals) if vals else None;out[key+'_range']=max(vals)-min(vals) if vals else None
 out['representative_run']=min(rows,key=lambda x:abs(x['performance']-out['performance_median']))['run'];medians.append(out)
csvwrite('lighthouse/measurements.csv',raw);csvwrite('lighthouse/medians-dispersion.csv',medians);csvwrite('lighthouse/diagnostics.csv',diagnostics);csvwrite('lighthouse/network-resources.csv',network)
write('lighthouse/summary.json',{'runs':len(raw),'audit_errors':[r['run'] for r in raw if r['status']!='COMPLETED'],'aggregation':'Median, min, max and range; all repetitions retained; representative means nearest median Performance score','metrics':'Laboratory FCP/LCP/TBT/CLS/Speed Index. No INP, field CWV or production inference.','medians':medians,'origins_observed':sorted({r['origin'] for r in network}),'native_report_files':36})
axe=[];nodes=[];scan_summary=[]
for f in sorted((PUBLIC/'accessibility').glob('axe-*.json')):
 if f.name=='axe-index.json':continue
 d=json.loads(f.read_text(encoding='utf-8'));state=f.stem[4:];selected=state.endswith('-settled') or state in ['home-mobile-menu','contact-320'];scan_summary.append({'state':state,'used_for_final_analysis':selected,'version':d['testEngine']['version'],'url':d['url'],**{k:len(d[k]) for k in ['violations','passes','incomplete','inapplicable']},'violation_nodes':sum(len(v['nodes']) for v in d['violations'])})
 for category in ['violations','passes','incomplete','inapplicable']:
  for item in d[category]:
   axe.append({'state':state,'classification':category,'rule':item['id'],'impact':item['impact'],'description':item['description'],'help':item['help'],'nodes':len(item['nodes']),'tags':';'.join(item['tags']),'WCAG_tags':';'.join(t for t in item['tags'] if t.startswith('wcag')),'official_reference':item['helpUrl'],'recommendation':item['help'],'original':f'accessibility/{f.name}'})
   if category in ['violations','incomplete']:
    for n in item['nodes']:nodes.append({'state':state,'classification':category,'rule':item['id'],'impact':n['impact'],'selector':json.dumps(n['target'],ensure_ascii=False),'html':n['html'],'failureSummary':n.get('failureSummary'),'checks':json.dumps([{k:c.get(k) for k in ['id','impact','message','data']} for c in n['any']+n['all']+n['none']],ensure_ascii=False),'reference':item['helpUrl']})
if axe:
 csvwrite('accessibility/axe-classifications.csv',axe);csvwrite('accessibility/axe-affected-elements.csv',nodes);csvwrite('accessibility/axe-scan-summary.csv',scan_summary)
 selected_states={r['state'] for r in scan_summary if r['used_for_final_analysis']};final=[r for r in axe if r['state'] in selected_states]
 write('accessibility/summary.json',{'scans':scan_summary,'final_states':sorted(selected_states),'initial_animation_affected_states_preserved':4,'unique_violated_rules':sorted({r['rule'] for r in final if r['classification']=='violations'}),'violation_rule_instances':sum(r['classification']=='violations' for r in final),'violation_element_instances':sum(r['nodes'] for r in final if r['classification']=='violations'),'incomplete_rule_instances':sum(r['classification']=='incomplete' for r in final),'final_counts_by_classification':{c:sum(r['classification']==c for r in final) for c in ['violations','passes','incomplete','inapplicable']},'note':'Final counts use six settled states. Four initial animation-affected JSON preserved, excluded from final aggregate. Counts repeat components across states, not independent defects. Incomplete is never counted as pass.'})
print(json.dumps({'lighthouse_runs':len(raw),'medians':[{k:r[k] for k in ['page','device','performance_median','performance_min','performance_max','accessibility_median','best_practices_median','SEO_median','FCP_ms_median','LCP_ms_median','TBT_ms_median','CLS_median','SpeedIndex_ms_median']} for r in medians],'axe':scan_summary},ensure_ascii=True))
