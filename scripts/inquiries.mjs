import assert from 'node:assert/strict';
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
  return {id,path,title,question,date:field('日期'),stage:field('阶段'),revisit:field('回顾阶段'),status:field('状态'),summary:field('摘要'),chapters:related,lessonDiagrams,body};
 });
}
