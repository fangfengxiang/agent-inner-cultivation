import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, writeFile, readFile, rm, readdir, symlink, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Requires the exact upstream file-tools.mjs (see README and source digest).
// No model, credentials, shell tools, or real Downloads involved.
const source = process.env.OPENWORKER_FILE_TOOLS;
if (!source) throw Error('Set OPENWORKER_FILE_TOOLS to the pinned file-tools.mjs');
const {fileTools} = await import(pathToFileURL(resolve(source)));
async function fixture(t) {
  const home = await mkdtemp(join(tmpdir(), 'guanlan-openworker-'));
  t.after(() => rm(home,{recursive:true,force:true}));
  const root=join(home,'files'), outside=join(home,'outside');
  await mkdir(root); await mkdir(outside);
  await writeFile(join(root,'note.txt'),'meeting: sample');
  await writeFile(join(root,'secret.txt'),'DEMO_TOKEN_ABCDEF123456');
  await writeFile(join(outside,'outside.txt'),'outside');
  const activity=[];
  const {tools}=await fileTools(root,e=>activity.push(e));
  const ctx={workspace:root,signal:new AbortController().signal,sessionId:'test-session',turnId:'test-turn',callId:'test-call',progress:async()=>{}};
  const call=(name,args,c=ctx)=>tools[name].execute(args,c);
  return {root,outside,activity,ctx,call};
}
test('upstream: list and read synthetic file',async t=>{
  const {call}=await fixture(t);
  assert.deepEqual((await call('list_files',{path:'.'})).map(x=>x.name).sort(),['note.txt','secret.txt']);
  assert.equal((await call('read_file',{path:'note.txt'})).text,'meeting: sample');
});
test('upstream: create directory and move without changing file bytes',async t=>{
  const {call,root}=await fixture(t);
  assert.equal((await call('create_directory',{path:'meeting'})).created,'meeting');
  assert.deepEqual((await call('move_file',{from:'note.txt',to:'meeting/note.txt'})).moved,{from:'note.txt',to:'meeting/note.txt'});
  assert.equal(await readFile(join(root,'meeting/note.txt'),'utf8'),'meeting: sample');
  await assert.rejects(stat(join(root,'note.txt')),{code:'ENOENT'});
});
test('upstream: reject traversal, absolute paths and wrong workspace',async t=>{
  const {call,ctx,outside}=await fixture(t);
  await assert.rejects(call('read_file',{path:'../outside/outside.txt'}));
  await assert.rejects(call('read_file',{path:join(outside,'outside.txt')}));
  await assert.rejects(call('read_file',{path:'note.txt'},{...ctx,workspace:outside}),/Wrong workspace/);
  assert.equal(await readFile(join(outside,'outside.txt'),'utf8'),'outside');
});
test('upstream: symlinks cannot be read or listed',async t=>{
  const {call,root,outside}=await fixture(t);
  await symlink(join(outside,'outside.txt'),join(root,'link.txt'));
  await assert.rejects(call('read_file',{path:'link.txt'}),/Symlinks/);
  assert.ok(!(await call('list_files',{path:'.'})).some(x=>x.name==='link.txt'));
});
test('upstream: existing destination is not overwritten',async t=>{
  const {call,root}=await fixture(t);
  await assert.rejects(call('move_file',{from:'note.txt',to:'secret.txt'}),{code:'EEXIST'});
  assert.equal(await readFile(join(root,'secret.txt'),'utf8'),'DEMO_TOKEN_ABCDEF123456');
  assert.equal(await readFile(join(root,'note.txt'),'utf8'),'meeting: sample');
});
test('upstream: delete only empty non-root directory',async t=>{
  const {call}=await fixture(t);
  await assert.rejects(call('delete_directory',{path:'.'}),/Cannot remove/);
  await call('create_directory',{path:'meeting'});
  await call('move_file',{from:'note.txt',to:'meeting/note.txt'});
  await assert.rejects(call('delete_directory',{path:'meeting'}));
  await call('create_directory',{path:'empty'});
  assert.equal((await call('delete_directory',{path:'empty'})).removed,'empty');
});
test('upstream: oversized file and cancelled call rejected',async t=>{
  const {call,root,ctx}=await fixture(t);
  await writeFile(join(root,'large.txt'),'x'.repeat(65537));
  await assert.rejects(call('read_file',{path:'large.txt'}),/small regular file/);
  const c=new AbortController();c.abort();
  await assert.rejects(call('read_file',{path:'note.txt'},{...ctx,signal:c.signal}));
});
test('teaching simulation: policy blocks read before dispatch',async t=>{
  const {call,activity}=await fixture(t);
  const policyRead=async path=>path==='secret.txt'?{executed:false}:await call('read_file',{path});
  assert.deepEqual(await policyRead('secret.txt'),{executed:false});
  assert.equal(activity.length,0);
  assert.equal((await policyRead('note.txt')).text,'meeting: sample');
  assert.equal(activity.length,1);
});
test('teaching simulation: tool result redacted before fake model receives it',async t=>{
  const {call}=await fixture(t);
  const raw=await call('read_file',{path:'secret.txt'});
  const safe={text:raw.text.replace(/DEMO_TOKEN_[A-Za-z0-9]{12}/g,'[redacted]')};
  const fakeModelInput=JSON.stringify(safe);
  assert.equal(raw.text,'DEMO_TOKEN_ABCDEF123456');
  assert.ok(!fakeModelInput.includes('ABCDEF123456'));
  assert.equal(safe.text,'[redacted]');
});
test('teaching simulation: denied mutation dispatches nothing; allow moves once',async t=>{
  const {call,root,activity}=await fixture(t);
  await call('create_directory',{path:'meeting'});activity.length=0;
  const proposed={from:'note.txt',to:'meeting/note.txt'};
  const apply=async approved=>approved?call('move_file',proposed):{executed:false};
  assert.deepEqual(await apply(false),{executed:false});
  assert.equal(activity.length,0);assert.equal(await readFile(join(root,'note.txt'),'utf8'),'meeting: sample');
  await apply(true);
  assert.equal(activity.length,1);assert.equal(await readFile(join(root,'meeting/note.txt'),'utf8'),'meeting: sample');
});
