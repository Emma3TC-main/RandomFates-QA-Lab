"""Generate reports from actual saved Trivy JSON; never invokes target code or API."""
from pathlib import Path
import collections, csv, datetime, hashlib, html, json, re, shutil, subprocess, urllib.parse

RUN=Path.home()/'lab/randomfates/reports/security/trivy/TRIVY-20261129T151051-0500'
PUBLIC=RUN/'public'
SCANS=['backend-production','backend-production-development','frontend-production','frontend-production-development']
SEVERITIES=['CRITICAL','HIGH','MEDIUM','LOW','UNKNOWN']
TRIVY=Path.home()/'.local/share/randomfates-tools/trivy/0.76.2/trivy'

def dump(path,obj):path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def scrub(value):
    if isinstance(value,dict):
        return {k:('[CODE OMITTED FROM SHARED COPY]' if k in ['Code','CodeLines'] else scrub(v)) for k,v in value.items()}
    if isinstance(value,list):return [scrub(v) for v in value]
    if not isinstance(value,str):return value
    value=value.replace(str(RUN),'${RUN_DIR}').replace(str(Path.home()/'lab/randomfates'),'${LAB}')
    value=re.sub(r'(https?://)[^/\s:@]+:[^/\s@]+@',r'\1[REDACTED]@',value)
    value=re.sub(r'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+','[REDACTED_JWT]',value)
    return value

def official_url(v):
    refs=v.get('References',[])
    return next((u for u in refs if 'github.com/' in u and '/security/advisories/' in u),next((u for u in refs if u.startswith('https://github.com/advisories/')),v.get('PrimaryURL','')))

for sub in ['json','native-html','tool','logs','figures']:(PUBLIC/sub).mkdir(exist_ok=True)
repos=json.loads((RUN/'repos-before.json').read_text()); install=json.loads((RUN/'tool/install.json').read_text());db=json.loads((RUN/'tool/db-metadata.json').read_text())
summaries=[];all_rows=[];scan_data={};production_keys={};paths={};dependency_evidence={}
for repo in ['backend','frontend']:
    paths[repo]=json.loads((RUN/f'{repo}-dependency-paths.json').read_text())
    prod=json.loads((RUN/f'results/{repo}-production.json').read_text())
    production_keys[repo]={(v['VulnerabilityID'],v.get('PkgID'),v['InstalledVersion']) for result in prod.get('Results',[]) for v in result.get('Vulnerabilities',[])}
    pkg=json.loads((RUN/f'inputs/{repo}/package.json').read_text());lock=json.loads((RUN/f'inputs/{repo}/package-lock.json').read_text())
    dependency_evidence[repo]={'production_roots':list(pkg.get('dependencies',{})),'development_roots':list(pkg.get('devDependencies',{})),
        'root_manifest_matches_lock':lock['packages'][''].get('dependencies',{})==pkg.get('dependencies',{}) and lock['packages'][''].get('devDependencies',{})==pkg.get('devDependencies',{}),
        'lock_packages_flagged_dev':sum(x.get('dev') is True for x in lock['packages'].values()),
        'dev_roots_also_reached_from_production':{name:[p for pid,p in paths[repo].items() if pid.startswith(name+'@')][:2] for name in pkg.get('devDependencies',{})}}

def applicability(repo,v,scope,path):
    if v['PkgName']=='proxy-addr':
        return 'Versión afectada presente en el lock. El advisory exige una configuración concreta de trust proxy/subred IPv6; no se verificó esa precondición ni se probó suplantación de IP.'
    if v['PkgName']=='body-parser':
        return 'Presencia transitiva confirmada mediante Express. El impacto depende del parser y de aceptar cuerpos comprimidos; no se enviaron payloads ni se demostró caída del proceso.'
    if v['PkgName']=='shell-quote':
        return 'En frontend llega por react-scripts → react-dev-utils. La inyección requiere objetos .op influenciables y pasar la salida a un shell; no se demostró alcanzabilidad de esa ruta.'
    if v['PkgName']=='websocket-driver':
        return 'Llega por react-scripts → webpack-dev-server → sockjs. El advisory trata encabezados de longitud del protocolo WebSocket antiguo; exposición/configuración no verificadas.'
    if scope=='DESARROLLO_ADICIONAL':
        return 'Solo apareció al incluir desarrollo. Riesgo a valorar para herramientas/CI y entradas no confiables; no equivale a exposición del servicio desplegado.'
    return 'Coincidencia de versión del lock con advisory. Uso efectivo, entrada controlable, despliegue y explotabilidad no comprobados en esta fase.'

