// Static, dependency-free knowledge navigation. The graph model is authored, not inferred from grades.
export function indexGraph(graph){
 const nodes=new Map(graph.nodes.map(n=>[n.id,n])),adj=new Map(graph.nodes.map(n=>[n.id,[]]));
 for(const e of graph.edges){adj.get(e.from)?.push(e);adj.get(e.to)?.push(e)}
 return {nodes,adj,domains:new Map(graph.domains.map(d=>[d.id,d]))};
}
export function searchNodes(graph,query,domain='',type=''){
 const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return graph.nodes.filter(n=>(!domain||n.domain===domain)&&(!type||n.type===type)&&words.every(w=>[n.id,n.label,n.name,n.description,...(n.aliases||[])].join(' ').toLowerCase().includes(w))).sort((a,b)=>Number(b.label.toLowerCase()===query.toLowerCase()||b.name===query)-Number(a.label.toLowerCase()===query.toLowerCase()||a.name===query)||a.name.localeCompare(b.name,'zh'));
}
export function neighborhood(graph,id,{depth=1,type='',allowed=null,direction='both'}={}){
 const {nodes,adj}=indexGraph(graph);if(!nodes.has(id))return {nodes:[],edges:[],distance:{}};
 const permitted=allowed?new Set(allowed):null, distance={[id]:0},queue=[id],es=new Set();
 while(queue.length){const a=queue.shift();if(distance[a]>=depth)continue;
  for(const e of adj.get(a)||[]){if(type&&e.type!==type)continue;if(direction==='out'&&e.from!==a||direction==='in'&&e.to!==a)continue;
   const b=e.from===a?e.to:e.from;if(permitted&&!permitted.has(b))continue;
   es.add(e);if(distance[b]===undefined){distance[b]=distance[a]+1;queue.push(b)}
  }}
 return {nodes:Object.keys(distance).map(k=>nodes.get(k)),edges:[...es],distance};
}
export function learningPath(graph,id){
 const index=indexGraph(graph);if(!index.nodes.has(id))return {order:[],next:[]};
 const visited=new Set(),visiting=new Set(),order=[];function visit(n){if(visiting.has(n))throw Error('循环学习依赖: '+n);if(visited.has(n))return;visiting.add(n);for(const e of graph.prerequisites.filter(e=>e.to===n))visit(e.from);visiting.delete(n);visited.add(n);order.push(n)}
 visit(id);return {order:order.filter(x=>x!==id),next:graph.prerequisites.filter(e=>e.from===id).map(e=>e.to)};
}
export function evidenceFor(graph,chapters,read,scope='local'){
 const result=new Map();function record(id,item){if(!result.has(id))result.set(id,[]);result.get(id).push(item)}
 for(const c of chapters){const map=graph.assessments[c.id]||{},review=scope==='local'?read('objective-review:'+c.id,null):null;
  const objective=c.quiz.questions.filter(q=>q.type==='choice');
  if(scope==='author'&&c.authorScore){objective.forEach((q,i)=>{const a=c.authorChoices[i];if(!a)return;for(const id of map[q.id]||[])record(id,{chapter:c.id,qid:q.id,status:a===q.answer?'correct':'incorrect',kind:'作者客观题'})})}
  if(scope==='local'){for(const x of review?.items||[]){if(!['correct','incorrect'].includes(x.status))continue;for(const id of map[x.qid]||[])record(id,{chapter:c.id,qid:x.qid,status:x.status,kind:'本地最近交卷'})}
   const wrong=read('wrong',{});for(const x of Object.values(wrong||{})){if(x.chapter!==c.id||x.resolved||review?.items?.some(y=>y.qid===x.qid&&y.status==='incorrect'))continue;for(const id of map[x.qid]||[])record(id,{chapter:c.id,qid:x.qid,status:'incorrect',kind:'本地待纠偏'})}
  }
 }
 if(scope==='author')for(const d of graph.diagnostics||[]){const c=chapters.find(x=>x.id===d.chapter);if(!c)continue;const row=c.review.split('\n').find(l=>l.includes(d.key)&&l.startsWith('|'));if(!row)continue;if(/\|\s*(已掌握|已通过独立复测|独立复测通过|已解决)\s*\|\s*$/.test(row))continue;for(const id of d.nodes)record(id,{...d,status:'gap',kind:'作者主观题诊断'})}
 return result;
}
export function evidenceStatus(items=[]){
 if(items.some(x=>x.status==='incorrect'))return '待纠偏';
 if(items.some(x=>x.status==='gap'))return '待巩固/确认';
 if(items.some(x=>x.status==='correct'))return '客观辨析正确';
 return '尚无作答证据';
}
const ns='http://www.w3.org/2000/svg';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const add=(p,...xs)=>{p.append(...xs.filter(Boolean));return p};
const a=(text,href,cls='kg-link')=>{const x=el('a',text,cls);x.href=href;return x};
const btn=(text,fn,cls='secondary')=>{const x=el('button',text,cls);x.type='button';x.onclick=fn;return x};
const panel=(title,cls='kg-panel')=>add(el('section',null,cls),el('h2',title));
const option=(value,label)=>{const x=el('option',label);x.value=value;return x};
const select=(label,values,selected,fn)=>{const wrap=el('label',label,'kg-field'),s=el('select');s.append(...values.map(([v,l])=>option(v,l)));s.value=selected;s.onchange=()=>fn(s.value);return add(wrap,s)};
const route=(mode,id='')=>'#graph/'+mode+(id?'/'+encodeURIComponent(id):'');
const svgEl=(tag,attrs,text)=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));if(text)e.textContent=text;return e};
const modes=[['overview','全局'],['chapters','章节'],['topics','专题'],['explore','探索'],['paths','路径'],['cognition','认知']];
const typeMark={'概念':'#e3e9dc','理论':'#efe7cd','原理':'#e1e9d5','方法':'#e0e9e6','机制':'#e5e9dc','模式':'#ebe6d7','协议':'#dee8e6','思想':'#efe2ce','约束':'#eedbd4','框架':'#e0e7d6'};
const relationStyle={'contrasts':'#a44735','governs':'#a44735','extends':'#8a7958','related':'#8e9b8c'};
function graphCanvas(graph,center,ids,edges,onPick){
 // Compact focused projection, not a force-directed hairball. Preserve all claims in list beneath.
 const index=indexGraph(graph),all=ids.filter(id=>index.nodes.has(id)),rest=all.filter(id=>id!==center),shown=rest.slice(0,12),w=760,cx=380,h=Math.max(300,Math.ceil(shown.length/2)*83+60),cy=h/2,svg=svgEl('svg',{viewBox:'0 0 '+w+' '+h,role:'group','aria-label':'当前知识关系图，可选择节点',class:'kg-canvas'});
 const defs=svgEl('defs',{});for(const [id,color] of [['arrow','#78907c'],['red','#a44735']]){const m=svgEl('marker',{id:'kg-'+id,markerWidth:8,markerHeight:8,refX:7,refY:4,orient:'auto'});m.append(svgEl('path',{d:'M0 0L8 4L0 8Z',fill:color}));defs.append(m)}svg.append(defs);
 const pos=new Map([[center,{x:cx,y:cy}]]),left=shown.filter((_,i)=>i%2===0),right=shown.filter((_,i)=>i%2);
 for(const [arr,x] of [[left,116],[right,644]])arr.forEach((id,i)=>pos.set(id,{x,y:42+(i+0.5)*(h-84)/arr.length}));
 const nsFor=(id)=>pos.get(id);
 // First- and second-hop edges between visible nodes; the complete semantic list remains below.
 const direct=edges.filter(e=>pos.has(e.from)&&pos.has(e.to)).sort((a,b)=>Number(a.from===center||a.to===center)-Number(b.from===center||b.to===center));
 for(const e of direct){const f=nsFor(e.from),t=nsFor(e.to),sign=t.x>f.x?1:-1,from=f.x+sign*(e.from===center?100:99),to=t.x-sign*(e.to===center?100:99),color=relationStyle[e.type]||'#78907c';const primary=e.from===center||e.to===center,same=f.x===t.x;const d=same?'M'+(f.x+99)+' '+f.y+' C'+(f.x+138)+' '+f.y+' '+(t.x+138)+' '+t.y+' '+(t.x+99)+' '+t.y:'M'+from+' '+f.y+' C'+(from+sign*46)+' '+f.y+' '+(to-sign*46)+' '+t.y+' '+to+' '+t.y;const p=svgEl('path',{d,fill:'none',stroke:color,'stroke-opacity':primary?1:.52,'stroke-width':primary?1.5:1,'stroke-dasharray':e.type==='contrasts'?'4 4':'none','marker-end':'url(#kg-'+(e.type==='contrasts'||e.type==='governs'?'red':'arrow')+')'});p.append(svgEl('title',{},e.claim));svg.append(p)}
 for(const [id,p] of pos){const n=index.nodes.get(id);if(!n)continue;const isCenter=id===center,g=svgEl('g',{role:'button',tabindex:0,'aria-label':n.name+' '+n.label,class:isCenter?'kg-node selected':'kg-node'});const ww=isCenter?200:198,hh=isCenter?70:52;
  g.append(svgEl('rect',{x:p.x-ww/2,y:p.y-hh/2,width:ww,height:hh,rx:6,fill:isCenter?'#234b39':(typeMark[n.type]||'#e3e9dc'),stroke:isCenter?'#234b39':'#a8b7a4'}),svgEl('text',{x:p.x,y:p.y-4,'text-anchor':'middle',class:isCenter?'kg-center-label':'kg-node-label'},n.name.length>13?n.name.slice(0,12)+'…':n.name),svgEl('text',{x:p.x,y:p.y+15,'text-anchor':'middle',class:isCenter?'kg-center-sub':'kg-node-sub'},n.label.length>25?n.label.slice(0,24)+'…':n.label));g.append(svgEl('title',{},n.name+' · '+n.label));g.onclick=()=>onPick(id);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onPick(id)}};svg.append(g)}
 const frame=add(el('div',null,'kg-diagram'),svg);if(rest.length>shown.length)frame.append(el('small','图中显示中心与前 '+shown.length+' 个关联节点；全部 '+all.length+' 个节点见下方索引。','kg-note'));return frame;
}

