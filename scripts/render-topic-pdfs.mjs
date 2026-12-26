import {chromium} from 'playwright';
import {readFileSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,extname,dirname} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=resolve('dist'),data=JSON.parse(readFileSync(root+'/data.json','utf8'));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer((req,res)=>{try{const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));const file=path===root?root+'/index.html':path;if(!file.startsWith(root+'/'))throw Error('invalid path');res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(readFileSync(file));}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage();
 for(const [kind,items] of [['engineering-studies/openworker',data.openworkerCourse.lessons],['engineering-studies/data-runtime',data.dataRuntimeStudies||[]],['engineering-studies/auto-ontology',[data.autoOntologyStudy,data.autoOntologyExtra]],['engineering-studies/pi-roam',data.piRoamStudy?[data.piRoamStudy]:[]],['inquiry',data.inquiries||[]],['practice',data.practices||[]],['chapter',data.chapters.filter(c=>c.lesson?.trim())]])for(const item of items){
  await page.goto('http://127.0.0.1:'+server.address().port+'/#'+kind+'/'+item.id);
  await page.waitForFunction(({title,kind})=>document.querySelector(kind==='engineering-studies/openworker'?'#app .study-lesson h2':'#app .hero h1')?.textContent?.includes(title)&&!!document.querySelector('#app .panel .md'),{title:item.id==='between-rows'?item.body.split(/^## /m)[1].split('\n')[0]:item.title,kind});
  const download=page.locator('a[download]').filter({hasText:'下载为 PDF'});assert.equal(await download.count(),1,'missing PDF button '+item.id);assert.equal(await download.getAttribute('download'),item.title+'.pdf');await page.evaluate(()=>window.prepareTopicPdf());
  const path=root+'/pdf/'+item.path+'.pdf';mkdirSync(dirname(path),{recursive:true});
  await page.pdf({path,preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});
  const out=spawnSync('pdftotext',[path,'-'],{encoding:'utf8'});assert.equal(out.status,0,out.stderr);assert.ok(out.stdout.trim().length>100,'empty PDF '+item.id);assert.ok(!/(?:github\.io(?![a-z0-9.-])|127\.0\.0\.1|localhost:\d+)/i.test(out.stdout),'Pages hostname leaked into PDF '+item.id);
  if(item.id==='between-rows')for(const chapter of item.body.split(/^## /m).slice(1))assert.ok(out.stdout.replace(/\s/g,'').includes(chapter.split('　')[0]),'missing chapter in combined PDF');
  const urls=spawnSync('pdfinfo',['-url',path],{encoding:'utf8'});assert.equal(urls.status,0,urls.stderr);assert.ok(!/(?:github\.io(?![a-z0-9.-])|127\.0\.0\.1|localhost(?=[:/]))/i.test(urls.stdout),'internal URL annotation leaked '+item.id);
  const external=item.id==='009-agent-state-engineering'?'https://www.w3.org/TR/scxml/':item.id==='001-agent-state-practice'?'https://github.com/fangfengxiang/agent-inner-cultivation/':null;
  if(external)assert.ok(urls.stdout.includes(external),'expected external annotation missing '+item.id);
  console.log('Verified PDF '+item.path);
  await page.goto('about:blank');
 }
}finally{await browser?.close();server.close()}
