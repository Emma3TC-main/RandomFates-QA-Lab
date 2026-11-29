"""Finalize only this completed run; no browser audits or application requests."""
from pathlib import Path
import csv, datetime, hashlib, json, os, re, subprocess, sys, zipfile

RUN = 'WEBQ-20261129T171731-0500'
PUBLIC = Path(__file__).resolve().parents[1]
PRIVATE = Path(os.environ['LOCALAPPDATA']) / 'RandomFates-QA/web-quality/runs' / RUN
REMOTE = 'lab/randomfates/reports/quality/web-quality/' + RUN

def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def write_json(p, obj):
    assert not p.exists(), str(p)
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

def ssh(code):
    result = subprocess.run(['ssh.exe', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=8', 'neon', 'python3 -'], input=code.encode(), capture_output=True, timeout=60)
    if result.returncode:
        raise RuntimeError('Archive verification failed: ' + result.stderr.decode(errors='replace')[-1200:])
    return json.loads(result.stdout)

def manifest():
    paths = sorted(p for p in PUBLIC.rglob('*') if p.is_file() and p.name != 'SHA256SUMS.txt')
    (PUBLIC / 'manifests/SHA256SUMS.txt').write_text(''.join(sha(p) + '  ' + p.relative_to(PUBLIC).as_posix() + '\n' for p in paths), encoding='utf-8')
    return paths

if sys.argv[1] == 'prepare':
    observations = {
        '01': 'Identificación del panel Lighthouse real; pestaña inicial about:blank.',
        '02': 'Panel Lighthouse en la página de inicio Blackbox.',
        '03': 'Reporte nativo home-desktop-r3, Performance 99; representante de mediana.',
        '04': 'Reporte nativo home-mobile-r1, Performance 48; representante de mediana.',
        '05': 'Diagnóstico nativo de JavaScript no utilizado, con ahorro estimado.',
        '06': 'Etiquetas visibles del registro; asociación programática documentada aparte, A11Y-04.',
        '07': 'Foco tras ocho Tab; muestra limitada, sin acreditar todo el orden de navegación.',
        '08': 'Validación visual de registro vacío; asociaciones ARIA revisadas por separado, A11Y-05.',
        '09': 'Menú abierto por teclado; nombre y estado ARIA insuficientes, A11Y-01.',
        '10': 'Contacto a 320 CSS px; medidas sin overflow global en esa muestra.',
        '11': 'Popup real de Chrome confirma 200 %; revisión acotada de Registro.',
        '12': 'Control Soporte del pie: observación inmediata; ventana adicional de 3086 ms en JSON, UX-01.',
        '13': 'Formulario Contacto e información de ayuda, sin enviar datos.',
        '14': 'Metadatos de reglas axe en console nativa; no es un resultado adicional.',
        '15': 'Tooltip AX del menú con nombre vacío; sidebar permanece seleccionado en body, A11Y-01.',
        '16': 'Control Contacto estable; contraste de texto 1.8:1 según axe, A11Y-02.',
        '17': 'Console real con tabla derivada de seis JSON finales; clasificaciones separadas.'
    }
    rows = []
    for line in (PRIVATE / 'capture-records.jsonl').read_text(encoding='utf-8').splitlines():
        row = json.loads(line)
        if not row['file'].startswith('captures/'):
            continue
        p = PUBLIC / row['file']; assert p.is_file()
        number = p.name[:2]
        row.update(id='FIG-' + number, observed_result=observations[number], sha256=sha(p))
        if number == '06':
            row['relation'] = 'A11Y-04: visible labels and placeholder accessible names; no axe label violation claimed'
        rows.append(row)
    rows.sort(key=lambda r:r['id'])
    assert len(rows) == 17 and len({r['file'] for r in rows}) == 17
    if (PUBLIC / 'captures/index.json').exists():
        assert json.loads((PUBLIC / 'captures/index.json').read_text(encoding='utf-8')) == rows
        assert (PUBLIC / 'captures/index.csv').is_file() and (PUBLIC / 'captures/INDICE.md').is_file()
    else:
        write_json(PUBLIC / 'captures/index.json', rows)
        with (PUBLIC / 'captures/index.csv').open('x', encoding='utf-8-sig', newline='') as f:
            w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
        with (PUBLIC / 'captures/INDICE.md').open('x', encoding='utf-8') as f:
            f.write('# Índice de capturas reales\n\nTodas proceden de píxeles de la ventana Chrome identificada en el CSV/JSON. Los hashes corresponden a los PNG originales. No se reconstruyó ninguna interfaz.\n\n| Figura | Evidencia | Resultado y alcance |\n|---|---|---|\n')
            for r in rows:
                f.write(f"| {r['id']} | [{Path(r['file']).name}]({Path(r['file']).name}) | {r['observed_result']} |\n")
    raw_log = (PRIVATE / 'lighthouse-console.txt').read_bytes()
    log = raw_log.decode('utf-16' if raw_log.startswith(b'\xff\xfe') else 'utf-8-sig')
    assert 'LIGHTHOUSE_BATCH_FINISHED 18' in log
    (PUBLIC / 'lighthouse/console.log').write_text(log, encoding='utf-8')
    native = sorted((PUBLIC / 'lighthouse').glob('*/report.json'))
    assert len(native) == len(list((PUBLIC / 'lighthouse').glob('*/report.html'))) == 18
    for p in native:
        r = json.loads(p.read_text(encoding='utf-8')); assert not r.get('runtimeError') and r['lighthouseVersion'] == '13.6.0'
    originals = sorted((PUBLIC / 'accessibility').glob('axe-*.json'))
    originals = [p for p in originals if isinstance(json.loads(p.read_text(encoding='utf-8')),dict) and 'testEngine' in json.loads(p.read_text(encoding='utf-8'))]
    assert len(originals) == 10
    for p in originals:
        r = json.loads(p.read_text(encoding='utf-8')); assert all(k in r for k in ['violations','passes','incomplete','inapplicable'])
    baseline = json.loads((PUBLIC / 'manifests/local-before.json').read_text(encoding='utf-8'))
    root = Path.cwd()
    assert all((root / n).is_file() and sha(root / n) == h for n,h in baseline.items())
    suspicious = []
    patterns = [
        re.compile(r'\beyJ[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\b'),
        re.compile(r'(?i)\bBearer\s+[A-Za-z0-9._~-]{20,}'),
        re.compile(r'(?i)postgres(?:ql)?://[^\s/]+:[^\s@]+@'),
        re.compile(r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----')
    ]
    files = [p for p in PUBLIC.rglob('*') if p.is_file()]
    for p in files:
        if p.suffix.lower() in ['.json','.html','.md','.csv','.txt','.log','.mjs','.py']:
            text = p.read_text(encoding='utf-8-sig', errors='replace')
            if any(pattern.search(text) for pattern in patterns):
                suspicious.append(p.relative_to(PUBLIC).as_posix())
    assert not suspicious, 'Potential credentials in public files; filenames only: ' + str(suspicious)
    write_json(PUBLIC / 'manifests/privacy-verification.json', {
        'runId':RUN, 'utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'text_files_checked':sum(p.suffix.lower() != '.png' for p in files),
        'credential_pattern_matches':[], 'native_lighthouse_json_validated':18,
        'native_lighthouse_html_preserved':18,'native_axe_json_validated':10,
        'public_png_indexed':17,'credentials_used_in_this_evaluation':False,
        'private_profiles_and_error_logs_excluded':True,
        'scope':'Targeted JWT, bearer, credential-bearing database URL and private-key patterns; real browser screenshots reviewed. Public contact details and static template text are not authentication secrets.',
        'local_original_files_rechecked':len(baseline),'local_original_files_changed':0
    })
    paths = manifest()
    print(json.dumps({'prepared_files_including_manifest':len(paths)+1,'public_png':17,'lighthouse_json':18,'lighthouse_html':18,'axe_original_json':10,'local_original_files_unchanged':len(baseline)}))

elif sys.argv[1] == 'transfer':
    assert (PUBLIC / 'manifests/privacy-verification.json').exists()
    assert not (PUBLIC / 'manifests/transfer-verification.json').exists()
    paths = manifest()
    all_files = sorted(p for p in PUBLIC.rglob('*') if p.is_file())
    archive = PRIVATE / (RUN + '-public.zip'); assert not archive.exists()
    with zipfile.ZipFile(archive,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for p in all_files:z.write(p,p.relative_to(PUBLIC).as_posix())
    remote_zip = REMOTE + '/.incoming-public.zip'
    subprocess.run(['scp.exe','-q',str(archive),'neon:' + remote_zip],check=True,timeout=180)
    code = '''
from pathlib import Path
import json,hashlib,zipfile,os
root=Path.home()/REMOTE
assert root.is_dir()
incoming=root/'.incoming-public.zip'
assert hashlib.sha256(incoming.read_bytes()).hexdigest()==ZIP_SHA
with zipfile.ZipFile(incoming) as z:
 for name in z.namelist():
  p=root/name
  assert p.resolve().is_relative_to(root.resolve()) and not name.startswith('/')
  assert not p.exists(), 'Existing result must not be overwritten: '+name
 for name in z.namelist():
  p=root/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(z.read(name))
incoming.unlink()
for line in (root/'manifests/SHA256SUMS.txt').read_text().splitlines():
 h,n=line.split('  ',1);assert hashlib.sha256((root/n).read_bytes()).hexdigest()==h,n
print(json.dumps({'payload_files_verified':COUNT,'archive_sha256':ZIP_SHA,'remote_root':str(root),'remote_preserved_scope_baselines':['scope-before.json','scope-after.json'],'payload_hashes_match':True}))
'''.replace('REMOTE',repr(REMOTE)).replace('ZIP_SHA',repr(sha(archive))).replace('COUNT',str(len(all_files)))
    receipt = ssh(code)
    receipt.update(runId=RUN,utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),transport='SSH/SCP public ZIP; removed after extraction',private_files_transferred=False,expected_final_public_files=len(all_files)+1,final_manifest='SHA256SUMS.txt contains this receipt; receipt and final manifest receive a separate final remote hash check')
    write_json(PUBLIC / 'manifests/transfer-verification.json',receipt)
    manifest()
    for name in ['transfer-verification.json','SHA256SUMS.txt']:
        subprocess.run(['scp.exe','-q',str(PUBLIC/'manifests'/name),'neon:'+REMOTE+'/manifests/.'+name+'.incoming'],check=True,timeout=30)
    final_code = '''
from pathlib import Path
import hashlib,json
root=Path.home()/REMOTE
for n in ['transfer-verification.json','SHA256SUMS.txt']:
 source=root/'manifests'/('.'+n+'.incoming');dest=root/'manifests'/n
 assert source.is_file()
 if n=='transfer-verification.json':assert not dest.exists()
 source.replace(dest)
manifest=root/'manifests/SHA256SUMS.txt'
assert hashlib.sha256(manifest.read_bytes()).hexdigest()==MANIFEST_SHA
records=manifest.read_text().splitlines()
for line in records:
 h,n=line.split('  ',1);assert hashlib.sha256((root/n).read_bytes()).hexdigest()==h,n
paths=[p for p in root.rglob('*') if p.is_file()]
payload=[p for p in paths if p.relative_to(root).as_posix() not in ['scope-before.json','scope-after.json']]
assert len(payload)==EXPECTED
stats={'runId':RUN,'final_public_files':len(payload),'remote_total_files':len(paths),'sha256_matched_files':len(records),'manifest_sha256':MANIFEST_SHA,'png':len(list((root/'captures').glob('*.png'))),'lighthouse_json':len(list((root/'lighthouse').glob('*/report.json'))),'lighthouse_html':len(list((root/'lighthouse').glob('*/report.html'))),'markdown_reports':len(list((root/'reports').glob('*.md'))),'csv':len(list(root.rglob('*.csv'))),'verification':'PASS'}
assert stats['png']==17 and stats['lighthouse_json']==18 and stats['lighthouse_html']==18 and stats['markdown_reports']==4
print(json.dumps(stats))
'''.replace('REMOTE',repr(REMOTE)).replace('MANIFEST_SHA',repr(sha(PUBLIC/'manifests/SHA256SUMS.txt'))).replace('EXPECTED',str(len(all_files)+1)).replace('RUN',repr(RUN))
    result = ssh(final_code)
    (PRIVATE/'final-transfer-check.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(result))
else:
    raise SystemExit('Expected prepare or transfer; neither runs any application test.')
