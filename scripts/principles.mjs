import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
export function loadPrinciples(chapters,root='.'){
 const result={};const valid=new Set(chapters.map(c=>c.id));
 const ids=new Set();
 for(const kind of ['engineering','classics','insights']){
  const md=readFileSync(join(root,'principles',kind+'.md'),'utf8');
  const sections=[...md.matchAll(/^## (.+)\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)];
  assert.ok(sections.length,'empty principles file: '+kind);
  result[kind]=sections.map(([,title,body])=>{
   const field=key=>{const v=body.match(new RegExp('^- '+key+'：(.+)$','m'))?.[1]?.trim();assert.ok(v,'missing '+key+' in '+title);return v};
   const chapters=[...field('关联章节').matchAll(/\]\(\.\.\/chapters\/round-\d+\/([a-z0-9-]+)\/lesson\.md\)/g)].map(m=>m[1]);
   assert.ok(chapters.length&&chapters.every(id=>valid.has(id)),'invalid chapter link: '+title);
   const key=kind+':'+title;assert.ok(!ids.has(key),'duplicate title: '+title);ids.add(key);
   if(kind==='engineering'){
    const raw=body.match(/^- 讨论来源：(.+)$/m)?.[1];
    const source=raw?.match(/\]\(\.\.\/(inquiries\/\d{3}-[a-z0-9-]+\/discussion\.md)\)/)?.[1];
    if(raw)assert.ok(source&&existsSync(join(root,source)),'invalid discussion source: '+title);
    return {title,theme:field('分类'),principle:field('原则'),practice:field('实践'),chapters,...(source?{source}:{})};
   }
   const quote=body.match(/^> (.+)$/m)?.[1];assert.ok(quote,'missing quote: '+title);
   const source=field('课程归档').match(/\]\(\.\.\/((?:chapters\/round-\d+\/[a-z0-9-]+\/knowledge-cards\/post\.md|inquiries\/\d{3}-[a-z0-9-]+\/discussion\.md))\)/)?.[1];
   assert.ok(source&&existsSync(join(root,source)),'missing source: '+title);
   return {title,quote,attribution:field('出处'),meaning:field('解读'),chapters,source};
  });
 }
 return result;
}
