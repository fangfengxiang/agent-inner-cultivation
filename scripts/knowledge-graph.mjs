import assert from 'node:assert/strict';
import {learningPath} from '../site/knowledge-graph.js';
export function validateGraph(g,chapters,inquiries){
 assert.equal(g.schemaVersion,2);const nodes=new Map(g.nodes.map(n=>[n.id,n])),c=new Map(chapters.map(x=>[x.id,x])),d=new Map(g.domains.map(x=>[x.id,x]));assert.equal(nodes.size,g.nodes.length,'duplicate concept id');assert.equal(d.size,g.domains.length,'duplicate domain');
 const checkIds=(ids,label)=>{assert.ok(ids.length,label+' empty');assert.equal(new Set(ids).size,ids.length,label+' duplicate');for(const x of ids)assert.ok(nodes.has(x),label+' unknown '+x)};
 const source=(s)=>{const x=c.get(s.chapter);assert.ok(x,'unknown chapter source '+s.chapter);if(s.resource==='review'){assert.ok(x.review.split('\n').includes('## '+s.section),'missing review source '+s.chapter+'/'+s.section)}else{assert.ok(x.lesson.split('\n').some(l=>l.startsWith('## '+s.section+'｜')),'unknown source section '+s.chapter+'/'+s.section)}};
 const membership=new Map();for(const x of d.values()){checkIds(x.nodes,x.id);for(const id of x.nodes){assert.ok(!membership.has(id),'multiple primary domains '+id);membership.set(id,x.id)}}
 for(const n of nodes.values()){assert.ok(n.name&&n.label&&n.description&&n.type&&n.aliases?.length&&n.sources?.length,'incomplete node '+n.id);assert.equal(membership.get(n.id),n.domain);for(const s of n.sources)source(s)}
 const connected=new Set(g.edges.flatMap(e=>[e.from,e.to]));for(const id of nodes.keys())assert.ok(connected.has(id),'isolated knowledge entity '+id);
 const edges=new Set();for(const e of g.edges){assert.ok(nodes.has(e.from)&&nodes.has(e.to)&&e.from!==e.to&&g.relationTypes[e.type]&&e.claim,'invalid semantic relation');const k=[e.from,e.to,e.type].join('/');assert.ok(!edges.has(k),'duplicate semantic relation '+k);edges.add(k);source(e.source)}
 assert.equal(new Set(g.chapterMaps.map(m=>m.chapter)).size,chapters.length,'chapter map coverage');for(const m of g.chapterMaps){assert.ok(c.has(m.chapter)&&m.question);checkIds(m.nodes,m.chapter)}
 const iq=new Set(inquiries.map(i=>i.id));assert.equal(new Set(g.topics.map(t=>t.id)).size,g.topics.length);for(const t of g.topics){checkIds(t.nodes,t.id);assert.ok(t.question&&t.title);for(const id of t.inquiries)assert.ok(iq.has(id),'unknown inquiry '+id)}
 for(const e of g.prerequisites)assert.ok(nodes.has(e.from)&&nodes.has(e.to)&&e.from!==e.to&&e.reason,'invalid prerequisite');for(const id of nodes.keys())learningPath(g,id);
 for(const x of chapters){const a=g.assessments[x.id];assert.ok(a,'missing assessment mapping '+x.id);assert.deepEqual(Object.keys(a).sort(),x.quiz.questions.map(q=>q.id).sort(),'question mapping coverage '+x.id);for(const [id,ids] of Object.entries(a))checkIds(ids,x.id+':'+id)}
 for(const x of g.diagnostics||[]){assert.ok(c.get(x.chapter)?.review.includes(x.key),'missing historical diagnosis '+x.key);assert.ok(g.assessments[x.chapter]?.[x.qid]);checkIds(x.nodes,x.key)}
 console.log('Validated knowledge atlas: '+nodes.size+' entities, '+g.edges.length+' semantic relations, '+g.chapterMaps.length+' chapter maps, '+g.topics.length+' themes, '+Object.values(g.assessments).reduce((n,x)=>n+Object.keys(x).length,0)+' mapped questions');
}
