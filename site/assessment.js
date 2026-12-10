// Pure objective-assessment logic. Public answer key is not a security boundary.
export function gradeObjective(questions,answers,submittedAt=new Date().toISOString()){
 const choices=questions.filter(q=>q.type==='choice');
 const items=choices.map(q=>{
  const a=answers[q.id],chosen=typeof a==='string'&&/^[ABCD]$/.test(a)?a:null;
  return {qid:q.id,question:q.question,options:[...q.options],chosen,answer:q.answer,status:chosen===null?'unanswered':chosen===q.answer?'correct':'incorrect',feedback:{...q.feedback}};
 });
 return {submittedAt,correct:items.filter(x=>x.status==='correct').length,total:items.length,answered:items.filter(x=>x.status!=='unanswered').length,items};
}
export function updateWrongBook(previous,chapter,review){
 const next={...previous};
 for(const q of review.items){
  const id=chapter+':'+q.qid;
  if(q.status==='incorrect')next[id]={chapter,qid:q.qid,question:q.question,options:q.options,chosen:q.chosen,answer:q.answer,feedback:q.feedback,resolved:false};
  else if(q.status==='correct'&&next[id])next[id]={...next[id],resolved:true};
 }
 return next;
}