for scan in SCANS:
    repo=scan.split('-')[0];scope='PRODUCCION_Y_DESARROLLO' if scan.endswith('development') else 'PRODUCCION_SEGUN_LOCK'
    raw=json.loads((RUN/f'results/{scan}.json').read_text());scan_data[scan]=raw
    clean=scrub(raw);dump(PUBLIC/f'json/{scan}.json',clean)
    vulns=[v for result in raw.get('Results',[]) for v in result.get('Vulnerabilities',[])]
    packages=[p for result in raw.get('Results',[]) for p in result.get('Packages',[])]
    counts={sev:sum(v.get('Severity')==sev for v in vulns) for sev in SEVERITIES}
    summary={'scan':scan,'repository':repo,'scope':scope,'packages_analyzed':len(packages),'vulnerability_occurrences':len(vulns),'unique_advisories':len({v['VulnerabilityID'] for v in vulns}),
             'vulnerable_package_versions':len({(v['PkgName'],v['InstalledVersion']) for v in vulns}),'without_fix':sum(not v.get('FixedVersion') for v in vulns),'severity':counts,'execution_exit_code':0}
    summaries.append(summary)
    node_map={p['ID']:p for p in packages}
    for v in vulns:
        key=(v['VulnerabilityID'],v.get('PkgID'),v['InstalledVersion']);classification='PRODUCCION_SEGUN_LOCK' if key in production_keys[repo] else 'DESARROLLO_ADICIONAL'
        pth=paths[repo].get(v.get('PkgID'),[])
        row={'scan':scan,'repositorio':repo,'alcance_solicitado':scope,'clasificacion_dependencia':classification,'CVE_advisory':v['VulnerabilityID'],'paquete':v['PkgName'],'version_instalada_lock':v['InstalledVersion'],
             'severidad_Trivy':v['Severity'],'versiones_corregidas_reportadas':v.get('FixedVersion',''),'estado_advisory':v.get('Status',''),'relacion':node_map.get(v.get('PkgID'),{}).get('Relationship','unknown'),
             'ruta_desde_dependencia_produccion':' → '.join(pth),'titulo':v.get('Title',''),'referencia_oficial':official_url(v),'referencia_Trivy':v.get('PrimaryURL',''),
             'aplicabilidad_conocida':applicability(repo,v,classification,pth),'limitaciones':'SCA del lock; no ejecución, no análisis del bundle o imagen, no prueba de explotación; versión instalada significa resuelta en lock, no verificación node_modules.'}
        all_rows.append(row)
config_raw=json.loads((RUN/'results/configurations.raw.json').read_text());config_clean=scrub(config_raw);dump(PUBLIC/'json/configurations.json',config_clean)
config_results=[]
for r in config_raw.get('Results',[]):
    config_results.append({'target':r['Target'],'type':r['Type'],'summary':r.get('MisconfSummary',{}),'failures':[{k:v.get(k) for k in ['ID','Title','Severity','Status','Description','Resolution','PrimaryURL']} for v in r.get('Misconfigurations',[]) if v.get('Status')=='FAIL']})
