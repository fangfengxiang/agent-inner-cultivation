import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
export function loadInquiries(chapters,root='.'){
 const dir=join(root,'inquiries'),valid=new Set(chapters.map(c=>c.id));
 return readdirSync(dir,{withFileTypes:true}).filter(e=>e.isDirectory()).sort((a,b)=>a.name.localeCompare(b.name)).map(e=>{
  const id=e.name;assert.match(id,/^\d{3}-[a-z0-9-]+$/);
  const path='inquiries/'+id,body=readFileSync(join(root,path,'discussion.md'),'utf8');
  const title=body.match(/^# (.+)$/m)?.[1];assert.ok(title,'missing inquiry title: '+id);
  const field=key=>{const val=body.match(new RegExp('^- '+key+'：(.+)$','m'))?.[1];assert.ok(val,'missing '+key+': '+id);return val};
  const related=field('关联章节').split('、');assert.ok(related.length&&related.every(x=>valid.has(x)),'invalid inquiry chapter: '+id);
  const question=body.match(/^## (?:学习者提问（整理稿）|原始提问)\n\n> (.+)$/m)?.[1];assert.ok(question,'missing learner question: '+id);
  const lessonDiagrams=[...new Set([...body.matchAll(/!\[[^\]]*\]\((diagrams\/[A-Za-z0-9._-]+\.svg)\)/g)].map(m=>m[1]))];
  assert.ok(lessonDiagrams.length,'missing inquiry diagrams: '+id);
  for(const file of lessonDiagrams)assert.ok(existsSync(join(root,path,file)),'missing '+file);
  const experimentPath=join(root,path,'experiment.json');
  const experiment=existsSync(experimentPath)?JSON.parse(readFileSync(experimentPath,'utf8')):null;
  if(experiment){assert.ok(Array.isArray(experiment.lenses)&&experiment.lenses.length===6,'missing six lens states: '+id);for(const lens of experiment.lenses){assert.match(lens.image,/^diagrams\/[A-Za-z0-9._-]+\.svg$/);assert.ok(existsSync(join(root,path,lens.image)),'missing interactive SVG: '+lens.image);for(const k of (experiment.kind==='forgetting'?['name','detail','action','reason']:['name','short','question','focus','detail','hypothesis','test']))assert.ok(typeof lens[k]==='string'&&lens[k].trim(),'empty lens '+k)}}
  const lockPath=join(root,path,'source-lock.json');
  if(id==='013-pensieve-reflection'||id==='014-forgetting'){assert.ok(existsSync(lockPath),'confirmed inquiry requires source lock');assert.ok(experiment,'confirmed inquiry requires the original interactive experiment')}
  if(existsSync(lockPath)){const lock=JSON.parse(readFileSync(lockPath,'utf8'));const expected=new Set(['discussion.md','experiment.json',...lessonDiagrams,...(experiment?.lenses.map(l=>l.image)||[])]);assert.equal(expected.size,id==='014-forgetting'?30:21,'confirmed archive asset count');assert.equal(lock.files.length,expected.size,'confirmed lock entry count');for(const item of lock.files){assert.ok(expected.delete(item.path),'unexpected/duplicate confirmed asset '+item.path);const bytes=readFileSync(join(root,path,item.path));const sha=createHash('sha1').update('blob '+bytes.length+String.fromCharCode(0)).update(bytes).digest('hex');assert.equal(bytes.length,item.bytes,'confirmed inquiry source size changed: '+item.path);assert.equal(sha,item.gitBlobSha,'confirmed inquiry source changed: '+item.path)}assert.equal(expected.size,0,'missing locked assets');assert.equal(lessonDiagrams.length,id==='014-forgetting'?23:14,'confirmed archive requires all original diagrams')}
  return {id,path,title,question,experiment,date:field('日期'),stage:field('阶段'),revisit:field('回顾阶段'),status:field('状态'),summary:field('摘要'),chapters:related,lessonDiagrams,body};
 });
}
