// A deterministic teaching fixture, not a real Agent or database evaluation.
function experiment(){
 const rows=new Map([["A|P1|M","10000"],["A|P2|M","0"],["B|P1|M","90000"],["A|P1|N","8000"]]);
 const allowed=new Set(["A"]);const snapshot="v1";let reads=0;
 const query=(requests,version=snapshot)=>{
  const cache=new Map();
  return requests.map(r=>{
   if(!allowed.has(r.org))return {status:"denied"};
   if(version!==snapshot)return {status:"version_mismatch"};
   const k=[r.org,r.period,r.metric].join("|");
   if(!cache.has(k)){reads++;cache.set(k,rows.has(k)?{status:"ok",value:rows.get(k),unit:"cent",snapshot}:{status:"missing",snapshot});}
   return {...cache.get(k)};
  });
 };
 const growth=(current,prior)=>{
  if(current.status!=="ok"||prior.status!=="ok")return {status:"insufficient"};
  const p=BigInt(prior.value);if(p===0n)return {status:"undefined"};
  const c=BigInt(current.value);return {status:"ok",basisPoints:String((c-p)*10000n/p)};
 };
 let checks=0;const assert=(x,label)=>{if(!x)throw Error(label);checks++};
 const a={org:"A",period:"P1",metric:"M"},b={org:"A",period:"P2",metric:"M"},c={org:"A",period:"P3",metric:"M"};
 const result=query([a,a,b,c,{...a,org:"B"}]);
 assert(result[0].value==="10000","known value");
 assert(result[1].value===result[0].value&&reads===3,"same batch dedup");
 assert(result[2].status==="ok"&&result[2].value==="0","valid zero");
 assert(result[3].status==="missing","missing not zero");
 assert(result[4].status==="denied"&&!Object.hasOwn(result[4],"value"),"denied has no value");
 assert(growth(result[2],result[0]).basisPoints==="-10000","exact change in basis points");
 assert(growth(result[0],result[2]).status==="undefined","zero denominator");
 assert(growth(result[3],result[0]).status==="insufficient","missing propagates");
 assert(query([a],"v2")[0].status==="version_mismatch"&&reads===3,"version mismatch no read");
 return {checks,reads,results:result};
}
console.log(JSON.stringify(experiment(),null,2));
