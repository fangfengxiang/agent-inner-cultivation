import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';

const apply=process.argv.includes('--apply');
const json=p=>JSON.parse(readFileSync(p,'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const safe=(root,p)=>{assert.equal(typeof p,'string');const a=resolve(root,p);assert.ok(a.startsWith(resolve(root)+'/'),'unsafe path '+p);return a};
const png=(p,e)=>{const b=readFileSync(p);assert.ok(b.length>=24,'truncated PNG '+p);assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a','PNG signature '+p);const width=b.readUInt32BE(16),height=b.readUInt32BE(20);assert.ok(width>0&&height>0&&width*4===height*3,'portrait PNG '+p);const digest=sha(b);if(e){assert.equal(width,e.width);assert.equal(height,e.height);assert.equal(digest,e.sha256,'PNG checksum '+p)}return {width,height,sha256:digest}};
const catalog=json('site/catalog.json');
const chapters=catalog.chapters.filter(c=>c.round===3);
assert.ok(chapters.length>0,'会通篇 chapters expected');
const entries=[];
let created=0,verified=0;
for(const c of chapters){
 const root=join(c.path,'knowledge-cards'),manifest=join(root,'cards.json'),m=json(manifest),q=json(join(c.path,'quiz.json'));
 for(const p of ['lesson.md','summary.md','review.md','references.md','essay-reference.md','knowledge-cards/README.md','knowledge-cards/title.md','knowledge-cards/post.md'])assert.ok(readFileSync(join(c.path,p),'utf8').trim(),'missing chapter resource '+c.id+'/'+p);
 assert.equal(q.questions.filter(q=>q.type==='choice').length,7,'objective count '+c.id);
 assert.equal(q.questions.filter(q=>q.type==='essay').length,2,'essay count '+c.id);
 assert.ok(m.cards.length>=8,'card count '+c.id);
 const cards=[];
 let dirty=false;
 for(const card of m.cards){
  if(!card.pngEdition){
   assert.ok(apply,'missing source PNG '+c.id+'/'+card.id);
   const source=safe(root,card.vectorArtwork);
   const svg=readFileSync(source);
   assert.ok(source.endsWith('.svg'),'independent SVG source required');
   const svgText=Array.from(svg.toString('utf8').matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/gi),m=>m[1].replace(/<[^>]*>/g,'').replace(/\s+/g,''));
   assert.ok(!svgText.some(t=>t.includes('点睛')),'boilerplate in card '+source);
   const sourceSha=sha(svg),file='cards/archived-'+card.id+'-'+sourceSha.slice(0,12)+'.png',dest=safe(root,file);
   mkdirSync(dirname(dest),{recursive:true});
   if(!existsSync(dest)){
    const run=spawnSync('rsvg-convert',['-w','1056','-h','1408','-o',dest,source],{encoding:'utf8'});
    assert.equal(run.status,0,run.stderr||String(run.error||'render failed'));
   }
   const e=png(dest);assert.equal(e.width,1056);assert.equal(e.height,1408);
   card.pngEdition={file,...e,sourceSha256:sourceSha,sourceFormat:'svg'};
   card.preferredEdition='archived_svg_raster';
   card.status='png_rendered';
   dirty=true;created++;
  }
  const e=card.pngEdition;

  const p=safe(root,e.file);const actual=png(p,e);
  if(e.sourceSha256){assert.equal(sha(readFileSync(safe(root,card.vectorArtwork))),e.sourceSha256,'archived SVG source changed '+c.id+'/'+card.id)}
  cards.push({id:card.id,file:e.file,...actual,sourceSha256:e.sourceSha256??null});verified++;
 }
 if(dirty){
  m.imageStatus='png_archived';
  m.contentProvenance='依据已归档独立 SVG 卡片源原样栅格化；非历史原图恢复，未完成逐张人工视觉验收。';
  writeFileSync(manifest,JSON.stringify(m,null,2)+'\n');
  const p=join(root,'README.md');const previous=readFileSync(p,'utf8');
  if(!previous.includes('## PNG 成品归档'))writeFileSync(p,previous.trimEnd()+'\n\n## PNG 成品归档\n\n独立 SVG 源完整保留；1056 × 1408 PNG 成品写入 cards/，cards.json 记录 SHA-256、尺寸及对应 SVG 源哈希。站点优先使用已归档 PNG。自动格式与完整性验收不等于人工美学验收。\n');
 }
 entries.push({id:c.id,title:c.title,path:c.path,cards});
}
const report={round:3,chapters:entries.length,cards:verified,visualReview:'not_verified',entries};
const reportPath='rounds/round-03-archive.json';
if(apply)writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');
else {assert.ok(existsSync(reportPath),'missing archive inventory');assert.deepEqual(json(reportPath),report,'archive inventory differs; regenerate explicitly with --apply')}
if(apply){
 const lock=json('rounds/round-03-finales-integrity.json');
 for(const chapter of lock.chapters){
  const text=readFileSync(chapter.path,'utf8');
  const refs=[...new Set([...text.matchAll(/!\[[^\]]*\]\((diagrams\/[^)]+\.svg)\)/g)].map(m=>m[1]))];
  for(const ref of refs){
   const file=safe(dirname(chapter.path),ref);
   const render=spawnSync('rsvg-convert',['-w','340',file],{maxBuffer:8*1024*1024});
   assert.equal(render.status,0,'Classroom SVG raster validation: '+file+' '+String(render.stderr||''));
   assert.equal(render.stdout.subarray(0,8).toString('hex'),'89504e470d0a1a0a','Invalid classroom diagram output: '+file);
  }
  console.log('Classroom SVG render verified: '+chapter.path+' '+refs.length+' diagrams');
 }
}
console.log('Synthesis archive: '+chapters.length+' chapters; '+verified+' verified source PNGs; '+created+' newly archived.');
