import test from 'node:test';import assert from 'node:assert/strict';import {pagesPath,stripPagesText,isInternalPdfLink} from '../site/pdf-export.js';
test('strip GitHub Pages hosts only, preserve paths and external links',()=>{const base='https://fangfengxiang.github.io/agent-inner-cultivation/';assert.equal(pagesPath('https://other.github.io/a?q=1#b',base),'/a?q=1#b');assert.equal(pagesPath('chapters/a.md',base),'/agent-inner-cultivation/chapters/a.md');assert.equal(pagesPath('https://github.com/a/b',base),null);assert.equal(pagesPath('https://github.io.example.com/a',base),null);assert.equal(stripPagesText('https://other.github.io/a https://example.org/b'),'/a https://example.org/b');});
test('drop same-origin and Pages annotations, keep external links',()=>{
 const base='http://127.0.0.1:34567/#practice/example';
 assert.equal(isInternalPdfLink('references.md',base),true);
 assert.equal(isInternalPdfLink('#inquiry/example',base),true);
 assert.equal(isInternalPdfLink('https://other.github.io/a',base),true);
 assert.equal(isInternalPdfLink('https://github.com/a/b',base),false);
 assert.equal(isInternalPdfLink('https://github.io.example.com/a',base),false);
 assert.equal(stripPagesText('见 fangfengxiang.github.io/project/p。或 (https://other.github.io/a)；https://github.com/a/b'),'见 /project/p。或 (/a)；https://github.com/a/b');
 assert.equal(stripPagesText('https://other.github.io.example.com/a'),'https://other.github.io.example.com/a');
});
