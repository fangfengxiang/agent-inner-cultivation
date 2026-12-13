import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
export function loadPractices(inquiries,root='.'){
 const dir=join(root,'practices'),valid=new Set(inquiries.map(x=>x.id));
 return readdirSync(dir,{withFileTypes:true}).filter(x=>x.isDirectory()).sort((a,b)=>a.name.localeCompare(b.name)).map(({name:id})=>{
  assert.match(id,/^\d{3}-[a-z0-9-]+$/);
  const path='practices/'+id,body=readFileSync(join(root,path,'practice.md'),'utf8'),title=body.match(/^# (.+)$/m)?.[1];
  assert.ok(title,'missing practice title: '+id);
  const field=k=>{const v=body.match(new RegExp('^- '+k+'：(.+)$','m'))?.[1];assert.ok(v,'missing '+k+': '+id);return v};
  const related=field('关联问道').split('、');assert.ok(related.every(x=>valid.has(x)),'invalid practice inquiry: '+id);
  const lessonDiagrams=[...new Set([...body.matchAll(/!\[[^\]]*\]\((diagrams\/[A-Za-z0-9._-]+\.svg)\)/g)].map(m=>m[1]))];
  const assets=[...new Set([...body.matchAll(/\]\(((?:models|experiments)\/[A-Za-z0-9._-]+|references\.md)\)/g)].map(m=>m[1]))];
  for(const file of [...lessonDiagrams,...assets])assert.ok(existsSync(join(root,path,file)),'missing practice asset: '+file);
  for(const q of related){const inquiry=inquiries.find(x=>x.id===q);assert.ok(inquiry.body.includes('#practice/'+id),'missing inquiry backlink: '+id)}
  return {id,path,title,date:field('日期'),summary:field('摘要'),status:field('状态'),inquiries:related,lessonDiagrams,assets,body};
 });
}
