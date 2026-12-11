// Synthetic teaching fixture; no actual database, LLM or external action.
function demo(){
 const orders=[{id:"O1",region:"East",status:"paid",total:10000},{id:"O2",region:"East",status:"paid",total:20000},{id:"O3",region:"West",status:"pending",total:40000}];
 const lines=[{order:"O1",line:1},{order:"O1",line:2},{order:"O2",line:1},{order:"O3",line:1}];
 const paid=orders.filter(o=>o.status==="paid");
 const correct=paid.reduce((s,o)=>s+o.total,0);
 const joined=lines.flatMap(l=>paid.filter(o=>o.id===l.order));
 const fanout=joined.reduce((s,o)=>s+o.total,0);
 const distinctByIdentity=[...new Map(joined.map(o=>[o.id,o])).values()].reduce((s,o)=>s+o.total,0);
 const state={available:10,version:1};const predict=(s,q)=>q>0&&q<=s.available?{available:s.available-q,version:s.version+1}:null;
 const predicted=predict(state,3);const afterConcurrent={available:8,version:2};
 const commit=(s,q,expected,authorized)=>!authorized?{status:"denied"}:s.version!==expected?{status:"conflict"}:predict(s,q)?{status:"ok",state:predict(s,q)}:{status:"rejected"};
 let checks=0;const check=(v,n)=>{if(!v)throw Error(n);checks++};
 check(correct===30000,"correct population and grain");check(fanout===40000,"fanout counterexample");check(distinctByIdentity===correct,"identity-based de-dup for fixture");check(orders.reduce((s,o)=>s+o.total,0)===70000,"filter changes population");check(predicted.available===7,"prediction");check(state.available===10,"simulation does not mutate");check(commit(afterConcurrent,3,1,true).status==="conflict","stale observation rejected");check(commit(afterConcurrent,3,2,true).state.available===5,"new state yields different result");check(commit(state,3,1,false).status==="denied","authorization");check(commit(state,11,1,true).status==="rejected","capacity");return {checks,correct,fanout,unfiltered:70000,predicted,concurrent:afterConcurrent,verified:commit(afterConcurrent,3,2,true)};
}
console.log(JSON.stringify(demo(), null, 2));
