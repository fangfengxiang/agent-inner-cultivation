import {readFileSync,writeFileSync,existsSync,mkdirSync,copyFileSync,rmSync} from 'node:fs';
import {join,resolve,basename} from 'node:path';
import assert from 'node:assert/strict';
const json=p=>JSON.parse(readFileSync(p,'utf8')),read=p=>readFileSync(p,'utf8');
const catalog=json('site/catalog.json'),graph=json('site/graph.json');
const dist='dist';rmSync(dist,{recursive:true,force:true});mkdirSync(dist,{recursive:true});
for(const file of ['index.html','style.css','app.js','graph.json'])copyFileSync(join('site',file),join(dist,file));
const chapters=catalog.chapters.map(c=>{
 const root=c.path,cards=json(join(root,'wechat/cards.json')),quiz=json(join(root,'quiz.json'));
 assert.equal(cards.cards.length,8,'eight card contracts required');assert.equal(new Set(cards.cards.map(x=>x.id)).size,8);
 assert.equal(new Set(quiz.questions.map(q=>q.id)).size,quiz.questions.length);
 quiz.questions.forEach(q=>{assert.ok(q.question);if(q.type==='choice'){assert.equal(q.options.length,4);assert.match(q.answer,/^[ABCD]$/)}else assert.equal(q.type,'essay')});
 cards.cards=cards.cards.map(card=>{if(card.image&&card.status==='approved'){const path=resolve(root,'wechat',card.image);assert.ok(path.startsWith(resolve(root,'wechat')+'/'),'unsafe image path');assert.ok(existsSync(path),'approved image missing');const dst=join('images',c.id,card.id+'-'+basename(path));mkdirSync(join(dist,'images',c.id),{recursive:true});copyFileSync(path,join(dist,dst));return {...card,image:dst}}return {...card,image:null}});
 const post=read(join(root,'wechat/post.md')),review=read(join(root,'review.md')),lesson=existsSync(join(root,'lesson.md'))?read(join(root,'lesson.md')):null;
 const keys=quiz.questions.filter(q=>q.type==='choice').map(q=>q.answer);assert.equal(keys.length,c.authorScore.total);assert.equal(c.authorChoices.filter((a,i)=>a===keys[i]).length,c.authorScore.correct);
 return {...c,cards,quiz,post,review,lesson};
});
const ids=new Set(graph.nodes.map(n=>n.id));graph.edges.forEach(([a,b])=>{assert.ok(ids.has(a)&&ids.has(b))});graph.nodes.forEach(n=>assert.ok(chapters.some(c=>c.id===n.chapter)));
writeFileSync(join(dist,'data.json'),JSON.stringify({...catalog,chapters}));writeFileSync(join(dist,'.nojekyll'),'');console.log('Validated '+chapters.length+' chapters, '+chapters.reduce((n,c)=>n+c.cards.cards.length,0)+' card contracts; built dist/');
