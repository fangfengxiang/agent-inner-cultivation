import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

// The approved artwork, resized for square chat thumbnails, is kept as a compact
// source asset. Decode it into a conventional PNG, never redraw or alter the composition.
const source=readFileSync('site/share-cover.avif');
assert.equal(createHash('sha256').update(source).digest('hex'),'261ab284b9cefdd65270da9718b06d758b0db5904e6b7b0be1886e3ef1b0c51c');
const html=readFileSync('dist/index.html','utf8');
const url='https://fangfengxiang.github.io/agent-inner-cultivation/share-cover.png';
assert.ok(html.includes('<meta property="og:image" content="'+url+'">'));
assert.ok(html.includes('<meta name="twitter:image" content="'+url+'">'));
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage();
 const data=await page.evaluate(async src=>{
  const image=new Image();image.src=src;await image.decode();
  if(image.naturalWidth!==300||image.naturalHeight!==300)throw Error('Unexpected cover dimensions');
  const canvas=document.createElement('canvas');canvas.width=300;canvas.height=300;
  canvas.getContext('2d').drawImage(image,0,0);
  return canvas.toDataURL('image/png').split(',')[1];
 },'data:image/avif;base64,'+source.toString('base64'));
 const png=Buffer.from(data,'base64');
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(png.readUInt32BE(16),300);assert.equal(png.readUInt32BE(20),300);
 writeFileSync('dist/share-cover.png',png);
 console.log('Verified approved 300×300 share PNG:',png.length,'bytes');
}finally{await browser.close()}
