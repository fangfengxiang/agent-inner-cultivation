// Single reference composition for screen, PDF and build verification. Original source remains unchanged.
export function composeChapterLesson(lesson='',references=''){
 const sections=String(lesson).trim().split(/(?=^## )/m),body=[],original=[];
 for(const section of sections){
  if(/^## (?:本章)?参考资料\s*$/m.test(section.split('\n')[0])){
   const raw=section.split('\n').slice(1).join('\n').replace(/^\s*\[[^\]\n]+\]\(references\.md\)\s*$/gm,'').trim();
   if(raw)original.push(raw);
  }else body.push(section.trim());
 }
 const ref=String(references).trim().replace(/^#{1,2} (?:本章)?参考资料\s*\n+/,'').trim();
 const extra=original.filter(s=>!ref.includes(s));
 const bibliography=[ref,...extra.map(s=>'### 教程原有引用\n\n'+s)].filter(Boolean).join('\n\n');
 return body.filter(Boolean).join('\n\n')+'\n\n## 本章参考资料\n\n'+(bibliography||'本章独立引用明细尚未归档。')+'\n';
}
