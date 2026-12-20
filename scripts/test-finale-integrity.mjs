import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
const locked = JSON.parse(readFileSync('rounds/round-03-finales-integrity.json','utf8'));
for (const chapter of locked.chapters) {
 test('full lesson archival lock: '+chapter.path, () => {
  const bytes = readFileSync(chapter.path);
  const text = bytes.toString('utf8');
  const blob = createHash('sha1').update(Buffer.from('blob '+bytes.length+'\0')).update(bytes).digest('hex');
  assert.equal(blob,chapter.gitBlobSha1,'Complete lesson changed. Review the actual full text and deliberately update its integrity record; never replace it with a summary.');
  assert.equal(text.length,chapter.characters);
  const diagrams = [...new Set([...text.matchAll(/!\[[^\]]*\]\((diagrams\/[^)]+\.svg)\)/g)].map(m=>m[1]))];
  assert.equal(diagrams.length,chapter.diagrams);
  for (const diagram of diagrams) assert.ok(existsSync(join(dirname(chapter.path),diagram)),'Missing '+diagram);
 });
}
