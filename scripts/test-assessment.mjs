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
