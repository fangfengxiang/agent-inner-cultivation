// Synthetic task with a fixed selection rule; no LLM, network or Doris benchmark.
function experiment(){
 const data={A:[[100,80],[100,70]],B:[[100,60],[100,60]],C:[[100,50],[80,60]],D:[[100,50],[110,50]]};
 const orgs=Object.keys(data),periods=[0,1],metrics=["M","X","Y"];
 const key=(o,p,m)=>`${o}|${p}|${m}`;
 function engine(){
  let calls=0,reads=0;
  return {query(blocks){
    calls++;const out=new Map();
    for(const b of blocks)for(const o of b.orgs)for(const p of b.periods)for(const m of b.metrics){
      if(!Object.hasOwn(data,o)||!periods.includes(p)||!metrics.includes(m))throw Error("outside fixture scope");
      const k=key(o,p,m);if(out.has(k))continue;
      reads++;const [x,y]=data[o][p];out.set(k,m==="M"?x-y:m==="X"?x:y);
    }return out;
   },stats(){return {calls,coordinates:reads}}};
 }
 const initial={orgs,periods,metrics:["M"]};
 const affected=results=>orgs.filter(o=>results.get(key(o,1,"M"))<results.get(key(o,0,"M")));
 const targeted=os=>({orgs:os,periods,metrics:["X","Y"]});
 const point=engine(),batch=engine(),eager=engine();
 function points(e,b){const out=new Map();for(const o of b.orgs)for(const p of b.periods)for(const m of b.metrics)for(const [k,v] of e.query([{orgs:[o],periods:[p],metrics:[m]}]))out.set(k,v);return out;}
 const p1=points(point,initial),p2=points(point,targeted(affected(p1)));
 const b1=batch.query([initial]),b2=batch.query([targeted(affected(b1))]);
 const all=eager.query([{orgs,periods,metrics}]);
 const equal=(a,b)=>a.size===b.size&&[...a].every(([k,v])=>b.get(k)===v);
 const explanation=(values,o)=>({dX:values.get(key(o,1,"X"))-values.get(key(o,0,"X")),dY:values.get(key(o,1,"Y"))-values.get(key(o,0,"Y"))});
 let checks=0;const assert=(ok,label)=>{if(!ok)throw Error(label);checks++};
 assert(b1.size===8,"first wave coverage");
 assert(affected(b1).join(",")==="C","selection");
 assert(b2.size===4&&[...b2.keys()].every(k=>k.startsWith("C|")),"targeted second wave");
 assert(equal(p1,b1)&&equal(p2,b2),"point and batch equivalent");
 assert([...b1,...b2].every(([k,v])=>all.get(k)===v),"eager equivalent on needed facts");
 const d=explanation(b2,"C");
 assert(d.dX===-20&&d.dY===10,"component deltas");
 assert(d.dX-d.dY===b1.get(key("C",1,"M"))-b1.get(key("C",0,"M")),"arithmetic reconciliation");
 assert(point.stats().calls===12&&batch.stats().calls===2&&eager.stats().calls===1,"tool invocation counts");
 assert(point.stats().coordinates===12&&batch.stats().coordinates===12&&eager.stats().coordinates===24,"coordinates");
 const probe=engine(),mixed=probe.query([{orgs:["A"],periods:[0],metrics:["M"]},{orgs:["C"],periods:[1],metrics:["X"]},{orgs:["A"],periods:[0],metrics:["M"]}]);
 assert(mixed.size===2&&probe.stats().coordinates===2&&!mixed.has(key("A",1,"X")),"deduplicate exact coordinates, preserve blocks");
 return {checks,affected:affected(b1),explanation:d,point:point.stats(),batch:batch.stats(),eager:eager.stats()};
}
console.log(JSON.stringify(experiment(),null,2));
