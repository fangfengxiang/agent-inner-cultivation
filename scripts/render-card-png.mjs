import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import assert from 'node:assert/strict';
// Export independent artwork as real PNG, never convert the rejected generic fallback cards.
const dist='dist',p=join(dist,'data.json'),data=JSON.parse(readFileSync(p,'utf8'));
let count=0;
for(const ch of data.chapters)for(const card of ch.cards.cards){
 if(card.status!=='designed_svg')continue;
 const src=join(dist,card.image),dest=src.replace(/\.svg$/,'.png');
 const run=spawnSync('rsvg-convert',['-w','1056','-h','1408','-o',dest,src],{encoding:'utf8'});
 assert.equal(run.status,0,run.stderr||String(run.error||'PNG render failed'));
 const bytes=readFileSync(dest);assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(bytes.readUInt32BE(16),1056);assert.equal(bytes.readUInt32BE(20),1408);
 card.image=card.image.replace(/\.svg$/,'.png');card.status='png_rendered';card.imageFormat='png';assert.ok(existsSync(join(dist,card.image)));count++;
}
writeFileSync(p,JSON.stringify(data));console.log('Rendered '+count+' independent knowledge-card PNGs');
