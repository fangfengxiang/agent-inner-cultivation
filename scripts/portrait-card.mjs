import assert from 'node:assert/strict';
const W=1056,H=1408, ink='#213d31', muted='#53685a', faint='#dce5d7', soft='#e9ede2', line='#789081', paper='#f5f1e6', red='#a54332';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const unit=c=>/[\x00-\x7f]/.test(c)?(/[il. ,!|]/.test(c)?.32:.61):1;
const width=s=>[...String(s)].reduce((n,c)=>n+unit(c),0);
function wrap(s,max){
 const lines=[];let a='',n=0;
 for(const part of String(s).match(/[A-Za-z][A-Za-z0-9.'–-]*|./gu)??[]){
  const w=width(part);
  if(n+w>max&&a.trim()){
   const stayWithNext=/[（《「『【]$/u.test(a);
   const avoidStart=/^[，。！？；：、）】）》」』]/u.test(part);
   const last=stayWithNext?a.at(-1):avoidStart?(a.match(/[A-Za-z][A-Za-z0-9.'–-]*$|.$/u)?.[0]??''):'';
   const left=last?a.slice(0,-last.length).trim():a.trim();
   if(left){lines.push(left);a=last;n=width(last);}
  }
  if(!a&&part===' ')continue;a+=part;n+=w;
 }
 if(a.trim())lines.push(a.trim());return lines;
}
function words(s,x,y,size,max,{anchor='start',fill=ink,bold=false,leading=1.38}={}){
 const rows=wrap(s,max/size);
 return (rows.length?'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+fill+'" font-size="'+size+'"'+(bold?' font-weight="700"':'')+'>'+rows.map((v,i)=>'<tspan x="'+x+'" dy="'+(i?size*leading:0)+'">'+esc(v)+'</tspan>').join('')+'</text>':'');
}
const rect=(x,y,w,h,fill=soft,stroke=line,rx=12)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.7"/>';
const circle=(x,y,r,fill=soft,stroke=line)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
const seg=(x,y,a,b,{arrow=false,dash=false}={})=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" fill="none" stroke="#557963" stroke-width="2.3"'+(dash?' stroke-dasharray="7 8"':'')+(arrow?' marker-end="url(#arrow)"':'')+'/>';
const curve=(d,arrow=false)=>'<path d="'+d+'" fill="none" stroke="#557963" stroke-width="2.3"'+(arrow?' marker-end="url(#arrow)"':'')+'/>';
const label=s=>{const [name,...rest]=s.split('／');return [name,rest.join('／')]};
function fit(s,size,w,lines){while(size>25&&(wrap(s,w/size).length>lines||width(s.split(' ').sort((a,b)=>width(b)-width(a))[0])*size>w&&/[A-Za-z]{4}/.test(s)))size--;return size;}
function node(raw,x,y,w,h,{active=false,flat=false}={}){
 const [name,detail]=label(raw);
 const size=fit(name,36,w-34,2), a=wrap(name,(w-30)/size).length;
 const small=fit(detail,26,w-32,3),b=wrap(detail,(w-32)/small).length;
 const total=(a-1)*size*1.15+(b?small*(b-1)*1.24+36:0);
 const start=y+h/2-total/2+size*.34,col=active?'#f5f1e6':ink;
 return (flat?'':rect(x,y,w,h,active?ink:soft,active?ink:line,12))
  +words(name,x+w/2,start,size,w-30,{anchor:'middle',fill:col,bold:true,leading:1.15})
  +words(detail,x+w/2,start+(a-1)*size*1.15+36,small,w-32,{anchor:'middle',fill:active?'#edf0e6':muted,leading:1.24});
}
function graph(mode,nodes,top,bottom){
 const mid=(top+bottom)/2,H=bottom-top;let out='';
 const arrow={arrow:true};
 if(mode==='hub'){
  const [focus,...arms]=nodes, x=528,y=mid-14,r=arms.length===3?112:91;
  const points=arms.map((_,i)=>{const a=-Math.PI/2+i*2*Math.PI/arms.length;return [x-Math.cos(a)*303,y+Math.sin(a)*Math.min(224,H*.36)]});
  out+='<ellipse cx="528" cy="'+y+'" rx="305" ry="'+Math.min(224,H*.36)+'" fill="none" stroke="#708f7c" stroke-width="2" stroke-dasharray="9 11"/>';
  points.forEach(([a,b])=>out+=seg(x,y,a,b));
  points.forEach(([a,b],i)=>{
   if(arms.length!==3){out+=node(arms[i],a-113,b-49,226,98);return;}
   const [n,d]=label(arms[i]);out+=circle(a,b,102)+words(n,a,b+(d?-1:11),fit(n,35,176,1),180,{anchor:'middle',bold:true})+words(d?'（'+d+'）':'',a,b+37,22,188,{anchor:'middle',fill:muted});
  });
  out+=circle(x,y,r,ink,ink)+words(focus,x,y+13,fit(focus,43,r*1.62,1),r*1.64,{anchor:'middle',fill:paper,bold:true});
 }else if(mode==='loop'){
  const n=nodes.length;const ys=n===3?[top+45,mid+28,mid+28]:[top+27,mid-53,bottom-141,mid-53];
  const xs=n===3?[378,599,157]:[378,620,378,136];const w=300,h=108;
  for(let i=0;i<n;i++){
   const j=(i+1)%n;const x=xs[i]+w/2,y=ys[i]+h/2,a=xs[j]+w/2,b=ys[j]+h/2,dx=a-x,dy=b-y;
   const t=Math.min((w/2+13)/Math.abs(dx),(h/2+13)/Math.abs(dy));
   out+=seg(x+dx*t,y+dy*t,a-dx*t,b-dy*t,arrow);
  }
  nodes.forEach((v,i)=>out+=node(v,xs[i],ys[i],w,h,{active:i===0}));
 }else if(mode==='examples'){
  assert.equal(nodes.length,4,'illustrated explanations require four examples');
  const w=417,h=235,xs=[91,548],ys=[mid-250,mid+9];
  nodes.forEach((v,i)=>{
   const x=xs[i%2],y=ys[Math.floor(i/2)],[labelText,detail]=label(v);
   const match=labelText.match(/^(.+?) ([A-Za-z][A-Za-z -]*)$/u),name=match?.[1]??labelText,english=match?.[2];
   assert.ok(detail&&width(detail)>=15,'explain the concept, not just the label: '+name);
   out+=rect(x,y,w,h,soft,line,11);
   out+=words(name,x+31,y+59,40,w-60,{bold:true});
   if(english)out+=words(english,x+32,y+98,27,w-60,{fill:muted});
   const maxLines=english&&width(detail)<=26?2:3,font=fit(detail,30,w-62,maxLines),detailY=y+(english?148:113);
   out+=words(detail,x+32,detailY,font,w-62,{fill:ink,leading:1.27});
  });
 }else if(mode==='lessonSteps'){
  const x=171,step=117,y0=top+22;
  nodes.forEach((v,i)=>{
   const y=y0+i*step,[name,detail]=label(v);
   assert.ok(detail&&width(detail)>=10,'step requires an explanation: '+name);
   if(i<nodes.length-1)out+=seg(x,y+29,x,y+step-27,{arrow:true});
   out+=circle(x,y,25,faint,line)+words(String(i+1).padStart(2,'0'),x,y+8,23,51,{anchor:'middle',bold:true});
   out+=words(name,x+58,y+9,38,650,{bold:true})+words(detail,x+58,y+54,28,650,{fill:muted,leading:1.2});
  });
 }else if(mode==='dag'){
  const y=mid-33;
  out+=node(nodes[0],233,top+9,590,94,{active:true})+curve('M528 '+(top+103)+'V'+(y-34)+'H248 M528 '+(y-34)+'H808');
  for(let i=0;i<3;i++){const x=248+i*280;out+=seg(x,y-34,x,y-8,arrow)+node(nodes[i+1],x-111,y,222,106)+seg(x,y+106,x,y+151);}
  out+=seg(248,y+151,808,y+151)+seg(528,y+151,528,y+184,arrow)+node(nodes[4],223,y+196,610,105,{active:true});
 }else if(mode==='timeline'){
  const starts=[0,0.13,0.29], ends=[0.46,1,0.74], y=mid-158;
  nodes.forEach((v,i)=>{
   const a=152+starts[i]*737,b=152+ends[i]*737,dy=y+i*146;
   out+=words(v,152,dy,33,760,{bold:true})+seg(152,dy+38,889,dy+38,{dash:true})+rect(a,dy+26,b-a,25,i===1?ink:faint,i===1?ink:line,13);
   if(i!==1)out+=seg(b+17,dy+38,889,dy+38,{dash:true});
  });
  out+=words('时间 →',889,y+448,26,146,{anchor:'end',fill:muted});
 }else if(mode==='network'){
  const y=mid;[310,745].forEach((x,i)=>{
   const p=Array.from({length:5},(_,k)=>{const a=k*Math.PI*2/5-Math.PI/2;return [x+136*Math.cos(a),y+136*Math.sin(a)]});
   if(i===0)p.forEach(([a,b])=>out+=seg(x,y,a,b));
   else p.forEach(([a,b],j)=>p.slice(j+1).forEach(([u,v])=>out+=seg(a,b,u,v)));
   p.forEach(([a,b])=>out+=circle(a,b,20,faint,line));if(i===0)out+=circle(x,y,23,ink,ink);
   out+=node(nodes[i],x-171,y+171,342,124,{flat:true});
  });
 }else if(mode==='compare'||mode==='formula'){
  const h=Math.min(195,H*.34), y=mid-h-19;
  nodes.forEach((v,i)=>out+=node(v,136,y+i*(h+38),784,h,{active:i===0}));
  out+=seg(440,mid,616,mid,{dash:true});
 }else if(mode==='grid'){
  const w=364,h=166,ys=[mid-186,mid+20];
  nodes.forEach((v,i)=>out+=node(v,146+(i%2)*400,ys[Math.floor(i/2)],w,h,{active:false}));
 }else if(mode==='merge'){
  const ins=nodes.slice(0,-1), n=ins.length, w=n===2?315:224;
  const y=mid-198, dest=mid+115;
  ins.forEach((v,i)=>{const x=528+(i-(n-1)/2)*(w+30)-w/2;
   out+=node(v,x,y,w,122);
   out+=curve('M'+(x+w/2)+' '+(y+122)+' V'+(mid-17)+' H528');
  });
  out+=seg(528,mid-17,528,dest-14,arrow)+node(nodes.at(-1),208,dest,640,114,{active:true});
 }else if(mode==='nested'){
  out+=rect(135,top+18,786,348,'#eef0e7','#8c9d8e',28);
  const [a,b]=label(nodes[0]);
  out+=words(a,528,top+100,38,666,{anchor:'middle',bold:true})+words(b,528,top+156,29,666,{anchor:'middle',fill:muted});
  out+=node(nodes[1],290,top+196,476,90);
  out+=seg(528,top+288,528,top+414,arrow)+node(nodes[2],216,top+430,624,126,{active:true});
 }else if(mode==='rows'||mode==='pipe'){
  const n=nodes.length, h=mode==='rows'?Math.min(100,(H-25)/n):112;
  const step=mode==='rows'?Math.min(115,H/n):Math.min(144,H/n), start=mid-((n-1)*step+h)/2;
  nodes.forEach((v,i)=>{
   const y=start+i*step,[a,b]=label(v);
   if(mode==='rows'){
    out+=circle(167,y+h/2,23,faint,'#9daf9d')+words(String(i+1).padStart(2,'0'),167,y+h/2+8,22,44,{anchor:'middle',bold:true});
    out+=words(a,218,y+39,fit(a,33,665,1),680,{bold:true})+words(b,218,y+77,24,690,{fill:muted,leading:1.2});
    if(i<n-1)out+=seg(218,y+step-6,915,y+step-6);
   }else{
    if(i<n-1)out+=seg(528,y+h,528,y+step-6,arrow);
    out+=node(v,223,y,610,h,{active:i===n-1});
   }
  });
 }else throw Error('Unknown portrait topology '+mode);
 return out;
}
function principles(input,notes,top,bottom){
 const clean=String(input).replace(/^以用户确认的心法参考卡为准：/,'').replace(/。$/,'');
 let items=(/[：]/.test(clean)?clean.split(/；(?=[^；：。]{2,11}：)/):clean.split('；')).map(s=>s.trim()).filter(Boolean);
 if(items.length===1)items=clean.split(/[、，]/).filter(Boolean);
 const names=items.map(v=>v.split('：')[0].trim());
 assert.deepEqual(notes?.map(v=>v[0]),names,'principles must have ordered explanations matching the lesson');
 const row=Math.min(147,(bottom-top)/notes.length),start=(top+bottom-row*notes.length)/2;
 return notes.map(([name,detail],i)=>{
  const y=start+i*row;
  assert.ok(width(detail)>=13,'principle needs a concrete explanation: '+name);
  const maxLines=row<109?1:2,sz=fit(detail,28,760,maxLines);
  assert.ok(wrap(detail,760/sz).length<=maxLines,'resize or edit principle explanation: '+name);
  return circle(124,y+31,24,faint,'#9daf9d')+words(String(i+1).padStart(2,'0'),124,y+39,22,48,{anchor:'middle',bold:true})
   +words(name,172,y+40,38,766,{bold:true})
   +words(detail,172,y+78,sz,760,{fill:muted,leading:1.18})
   +(i<items.length-1?seg(172,y+row-10,926,y+row-10):'');
 }).join('');
}
const hills='<path d="M40 1300 Q119 1238 178 1267 T308 1286 Q420 1221 510 1275 T680 1264 Q794 1196 889 1266 T1016 1244 V1368H40Z" fill="url(#mist)"/><path d="M40 1330 Q140 1266 218 1300 T401 1320 Q495 1269 575 1309 T752 1306 Q875 1245 960 1310 L1016 1290V1368H40Z" fill="url(#mist2)"/>';
const bamboo='<g opacity=".36" transform="translate(1025 43) scale(.76)"><path d="M-6 5Q-39 44-91 76Q-146 108-221 184 M-58 52Q-48 93-46 151 M-117 94Q-97 127-104 174 M-83 67Q-135 53-197 71 M-148 120Q-177 137-212 139 M-31 28Q-83 22-134 48" fill="none" stroke="#536e59" stroke-width="3"/><g fill="#667f66"><path d="M-63 54Q-109 37-158 53Q-109 51-63 54M-113 90Q-174 80-207 106Q-154 94-113 90M-147 118Q-201 118-242 156Q-185 136-147 118M-172 144Q-218 170-256 220Q-208 192-172 144M-52 65Q-22 92-17 138Q-39 113-52 65M-48 94Q-62 141-47 182Q-44 132-48 94M-105 102Q-71 133-63 169Q-96 150-105 102M-103 128Q-130 155-138 204Q-112 177-103 128M-30 31Q-5 56 0 93Q-24 64-30 31"/></g></g>';
export function renderPortraitCard(chapter,card,plan,principleNotes){
 assert.ok(chapter.round===1||chapter.round===2,'portrait rebuild requires a supported round');
 const titleSize=fit(card.title,card.template==='cover'?82:72,card.template==='cover'?900:868,1);
 const titleRows=wrap(card.title,900/titleSize).length;
 const ty=218, sy=ty+(titleRows-1)*titleSize*1.16+76;
 const intro=chapter.id==='01-agent-fundamentals'&&card.id==='01'?'Agent 理解目标、规划行动，并用工具与环境交互。':card.subtitle;
 const subRows=wrap(intro,895/32).length;
 const top=Math.max(430,sy+(subRows-1)*43+75), bottom=1053;
 assert.ok(bottom-top>=500,'portrait content region too short');
 const diagram=card.template==='principles'?principles(card.diagram,principleNotes,Math.max(top-22,377),1098):graph(plan?.[0],plan?.slice(1)??[],top,bottom);
 const cover=card.template==='cover', lead=card.takeaway;
 const coverNote=card.id==='01'&&chapter.id==='01-agent-fundamentals'?'Agent = LLM + Context + Tools':(chapter.round===1?'筑基篇':'研习篇')+' · 第'+String(chapter.id.match(/^(?:r\d+-)?(\d+)/)?.[1]??'').padStart(2,'0')+'章';
 const footerSize=fit(lead,33,822,2);
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" font-family="Noto Serif CJK SC, Source Han Serif SC, serif" role="img"><title>'+esc(card.title)+'</title><desc>'+esc(card.subtitle)+'</desc><defs><linearGradient id="mist" x2="0" y2="1"><stop stop-color="#859e8c" stop-opacity=".25"/><stop offset="1" stop-color="#c5d2c3" stop-opacity=".03"/></linearGradient><linearGradient id="mist2" x2="0" y2="1"><stop stop-color="#7f9b8a" stop-opacity=".22"/><stop offset="1" stop-color="#cbd5c6" stop-opacity=".05"/></linearGradient><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#557963" stroke-width="1.6"/></marker></defs>'
  +rect(0,0,W,H,paper,'none',0)+hills+rect(39,39,978,1330,'none','#939b8d',0)+bamboo
  +words('Agent 内功心法',78,110,36,460,{bold:true})+seg(78,136,798,136)
  +words(card.title,78,ty,titleSize,900,{bold:true,leading:1.16})
  +words(intro,80,sy,32,895,{fill:muted,leading:1.34})
  +rect(911,347,60,98,red,red,1)+words('内\n功'.replace('\n',''),941,383,29,31,{anchor:'middle',fill:paper,bold:true,leading:1.35})
  +diagram
  +(cover?words(coverNote,528,1117,fit(coverNote,28,760,1),760,{anchor:'middle',fill:muted}):'')
  +words(lead,528,cover?1202:1167,footerSize,822,{anchor:'middle',fill:muted})+'</svg>';
}