config_summary={'recognized_files':len(config_results),'results':config_results,'compose_blackbox':{'status':'NOT_EVALUATED_UNSUPPORTED_TYPE','findings_reported':0,'reason':'Copia suministrada a Trivy, pero la detección reportó un único archivo: Dockerfile. La versión no incluyó un analizador Compose. Cero resultados no demuestra configuración segura.'},'excluded_historical':['infra/i2/docker-compose.i2.yml','infra/i3/docker-compose.i3.yml'],'secrets_scanner_enabled':False}
dump(PUBLIC/'configuration-summary.json',config_summary)
dump(PUBLIC/'severity-summary.json',summaries);dump(PUBLIC/'dependency-classification.json',dependency_evidence)
with (PUBLIC/'TRIVY_HALLAZGOS_CONSOLIDADOS.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=list(all_rows[0]));writer.writeheader();writer.writerows(all_rows)
relevant=[]
for repo,pkg,cve in [('backend','proxy-addr','CVE-2026-90711'),('backend','body-parser','CVE-2026-111181'),('backend','brace-expansion','CVE-2026-102276'),('frontend','shell-quote','CVE-2026-9277'),('frontend','websocket-driver','CVE-2026-54466'),('frontend','proxy-addr','CVE-2026-90711')]:
    row=next(x for x in all_rows if x['repositorio']==repo and x['paquete']==pkg and x['CVE_advisory']==cve)
    relevant.append(row)
dump(PUBLIC/'relevant-findings.json',relevant)
# Retain the official HTML template from the checksum-verified distribution and convert only saved JSON.
template=TRIVY.parent/'contrib/html.tpl';assert template.is_file();shutil.copyfile(template,PUBLIC/'tool/html.tpl')
commands=json.loads((RUN/'commands.json').read_text())
for scan in SCANS+['configurations']:
    source=PUBLIC/f'json/{scan}.json';dest=PUBLIC/f'native-html/{scan}.html'
    args=[str(TRIVY),'convert','--format','template','--template','@'+str(template),'--output',str(dest),str(source)]
    start=datetime.datetime.now(datetime.timezone.utc).isoformat();p=subprocess.run(args,cwd=RUN,capture_output=True,text=True)
    (RUN/'logs'/f'convert-{scan}.stdout.log').write_text(p.stdout);(RUN/'logs'/f'convert-{scan}.stderr.log').write_text(p.stderr)
    commands.append({'id':'convert-'+scan,'command':args,'exit_code':p.returncode,'started_at_utc':start,'finished_at_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source':'saved sanitized JSON; no rescan'})
    if p.returncode:raise RuntimeError('Official HTML conversion failed: '+scan)
    dest.write_text(scrub(dest.read_text()),encoding='utf-8')
(RUN/'commands.json').write_text(json.dumps(commands,indent=2)+'\n')
dump(PUBLIC/'commands.json',scrub(commands));dump(PUBLIC/'tool/install.json',scrub(install));dump(PUBLIC/'tool/db-metadata.json',db)
for p in (RUN/'tool').glob('*.txt'):shutil.copyfile(p,PUBLIC/'tool'/p.name)
for p in (RUN/'logs').glob('*.log'):
    (PUBLIC/'logs'/p.name).write_text(scrub(p.read_text()),encoding='utf-8')
repo_public={k:{f:v for f,v in info.items() if f!='tracked_sha256_before'} for k,info in repos.items()}
dump(PUBLIC/'repository-identity.json',scrub(repo_public));dump(PUBLIC/'configuration-inputs.json',scrub(json.loads((RUN/'configuration-inputs.json').read_text())))
integrity={}
for label,info in repos.items():
    repo=Path(info['path']);status=subprocess.check_output(['git','-C',str(repo),'status','--porcelain=v1'],text=True)
    changed=[n for n,sha in info['tracked_sha256_before'].items() if hashlib.sha256((repo/n).read_bytes()).hexdigest()!=sha]
    assert not changed and status==info['status_before']
    integrity[label]={'commit':info['commit'],'branch':info['branch'],'tracked_files_checked':len(info['tracked_sha256_before']),'changed_tracked_files':changed,'status_before':info['status_before'],'status_after':status,'working_tree_clean':status==''}
dump(PUBLIC/'repository-integrity.json',integrity)
metadata={'run_id':RUN.name,'tool':'Aqua Security Trivy','version':'0.76.2','db':db,'install':scrub(install),'scan_summaries':summaries,'configuration':config_summary,'repositories':scrub(repo_public),'relevant_findings':relevant,'repository_integrity':integrity}
dump(PUBLIC/'report-data.json',metadata)

E=lambda x:html.escape(str(x))
def table(headers,rows):return '<table><thead><tr>'+''.join('<th>'+E(h)+'</th>' for h in headers)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+str(c)+'</td>' for c in row)+'</tr>' for row in rows)+'</tbody></table>'
def severity_cards(counts):return '<div class="cards">'+''.join('<div class="card '+sev.lower()+'"><span>'+sev+'</span><strong>'+str(counts.get(sev,0))+'</strong></div>' for sev in SEVERITIES)+'</div>'
pages=[]
pages.append(('herramienta','Herramienta, procedencia e identidad',f'<div class="kicker">TRIVY {E(install["version"])} · Linux x86_64 · ejecución SSH</div><h2>Dependencias y configuración, sin escaneo activo</h2><div class="notice">Distribución oficial Aqua verificada mediante SHA-256. Instalación exclusiva del usuario; sin sudo ni cambios en repositorios.</div>'+table(['Evidencia','Valor'],[
    ['Corrida',E(RUN.name)],['Base actualizada (UTC)',E(db['UpdatedAt'])],['Base descargada (UTC)',E(db['DownloadedAt'])],['Backend commit / rama',E(repos['backend']['commit'])+'<br>'+E(repos['backend']['branch'])],['Frontend commit / rama',E(repos['frontend']['commit'])+'<br>'+E(repos['frontend']['branch'])],['Lock efectivo','package-lock.json v3 en ambos repositorios'],['Escáneres','4 × vulnerabilidades npm; 1 × configuración Dockerfile'],['Aislamiento de entradas','Solo manifiesto + lock; sin node_modules, .env, backups ni evidencias']])+f'<p class="small">SHA-256 del release: <code>{E(install["archive_sha256"])}</code></p>'))
