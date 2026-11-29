"""Fix the QA script only. Keep validation expectations and prior results unchanged."""
import json
from ide_control import IDE,PRIVATE
ide=IDE(title='project-editor')
# Save pre-correction source and native state; no assignment to playback results.
snapshot=ide.js('(async()=>JSON.stringify(await sideAPI.state.get()))()')
(PRIVATE/'before-script-correction.json').write_text(snapshot,encoding='utf-8')
code=r'''(async()=>{
 const s=await sideAPI.state.get();
 if(s.state.status!=='idle') throw new Error('Stop playback before editing');
 const edits=[];
 for(const test of s.project.tests){
  for(const step of test.commands){
   if(step.command==='waitForElementVisible'&&!step.value){
    await sideAPI.tests.updateStep(test.id,step.id,{value:'10000'});
    edits.push({test:test.name.split(' | ')[0],step:step.id,change:'Explicit 10000 ms wait timeout'});
   }
   if(test.name.startsWith('SIDE-010')&&step.command==='type'&&step.target==='css=input[name="password"]'&&step.value===''){
    await sideAPI.tests.updateStep(test.id,step.id,{command:'sendKeys',value:'${KEY_END}'+ '${KEY_BACK_SPACE}'.repeat(7)});
    edits.push({test:'SIDE-010',step:step.id,change:'Use actual Backspace keystrokes to update controlled React field'});
   }
  }
 }
 return JSON.stringify(edits);
})()'''
edits=json.loads(ide.js(code));assert any(x['test']=='SIDE-010' and 'Backspace' in x['change'] for x in edits)
(PRIVATE/'script-corrections.json').write_text(json.dumps(edits,indent=2)+'\n',encoding='utf-8')
assert ide.js('(async()=>await sideAPI.projects.save('+json.dumps(str(PRIVATE/'final-project-native.side'))+'))()')
print(json.dumps({'native_edits':len(edits),'expectations_changed':False,'product_changed':False,'test_to_repeat':'SIDE-010'}))
