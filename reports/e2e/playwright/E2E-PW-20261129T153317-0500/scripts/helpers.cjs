const { test: base, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const QA = path.resolve(__dirname, '..');
const RUN = path.join(QA,'runs',process.env.RF_RUN_ID);
const attempt=process.env.RF_ATTEMPT||'attempt1';
const bundle=JSON.parse(fs.readFileSync(path.join(RUN,'private','blackbox-bundle.json'),'utf8'));
const creds=bundle.credentials, manifest=bundle.manifest;
const API='http://127.0.0.1:13001';
const safeDir=path.join(RUN,'safe',attempt);
fs.mkdirSync(safeDir,{recursive:true});
function redact(value) {
 let s=String(value);
 const strings=Object.values(creds).concat(Object.values(manifest.accounts).flatMap(a=>[a.email,a.id]));
 for (const v of strings.filter(Boolean)) s=s.split(v).join('[REDACTED]');
 return s.replace(/[A-Z0-9._%+*-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'[EMAIL]')
   .replace(/\b[0-9a-f]{8}-[0-9a-f-]{27,}\b/gi,'[ID]')
   .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,'[JWT]')
   .replace(/([?&](?:token|otp|code|challengeToken|verificationHash)=)[^&\s]*/gi,'$1[REDACTED]');
}
function privateOtp(action,role='USER_A',offset=0) {
 const p=spawnSync('python',[path.join(QA,'otp_private.py'),action,role,String(offset)],{encoding:'utf8',windowsHide:true,timeout:20000});
 if(p.status!==0) throw new Error('Private OTP transport unavailable (no private output published)');
 return p.stdout.trim();
}
const test=base.extend({
 storageState:async({},use,info)=>{
   const id=info.title.match(/E2E-\d+/)[0];
   const userCases=['E2E-008','E2E-010','E2E-011','E2E-012','E2E-014','E2E-017','E2E-018'];
   const role=userCases.includes(id)?'USER_A':id==='E2E-016'?'ADMIN':null;
   const f=role&&path.join(RUN,'private','session-'+role+'.json');
   await use(f&&fs.existsSync(f)?f:undefined);
 },
 audit:[async({page,context},use,info)=>{
   const audit={id:info.title.match(/E2E-\d+/)[0],network:[],console:[],pageErrors:[],failedResources:[],blockedWrites:[],figures:[],checks:[]};
   // Safety abort only; no response is mocked or synthesized.
   await context.route('**/*',async route=>{
     const req=route.request(),u=new URL(req.url()),method=req.method();
     const localApi=u.pathname.startsWith('/v1/')&&['127.0.0.1','localhost'].includes(u.hostname);
     if(localApi && u.origin!==API) {audit.blockedWrites.push({reason:'Wrong API environment',path:redact(u.pathname)});return route.abort('blockedbyclient');}
     const allowedWrite=u.origin===API&&/^\/v1\/auth\/(login|otp\/verify|logout|refresh)$/.test(u.pathname);
     if(!['GET','HEAD','OPTIONS'].includes(method)&&!allowedWrite) {
       audit.blockedWrites.push({reason:'Write outside authorized authentication',method,path:redact(u.pathname)});return route.abort('blockedbyclient');
     }
     return route.continue();
   });
   page.on('response',r=>{const u=new URL(r.url());if(u.pathname.startsWith('/v1/'))audit.network.push({method:r.request().method(),origin:u.origin,path:redact(u.pathname),status:r.status(),time:new Date().toISOString()});});
   page.on('console',m=>{if(['error','warning'].includes(m.type()))audit.console.push({type:m.type(),text:redact(m.text())});});
   page.on('pageerror',e=>audit.pageErrors.push(redact(e.message)));
   page.on('requestfailed',r=>{const u=new URL(r.url());audit.failedResources.push({origin:u.origin,path:redact(u.pathname),error:redact(r.failure()?.errorText)});});
   await use(audit);
   if(info.status!==info.expectedStatus && !page.isClosed()) {
     try {await shot(page,audit,'failure','El resultado esperado del escenario debe cumplirse','Fallo real; consultar assertion y diagnóstico');}catch{}
   }
   if(audit.blockedWrites.length) expect(audit.blockedWrites,'Safety gate encountered an unapproved request').toEqual([]);
   fs.writeFileSync(path.join(safeDir,audit.id+'.json'),JSON.stringify({...audit,status:info.status,durationMs:info.duration},null,2));
 },{auto:true}],
});
async function check(audit,label,fn){await test.step(label,fn);audit.checks.push({assertion:label,result:'PASS'});}
async function shot(page,audit,label,expected,observed){
 const name=`${audit.id}-${label}.png`;
 const masks=[page.locator('input,textarea'),page.getByText(/[\w.*-]+@[\w.-]+/),page.locator('tbody')];
 for(const a of Object.values(manifest.accounts)) {
   if(a.email)masks.push(page.getByText(a.email.split('@')[0],{exact:false}));
   if(a.id)masks.push(page.getByText(a.id.slice(0,8),{exact:false}));
 }
 await page.screenshot({path:path.join(safeDir,name),fullPage:true,animations:'disabled',mask:masks,maskColor:'#64748b'});
 audit.figures.push({case:audit.id,action:label,expected,observed,file:name});
}
function response(page,endpoint,method='GET'){return page.waitForResponse(r=>r.url().startsWith(API+'/v1'+endpoint)&&r.request().method()===method,{timeout:15000});}
async function gotoData(page,url,endpoint){const promise=response(page,endpoint);await page.goto(url);return promise;}
async function beginLogin(page,audit,role='USER_A'){
 const admin=role==='ADMIN';
 await page.goto(admin?'/ops-console/login':'/login');
 const offset=Number(privateOtp('offset',role));
 await page.locator('input[type="email"]').fill(creds['BLACKBOX_'+role+'_EMAIL']);
 await page.locator('input[type="password"]').fill(creds['BLACKBOX_'+role+'_PASSWORD']);
 const rp=response(page,'/auth/login','POST');
 await page.getByRole('button',{name:admin?'Iniciar Sesión Maestra':'Ingresar de forma segura',exact:true}).click();
 const r=await rp;
 await check(audit,'POST /auth/login devuelve 200 y desafío OTP, sin sesión final',async()=>{
   expect(r.status()).toBe(200);const b=await r.json();expect(b.success).toBe(true);expect(b.data.requiresOtp).toBe(true);
   expect(await page.evaluate(()=>Boolean(localStorage.getItem('rf_accessToken')))).toBe(false);
 });
 await expect(page).toHaveURL(admin?/\/ops-console\/otp$/:/\/auth\/otp$/);
 await expect(page.getByRole('heading',{name:admin?'Verificación administrativa':'Verificar código OTP',exact:true})).toBeVisible();
 return {offset,role};
}
async function completeLogin(page,audit,start){
 let otp='';
 await expect.poll(()=>{otp=privateOtp('read',start.role,start.offset);return /^\d{6}$/.test(otp);},{timeout:15000,intervals:[250,500,1000]}).toBe(true);
 // Lab procedure: remove private OTP from log before any published evidence.
 privateOtp('clear',start.role);
 await page.locator('input[inputmode="numeric"]').fill(otp);otp='';
 const rp=response(page,'/auth/otp/verify','POST');
 await page.getByRole('button',{name:'Verificar código',exact:true}).click();
 const r=await rp;
 await check(audit,'OTP real devuelve 200 y sesión del rol requerido',async()=>{
   expect(r.status()).toBe(200);const b=await r.json();expect(b.success).toBe(true);
   await expect.poll(()=>page.evaluate(()=>{const u=JSON.parse(localStorage.getItem('authUser')||'null');return {token:!!localStorage.getItem('rf_accessToken'),role:u?.role};})).toEqual({token:true,role:start.role==='ADMIN'?'ADMIN':'USER'});
 });
 await expect(page).toHaveURL(start.role==='ADMIN'?/\/ops-console\/dashboard$/:/\/dashboard$/);
 privateOtp('clear',start.role);
 const state=path.join(RUN,'private','session-'+start.role+'.json');
 if(!fs.existsSync(state)) await page.context().storageState({path:state});
}
async function login(page,audit,role='USER_A'){
 const reused=['E2E-008','E2E-010','E2E-011','E2E-012','E2E-014','E2E-016','E2E-017','E2E-018'].includes(audit.id);
 if(reused){
   const f=path.join(RUN,'private','session-'+role+'.json');
   test.skip(!fs.existsSync(f),'BLOCKED: sesión UI legítima del escenario de autenticación no disponible');
   await page.goto(role==='ADMIN'?'/ops-console/dashboard':'/dashboard');
   await check(audit,'Contexto aislado reutiliza sesión obtenida por login y OTP reales',async()=>{
     await expect(page).toHaveURL(role==='ADMIN'?/\/ops-console\/dashboard$/:/\/dashboard$/);
     expect(await page.evaluate(()=>{const u=JSON.parse(localStorage.getItem('authUser')||'null');return u?.role;})).toBe(role==='ADMIN'?'ADMIN':'USER');
   });return;
 }
 await completeLogin(page,audit,await beginLogin(page,audit,role));
}
async function account(page,audit){
 const r=await gotoData(page,'/account','/auth/me');
 await check(audit,'La cuenta consulta /auth/me real con HTTP 200',async()=>{expect(r.status()).toBe(200);expect((await r.json()).success).toBe(true);});
 await expect(page.getByRole('heading',{name:'Perfil, suscripción y pagos',exact:true})).toBeVisible();
 return (await r.json()).data;
}
module.exports={test,expect,check,shot,response,gotoData,beginLogin,completeLogin,login,account,privateOtp,manifest,API};
