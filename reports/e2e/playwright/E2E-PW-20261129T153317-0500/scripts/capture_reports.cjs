const {chromium,expect}=require('@playwright/test');
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.env.RF_PUBLIC_DIR);
(async()=>{
 const server=http.createServer((req,res)=>{
  let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(f!==root&&!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory())f=path.join(f,'index.html');
  if(!fs.existsSync(f)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.png')?'image/png':'application/octet-stream');fs.createReadStream(f).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({channel:'chrome',headless:false});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1050}});
  const shots=[['/index.html','reports-summary.png','18 PASS'],['/reports/attempt1/html/index.html','native-attempt1.png','E2E-001'],['/reports/attempt2/html/index.html','native-attempt2.png','E2E-003']];
  const dir=path.join(root,'report-captures');fs.mkdirSync(dir,{recursive:true});
  for(const [url,file,text]of shots){
   await page.goto(origin+url);await expect(page.getByText(text,{exact:false}).first()).toBeVisible();
   await page.screenshot({path:path.join(dir,file),fullPage:true,animations:'disabled'});
  }
  console.log(JSON.stringify({reportScreenshots:shots.map(x=>x[1]),method:'Real Chrome screenshots of actual sanitized reports'}));
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e.message);process.exitCode=1});
