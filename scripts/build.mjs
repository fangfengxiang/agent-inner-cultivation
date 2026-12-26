import {openworkerCourse as openworkerMetadata} from '../site/openworker-study.js';
import {composeChapterLesson} from '../site/chapter-references.js';
import {validateGraph} from './knowledge-graph.mjs';
import {readFileSync,writeFileSync,existsSync,mkdirSync,copyFileSync,rmSync} from 'node:fs';
import {join,resolve,basename} from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {loadPrinciples} from './principles.mjs';
import {loadInquiries} from './inquiries.mjs';
import {loadPractices} from './practices.mjs';
import {renderFallbackCard} from './card-svg.mjs';
import {renderPortraitCard} from './portrait-card.mjs';
const portraitPlans=JSON.parse(readFileSync(new URL('../design-system/foundation-card-layouts.json',import.meta.url),'utf8'));
const advancedPortraitPlans=JSON.parse(readFileSync(new URL('../design-system/study-card-layouts.json',import.meta.url),'utf8'));
const principleNotes=JSON.parse(readFileSync(new URL('../design-system/card-principle-notes.json',import.meta.url),'utf8'));
const json=p=>JSON.parse(readFileSync(p,'utf8')),read=p=>readFileSync(p,'utf8');
const catalog=json('site/catalog.json'),graph=json('site/graph.json');
assert.deepEqual(catalog.rounds,['筑基篇','研习篇','会通篇']);assert.deepEqual(catalog.roundSubtitles,['认知筑基','原理解析','融会贯通']);
const courseDesign=read('resources/course-design.md');const courseDesignDiagrams=[...new Set([...courseDesign.matchAll(/!\[[^\]]*\]\((diagrams\/[A-Za-z0-9._-]+\.svg)\)/g)].map(m=>m[1]))];assert.ok(courseDesign.trim()&&courseDesignDiagrams.length>=2,'course design page and diagrams required');
const readingLibrary=read('resources/reading-library.md');assert.ok(readingLibrary.trim(),'reading library is mandatory');
const extendedReading=read('resources/extended-reading.md');assert.ok(extendedReading.includes('## ')&&extendedReading.includes('https://'),'extended reading is mandatory');
const chapterIds=new Set(catalog.chapters.map(c=>c.id));
assert.equal(chapterIds.size,catalog.chapters.length,'duplicate chapter ID across rounds');
for(const c of catalog.chapters){assert.ok([1,2,3].includes(c.round),'invalid round: '+c.id);assert.equal(c.path,'chapters/round-'+String(c.round).padStart(2,'0')+'/'+c.id);if(c.round>1)assert.ok(c.id.startsWith('r0'+c.round+'-'),'new round chapter ID must be namespaced');for(const id of c.prerequisites||[]){const prior=catalog.chapters.find(x=>x.id===id);assert.ok(prior&&prior.round<c.round,'invalid prerequisite: '+id)}}
const roundDocuments={};for(const [n,doc] of Object.entries(catalog.roundDocuments||{})){assert.match(n,/^[123]$/);assert.ok(['review','plan'].includes(doc.kind));assert.equal(doc.path,'rounds/round-0'+n+'-'+doc.kind+'.md');roundDocuments[n]={...doc,body:read(doc.path)}}
const dist='dist';rmSync(dist,{recursive:true,force:true});mkdirSync(dist,{recursive:true});
for(const file of ['index.html','style.css','app.js','assessment.js','rounds.js','graph.json','cognition-review.js','knowledge-graph.js','pdf-export.js','chapter-references.js','openworker-study.js','share-cover-v3.jpg','share-cover-v4.jpg'])copyFileSync(join('site',file),join(dist,file));
const rev=process.env.GITHUB_SHA??'';
if(/^[a-f0-9]{40}$/.test(rev)){
 const file=join(dist,'index.html');
 writeFileSync(file,read(file).replace('./app.js','./app.js?v='+rev).replace('./style.css','./style.css?v='+rev));
}
const chapters=catalog.chapters.map(c=>{
 const root=c.path,cards=json(join(root,'knowledge-cards/cards.json')),quiz=json(join(root,'quiz.json'));
 assert.ok(Array.isArray(cards.cards)&&cards.cards.length>=2,'cover and final principles card required');assert.equal(new Set(cards.cards.map(x=>x.id)).size,cards.cards.length);assert.equal(cards.cards[0].template,'cover');assert.equal(cards.cards.at(-1).template,'principles');assert.ok(cards.cards.slice(1,-1).every(x=>x.template==='diagram'),'middle cards must be diagrams');
 assert.equal(new Set(quiz.questions.map(q=>q.id)).size,quiz.questions.length);
 quiz.questions.forEach(q=>{assert.ok(q.question);if(q.type==='choice'){assert.equal(q.options.length,4);assert.match(q.answer,/^[ABCD]$/);for(const key of ['evaluation','deepening','source'])assert.ok(typeof q.feedback?.[key]==='string'&&q.feedback[key].trim(),'missing objective feedback '+c.id+':'+q.id+':'+key)}else assert.equal(q.type,'essay')});
 cards.cards=cards.cards.map((card,index)=>{
  const candidate=card.imageCandidate; let relative=card.status==='approved'?card.image:null;
  if(candidate){
   const file=resolve(root,'knowledge-cards',candidate.file);
   assert.ok(file.startsWith(resolve(root,'knowledge-cards')+'/'),'unsafe candidate path');
   if(existsSync(file)){
    const digest=createHash('sha256').update(readFileSync(file)).digest('hex');
    assert.equal(digest,candidate.sha256,'historical card checksum mismatch: '+candidate.file);
    relative=candidate.file;
   }
  }
  // A separately archived PNG edition is not a recovered historical original.
  if(card.pngEdition&&card.preferredEdition!=='portrait_v4'&&(!relative||relative.endsWith('.svg'))){
   const e=card.pngEdition,asset=resolve(root,'knowledge-cards',e.file);
   assert.ok(asset.startsWith(resolve(root,'knowledge-cards')+'/')&&asset.endsWith('.png'),'unsafe PNG edition path');
   assert.ok(existsSync(asset),'missing PNG edition: '+e.file);
   const bytes=readFileSync(asset);
   assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a','not PNG');
   assert.equal(bytes.readUInt32BE(16),e.width??1056,'incorrect PNG width');
   assert.equal(bytes.readUInt32BE(20),e.height??1408,'incorrect PNG height');
   assert.ok(bytes.readUInt32BE(16)*4===bytes.readUInt32BE(20)*3,'PNG must be portrait 3:4');
   assert.equal(createHash('sha256').update(bytes).digest('hex'),e.sha256,'PNG edition checksum mismatch');
   const dst=join('images',c.id,card.id+'-'+basename(asset));
   mkdirSync(join(dist,'images',c.id),{recursive:true});copyFileSync(asset,join(dist,dst));
   return {...card,originalStatus:card.status,status:'png_rendered',image:dst,imageFormat:'png'};
  }
  if(!relative&&card.vectorArtwork){
   const path=resolve(root,'knowledge-cards',card.vectorArtwork);assert.ok(path.startsWith(resolve(root,'knowledge-cards')+'/')&&path.endsWith('.svg'),'unsafe artwork path');assert.ok(existsSync(path),'missing independent artwork');
   const dst=join('images',c.id,card.id+'-artwork.svg');mkdirSync(join(dist,'images',c.id),{recursive:true});copyFileSync(path,join(dist,dst));return {...card,status:'designed_svg',image:dst,imageFormat:'svg'};
  }
  if(!relative&&(c.round===1||c.round===2)){
   const key=c.id+'/'+card.id;
   const plan=c.round===1?portraitPlans[c.id.slice(0,2)+card.id]:advancedPortraitPlans[c.id]?.[card.id];
   assert.ok(card.template==='principles'||plan,'missing independent portrait layout: '+key);
   const version='v7';
   const dst=join('images',c.id,card.id+'-portrait-'+version+'.svg');
   mkdirSync(join(dist,'images',c.id),{recursive:true});writeFileSync(join(dist,dst),renderPortraitCard(c,card,plan,principleNotes[c.id]));
   return {...card,originalStatus:card.status,status:'designed_svg',image:dst,imageFormat:'svg',artworkVersion:version,artworkStatus:'new_design'};
  }
  if(!relative){const dst=join('images',c.id,card.id+'-study.svg');mkdirSync(join(dist,'images',c.id),{recursive:true});writeFileSync(join(dist,dst),renderFallbackCard(c,card,index));return {...card,originalStatus:card.status,status:'svg_fallback',image:dst};}
  const path=resolve(root,'knowledge-cards',relative);
  assert.ok(path.startsWith(resolve(root,'knowledge-cards')+'/'),'unsafe image path');
  assert.ok(existsSync(path),'approved image missing');
  const dst=join('images',c.id,card.id+'-'+basename(path));
  mkdirSync(join(dist,'images',c.id),{recursive:true});copyFileSync(path,join(dist,dst));
  return {...card,status:'approved',image:dst};
 });
 const post=read(join(root,'knowledge-cards/post.md')),review=read(join(root,'review.md')),lesson=read(join(root,'lesson.md'));
 const cardTitle=read(join(root,'knowledge-cards/title.md')).trim();
 assert.ok(post.trim(),'missing chapter digest: '+c.id);
 const cardTitleLines=cardTitle.split(/\r?\n/).map(x=>x.replace(/^#\s+/,'').trim()).filter(Boolean);
 const chapterNumber=c.id.match(/^(?:r\d{2}-)?(\d{2})-/)?.[1];
 assert.ok(chapterNumber&&cardTitleLines.length===2&&cardTitleLines[0]==='Agent 内功心法 · '+catalog.rounds[c.round-1]+chapterNumber&&cardTitleLines[1].length>0,'missing or invalid independent title/subtitle: '+c.id);
 const cardPostBody=post.replace(/^\s*#\s+[^\r\n]+\r?\n/,'').trim();
 assert.ok(cardPostBody,'empty publication body: '+c.id);
 assert.ok(read(join(root,'knowledge-cards/README.md')).trim(),'missing card asset documentation: '+c.id);

 assert.ok(lesson.trim(),'lesson.md is mandatory');
 if(c.round>1){for(const name of ['本章心法','本章点睛'])assert.ok(lesson.includes('## '+name+'\n'),'missing chapter section '+name+': '+c.id);}
 const summary=read(join(root,'summary.md'));assert.ok(summary.trim(),'summary.md is mandatory: '+c.id);
 const lessonDiagrams=[...new Set([...(lesson+'\n'+review+'\n'+summary).matchAll(/!\[[^\]]*\]\((diagrams\/[A-Za-z0-9._-]+\.svg)\)/g)].map(m=>m[1]))];
 assert.ok(lessonDiagrams.length,'lesson requires diagrams');
 for(const d of lessonDiagrams){const src=join(root,d),dst=join(dist,root,d);assert.ok(existsSync(src),'missing lesson diagram '+src);mkdirSync(resolve(dst,'..'),{recursive:true});copyFileSync(src,dst)}
 if(c.round>1){const essayRef=join(root,'essay-reference.md');assert.ok(existsSync(essayRef),'missing essay reference archive: '+c.id);const refBody=read(essayRef);for(const q of quiz.questions.filter(q=>q.type==='essay'))assert.ok(new RegExp('^## '+q.id+'(?:\\s|$)','m').test(refBody),'missing essay reference section: '+c.id+':'+q.id);assert.ok(c.id==='r02-01-agent-fundamentals'||quiz.essayReferenceArchive==='pre_question','new chapter must declare pre-question essay archive: '+c.id);}
 const essayCount=quiz.questions.filter(q=>q.type==='essay').length;assert.ok(essayCount>0,'chapter must include subjective questions: '+c.id);if(c.authorEssayTotal!==undefined){assert.equal(c.authorEssayTotal,essayCount);assert.ok(Number.isInteger(c.authorEssayAnswered)&&c.authorEssayAnswered>=0&&c.authorEssayAnswered<=essayCount);assert.equal(c.authorEssayStatus==='answered',c.authorEssayAnswered===essayCount);}
 const keys=quiz.questions.filter(q=>q.type==='choice').map(q=>q.answer);if(c.authorObjectiveStatus==='pending'){assert.equal(c.authorScore,null);assert.equal(c.authorChoices.length,0)}else{assert.equal(keys.length,c.authorScore.total);assert.equal(c.authorChoices.length,keys.length);assert.equal(c.authorChoices.filter((a,i)=>a===keys[i]).length,c.authorScore.correct)}
 const referencePath=join(root,'references.md'),references=existsSync(referencePath)?read(referencePath):'';
 if(c.round>1){assert.ok(references.trim(),'chapter references are mandatory: '+c.id);assert.ok(/\]\(https?:\/\//.test(references),'chapter reference source URL required: '+c.id);assert.ok(/\]\(references\.md\)/.test(lesson),'lesson must link chapter references: '+c.id);}
 assert.ok(cards.cards.every(x=>x.image&&existsSync(join(dist,x.image))),'missing display image: '+c.id);
 assert.ok(references.trim()&&/\]\(https?:\/\//.test(references),'all chapters need visible references: '+c.id);
 const composed=composeChapterLesson(lesson,references);
 assert.equal((composed.match(/^## 本章参考资料$/gm)||[]).length,1,'single references heading: '+c.id);
 const bibliography=composed.slice(composed.lastIndexOf('\n## 本章参考资料\n'));
 for(const m of references.matchAll(/\]\((https?:\/\/[^)]+)\)/g))assert.ok(bibliography.includes(m[1]),'missing visible source: '+c.id+' '+m[1]);
 const experimentPath=join(root,'experiments.json'),experiments=existsSync(experimentPath)?json(experimentPath):null;
 return {...c,experiments,cards,quiz,post,cardTitle:cardTitleLines[0],cardSubtitle:cardTitleLines[1],cardPostBody,review,lesson,summary,lessonDiagrams,references};
});

const principles=loadPrinciples(chapters),inquiries=loadInquiries(chapters),practices=loadPractices(inquiries);
validateGraph(graph,chapters,inquiries);
writeFileSync(join(dist,'inquiries.json'),JSON.stringify(inquiries,null,2));
writeFileSync(join(dist,'principles.json'),JSON.stringify(principles,null,2));
const openworkerCourse={...openworkerMetadata,lessons:openworkerMetadata.lessons.map(m=>{
 assert.match(m.id,/^0[1-5]$/);assert.equal(m.path,'engineering-studies/openworker/'+m.id);
 const body=read(m.path+'/lesson.md');
 assert.ok(body.startsWith('# '+m.title+'\n')&&body.includes(m.en)&&body.includes('## 参考资料')&&body.length>3500,'incomplete OpenWorker lesson '+m.id);
 const images=[...body.matchAll(/!\[[^\]]*\]\((diagrams\/[A-Za-z0-9._-]+\.svg)\)/g)].map(x=>x[1]);
 assert.deepEqual(images,m.lessonDiagrams,'study image list mismatch '+m.id);
 assert.ok(images.length>=3);
 for(const d of images){assert.ok(read(m.path+'/'+d).startsWith('<svg'),'invalid study diagram '+d)}
 return {...m,body};
})};
assert.deepEqual(openworkerCourse.lessons.map(m=>m.id),['01','02','03','04','05']);
const autoOntologyStudy=JSON.parse(read('engineering-studies/auto-ontology/metadata.json'));
autoOntologyStudy.body=read(autoOntologyStudy.path+'/lesson.md');
assert.ok(autoOntologyStudy.body.startsWith('# '+autoOntologyStudy.title+'\n'));
assert.deepEqual([...autoOntologyStudy.body.matchAll(/!\[[^\]]*\]\((diagrams\/[A-Za-z0-9._-]+\.svg)\)/g)].map(x=>x[1]),autoOntologyStudy.lessonDiagrams);
for(const d of autoOntologyStudy.lessonDiagrams)assert.ok(read(autoOntologyStudy.path+'/'+d).startsWith('<svg'));
const autoOntologyExtra=JSON.parse(read('engineering-studies/auto-ontology/between-rows/metadata.json'));
autoOntologyExtra.body=read(autoOntologyExtra.path+'/lesson.md');
const rowLessons=autoOntologyExtra.body.split(/^## /m).slice(1);
assert.equal(rowLessons.length,6);
for(const section of rowLessons)assert.equal((section.match(/^!\[/gm)||[]).length,2);
assert.ok(autoOntologyExtra.body.startsWith('# '+autoOntologyExtra.title+'\n'));
assert.deepEqual([...autoOntologyExtra.body.matchAll(/!\[[^\]]*\]\((diagrams\/[A-Za-z0-9._-]+\.svg)\)/g)].map(x=>x[1]),autoOntologyExtra.lessonDiagrams);
for(const d of autoOntologyExtra.lessonDiagrams)assert.ok(read(autoOntologyExtra.path+'/'+d).startsWith('<svg'));
const ragPlan=read('engineering-studies/rag/README.md');
assert.equal(ragPlan.match(/^\| \d{2} \|/gm)?.length,13,'RAG study plan');
const dataRuntimeStudies=JSON.parse(read('engineering-studies/data-runtime/catalog.json')).map(m=>({...m,body:read(m.path+'/lesson.md')}));
const piRoamStudy=JSON.parse(read('engineering-studies/pi-roam/metadata.json'));
piRoamStudy.body=read(piRoamStudy.path+'/lesson.md');
assert.ok(piRoamStudy.body.startsWith('# '+piRoamStudy.title+'\n')&&piRoamStudy.body.includes('## 参考资料')&&piRoamStudy.body.length>8000,'incomplete Pi Roam study');
assert.deepEqual([...piRoamStudy.body.matchAll(/!\[[^\]]*\]\((diagrams\/[A-Za-z0-9._-]+\.svg)\)/g)].map(x=>x[1]),piRoamStudy.lessonDiagrams);
for(const d of piRoamStudy.lessonDiagrams)assert.ok(read(piRoamStudy.path+'/'+d).startsWith('<svg'),'missing Pi Roam diagram '+d);
writeFileSync(join(dist,'data.json'),JSON.stringify({...catalog,chapters,principles,inquiries,practices,roundDocuments,readingLibrary,extendedReading,courseDesign,courseDesignDiagrams,ragPlan,autoOntologyStudy,autoOntologyExtra,dataRuntimeStudies,piRoamStudy,openworkerCourse}));writeFileSync(join(dist,'.nojekyll'),'');console.log('Validated '+chapters.length+' chapters, '+chapters.reduce((n,c)=>n+c.cards.cards.length,0)+' card contracts; built dist/');

 // AI-readable publication: explicit allowlist; no local user state or secrets.
 const publish=p=>{const target=join(dist,p);mkdirSync(resolve(target,'..'),{recursive:true});copyFileSync(p,target)};
 for(const p of ['AGENTS.md','llms.txt','design-system/README.md','design-system/tokens.json','principles/README.md','principles/engineering.md','principles/classics.md','principles/insights.md'])publish(p);
 for(const name of ['README.md','01-harness-cover.svg','02-layered-architecture.svg','03-two-perspectives.svg','04-controlled-autonomy.svg','05-async-timeline.svg'])publish('design-system/classroom-visual/'+name);
 publish('resources/reading-library.md');publish('resources/extended-reading.md');
 for(const p of ["engineering-studies/methodology.md","engineering-studies/openworker/course-design.md","engineering-studies/openworker/sources.md","engineering-studies/openworker/transcript-research.md"])publish(p);
 for(const p of ['README.md','verification.md','labs/verify-file-tools.mjs'])publish('engineering-studies/openworker/'+p);
 for(const m of openworkerCourse.lessons){publish(m.path+'/lesson.md');for(const d of m.lessonDiagrams)publish(m.path+'/'+d)}
 for(const p of ['metadata.json','lesson.md','design.md','sources.md','verification.md','labs/verify.py',...autoOntologyStudy.lessonDiagrams])publish(autoOntologyStudy.path+'/'+p);
 for(const p of ['metadata.json','lesson.md','design.md','sources.md','verification.md','labs/verify.py',...autoOntologyExtra.lessonDiagrams])publish(autoOntologyExtra.path+'/'+p);
 publish('engineering-studies/rag/README.md');
 publish('engineering-studies/data-runtime/README.md');publish('engineering-studies/data-runtime/catalog.json');for(const m of dataRuntimeStudies){publish(m.path+'/lesson.md');publish(m.path+'/quiz.json');for(const d of m.lessonDiagrams)publish(m.path+'/'+d)}
 for(const p of ['metadata.json','lesson.md','sources.md','verification.md','labs/verify-mechanisms.mjs',...piRoamStudy.lessonDiagrams])publish(piRoamStudy.path+'/'+p);
 publish('resources/course-design.md');for(const d of courseDesignDiagrams)publish('resources/'+d);
 for(const doc of Object.values(roundDocuments))publish(doc.path);
 publish('inquiries/README.md');
 publish('practices/README.md');for(const item of practices){publish(item.path+'/practice.md');for(const d of [...item.lessonDiagrams,...item.assets])publish(item.path+'/'+d)}
 writeFileSync(join(dist,'practices.json'),JSON.stringify(practices,null,2));
 for(const item of inquiries){publish(item.path+'/discussion.md');for(const d of item.lessonDiagrams)publish(item.path+'/'+d);if(item.experiment){publish(item.path+'/experiment.json');for(const lens of item.experiment.lenses)publish(item.path+'/'+lens.image)}if(existsSync(join(item.path,'source-lock.json')))publish(item.path+'/source-lock.json')}
 copyFileSync('site/catalog.json',join(dist,'catalog.json'));
 for(const c of chapters){for(const name of ['knowledge-cards/title.md','knowledge-cards/README.md','knowledge-cards/post.md','knowledge-cards/cards.json','quiz.json','review.md','lesson.md','summary.md','references.md','experiments.json']){const p=join(c.path,name);if(existsSync(p))publish(p)}}
 const llm=read('llms.txt');for(const match of llm.matchAll(/\]\(([^)]+)\)/g)){const p=match[1];if(!/^https?:\/\//.test(p))assert.ok(existsSync(join(dist,p)),'missing LLM resource: '+p)}
 assert.ok(!existsSync(join(dist,'curriculum-notes')),'curriculum discussions must not be published');
 for(const c of chapters)assert.ok(!existsSync(join(dist,c.path,'essay-reference.md')),'essay references must not be published: '+c.id);
 console.log('Validated AI-readable resource index');
