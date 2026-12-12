export function extractCognitionReview(src){
 const lines=String(src||'').split('\n');const start=lines.findIndex(l=>/^## .*错题本与认知纠偏/.test(l));if(start<0)return '';const end=lines.findIndex((l,i)=>i>start&&/^## /.test(l));return lines.slice(start,end<0?undefined:end).join('\n').trim();
}
export function cognitionClass(value){const m=String(value).match(/^【(错误|需巩固|待确认)】/);return m?({'错误':'review-error','需巩固':'review-gap','待确认':'review-uncertain'}[m[1]]):'';}