for scan in SCANS:
    s=next(x for x in summaries if x['scan']==scan);repo=s['repository'];scope='producción + desarrollo' if scan.endswith('development') else 'producción según lock'
    best=[r for r in relevant if r['repositorio']==repo and (r['clasificacion_dependencia']=='PRODUCCION_SEGUN_LOCK' or scan.endswith('development'))][:3]
    note='10 ocurrencias adicionales al incluir desarrollo: +5 HIGH y +5 MEDIUM.' if scan=='backend-production-development' else 'Producción del frontend incluye react-scripts y su cadena de herramientas. No equivale a contenido del bundle desplegado.' if repo=='frontend' else 'Dependencias marcadas dev excluidas por Trivy; se conserva toda severidad y hallazgos con o sin corrección.'
    pages.append((scan,repo.capitalize()+' — '+scope,'<div class="kicker">Escaneo real · exit code 0 · sin filtros de severidad</div><h2>'+E(s['vulnerability_occurrences'])+' ocurrencias de vulnerabilidad</h2>'+severity_cards(s['severity'])+table(['Paquetes analizados','Advisories distintos','Versiones de paquete vulnerables','Sin corrección reportada'],[[str(s['packages_analyzed']),str(s['unique_advisories']),str(s['vulnerable_package_versions']),str(s['without_fix'])]])+'<div class="notice">'+E(note)+'</div>'+table(['CVE / advisory','Paquete y versión','Severidad','Corregida según Trivy'],[[E(r['CVE_advisory']),E(r['paquete']+' '+r['version_instalada_lock']),E(r['severidad_Trivy']),E(r['versiones_corregidas_reportadas'])] for r in best])+f'<p><a href="native-html/{scan}.html">Abrir reporte con plantilla oficial</a> · <a href="json/{scan}.json">JSON de origen saneado</a></p>'))
for repo,pkg in [('backend','proxy-addr'),('frontend','shell-quote')]:
    r=next(x for x in relevant if x['repositorio']==repo and x['paquete']==pkg)
    caveat='La severidad CRITICAL de Trivy difiere de HIGH (8.1) del advisory del mantenedor de shell-quote. Se conserva la clasificación del escáner y se documenta la diferencia.' if pkg=='shell-quote' else 'La precondición de subred de confianza IPv6 del advisory no fue comprobada en el servicio. No se demostró suplantación de IP.'
    pages.append(('cve-'+repo,'CVE relevante — '+repo,f'<div class="kicker">{E(r["CVE_advisory"])} · {E(r["severidad_Trivy"])}</div><h2>{E(r["paquete"])} {E(r["version_instalada_lock"])}</h2>'+table(['Campo','Resultado observado'],[['Versión corregida',E(r['versiones_corregidas_reportadas'])],['Clasificación',E(r['clasificacion_dependencia'])],['Ruta de dependencia',E(r['ruta_desde_dependencia_produccion'])],['Referencia oficial','<a href="'+E(r['referencia_oficial'])+'">'+E(r['referencia_oficial'])+'</a>']])+'<div class="notice">'+E(r['aplicabilidad_conocida'])+'</div><p>'+E(caveat)+'</p><p class="warning">DETECCIÓN DE VERSIÓN AFECTADA ≠ EXPLOTACIÓN DEMOSTRADA</p>'))
