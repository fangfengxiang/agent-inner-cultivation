import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
// Standalone teaching model. Neither Pi nor an LLM is imported.
const dir=mkdtempSync(join(tmpdir(),'roam-mechanism-'));
let db;
const path=join(dir,'local.db');
try {
 db=new DatabaseSync(path);
 db.exec("CREATE TABLE task(id TEXT PRIMARY KEY, phase TEXT NOT NULL); CREATE TABLE transcript(id TEXT PRIMARY KEY, message TEXT NOT NULL); CREATE TABLE plan(id TEXT PRIMARY KEY, done INTEGER NOT NULL); INSERT INTO plan VALUES ('p1',0);");
 const submit=id=>db.prepare("INSERT OR IGNORE INTO task VALUES (?, 'pending')").run(id);
 submit('job-42'); submit('job-42');
 assert.equal(db.prepare('SELECT count(*) AS n FROM task').get().n,1);
 db.close();db=new DatabaseSync(path);
 assert.equal(db.prepare('SELECT phase FROM task WHERE id=?').get('job-42').phase,'pending');
 // Local state and transcript commit atomically; force rollback.
 db.exec('BEGIN');
 db.prepare("UPDATE task SET phase='done' WHERE id=?").run('job-42');
 db.prepare("INSERT INTO transcript VALUES (?,?)").run('job-42','finished');
 db.exec('ROLLBACK');
 assert.equal(db.prepare('SELECT phase FROM task').get().phase,'pending');
 assert.equal(db.prepare('SELECT count(*) AS n FROM transcript').get().n,0);
 // Represent external service with a separate in-memory map surviving local DB reopen.
 let debits=0; const externalKeys=new Set();
 const external=(key)=>{if(!externalKeys.has(key)){externalKeys.add(key);debits++}};
 external('job-42/debit'); // external action succeeds before local checkpoint
 db.close();db=new DatabaseSync(path);
 assert.equal(db.prepare('SELECT phase FROM task').get().phase,'pending');
 external('job-42/debit'); // same business-level key, no second effect
 assert.equal(debits,1);
 db.exec('BEGIN');
 db.prepare("UPDATE task SET phase='done' WHERE id=?").run('job-42');
 db.prepare("INSERT INTO transcript VALUES (?,?)").run('job-42','finished');
 db.prepare("UPDATE plan SET done=1 WHERE id='p1'").run();
 db.exec('COMMIT');
 assert.equal(db.prepare('SELECT phase FROM task').get().phase,'done');
 assert.equal(db.prepare('SELECT count(*) AS n FROM transcript').get().n,1);
 assert.equal(db.prepare('SELECT done FROM plan').get().done,1);
 // Without durable external dedup, two attempts are two effects.
 let unsafe=0; unsafe++;unsafe++;assert.equal(unsafe,2);
 console.log('PASS: duplicate submission 1; reopen pending; rollback leaves no transcript; idempotent external effect 1 vs naive 2; state+transcript+task atomic commit.');
} finally {db?.close();rmSync(dir,{recursive:true,force:true});}
