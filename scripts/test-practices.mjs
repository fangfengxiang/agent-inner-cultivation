import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {loadInquiries} from './inquiries.mjs';
import {loadPractices} from './practices.mjs';
const chapters=JSON.parse(readFileSync('site/catalog.json','utf8')).chapters;
const inquiries=loadInquiries(chapters), practices=loadPractices(inquiries);
test('practice has bidirectional inquiry links and unique diagram references',()=>{
 const p=practices.find(x=>x.id==='001-agent-state-practice');
 assert.ok(p);assert.ok(p.inquiries.includes('009-agent-state-engineering'));
 assert.ok(p.body.includes('#inquiry/009-agent-state-engineering'));
 assert.equal([...p.body.matchAll(/!\[[^\]]*\]\(diagrams\//g)].length,p.lessonDiagrams.length);
 assert.ok(p.assets.includes('models/run-state.json'));assert.ok(p.assets.includes('models/schema.sql'));
});
test('inquiry 009 remains principle-focused and implementation assets are separated',()=>{
 const q=inquiries.find(x=>x.id==='009-agent-state-engineering');
 assert.doesNotMatch(q.body,/阿里云|AgentCore|Redis|MySQL|PostgreSQL|Doris|schema\.sql/);
 assert.ok(!existsSync(q.path+'/models/schema.sql'));
 assert.ok(!existsSync(q.path+'/diagrams/06-storage.svg'));
});
