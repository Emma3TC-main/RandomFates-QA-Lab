import fs from 'node:fs';
import path from 'node:path';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
const PUBLIC=process.env.RF_WEB_PUBLIC;
const PRIVATE=process.env.RF_WEB_PRIVATE;
if(!PUBLIC||!PRIVATE)throw new Error('Explicit output paths required');
const pages=[{id:'home',path:'/',seo:true,reason:'Página pública extensa, recursos e interacción'},{id:'register',path:'/register',seo:false,reason:'Formulario de registro anónimo, SEO fuera del objetivo'},{id:'contact',path:'/contact',seo:true,reason:'Página informativa pública con formulario y ayuda'}];
fs.writeFileSync(path.join(PUBLIC,'pages.json'),JSON.stringify(pages.map(p=>({...p,url:'http://127.0.0.1:5173'+p.path,authentication:'none',devices:['desktop','mobile'],audits:['performance','accessibility','best-practices',...(p.seo?['seo']:[])]})),null,2));
const processRuns=[];
for(const page of pages)for(const device of ['desktop','mobile'])for(let i=1;i<=3;i++){
 const id=`${page.id}-${device}-r${i}`;const folder=path.join(PUBLIC,'lighthouse',id);
 if(fs.existsSync(folder))throw new Error('Never overwrite a prior measurement '+id);
 fs.mkdirSync(folder,{recursive:true});let chrome;
 const record={id,page:page.id,device,repetition:i,startUTC:new Date().toISOString(),status:'STARTED',node:process.version};
 const flags={output:['json','html'],logLevel:'error',port:0,onlyCategories:['performance','accessibility','best-practices',...(page.seo?['seo']:[])],throttlingMethod:'simulate',locale:'es',maxWaitForLoad:45000,disableStorageReset:false, ...(device==='desktop'?{formFactor:'desktop',screenEmulation:{mobile:false,width:1350,height:940,deviceScaleFactor:1,disabled:false},emulatedUserAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',throttling:{rttMs:40,throughputKbps:10240,requestLatencyMs:0,downloadThroughputKbps:0,uploadThroughputKbps:0,cpuSlowdownMultiplier:1}}:{})};
 try{
  chrome=await chromeLauncher.launch({chromePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',chromeFlags:['--headless=new','--disable-extensions','--disable-sync','--disable-background-networking','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'],logLevel:'error'});
  flags.port=chrome.port;const result=await lighthouse('http://127.0.0.1:5173'+page.path,flags);
  if(!result)throw new Error('No Lighthouse result');
  fs.writeFileSync(path.join(folder,'report.json'),result.report[0]);fs.writeFileSync(path.join(folder,'report.html'),result.report[1]);
  record.status=result.lhr.runtimeError?'AUDIT_ERROR':'COMPLETED';record.runtimeError=result.lhr.runtimeError||null;record.lighthouseVersion=result.lhr.lighthouseVersion;
  record.scores=Object.fromEntries(Object.entries(result.lhr.categories).map(([k,c])=>[k,c.score]));record.configSettings=result.lhr.configSettings;record.runWarnings=result.lhr.runWarnings;record.browserUserAgent=result.lhr.environment.hostUserAgent;
 }catch(e){record.status='TOOL_ERROR';record.error={name:e.name,message:e.message};fs.writeFileSync(path.join(folder,'tool-error.json'),JSON.stringify(record.error,null,2));}
 finally{if(chrome){try{await chrome.kill();}catch(e){record.cleanupError={name:e.name,message:'Temporary Chrome cleanup issue; report retained'};}}}
 record.endUTC=new Date().toISOString();fs.writeFileSync(path.join(folder,'execution.json'),JSON.stringify(record,null,2));processRuns.push(record);
 fs.writeFileSync(path.join(PUBLIC,'lighthouse','execution-index.json'),JSON.stringify(processRuns,null,2));
 console.log(JSON.stringify({id,status:record.status,scores:record.scores,error:record.error?.name}),{flush:true});
}
console.log('LIGHTHOUSE_BATCH_FINISHED '+processRuns.length);
process.exitCode=processRuns.some(r=>r.status!=='COMPLETED')?1:0;
