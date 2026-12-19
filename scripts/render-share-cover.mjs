import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

// Approved artwork, not a reconstructed illustration. Preserve composition and seal.
const source=readFileSync('site/share-cover-v5.webp');
assert.equal(createHash('sha256').update(source).digest('hex'),'f3dbc81aa6c0a032989ce2400609f01ccf6d8e112953ef973d4e44d6eaf4147c');
assert.equal(source.subarray(0,4).toString(),'RIFF');
assert.equal(source.subarray(8,12).toString(),'WEBP');
const html=readFileSync('dist/index.html','utf8');
const url='https://fangfengxiang.github.io/agent-inner-cultivation/share-cover-v5.jpg';
for(const tag of [
 '<meta property="og:image" content="'+url+'">',
 '<meta name="twitter:image" content="'+url+'">',
 '<meta property="og:image:type" content="image/jpeg">',
 '<meta property="og:image:width" content="600">',
 '<meta property="og:image:height" content="600">'
])assert.ok(html.includes(tag),'Missing share metadata: '+tag);
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage();
 const data=await page.evaluate(async src=>{
  const image=new Image();image.src=src;await image.decode();
  if(image.naturalWidth!==600||image.naturalHeight!==600)throw Error('Unexpected cover dimensions');
  const canvas=document.createElement('canvas');canvas.width=600;canvas.height=600;
  canvas.getContext('2d').drawImage(image,0,0);
  return {jpeg:canvas.toDataURL('image/jpeg',0.94).split(',')[1],png:canvas.toDataURL('image/png').split(',')[1]};
 },'data:image/webp;base64,'+source.toString('base64'));
 const jpeg=Buffer.from(data.jpeg,'base64'),png=Buffer.from(data.png,'base64');
 assert.equal(jpeg.subarray(0,2).toString('hex'),'ffd8');
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(png.readUInt32BE(16),600);assert.equal(png.readUInt32BE(20),600);
 writeFileSync('dist/share-cover-v5.jpg',jpeg);
 writeFileSync('dist/share-cover.png',png);
 console.log('Verified approved 600×600 mist-and-seal cover:',jpeg.length,'bytes; legacy PNG preserved');
}finally{await browser.close()}