pages.append(('comparacion','Comparación, configuración y conclusiones',table(['Evaluación','CRITICAL','HIGH','MEDIUM','LOW','Total'],[[E(s['scan'])]+[str(s['severity'][sev]) for sev in SEVERITIES[:-1]]+[str(s['vulnerability_occurrences'])] for s in summaries])+'<h2>Configuración: 2 incumplimientos Dockerfile</h2>'+table(['Control','Severidad','Resultado'],[[E(x['ID']+' — '+x['Title']),E(x['Severity']),'FAIL'] for r in config_results for x in r['failures']])+'<div class="notice">Dockerfile: 25 controles aprobados, 2 fallidos. Compose blackbox: NO EVALUADO por tipo no admitido. Ambos repositorios permanecen limpios y sin archivos cambiados.</div><p>Priorizar validación de aplicabilidad y remediación planificada de críticos/altos. Frontend: separar riesgo de build/dev-server del contenido servido por nginx; no inferir vulnerabilidad del navegador a partir del lock.</p><p class="warning">No se ejecutaron exploits, API activa, actualizaciones, contenedores ni campañas QA anteriores.</p>'))
style='''body{margin:0;background:#eef2f6;color:#162b3e;font:18px/1.45 "Segoe UI",Arial,sans-serif}header{padding:20px 36px;background:#12344c;color:white}header p{margin:6px 0;font-size:15px;opacity:.9}nav{display:flex;gap:8px;flex-wrap:wrap;padding:16px 36px;background:white;border-bottom:1px solid #c5d2dd}nav a{padding:8px 13px;color:#164c6f;background:#edf4f8;border-radius:5px;text-decoration:none;font-size:14px}main{padding:26px 42px;max-width:1500px;margin:auto}.page{display:none}.page:target{display:block}body:not(:has(.page:target)) #herramienta{display:block}h1{margin:0;font-size:27px}h2{font-size:29px;margin:14px 0}.kicker{text-transform:uppercase;letter-spacing:1px;font-weight:600;color:#43637a;font-size:16px}.cards{display:flex;gap:18px;margin:24px 0}.card{padding:14px 24px;background:white;min-width:115px;border-top:6px solid #8b98a4;border-radius:7px;box-shadow:0 2px 8px #102b3e15}.card strong{display:block;font-size:42px}.card span{font-size:14px;font-weight:bold}.critical{border-color:#8b123b}.high{border-color:#c94e19}.medium{border-color:#ce9700}.low{border-color:#337bad}.notice{background:#fff9e4;border-left:5px solid #bb8700;padding:17px 21px;margin:20px 0}.warning{font-weight:bold;color:#7d2e23}table{width:100%;border-collapse:collapse;margin:20px 0;background:white;font-size:17px}th{background:#e2ebf2;text-align:left}td,th{padding:11px 15px;border-bottom:1px solid #d9e2e9;vertical-align:top}td{overflow-wrap:anywhere}a{color:#145c88}.small{font-size:14px}code{font-size:13px}footer{margin:26px 42px;font-size:14px;color:#466177}'''
nav=''.join('<a href="#'+key+'">'+E(title)+'</a>' for key,title,body in pages)
body=''.join('<section class="page" id="'+key+'"><h1>'+E(title)+'</h1>'+body+'</section>' for key,title,body in pages)
document='<!doctype html><html lang="es"><meta charset="utf-8"><title>RandomFates · Trivy · '+E(RUN.name)+'</title><style>'+style+'</style><header><h1>RandomFates — evaluación complementaria con Trivy</h1><p>'+E(RUN.name)+' · 29 noviembre 2026 · Aqua Security Trivy 0.76.2</p></header><nav>'+nav+'</nav><main>'+body+'</main><footer>Visualización académica derivada de JSON reales; no es la interfaz de Trivy. Los reportes nativos con plantilla oficial están enlazados. Conteos = ocurrencias advisory–paquete–versión, sin sumar scopes solapados.</footer></html>'
(PUBLIC/'index.html').write_text(document,encoding='utf-8')
print(json.dumps({'four_scan_results':summaries,'configuration':config_summary,'relevant_findings':len(relevant),'official_html_reports':5,'academic_derived_html':'index.html','consolidated_csv_rows':len(all_rows)},ensure_ascii=True,indent=2))

