import test from 'node:test';import assert from 'node:assert/strict';import {parseRound,roundChapters,roundRoute,resolveRoundRoute} from '../site/rounds.js';
const chapters=[{id:'01-agent-fundamentals',round:1},{id:'r02-model',round:2}];
test('existing chapter IDs resolve their original round',()=>{assert.deepEqual(resolveRoundRoute(chapters,'01-agent-fundamentals',2),{round:1,chapter:chapters[0]})});
test('round selection cannot fall back to a chapter in another round',()=>{assert.deepEqual(resolveRoundRoute(chapters,'round-3',1),{round:3,chapter:undefined})});
test('new round has an independent first chapter',()=>{assert.deepEqual(resolveRoundRoute(chapters,'round-2',1),{round:2,chapter:chapters[1]});assert.deepEqual(roundChapters(chapters,1),[chapters[0]])});
test('invalid chapter routes do not silently load another chapter',()=>{assert.equal(resolveRoundRoute(chapters,'not-found',2).chapter,undefined)});
test('round routes and legacy defaults',()=>{assert.equal(parseRound('round-2'),2);assert.equal(parseRound('round-4'),null);assert.equal(roundRoute('quiz',2),'#quiz/round-2');assert.equal(resolveRoundRoute(chapters,undefined,2).chapter.id,'r02-model')});
