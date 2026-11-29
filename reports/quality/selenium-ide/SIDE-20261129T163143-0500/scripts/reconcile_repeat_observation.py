"""Collect the completion of the already-launched second attempt. Does not run or alter a test."""
import json,datetime
from ide_control import IDE,PRIVATE,PUBLIC,capture
ide=IDE(title='project-editor')
d=json.loads(ide.js('(async()=>{const s=await sideAPI.state.get();return JSON.stringify({status:s.state.status,playback:s.state.playback,activeTest:s.state.activeTestID,project:s.project,events:window.__rfSideNativeEvents});})()'))
t=next(t for t in d['project']['tests'] if t['name'].startswith('SIDE-010'));tid=t['id']
life=[e for e in d['events'] if e['kind']=='onPlayUpdate' and e['args'][0].get('testID')==tid]
starts=[e for e in life if e['args'][0]['state']=='prep'];assert len(starts)==2,'No unrecorded extra repetitions allowed'
begin=starts[-1];finish=next(e for e in life if e['timeUTC']>begin['timeUTC'] and e['args'][0]['state']=='finished')
commands=[d['playback']['commands'][c['id']] for c in t['commands']];assert all(c['state']=='passed' for c in commands)
assert d['playback']['testResults'][tid]['state']=='passed'
old=PRIVATE/'attempt2/SIDE-010.json';assert old.exists();old.rename(PRIVATE/'attempt2/SIDE-010-startup-observation.json')
shot=PUBLIC/'captures/SIDE-010-attempt2.png'
if shot.exists():shot.rename(PRIVATE/'previews/SIDE-010-startup-observation.png')
parse=lambda x:datetime.datetime.fromisoformat(x.replace('Z','+00:00'))
data={'case':'SIDE-010','attempt':'attempt2','test_id':tid,'test_name':t['name'],'startUTC':begin['timeUTC'],'endUTC':finish['timeUTC'],'wall_time_ms':round((parse(finish['timeUTC'])-parse(begin['timeUTC'])).total_seconds()*1000),'native':{'status':d['status'],'result':d['playback']['testResults'][tid],'playback':d['playback'],'activeTest':d['activeTest']},'native_events':[e for e in d['events'] if begin['timeUTC']<=e['timeUTC']<=finish['timeUTC']],'commands':t['commands'],'execution':'Same GUI PLAY invocation, observed to actual native finished event; no extra execution','observation_correction':'Initial observer read retained skipped status before the new run completed. Original observation preserved; new prep/finished lifecycle and all command states establish actual completion. Native retains old abort message in merged result; preserved unchanged.'}
old.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
capture('SIDE-010-attempt2.png',True)
print(json.dumps({'case':'SIDE-010','actual_play_invocations':len(starts),'latest_native_event':'finished','latest_native_state':'passed','commands_passed':len(commands),'assertions_passed':sum(c['command'].startswith('assert') for c in t['commands']),'extra_execution_started':False}))
