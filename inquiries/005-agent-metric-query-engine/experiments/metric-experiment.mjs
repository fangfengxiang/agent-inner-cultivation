// Standalone teaching experiment; not a Doris or Agent benchmark.
function runExperiment(){
  // Educational fixture. Values and aggregation rules are invented, not production semantics.
  const rows=[{id:"A",x:100n,y:80n},{id:"B",x:900n,y:360n}];
  const metrics=["delta","ratio"];
  let passed=0;const results=[];
  const check=(name,actual,expected)=>{if(actual!==expected)throw Error(`${name}: ${actual} != ${expected}`);passed++;results.push({name,actual:String(actual),expected:String(expected),status:"PASS"})};
  // Ratios in this fixture are represented as exact basis points, rounded toward zero.
  function makeEngine(data,share){
    let reads=0; const cache=new Map();
    const get=(r,id)=>{const key=r.id+":"+id;if(share&&cache.has(key))return cache.get(key);let v;if(id==="x"||id==="y"){reads++;v=r[id]??null;}else if(id==="delta"){const x=get(r,"x"),y=get(r,"y");v=x===null||y===null?null:x-y;}else if(id==="ratio"){const d=get(r,"delta"),x=get(r,"x");v=d===null||x===null||x===0n?null:d*10000n/x;}else throw Error("unknown metric");if(share)cache.set(key,v);return v};
    const cells=data.map(r=>Object.fromEntries(metrics.map(m=>[m,get(r,m)])));
    const rollup=m=>cells.some(c=>c[m]===null)?null:cells.reduce((s,c)=>s+c[m],0n)/(m==="ratio"?BigInt(cells.length):1n);
    return {delta:rollup("delta"),ratio:rollup("ratio"),reads,cells};
  }
  const naive=makeEngine(rows,false), shared=makeEngine(rows,true);
  check("derived delta, then sum",naive.delta,560n);
  check("derive ratios, then configured arithmetic mean",naive.ratio,4000n);
  check("shared DAG preserves delta",shared.delta,naive.delta);
  check("shared DAG preserves ratio",shared.ratio,naive.ratio);
  check("different weighted-ratio contract is not interchangeable",560n*10000n/1000n,5600n);
  check("naive leaf accesses (not SQL calls)",naive.reads,10);
  check("shared leaf accesses (not SQL calls)",shared.reads,4);
  const changed=makeEngine([{...rows[0],y:60n},rows[1]],true);
  check("changed input refreshes dependent delta",changed.delta,580n);
  check("changed input refreshes dependent ratio",changed.ratio,5000n);
  check("missing value propagates",makeEngine([{id:"A",x:100n},rows[1]],true).delta,null);
  check("zero denominator is not zero ratio",makeEngine([{id:"A",x:0n,y:0n},rows[1]],true).ratio,null);
  return {passed,results,naiveLeafAccesses:naive.reads,sharedLeafAccesses:shared.reads};
}
const report = runExperiment();
console.log(JSON.stringify(report, null, 2));
