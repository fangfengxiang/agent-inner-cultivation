import assert from 'node:assert/strict'
// 单租户、单词条、完整快照。用字符串比较模拟是否需要重新嵌入。
let state={rev:0}, calls=0
function apply(row) {
  if(row.rev<=state.rev) return
  if(row.deleted){state={rev:row.rev,deleted:true};return}
  const input=JSON.stringify([row.model,row.name,row.description])
  if(input!==state.input) calls++
  state={...row,input}
}
const base={name:'分摊后经营利润率',description:'扣除总部摊派后的经营利润占收入比例',model:'demo1',alias:'摊后利润率',allow:true,formula:'F1'}
const events=[
  {...base,rev:1},
  {...base,rev:2,alias:'扣摊后利润率'},
  {...base,rev:3,formula:'F2'},
  {...base,rev:4,description:'扣除管理费及共享服务费后的经营利润占收入比例'},
  {...base,rev:5,description:'扣除管理费及共享服务费后的经营利润占收入比例',allow:false},
  {rev:6,deleted:true}
]
for(let i=2;i<=4;i++) events[i].alias=events[1].alias
for(let i=3;i<=4;i++) events[i].formula='F2'
const resolve=(source)=>source.deleted||!source.allow?'deny':source.rev===state.rev?'valid':'read-source'
for(const [i,e] of events.entries()){
  if(i===4) assert.equal(resolve(e),'deny')
  if(i===2) assert.equal(resolve(e),'read-source')
  apply(e); apply(e)
  assert.equal(calls,[1,1,1,2,2,2][i])
  assert.equal(state.rev,e.rev)
  if(i===1) assert.equal(state.alias,'扣摊后利润率')
  if(i===2) assert.equal(state.formula,'F2')
}
function permute(a,p=[]){
  if(!a.length){
    state={rev:0}
    for(const e of p) apply(e)
    assert.deepEqual(state,{rev:6,deleted:true})
    return 1
  }
  return a.reduce((n,e,i)=>n+permute(a.filter((_,j)=>j!==i),[...p,e]),0)
}
console.log('ordered input changes:',calls)
console.log('orders checked:',permute(events))
state={rev:0}
apply(events[0]);apply(events[3])
assert.equal(resolve(events[4]),'deny')
apply(events[5]) // 对账从源端取得删除记录
apply(events[2])
assert.deepEqual(state,{rev:6,deleted:true})
console.log('repair and stale replay: OK')