function domainCanvas(graph){
 const index=indexGraph(graph),ds=graph.domains,pos=new Map(),svg=svgEl('svg',{viewBox:'0 0 660 440',class:'kg-domain-canvas',role:'group','aria-label':'六个知识领域的关系概览，连线表示已有跨领域语义命题'});
 const counts=new Map();for(const e of graph.edges){const a=index.nodes.get(e.from).domain,b=index.nodes.get(e.to).domain;if(a===b)continue;const key=[a,b].sort().join('|');counts.set(key,(counts.get(key)||0)+1)}
 const places=[[330,67],[520,145],[520,295],[330,373],[140,295],[140,145]];ds.forEach((d,i)=>pos.set(d.id,places[i]));
 for(const [key,n] of counts){const [a,b]=key.split('|'),[x1,y1]=pos.get(a),[x2,y2]=pos.get(b);const line=svgEl('line',{x1,y1,x2,y2,stroke:'#899c87','stroke-width':Math.min(5,0.9+n*.32),'stroke-opacity':.55});line.append(svgEl('title',{},index.domains.get(a).title+' 与 '+index.domains.get(b).title+'：'+n+' 条跨领域命题'));svg.append(line)}
 svg.append(svgEl('circle',{cx:330,cy:220,r:54,fill:'#f4f1e7',stroke:'#b7c2b1','stroke-width':1.5}),svgEl('text',{x:330,y:216,'text-anchor':'middle',class:'kg-node-label'},'Agent 工程'),svgEl('text',{x:330,y:238,'text-anchor':'middle',class:'kg-node-sub'},'统一知识底座'));
 for(const d of ds){const [x,y]=pos.get(d.id),group=svgEl('g',{role:'button',tabindex:0,'aria-label':'进入'+d.title,class:'kg-node'});group.append(svgEl('rect',{x:x-92,y:y-34,width:184,height:68,rx:6,fill:'#e0e7d7',stroke:'#879b87'}),svgEl('text',{x,y:y-4,'text-anchor':'middle',class:'kg-node-label'},d.title),svgEl('text',{x,y:y+19,'text-anchor':'middle',class:'kg-node-sub'},d.nodes.length+' 个知识实体'));const go=()=>{location.hash=route('overview',d.id)};group.onclick=go;group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}};svg.append(group)}
 return add(el('div',null,'kg-domain-visual'),svg,el('small','连线粗细表示领域之间已归档命题数量，不表示因果强弱。'));
}

