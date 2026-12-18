import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import assert from 'node:assert/strict';

// Publication includes a real PNG for every foundation and study card. Preserve any
// recovered original; rasterize independent artwork, never a lecture fallback.
const dist='dist',p=join(dist,'data.json'),data=JSON.parse(readFileSync(p,'utf8'));
const signature='89504e470d0a1a0a';
let rendered=0, verified=0, required=0;
const counts={1:0,2:0,3:0};
for(const ch of data.chapters)for(const card of ch.cards.cards){
 const requiresPng=[1,2,3].includes(ch.round);if(requiresPng)required++;
 const artwork=card.status==='designed_svg'||(requiresPng&&card.status==='approved'&&card.image.endsWith('.svg'));
 if(artwork){
  const src=join(dist,card.image),dest=src.replace(/\.svg$/,'.png');
  assert.notEqual(src,dest,'card artwork must be SVG: '+src);
  const text=Array.from(readFileSync(src,'utf8').matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/gi),m=>m[1].replace(/<[^>]*>/g,'').replace(/\s+/g,''));
  assert.ok(!text.some(t=>t.includes('点睛')),'disallowed boilerplate in printed card: '+src);
  const run=spawnSync('rsvg-convert',['-w','1056','-h','1408','-o',dest,src],{encoding:'utf8'});
  assert.equal(run.status,0,run.stderr||String(run.error||'PNG render failed'));
  const bytes=readFileSync(dest);
  assert.equal(bytes.readUInt32BE(16),1056);assert.equal(bytes.readUInt32BE(20),1408);
  card.image=card.image.replace(/\.svg$/,'.png');card.sourceFormat='svg';
  card.originalStatus??=card.status;card.status='png_rendered';card.imageFormat='png';rendered++;
 }
 if(requiresPng){
  assert.ok(card.image.endsWith('.png'),'gallery card requires PNG: '+ch.id+'/'+card.id);
  const image=join(dist,card.image);
  assert.ok(existsSync(image),'missing gallery PNG: '+image);
  const bytes=readFileSync(image);
  assert.equal(bytes.subarray(0,8).toString('hex'),signature,'not PNG: '+image);
  assert.equal(bytes.readUInt32BE(16)*4,bytes.readUInt32BE(20)*3,'not 3:4: '+image);
  if(!artwork&&card.status==='approved')card.imageFormat='png';
  verified++;counts[ch.round]++;
 }
}
assert.equal(verified,required);assert.ok(verified>0,'no publishable cards');
writeFileSync(p,JSON.stringify(data));console.log('Rendered '+rendered+' independent PNGs; verified '+verified+'/'+required+' PNGs (foundation '+counts[1]+', study '+counts[2]+', synthesis '+counts[3]+')');
