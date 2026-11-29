"""Publish actual native Selenium IDE records. Never assign or synthesize playback results."""
from pathlib import Path
import json,csv,collections,datetime,re,hashlib,shutil
from ide_control import PRIVATE,PUBLIC
final=json.loads((PRIVATE/'native-final-state.json').read_text(encoding='utf-8'))
project=json.loads((PUBLIC/'RandomFates-Complementaria.side').read_text(encoding='utf-8'))
design={x['ID']:x for x in json.loads((PUBLIC/'case-design.json').read_text(encoding='utf-8'))}
assert final['status']=='idle' and len(project['tests'])==12
def clean(v):
 if isinstance(v,dict):return {k:clean(x) for k,x in v.items()}
 if isinstance(v,list):return [clean(x) for x in v]
 if isinstance(v,str):return re.sub(r'\beyJ[\w-]+\.[\w-]+\.[\w-]+\b','[JWT_REDACTED]',v)
 return v
def write(path,data):
 path=PUBLIC/path;path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(clean(data),indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
def csvwrite(name,rows):
 with (PUBLIC/name).open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
matrix=[];history=[];final_assertions=0;final_commands=0
for test in project['tests']:
 case=test['name'].split(' | ')[0];attempt='attempt2' if case=='SIDE-010' else 'attempt1';raw=PRIVATE/attempt/(case+'.json');data=json.loads(raw.read_text(encoding='utf-8'))
 assert data['native']['result']['state']=='passed'
 states={c['id']:data['native']['playback']['commands'][c['id']] for c in test['commands']}
 assert all(x['state']=='passed' for x in states.values())
 asserts=[c for c in test['commands'] if c['command'].startswith('assert')];final_assertions+=len(asserts);final_commands+=len(states)
 rel=f'results/{attempt}/{case}.json';write(rel,data)
 row=dict(design[case]);row.update({'Pasos':' → '.join(c['command']+' '+c['target']+(' = '+c['value'] if c.get('value') else '') for c in test['commands']),'Observado':f"Selenium IDE: finished/passed; {len(states)} comandos y {len(asserts)} aserciones PASS"+('; intento previo BLOCKED conservado' if case=='SIDE-010' else ''),'Estado':'PASS','Evidencia':rel,'Defecto':'','Observaciones':'Corrección de borrado mediante Backspace y de vigilancia; sin cambio de expectativas' if case=='SIDE-010' else 'Ejecución GUI nativa independiente; sin SIDE Runner','Historial':'attempt1 BLOCKED; attempt2 PASS' if case=='SIDE-010' else 'attempt1 PASS','Aserciones_finales':len(asserts),'Duracion_observada_ms':data['wall_time_ms']})
 matrix.append(row);history.append({'ID':case,'Intento':attempt,'Estado':'PASS','Estado_nativo':data['native']['result']['state'],'Inicio_UTC':data['startUTC'],'Fin_UTC':data['endUTC'],'Aserciones_PASS':len(asserts),'Motivo':'','Evidencia':rel})
interrupted=json.loads((PRIVATE/'attempt1/SIDE-010-interrupted.json').read_text(encoding='utf-8'));write('results/attempt1/SIDE-010-interrupted.json',interrupted)
write('results/attempt2/SIDE-010-startup-observation.json',json.loads((PRIVATE/'attempt2/SIDE-010-startup-observation.json').read_text(encoding='utf-8')))
write('script-corrections.json',json.loads((PRIVATE/'script-corrections.json').read_text(encoding='utf-8')))
write('recording-original.json',json.loads((PRIVATE/'recorded-project-original.side').read_text(encoding='utf-8')))
events=final['events'];ids={c['id']:(t,c) for t in project['tests'] for c in t['commands']}
starts=[e for e in events if e['kind']=='onPlayUpdate' and e['args'][0]['state']=='prep']
finishes=[e for e in events if e['kind']=='onPlayUpdate' and e['args'][0]['state']=='finished']
stops=[e for e in events if e['kind']=='onPlayUpdate' and e['args'][0]['state']=='stopped']
assert len(starts)==13 and len(finishes)==12 and len(stops)==1
repeat_begin=next(e['timeUTC'] for e in starts if e['args'][0]['testID']==next(t['id'] for t in project['tests'] if t['name'].startswith('SIDE-010')) and e['timeUTC']>stops[0]['timeUTC'])
assertion_rows=[]
for e in events:
 if e['kind']!='onStepUpdate':continue
 state=e['args'][0];pair=ids.get(state.get('id'))
 if pair is None:continue
 t,c=pair
 if not c['command'].startswith('assert') or state['state'] not in ['passed','failed','errored']:continue
 case=t['name'].split(' | ')[0];attempt='attempt2' if case=='SIDE-010' and e['timeUTC']>=repeat_begin else 'attempt1'
 assertion_rows.append({'ID':case,'Intento':attempt,'Comando':c['command'],'Target':c['target'],'Esperado':c['value'],'Estado_nativo':state['state'],'Fecha_UTC':e['timeUTC'],'Command_ID':state['id']})
assert len(assertion_rows)==41 and all(x['Estado_nativo']=='passed' for x in assertion_rows)
start10=next(e for e in starts if e['args'][0]['testID']==stops[0]['args'][0]['testID'])
history.append({'ID':'SIDE-010','Intento':'attempt1','Estado':'BLOCKED','Estado_nativo':'stopped; wait executing before STOP','Inicio_UTC':start10['timeUTC'],'Fin_UTC':stops[0]['timeUTC'],'Aserciones_PASS':3,'Motivo':'type vacío no actualizó estado de validación React; wait sin valor de timeout; watchdog y STOP; script corregido','Evidencia':'results/attempt1/SIDE-010-interrupted.json'})
csvwrite('matriz-resultados.csv',matrix);csvwrite('historial-ejecucion.csv',sorted(history,key=lambda r:(r['ID'],r['Intento'])));csvwrite('aserciones.csv',assertion_rows)
write('native-final-results.json',{'status':final['status'],'results':final['results'],'interpretation':'Native states preserved, including old abort metadata retained by Selenium IDE for SIDE-010; latest finished event and all command states prove its second attempt passed.'})
write('native-playback-events.json',events)
summary={'runId':'SIDE-20261129T163143-0500','planned':12,'executed_unique':12,'native_play_invocations':13,'final_results':{'PASS':12,'FAIL':0,'BLOCKED':0,'NOT_APPLICABLE':0,'NOT_EXECUTED':0},'history_results':{'PASS':12,'BLOCKED':1,'FAIL':0},'final_commands_passed':final_commands,'final_assertions_passed':final_assertions,'all_attempt_assertions_executed':len(assertion_rows),'all_attempt_assertions_passed':len(assertion_rows),'native_lifecycle':{'prep':len(starts),'finished':len(finishes),'stopped':len(stops)},'confirmed_functional_defects':[],'tool_script_issues':['SIDE-010 type empty cleared DOM without the expected React validation transition; use actual Backspace keys','Empty wait timeout was unbounded in installed runtime; explicit 10000 ms added','Repeat observer initially read prior skipped state; reconciled same invocation using new prep/finished events, without another run'],'standalone_side_runner_test_execution':False,'junit_generated':False,'public_png':len(list((PUBLIC/'captures').glob('*.png')))}
assert final_assertions==38 and final_commands==133 and summary['public_png']==12
write('summary.json',summary)
print(json.dumps(summary,ensure_ascii=True))
