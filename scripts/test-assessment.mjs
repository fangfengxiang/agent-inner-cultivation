import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gradeObjective,updateWrongBook} from '../site/assessment.js';
const cat=JSON.parse(readFileSync('site/catalog.json','utf8'));
let count=0;
for(const c of cat.chapters){
 const q=JSON.parse(readFileSync(c.path+'/quiz.json','utf8')),choices=q.questions.filter(q=>q.type==='choice');
 count+=choices.length;
 const all=Object.fromEntries(choices.map(q=>[q.id,q.answer]));
 const perfect=gradeObjective(q.questions,all,'2026-12-10T00:00:00Z');
 assert.equal(perfect.correct,choices.length);assert.equal(perfect.answered,choices.length);assert.equal(perfect.items.length,choices.length);
 assert.ok(perfect.items.every(x=>x.status==='correct'&&x.feedback.evaluation&&x.feedback.deepening));
 const first=choices[0],other=[...'ABCD'].find(a=>a!==first.answer);
 const mixed=gradeObjective(q.questions,{[first.id]:other});
 assert.equal(mixed.correct,0);assert.equal(mixed.answered,1);assert.equal(mixed.items[0].status,'incorrect');
 assert.ok(mixed.items.slice(1).every(x=>x.status==='unanswered'));
 const wrong=updateWrongBook({},c.id,mixed);assert.equal(Object.keys(wrong).length,1);
 assert.equal(wrong[c.id+':'+first.id].resolved,false);
 assert.equal(wrong[c.id+':'+first.id].feedback.deepening,first.feedback.deepening);
 const restored=JSON.parse(JSON.stringify(mixed));assert.deepEqual(restored,mixed);
 const solved=updateWrongBook(wrong,c.id,perfect);assert.equal(solved[c.id+':'+first.id].resolved,true);
 const blank=gradeObjective(q.questions,{});assert.deepEqual(updateWrongBook(wrong,c.id,blank),wrong);
}
console.log('Validated objective feedback, grading, local snapshots and wrong-book transitions for '+count+' questions');


import {extractCognitionReview,cognitionClass} from '../site/cognition-review.js';
assert.equal(cognitionClass('【错误】C01'),'review-error');
assert.equal(cognitionClass('【需巩固】C02'),'review-gap');
assert.equal(cognitionClass('【待确认】C03'),'review-uncertain');
assert.equal(cognitionClass('正确观点'),'');
assert.equal(extractCognitionReview('# 无错题\n## 复盘\n内容'),'');
for(const c of cat.chapters.filter(c=>["01-agent-fundamentals","02-context-engineering","03-memory-knowledge","04-tools-capabilities"].includes(c.id))){const review=readFileSync(c.path+'/review.md','utf8');const section=extractCognitionReview(review);assert.ok(section.includes('【需巩固】'),c.id);assert.ok(!section.includes('## 主观题评分'),c.id);}
