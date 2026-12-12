import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

// Reuse corresponding chapter figures. These SVG study editions are distinct from approved originals.
export const diagramMap={
  'r02-01-agent-fundamentals': [['01-environment'],['01-environment'],['02-peas'],['03-rationality'],['04-observation'],['05-action','06-feedback'],['07-world-model','08-harness'],['09-time','10-voi']],
  "01-agent-fundamentals": [
    [
      2
    ],
    [
      1
    ],
    [
      2,
      3
    ],
    [
      4
    ],
    [
      5
    ],
    [
      11
    ],
    [
      9
    ]
  ],
  "02-context-engineering": [
    [
      1
    ],
    [
      2
    ],
    [
      3
    ],
    [
      4
    ],
    [
      5
    ],
    [
      6
    ],
    [
      8
    ]
  ],
  "03-memory-knowledge": [
    [
      1
    ],
    [
      2
    ],
    [
      3
    ],
    [
      5
    ],
    [
      6
    ],
    [
      7
    ],
    [
      9,
      10
    ]
  ],
  "04-tools-capabilities": [
    [
      1
    ],
    [
      2
    ],
    [
      3
    ],
    [
      4
    ],
    [
      5
    ],
    [
      6
    ],
    [
      7,
      8
    ]
  ],
  "05-planning-orchestration": [
    [
      1
    ],
    [
      2
    ],
    [
      3
    ],
    [
      4
    ],
    [
      5
    ],
    [
      6
    ],
    [
      7,
      8
    ]
  ],
  "06-reflection-correction": [
    [
      1
    ],
    [
      2
    ],
    [
      3
    ],
    [
      4,
      5
    ],
    [
      6
    ],
    [
      7
    ],
    [
      8,
      9
    ]
  ],
  "07-harness-engineering": [
    [
      1
    ],
    [
      3
    ],
    [
      4
    ],
    [
      5
    ],
    [
      6
    ],
    [
      8
    ],
    [
      10,
      11
    ]
  ],
  "08-coding-general-agents": [
    [
      1
    ],
    [
      2
    ],
    [
      3
    ],
    [
      4
    ],
    [
      5,
      6
    ],
    [
      8
    ],
    [
      11
    ]
  ],
  "09-interaction-long-running": [
    [
      1,
      2
    ],
    [
      3
    ],
    [
      4,
      8
    ],
    [
      6,
      7
    ],
    [
      9,
      10
    ],
    [
      11
    ]
  ],
  "10-evaluation-engineering": [
    [
      1
    ],
    [
      4
    ],
    [
      5
    ],
    [
      6
    ],
    [
      7,
      8
    ],
    [
      9
    ],
    [
      10
    ],
    [
      11,
      12
    ]
  ],
  "11-model-training-boundaries": [
    [
      11
    ],
    [
      2
    ],
    [
      5
    ],
    [
      6
    ],
    [
      7,
      8
    ],
    [
      9
    ],
    [
      10
    ]
  ],
  "12-agent-evolution": [
    [
      1
    ],
    [
      3
    ],
    [
      4,
      5
    ],
    [
      6
    ],
    [
      7
    ],
    [
      9,
      10
    ]
  ],
  "13-multi-agent-collaboration": [
    [
      1
    ],
    [
      2,
      12
    ],
    [
      4
    ],
    [
      5,
      6
    ],
    [
      7
    ],
    [
      8,
      10
    ],
    [
      11
    ]
  ],
  "14-agent-system-engineering": [
    [
      1
    ],
    [
      2
    ],
    [
      3
    ],
    [
      5
    ],
    [
      6
    ],
    [
      7,
      8
    ],
    [
      9
    ],
    [
      10,
      11
    ]
  ]
};
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function wrap(value,max){
 const lines=[];let line='',n=0;
 for(const c of String(value??'')){const w=/[\x00-\x7F]/.test(c)?0.55:1;if(c==='\n'||(n+w>max&&line)){lines.push(line);line='';n=0;if(c==='\n')continue;}line+=c;n+=w}
 if(line)lines.push(line);return lines;
}
const ink='#234b39',paper='#f4f1e7',sage='#e3e8db',line='#809582',muted='#657667',red='#a44735';
function words(value,x,y,size,max,{align='middle',color=ink,bold=false,leading=1.4}={}){
 return wrap(value,max).map((v,i)=>'<text x="'+x+'" y="'+(y+i*size*leading)+'" text-anchor="'+align+'" font-size="'+size+'" fill="'+color+'"'+(bold?' font-weight="bold"':'')+'>'+esc(v)+'</text>').join('');
}
function embedded(raw,x,y,w,h,key){
 const s=raw.trim().replace(/^<\?xml[^?]*\?>\s*/,'');const m=s.match(/^<svg\b([^>]*)>([\s\S]*)<\/svg>$/);
 assert.ok(m&&/viewBox\s*=/.test(m[1]),'lesson figure requires SVG viewBox');
 assert.ok(!/<(?:script|foreignObject)\b/i.test(s),'unsafe SVG source');
 const ids=new Map();for(const a of m[2].matchAll(/\bid="([^"]+)"/g))ids.set(a[1],key+'-'+a[1]);
 const inner=m[2].replace(/\bid="([^"]+)"/g,(_,id)=>'id="'+ids.get(id)+'"').replace(/url\(#([^)]*)\)/g,(all,id)=>ids.has(id)?'url(#'+ids.get(id)+')':all).replace(/((?:xlink:)?href=")#([^"]+)"/g,(all,p,id)=>ids.has(id)?p+'#'+ids.get(id)+'"':all);
 const attr=m[1].replace(/\s(?:x|y|width|height|preserveAspectRatio)="[^"]*"/g,'');
 return '<svg'+attr+' x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet">'+inner+'</svg>';
}
export function renderFallbackCard(chapter,card,index){
 const titleLines=wrap(card.title,18),title=words(card.title,528,185,52,18,{bold:true,leading:1.22});
 const subY=185+(titleLines.length-1)*64+66;
 const subtitle=words(card.subtitle,528,subY,29,30,{color:muted,leading:1.3});
 const top=Math.max(355,subY+wrap(card.subtitle,30).length*38+35);
 let body='';
 if(card.template==='principles'){
  const parts=String(card.diagram).replace(/^以用户确认的心法参考卡为准：/,'').replace(/。$/,'').split('；').map(v=>v.trim()).filter(Boolean);
  assert.ok(parts.length>0,'principles content missing');
  const items=parts.length===1&&parts[0].includes('、')?parts[0].split('、'):parts;
  const per=(1138-top)/items.length;
  items.forEach((v,i)=>{const k=v.indexOf('：'),name=k>=0?v.slice(0,k):v,detail=k>=0?v.slice(k+1):'';const y=top+i*per;
    body+='<rect x="95" y="'+(y+7)+'" width="866" height="'+(per-14)+'" rx="12" fill="'+sage+'" stroke="'+line+'"/>';
    body+=words(String(i+1).padStart(2,'0'),132,y+42,22,3,{color:red,bold:true});
    body+=words(name,178,y+42,29,24,{align:'start',bold:true});
    if(detail){const lines=wrap(detail,34);const fs=Math.min(25,(per-57)/Math.max(1,lines.length)/1.35);body+=words(detail,178,y+42+fs*1.35,fs,34,{align:'start',color:muted,leading:1.35})}
  });
 }else{
  const figs=diagramMap[chapter.id]?.[index];
  assert.ok(figs?.length,'SVG fallback requires chapter-diagram mapping: '+chapter.id+'/'+card.id);
  const raws=figs.map(n=>readFileSync(join(chapter.path,'diagrams',(typeof n==='string'?n:String(n).padStart(2,'0'))+'.svg'),'utf8'));
  const cap=wrap(card.diagram,38),capY=1090-(cap.length-1)*35,avail=capY-top-35;
  assert.ok(avail>350,'card diagram area too small: '+chapter.id+'/'+card.id);
  if(raws.length===2&&chapter.id==='01-agent-fundamentals')body+=embedded(raws[0],72,top,452,avail,'f1')+embedded(raws[1],532,top,452,avail,'f2');
  else{const per=avail/raws.length;raws.forEach((raw,i)=>{body+=embedded(raw,78,top+i*per,900,per-10,'f'+i)});}
  body+=words(card.diagram,528,capY,25,38,{color:muted,leading:1.4});
 }
 const footer=words(card.takeaway,528,1210,31,29,{bold:true,color:ink,leading:1.35});
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1056" height="1408" viewBox="0 0 1056 1408" role="img"><title>'+esc(card.title)+'</title><rect width="1056" height="1408" fill="'+paper+'"/><rect x="32" y="32" width="992" height="1344" fill="none" stroke="'+ink+'" stroke-width="3"/><rect x="43" y="43" width="970" height="1322" fill="none" stroke="#b7c2b1"/><g font-family="Songti SC,Noto Serif CJK SC,PingFang SC,Microsoft YaHei,serif"><text x="528" y="103" text-anchor="middle" font-size="25" letter-spacing="5" fill="'+muted+'">Agent 内功心法</text><path d="M95 130H961" stroke="'+line+'"/><rect x="916" y="70" width="60" height="54" rx="3" fill="'+red+'"/><text x="946" y="91" text-anchor="middle" font-size="20" fill="white">内</text><text x="946" y="113" text-anchor="middle" font-size="20" fill="white">功</text>'+title+subtitle+body+'<path d="M95 1159H961" stroke="'+line+'"/>'+footer+'<text x="528" y="1331" text-anchor="middle" font-size="21" fill="'+muted+'">课程图解 · SVG 版　'+esc(card.id)+'</text></g></svg>\n';
}