export function mountKnowledgeGraph(root,graph,data,read,requestedMode='',requestedId=''){
 const index=indexGraph(graph),chapters=new Map(data.chapters.map(c=>[c.id,c])),names=id=>index.nodes.get(id)?.name||id;
 const mode=modes.some(([id])=>id===requestedMode)?requestedMode:'overview';
 let id='';try{id=decodeURIComponent(requestedId||'')}catch{}
 const top=add(el('section',null,'kg-head'),el('div','KNOWLEDGE ATLAS','eyebrow'),el('h1','知识图谱'),el('p','从全局建立知识体系，沿关系探索原理，以证据检验理解。'));
 const tabs=el('nav',null,'kg-tabs');tabs.setAttribute('aria-label','知识图谱视角');for(const [k,l] of modes){const x=a(l,route(k),'kg-tab');if(k===mode)x.setAttribute('aria-current','page');tabs.append(x)}
 const stat=el('div',null,'kg-stats');for(const [n,label] of [[graph.domains.length,'知识领域'],[graph.nodes.length,'知识实体'],[graph.edges.length,'语义命题'],[graph.chapterMaps.length,'章节地图']])stat.append(add(el('div'),el('strong',String(n)),el('span',label)));
 const search=el('input');search.type='search';search.placeholder='搜索概念、英文术语、原理…';search.setAttribute('aria-label','搜索所有知识节点');const results=el('div',null,'kg-search-results');results.hidden=true;search.oninput=()=>{const q=search.value.trim();results.replaceChildren();results.hidden=!q;if(q){const hits=searchNodes(graph,q);results.append(el('small','匹配 '+hits.length+' 个知识节点'));for(const n of hits.slice(0,12))results.append(add(a('',route('explore',n.id),'kg-hit'),el('strong',n.name),el('span',n.label+' · '+n.type)));if(hits.length>12)results.append(btn('展开全部 '+hits.length+' 项',()=>{results.lastChild.remove();for(const n of hits.slice(12))results.append(add(a('',route('explore',n.id),'kg-hit'),el('strong',n.name),el('span',n.label+' · '+n.type)))},'secondary'))}};root.append(top,stat,add(el('div',null,'kg-search'),search,results),tabs);
 const content=el('div',null,'kg-body');root.append(content);
 function sourceLink(s){const c=chapters.get(s.chapter);if(!c)return null;return a(data.rounds[c.round-1]+' · '+c.title+(s.resource==='review'?' · 研习复盘 · '+s.section:s.section?' · 第'+s.section+'节':''),'#'+(s.resource==='review'?'review':'chapter')+'/'+c.id+(s.section?'/section-'+encodeURIComponent(s.section):''))}
 function nodeChip(n,onPick){const b=btn(n.name,()=>onPick(n.id),'kg-chip');b.title=n.label+' · '+n.type;return b}
 function chips(ids,onPick){return add(el('div',null,'kg-chips'),...ids.filter(x=>index.nodes.has(x)).map(x=>nodeChip(index.nodes.get(x),onPick)))}
 function details(node,container){container.replaceChildren();if(!node)return;container.append(el('div',node.type+' · '+index.domains.get(node.domain).title,'kg-kicker'),el('h2',node.name),el('div',node.label,'kg-english'),el('p',node.description),el('h3','跨篇知识来源'));
  for(const s of node.sources)container.append(add(el('div',null,'kg-source'),sourceLink(s)));
  if(node.inquiry&&data.inquiries?.some(x=>x.id===node.inquiry))container.append(a('阅读相关问道','#inquiry/'+node.inquiry));
  const related=(data.inquiries||[]).filter(q=>graph.topics.some(t=>t.nodes.includes(node.id)&&t.inquiries.includes(q.id)));
  if(related.length)container.append(el('h3','相关问道'),...related.slice(0,4).map(q=>add(el('div',null,'kg-source'),a(q.title,'#inquiry/'+q.id))));
  const principles=(data.principles?.engineering||[]).filter(p=>node.sources.some(s=>p.chapters.includes(s.chapter)));if(principles.length)container.append(el('h3','关联工程心法'),el('small',principles.slice(0,3).map(p=>p.title).join(' · ')),a('查看心法库','#principles/engineering'));
  container.append(add(el('div',null,'bar'),a('探索关系',route('explore',node.id),'btn'),a('学习路径',route('paths',node.id),'btn secondary')));
 }
 function edgeList(edges,focus,container){const p=panel('知识命题');const ordered=[...edges].sort((a,b)=>Number(b.from===focus||b.to===focus)-Number(a.from===focus||a.to===focus));p.append(el('small','关系类型表达语义；每条命题可追溯到教材。'));if(!ordered.length)p.append(el('p','当前筛选没有关联命题，可切换关系类型或展开邻域。'));
  for(const e of ordered){const row=el('article',null,'kg-claim');row.append(add(el('div',null,'kg-claim-head'),a(names(e.from),route('explore',e.from)),el('span',graph.relationTypes[e.type]+' →','kg-relation'),a(names(e.to),route('explore',e.to))),el('p',e.claim),sourceLink(e.source));p.append(row)}container.append(p)
 }
 function mapView(title,question,ids,links=[],opts={}){
  const available=ids.filter(x=>index.nodes.has(x));if(!available.length){content.append(el('p','当前范围尚无已归档知识。'));return}
  let focus=available[0],layout=el('div',null,'kg-layout'),main=el('div'),side=el('aside',null,'kg-detail kg-panel'),graphArea=el('div'),listArea=el('div'),titlePanel=panel(title);titlePanel.append(el('p',question,'kg-question'));if(links.length)titlePanel.append(add(el('div',null,'bar'),...links));
  main.append(titlePanel,graphArea,listArea);layout.append(main,side);content.append(layout);
  const onPick=n=>{focus=n;render()};function render(){const allowed=new Set(available),all=graph.edges.filter(e=>allowed.has(e.from)&&allowed.has(e.to)),adj=all.filter(e=>e.from===focus||e.to===focus),neighbors=[...new Set(adj.map(e=>e.from===focus?e.to:e.from))];graphArea.replaceChildren(add(panel('关系地图'),graphCanvas(graph,focus,[focus,...neighbors],adj,onPick),el('h3','本视图知识索引'),chips(available,onPick)));listArea.replaceChildren();edgeList(opts.focusOnly?adj:all,focus,listArea);details(index.nodes.get(focus),side)}render();
 }
 if(mode==='overview'){
  const d=graph.domains.find(d=>d.id===id);if(d){content.append(a('← 全局领域',route('overview')));mapView(d.title,d.description,d.nodes,[],{focusOnly:true});return}
  const p=panel('Agent 工程知识体系');p.append(el('p','按问题领域逐步展开，不把全部节点同时堆在一张图上。','kg-note'));const grid=el('div',null,'kg-domains');
  for(const [i,d] of graph.domains.entries()){const node=add(a('',route('overview',d.id),'kg-domain'),el('div',String(i+1).padStart(2,'0')+' / '+d.nodes.length+' 个实体','kg-kicker'),el('h3',d.title),el('p',d.description),el('span',d.nodes.slice(0,4).map(names).join(' · '),'kg-domain-tags'),el('span','进入领域 →','kg-domain-enter'));grid.append(node)}
  p.append(domainCanvas(graph),grid);const cross=panel('跨领域关系');for(const e of graph.edges.filter(e=>index.nodes.get(e.from).domain!==index.nodes.get(e.to).domain).slice(0,8))cross.append(add(el('div',null,'kg-cross'),a(names(e.from),route('explore',e.from)),el('span',graph.relationTypes[e.type]+' →','kg-relation'),a(names(e.to),route('explore',e.to))));content.append(p,cross);return
 }
 if(mode==='chapters'){
  const chosen=graph.chapterMaps.find(m=>m.chapter===id);const chooser=panel('按教材章节探索');for(const [i,part] of data.rounds.entries()){const items=graph.chapterMaps.filter(m=>chapters.get(m.chapter)?.round===i+1);const d=add(el('details',null,'kg-chapter-group'),el('summary',part+' · '+items.length+'章'));d.open=chosen?items.some(m=>m.chapter===chosen.chapter):i===0;for(const m of items){const c=chapters.get(m.chapter);d.append(add(a('',route('chapters',m.chapter),'kg-chapter-link'+(m.chapter===id?' current':'')),el('strong',c.title),el('span',m.question)))}if(!items.length)d.append(el('p','尚未授课，不生成虚构图谱。','kg-note'));chooser.append(d)}content.append(chooser);
  if(chosen){mapView(chapters.get(id).title,chosen.question,chosen.nodes,[a('正式教程','#chapter/'+id,'btn'),a('核心认知','#summary/'+id,'btn secondary')]);return}
  content.append(el('p','选择一章，查看其教学问题、核心概念、关系命题及原文。','kg-note'));return
 }
 if(mode==='topics'){
  const chosen=graph.topics.find(t=>t.id===id);if(!chosen){const p=panel('跨章节专题');const grid=el('div',null,'kg-domains');for(const t of graph.topics)grid.append(add(a('',route('topics',t.id),'kg-domain'),el('div',t.nodes.length+' 个关联知识','kg-kicker'),el('h3',t.title),el('p',t.question),el('span','展开专题 →','kg-domain-enter')));p.append(grid);content.append(p);return}
  content.append(a('← 全部专题',route('topics')));mapView(chosen.title,chosen.question,chosen.nodes,(data.inquiries||[]).filter(x=>chosen.inquiries.includes(x.id)).map(q=>a('问道 · '+q.title,'#inquiry/'+q.id,'btn secondary')));return
 }
 if(mode==='explore'){
  let focus=index.nodes.has(id)?id:'context',query='',domain='',type='',depth=1,relation='',direction='both';
  const tools=panel('知识检索与局部探索'),q=el('input');q.type='search';q.placeholder='输入中文、英文或别名';q.setAttribute('aria-label','探索视图知识搜索');
  const filters=el('div',null,'kg-controls'),hits=el('div',null,'kg-index'),layout=el('div',null,'kg-layout'),main=el('div'),side=el('aside',null,'kg-panel kg-detail'),canvas=el('div'),claims=el('div');
  const trail=[focus];let cursor=0;const setFocus=n=>{if(n!==focus){trail.splice(cursor+1);trail.push(n);cursor=trail.length-1;focus=n;history.replaceState(null,'',route('explore',n));render()}};const step=delta=>{const next=cursor+delta;if(next<0||next>=trail.length)return;cursor=next;focus=trail[cursor];history.replaceState(null,'',route('explore',focus));render()};
  function searchRender(){const found=searchNodes(graph,query,domain,type);hits.replaceChildren(el('small',found.length+' 个知识实体'),chips(found.map(n=>n.id),setFocus))}
  filters.append(select('知识领域',[['','全部领域'],...graph.domains.map(d=>[d.id,d.title])],domain,v=>{domain=v;searchRender()}),select('实体类型',[['','全部类型'],...[...new Set(graph.nodes.map(n=>n.type))].map(t=>[t,t])],type,v=>{type=v;searchRender()}));
  q.oninput=()=>{query=q.value;searchRender()};tools.append(q,filters,add(el('details',null,'kg-index-wrap'),el('summary','展开知识索引'),hits));main.append(canvas,claims);layout.append(main,side);content.append(tools,layout);
  function render(){const n=neighborhood(graph,focus,{depth,type:relation,direction});const p=panel(names(focus)+' · 局部关系');const ctr=el('div',null,'kg-controls');ctr.append(select('关联深度',[['1','一阶关系'],['2','二阶关系']],String(depth),v=>{depth=+v;render()}),select('关系类型',[['','全部关系'],...Object.entries(graph.relationTypes)],relation,v=>{relation=v;render()}),select('关系方向',[['both','双向'],['in','入向'],['out','出向']],direction,v=>{direction=v;render()}));const prev=btn('← 上一个知识',()=>step(-1)),next=btn('下一个知识 →',()=>step(1));prev.disabled=cursor===0;next.disabled=cursor===trail.length-1;p.append(add(el('div',null,'kg-history'),prev,next,el('small',String(cursor+1)+' / '+trail.length)),ctr,graphCanvas(graph,focus,n.nodes.map(x=>x.id),n.edges,setFocus),el('small',n.nodes.length+' 个节点 · '+n.edges.length+' 条命题；二阶关系可在图中及下方完整命题中查看。'),chips(n.nodes.filter(x=>x.id!==focus).map(x=>x.id),setFocus));canvas.replaceChildren(p);claims.replaceChildren();edgeList(n.edges,focus,claims);details(index.nodes.get(focus),side)}
  searchRender();render();return
 }
 if(mode==='paths'){
  let target=index.nodes.has(id)?id:'harness';const p=panel('从目标知识反推学习路径'),area=el('div');p.append(el('p','先补前置认知，再研究目标知识。路径是教学建议，不是唯一必修顺序。'),select('目标知识',graph.nodes.slice().sort((a,b)=>a.name.localeCompare(b.name,'zh')).map(n=>[n.id,n.name+' · '+n.label]),target,v=>{target=v;history.replaceState(null,'',route('paths',v));update()}),area);content.append(p);
  function update(){const {order,next}=learningPath(graph,target);area.replaceChildren(el('h3','前置知识 · '+order.length),el('p','按无环依赖进行拓扑排序；相互独立的知识可并行学习。','kg-note'));const timeline=el('ol',null,'kg-path');for(const n of [...order,target]){const node=index.nodes.get(n),s=node.sources[0];timeline.append(add(el('li',null,n===target?'target':''),a(node.name,route('explore',n)),el('small',node.type),sourceLink(s)))}if(!order.length)area.append(el('p','该目标目前没有独立维护的前置建议，不代表不需要任何基础。','kg-note'));const direct=graph.prerequisites.filter(e=>e.to===target);area.append(timeline);if(direct.length){const why=add(el('details',null,'kg-chapter-group'),el('summary','为何建议这些直接前置知识？'));for(const e of direct)why.append(add(el('p',null,'kg-evidence-row'),a(names(e.from),route('explore',e.from)),el('span',e.reason)));area.append(why)}area.append(el('h3','后续可深化'),next.length?chips(next,n=>{target=n;history.replaceState(null,'',route('paths',n));update()}):el('p','尚未维护后续前置建议。','kg-note'))}update();return
 }
 if(mode==='cognition'){
  let scope=id==='author'?'author':'local',domain='',status='';const p=panel('认知证据地图'),out=el('div');p.append(el('p','以题目和知识点映射呈现真实作答证据，不将客观题通过等同于完全掌握。作者公开记录与本机记录严格分离。'),add(el('div',null,'kg-controls'),select('证据来源',[['local','我的本机练习'],['author','作者公开研习']],scope,v=>{scope=v;history.replaceState(null,'',route('cognition',v));update()}),select('知识领域',[['','全部领域'],...graph.domains.map(d=>[d.id,d.title])],domain,v=>{domain=v;update()}),select('认知状态',[['','全部状态'],...['待纠偏','待巩固/确认','客观辨析正确','尚无作答证据'].map(x=>[x,x])],status,v=>{status=v;update()})),out);content.append(p);
  function update(){const evidence=evidenceFor(graph,data.chapters,read,scope);out.replaceChildren();const counts={};for(const n of graph.nodes){const s=evidenceStatus(evidence.get(n.id));counts[s]=(counts[s]||0)+1}out.append(add(el('div',null,'kg-stats kg-cognition-counts'),...Object.entries(counts).map(([s,n])=>add(el('div'),el('strong',String(n)),el('span',s)))));if(scope==='local'&&!evidence.size)out.append(el('p','当前浏览器没有已提交的映射题目证据。请先完成题目；不会以作者成绩代替你的成绩。','kg-note'));if(scope==='author')out.append(el('p','主观题细粒度诊断已映射研习篇首章；其他历史主观研习请查看原章复盘，不据客观题推断其掌握度。','kg-note'));
   const atlas=add(el('div',null,'kg-cognition-atlas'),el('h3','按知识领域观察认知证据'));for(const d of graph.domains){const group=el('div',null,'kg-cognition-domain'),counts={};for(const id of d.nodes){const s=evidenceStatus(evidence.get(id));counts[s]=(counts[s]||0)+1}const title=btn(d.title,()=>{domain=domain===d.id?'':d.id;update()},'kg-chip');title.setAttribute('aria-pressed',String(domain===d.id));const band=el('div',null,'kg-evidence-band');for(const [label,klass] of [['待纠偏','bad'],['待巩固/确认','gap'],['客观辨析正确','good'],['尚无作答证据','unknown']]){const n=counts[label]||0;if(!n)continue;const segment=el('span',String(n),klass);segment.style.flex=String(n);segment.title=label+' '+n;band.append(segment)}group.append(title,band);atlas.append(group)}out.append(atlas,el('small','墨绿：客观辨析正确；赭色：待巩固/确认；朱砂：待纠偏；浅灰：尚无证据。'));
   for(const n of graph.nodes){if(domain&&n.domain!==domain)continue;const items=evidence.get(n.id)||[],s=evidenceStatus(items);if(status&&s!==status)continue;const card=add(el('details',null,'kg-evidence'),add(el('summary'),el('span',n.name),el('span',s,'kg-status '+(s==='待纠偏'?'bad':s==='待巩固/确认'?'gap':s==='客观辨析正确'?'good':'unknown'))));card.append(a('查看知识关系',route('explore',n.id)));for(const e of items){const c=chapters.get(e.chapter);if(!c)continue;card.append(add(el('p',null,'kg-evidence-row'),el('span',e.kind+' · '+e.qid+(e.label?' · '+e.label:'')+' · '+(e.status==='correct'?'正确':e.status==='incorrect'?'错误':e.status==='gap'?'待独立验证':e.status)),a(c.title,'#'+(e.kind.includes('主观')?'review':'quiz')+'/'+c.id)))}if(!items.length)card.append(el('p','尚无对应题目的实际作答记录。','kg-note'));out.append(card)}
  }update();return
 }
}
