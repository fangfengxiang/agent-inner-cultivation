// Shared Markdown document export. No network service or screenshot conversion.
export function pagesPath(value,base){
 try{const u=new URL(value,base);if(/^https?:$/.test(u.protocol)&&/^(?:[^.]+\.)+github\.io$/i.test(u.hostname))return u.pathname+u.search+u.hash;}catch{}
 return null;
}
export function stripPagesText(value){
 return value.replace(/https?:\/\/(?:[a-z0-9-]+\.)+github\.io(?=\/|[?#\s]|$)/gi,'');
}
export async function preparePdfDocument(title,content){
 const doc=document;
 const sheet=doc.createElement('article');sheet.className='pdf-document';
 const heading=doc.createElement('h1');heading.textContent=title;
 const body=content.cloneNode(true);
 const first=body.firstElementChild;if(first?.matches('h1,h2')&&first.textContent.trim()===title.trim())first.remove();
 for(const a of body.querySelectorAll('a[href]')){
  const path=pagesPath(a.getAttribute('href'),location.href);
  if(path!==null||a.getAttribute('href').startsWith('#')){
   const span=doc.createElement('span');span.textContent=stripPagesText(a.textContent);a.replaceWith(span);
  }else a.href=a.href;
 }
 const walker=doc.createTreeWalker(body,NodeFilter.SHOW_TEXT);while(walker.nextNode())walker.currentNode.nodeValue=stripPagesText(walker.currentNode.nodeValue);
 for(const b of body.querySelectorAll('.lesson-figure-trigger'))b.replaceWith(...b.childNodes);
 for(const c of body.querySelectorAll('figcaption'))c.textContent=c.textContent.replace(/ · 点击放大$/,'');
 for(const img of body.querySelectorAll('img')){img.loading='eager';img.src=img.src;}
 sheet.append(heading,body);doc.body.append(sheet);
 await Promise.all([...sheet.querySelectorAll('img')].map(img=>img.decode()));
 if(doc.fonts)await doc.fonts.ready;
 doc.title=title;doc.body.classList.add('pdf-printing');return sheet;
}
