import {chromium} from 'playwright';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('dist'),data=JSON.parse(readFileSync(root+'/data.json','utf8'));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer((req,res)=>{try{const p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));const file=p===root?root+'/index.html':p;if(!file.startsWith(root+'/'))throw Error('invalid path');res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(readFileSync(file));}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({headless:true});
 const base='http://127.0.0.1:'+server.address().port+'/';
 for(const width of [390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base);await page.locator('.home-volume').first().waitFor();
  assert.equal(await page.locator('.home-volume').count(),3);
  assert.equal(await page.locator('.home-title-row h1').innerText(),'Agent 内功心法');
  assert.equal(await page.locator('header .brand .brand-seal').count(),1);
  assert.deepEqual(await page.locator('header .brand-seal span').allTextContents(),['内','功']);
  assert.ok(await page.locator('header .brand-seal').isVisible(),'seal missing '+width);
  assert.equal(await page.locator('.home-hero .brand-seal, .home-hero .home-seal').count(),0);
  const titleFits=await page.evaluate(()=>{const h=document.querySelector('header .brand'),s=h.querySelector('.brand-seal'),t=h.querySelector('.brand-name'),a=h.getBoundingClientRect(),b=s.getBoundingClientRect(),c=t.getBoundingClientRect();return b.right<=a.right+3&&c.left>=a.left-2&&c.right<b.left&&b.right<=innerWidth&&b.left-c.right<16});
  assert.ok(titleFits,'masthead text and seal must fit without overlap '+width);
  assert.equal(await page.locator('.home-space').count(),2);
  assert.deepEqual(await page.locator('.home-space h2').allTextContents(),['观澜阁','造物轩']);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home overflow '+width);
  const theme=await page.evaluate(()=>({paper:getComputedStyle(document.documentElement).getPropertyValue('--paper').trim(),scene:getComputedStyle(document.querySelector('.home-hero'),'::before').backgroundImage,volume:getComputedStyle(document.querySelector('.home-volume'),'::before').backgroundImage}));
  if(width<=760){assert.equal(theme.paper,'#f1eee4');assert.ok(theme.scene.includes('400%20230'),'mobile-specific landscape missing');assert.ok(theme.volume.includes('data:image/svg+xml'),'mobile volume artwork missing');}
  else{assert.equal(theme.paper,'#f8f6f0');assert.ok(!theme.scene.includes('400%20230'),'desktop landscape unexpectedly changed');}
  for(let i=0;i<3;i++){const a=page.locator('.home-volume').nth(i);assert.equal(await a.getAttribute('href'),'#home/round-'+(i+1));}
  await page.locator('.home-volume').first().click();await page.locator('#app .round-switch').waitFor();assert.ok(await page.locator('#app .grid .card').count());
  await page.locator('.brand').click();await page.locator('.home-space').first().waitFor();
  await page.locator('.home-space.guanlan').click();await page.locator('.study-cover').first().waitFor();assert.ok(await page.locator('#app').innerText().then(t=>t.includes('OpenWorker Harness')));
  await page.goto(base+'#engineering-studies/data-runtime/01');await page.locator('.study-lesson .md').waitFor();assert.ok((await page.locator('#app').innerText()).includes('MetricFlow'));assert.equal(await page.locator('a[download]').count(),1);assert.equal(await page.locator('.lesson-diagram').count(),5);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'data runtime study overflow '+width);
  await page.goto(base+'#engineering-studies/data-runtime/02');await page.locator('.study-lesson .md').waitFor();assert.ok((await page.locator('#app').innerText()).includes('Query Orchestrator'));assert.equal(await page.locator('a[download]').count(),1);assert.equal(await page.locator('.lesson-diagram').count(),6);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'data runtime study overflow '+width);
  assert.equal(data.dataRuntimeStudies.length,10);
  for(const m of data.dataRuntimeStudies.slice(2)){
    await page.goto(base+'#engineering-studies/data-runtime/'+m.id);
    await page.waitForFunction(title=>document.querySelector('#app .hero h1')?.textContent.includes(title),m.title);
    const images=page.locator('.study-lesson .lesson-diagram');
    assert.equal(await images.count(),m.lessonDiagrams.length);
    await images.evaluateAll(imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode()})));
    assert.equal(await page.locator('a[download]').count(),1);
    assert.ok(await page.locator('.study-prose pre code').count()>=1);
    assert.ok((await page.locator('.study-prose').innerText()).includes('费曼研读题'));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'runtime '+m.id+' overflow '+width);
  }
  await page.goto(base+'#engineering-studies/auto-ontology/01');
  await page.locator('#ao-count').waitFor();
  assert.equal(await page.locator('.lesson-diagram').count(),8);
  assert.equal(await page.locator('a[download]').count(),1);
  assert.equal(await page.locator('#app details.panel button').count(),13);
  assert.match(await page.locator('#ao-result').innerText(),/7\.7273%/);
  await page.locator('#ao-count').evaluate(e=>{e.value='1';e.dispatchEvent(new Event('input'))});
  assert.match(await page.locator('#ao-result').innerText(),/6\.5000%/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Auto Ontology overflow '+width);
  await page.goto(base+'#engineering-studies/auto-ontology/between-rows');
  for(const [i,id] of ['ao-goal','ao-pair','ao-layout','ao-period','ao-target','ao-date'].entries()){
   const lab=page.locator('#'+id);await lab.waitFor();
   assert.equal(await page.locator('.lesson-diagram').count(),2);
   await lab.locator('button').last().click();
   const result=await lab.locator('p').innerText();
   assert.ok(result.length>8);
   if(i===1)assert.match(result,/45 ÷ 900 = 5%/);
   if(i===2)assert.match(result,/M02.*65 ÷ 1000 = 6.5%/);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'between rows overflow '+width+' chapter '+i);
   if(i<5)await page.locator('.study-lesson a').filter({hasText:'下一章'}).click();
  }
  await page.goto(base+'#engineering-studies/pi-roam/01');await page.locator('.study-lesson .md').waitFor();assert.ok((await page.locator('#app').innerText()).includes('Pi Durable'));assert.equal(await page.locator('a[download]').count(),1);assert.equal(await page.locator('.lesson-diagram').count(),7);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Roam study overflow '+width);for(const path of ['lesson.md','sources.md','verification.md','metadata.json','labs/verify-mechanisms.mjs'])assert.ok((await page.request.get(base+'engineering-studies/pi-roam/'+path)).ok(),'missing Roam asset '+path);
  await page.goto(base+'#engineering-studies/openworker');await page.locator('.study-workspace').waitFor();
  for(const path of ["engineering-studies/methodology.md","engineering-studies/openworker/course-design.md","engineering-studies/openworker/sources.md","engineering-studies/openworker/transcript-research.md"]){const response=await page.request.get(base+path);assert.ok(response.ok(),'missing study archive '+path);assert.ok((await response.text()).startsWith('# '),'invalid markdown '+path);assert.equal(await page.locator('a[href="./'+path+'"]').count(),1);}

  const studyTitles=['用 Harness 封装 LLM 构建 Agent','为什么需要 Agent Harness 工程','Agent 安全：实现 Guardrails','Agent 记忆','跟随吴恩达动手构建'];
  assert.equal(await page.locator('.study-sidebar [data-lesson]').count(),5);
  for(let n=0;n<5;n++){await page.goto(base+'#engineering-studies/openworker/'+String(n+1).padStart(2,'0'));await page.locator('.study-lesson h2').filter({hasText:studyTitles[n]}).waitFor();assert.ok(await page.locator('.study-prose h3').count()>=3);assert.ok(await page.locator('.study-prose .lesson-diagram').count()>=3);assert.ok(await page.locator('.study-prose a[href*="github.com/andrewyng/openworker"]').count()>=1);assert.equal(await page.locator('.study-lesson a[download]').count(),1);const lessonPath='engineering-studies/openworker/'+String(n+1).padStart(2,'0')+'/lesson.md';const lessonResponse=await page.request.get(base+lessonPath);assert.ok(lessonResponse.ok());assert.ok((await lessonResponse.text()).length>3500);assert.ok(await page.locator('.study-prose pre code').count()>=1);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'study overflow '+width);}
  await page.goto(base+'#engineering-studies/openworker/03');await page.locator('.study-proposal').waitFor();await page.getByRole('button',{name:'拒绝',exact:true}).click();assert.ok((await page.locator('.study-illustration .study-detail').innerText()).includes('未执行'));

  await page.goto(base+'#home');await page.locator('.home-space.zaowu').waitFor();await page.locator('.home-space.zaowu').click();await page.locator('#app .hero h1').filter({hasText:'实践'}).waitFor();
  await page.goto(base+'#home');await page.locator('.home-volume').first().waitFor();await page.locator('.nav-more summary').click();assert.equal(await page.locator('.nav-more').evaluate(e=>e.open),true);await page.keyboard.press('Escape');assert.equal(await page.locator('.nav-more').evaluate(e=>e.open),false);
  const chapter=data.chapters[0];await page.goto(base+'#chapter/'+chapter.id);await page.locator('#app .panel .md').first().waitFor();assert.equal(await page.locator('#app .hero h1').innerText(),chapter.title);assert.equal(await page.locator('a[download]').filter({hasText:'下载为 PDF'}).count(),1);
  await page.goto(base+'#cards/'+chapter.id);await page.locator('#app .card-gallery').waitFor();
  await page.goto(base+'#quiz/'+chapter.id);await page.locator('#app .question').first().waitFor();
  await page.goto(base+'#mistakes/round-1');await page.locator('#app .hero h1').filter({hasText:'错题本'}).waitFor();
  await page.goto(base+'#principles');await page.locator('#app .hero h1').filter({hasText:'心法'}).waitFor();
  await page.goto(base+'#graph');await page.waitForFunction(()=>document.querySelector('#app').children.length>0&&!document.querySelector('#app').textContent.includes('正在加载课程资产'));
  await page.goto(base+'#reading-library');await page.locator('#app .hero h1').filter({hasText:'教材与理论文献库'}).waitFor();
  await page.goto(base+'#extended-reading');await page.locator('#app .hero h1').filter({hasText:'拓展阅读'}).waitFor();
  assert.deepEqual(errors,[],'runtime errors at '+width);await page.close();console.log('Verified navigation and responsive landing at '+width+'px');
 }
}finally{await browser?.close();server.close()}
