import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

// Preserve the approved generated artwork, including the seal beside Agent.
const source=readFileSync('site/share-cover-v4.jpg');
assert.equal(createHash('sha256').update(source).digest('hex'),'e9e3b6d6abed49b35248474bf911b47af68bcaae35d698a51f315c4d97a03881');
assert.equal(source.subarray(0,2).toString('hex'),'ffd8');
assert.deepEqual(readFileSync('dist/share-cover-v4.jpg'),source);
const html=readFileSync('dist/index.html','utf8');
const url='https://fangfengxiang.github.io/agent-inner-cultivation/share-cover-v4.jpg';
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
  // Keep the old public PNG URL functional for clients with cached metadata.
  const canvas=document.createElement('canvas');canvas.width=600;canvas.height=600;
  canvas.getContext('2d').drawImage(image,0,0);
  return canvas.toDataURL('image/png').split(',')[1];
 },'data:image/jpeg;base64,'+source.toString('base64'));
 const png=Buffer.from(data,'base64');
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(png.readUInt32BE(16),600);assert.equal(png.readUInt32BE(20),600);
 writeFileSync('dist/share-cover.png',png);
 console.log('Verified approved 600×600 JPEG share cover:',source.length,'bytes; legacy PNG preserved');
}finally{await browser.close()}
