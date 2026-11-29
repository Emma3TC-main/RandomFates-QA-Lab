"""Private OTP transport: stdout is captured in memory by the test helper. Never run interactively."""
import json, os, subprocess, sys
from pathlib import Path
run=Path(os.environ['LOCALAPPDATA'])/'RandomFates-QA/playwright-e2e/runs'/os.environ['RF_RUN_ID']
data=json.loads((run/'private/blackbox-bundle.json').read_text(encoding='utf-8'))
action=sys.argv[1]; role=sys.argv[2] if len(sys.argv)>2 else 'USER_A'
assert action in ['offset','read','clear'] and role in ['USER_A','ADMIN']
email=data['credentials']['BLACKBOX_'+role+'_EMAIL']
code="""
from pathlib import Path
import os,stat,re,json
p=Path.home()/'lab/randomfates/infra/blackbox/runtime/api.private.log'
assert stat.S_IMODE(p.stat().st_mode)==0o600
if ACTION=='offset':print(p.stat().st_size)
elif ACTION=='clear':
 with p.open('r+b') as f:f.truncate(0)
 print('cleared')
else:
 with p.open('rb') as f:f.seek(OFFSET);s=f.read().decode('utf-8',errors='replace')
 # Correlate a new mail block with the exact authorized synthetic account.
 matches=[]
 for block in s.split('DEVELOPMENT MAIL LOG'):
  if 'Para:  '+EMAIL not in block:continue
  m=re.search(r'Código:\\s*\\[\\s*(\\d{6})\\s*\\]',block)
  if m:matches.append(m.group(1))
 print(matches[-1] if matches else '')
""".replace('ACTION',repr(action)).replace('EMAIL',repr(email)).replace('OFFSET',str(int(sys.argv[3]) if len(sys.argv)>3 else 0))
p=subprocess.run(['ssh.exe','-o','BatchMode=yes','-o','ConnectTimeout=8','neon','python3 -'],input=code.encode('utf-8'),stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=15)
if p.returncode:raise RuntimeError('Private OTP transport failed; details withheld')
sys.stdout.buffer.write(p.stdout)
