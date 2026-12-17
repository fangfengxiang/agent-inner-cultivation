#!/usr/bin/env python3
"""Direct PNG editorial rendering, not old SVG rasterization."""
import json,hashlib,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parents[1]
W,H=1086,1448
paper='#f5f1e6';ink='#153c2d';muted='#496b5c';line='#587969';pale='#e5e9dc';soft='#f1f1e6';deep='#c8d8c7';red='#923b28'
def font(z,b=False):
 return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-'+('Bold' if b else 'Regular')+'.ttc',z,index=2)
def render(ch,record):
 title,sub,mode,*rest=record;items=rest[:-1];foot=rest[-1]
 im=Image.new('RGB',(W,H),paper);d=ImageDraw.Draw(im)
 def t(x,y,s,z=35,col=ink,a='mm',b=False):d.text((x,y),s,font=font(z,b),fill=col,anchor=a)
 def fit(s,z,w,b=False):
  while z>23 and d.textlength(s,font=font(z,b))>w:z-=1
  return z
 def wrap(s,z,w):
  rows=[];cur=''
  for c in s:
   if cur and d.textlength(cur+c,font=font(z))>w:rows.append(cur);cur=c
   else:cur+=c
  if cur:rows.append(cur)
  return rows
 def p(x,y,s,z,w,col=muted,a='mm'):
  for i,v in enumerate(wrap(s,z,w)):t(x,y+i*z*1.35,v,z,col,a)
 def l(a,b):d.line([a,b],fill=line,width=2)
 def arr(a,b):
  l(a,b);v=math.atan2(b[1]-a[1],b[0]-a[0])
  for e in [-1,1]:l(b,(b[0]-15*math.cos(v+e*.58),b[1]-15*math.sin(v+e*.58)))
 def node(x,y,w,h,s,active=False,circle=False):
  a,_,b=s.partition('／');bg=ink if active else pale;col=paper if active else ink
  box=(int(x-w/2),int(y-h/2),int(x+w/2),int(y+h/2))
  if circle:d.ellipse(box,fill=bg,outline=line,width=2)
  else:d.rounded_rectangle(box,radius=17,fill=bg,outline=line,width=2)
  if b:
   z=26 if w>=280 else 23;rows=wrap(b,z,w-34)
   offset=(len(rows)-1)*z*.67
   t(x,y-19-offset,a,fit(a,38,w-36,True),col,b=True)
   p(x,y+27-offset,b,z,w-34,paper if active else muted)
  else:t(x,y,a,fit(a,40,w-30,True),col,b=True)
 for i,(c,y,amp) in enumerate([('#e9ebde',1352,18),('#e1e6d8',1373,15),('#d7dfd0',1397,12)]):
  d.polygon([(25,1423)]+[(x,y+int(amp*math.sin(x/185+i*.7))) for x in range(25,1062,8)]+[(1061,1423)],fill=c)
 d.rectangle((25,25,1061,1423),outline=line,width=2)
 t(77,96,'Agent 内功心法',44,ink,'lm');t(77,151,'研习篇 · 第'+ch+'章',34,muted,'lm')
 l((77,186),(692,186));d.rounded_rectangle((977,77,1026,178),radius=15,fill=red)
 t(1001,108,'内',30,paper);t(1001,151,'功',30,paper)
 t(77,304,title,fit(title,76,930,True),ink,'lm',True);p(80,390,sub,32,930,muted,'lm')
 if mode=='loop':
  pts=[(543,520),(852,775),(543,1030),(234,775)]
  for i,(x,y) in enumerate(pts):
   u,v=pts[(i+1)%4];dx=u-x;dy=v-y;q=math.hypot(dx,dy)
   arr((x+dx*160/q,y+dy*110/q),(u-dx*160/q,v-dy*110/q))
  for i,s in enumerate(items):node(*pts[i],285,148,s,i==0)
  d.ellipse((468,700,618,850),outline=line,width=2,fill=soft);t(543,775,'循环',34)
 elif mode=='flow':
  ys=[535+i*490/(len(items)-1) for i in range(len(items))]
  for a,b in zip(ys,ys[1:]):arr((543,a+61),(543,b-63))
  for i,(y,s) in enumerate(zip(ys,items)):node(543,y,690,120,s,i==len(items)-1)
 elif mode=='compare':
  for i,(x,s) in enumerate(zip([305,781],items)):
   a,_,b=s.partition('／');d.ellipse((x-173,550,x+173,896),fill=soft if i==0 else pale,outline=line,width=2)
   t(x,665,a,fit(a,44,305,True),b=True);p(x,745,b,29,280)
  l((478,724),(608,724))
 elif mode=='bridge':
  l((217,760),(869,760))
  for i,(x,s) in enumerate(zip([217,543,869],items)):
   w=310 if i==1 else 255;node(x,760,w,w,s,i==1,True)
 elif mode=='layers':
  for i,s in enumerate(items):node(543,535+i*150,850-i*95,128,s,i==len(items)-1)
 elif mode=='nested':
  d.rounded_rectangle((105,490,981,940),radius=35,fill=pale,outline=line,width=2)
  a,_,b=items[0].partition('／');t(543,555,a,46,b=True);p(543,616,b,29,750)
  node(543,762,570,140,items[1],True);arr((543,940),(543,984));node(543,1041,690,112,items[2])
 elif mode in ('fork','merge','dag'):
  top=items[0] if mode!='merge' else None
  arms=items[1:4] if mode=='dag' else items[:-1] if mode=='merge' else items[1:]
  dest=items[-1] if mode in ('merge','dag') else None
  cy=725 if mode=='dag' else 610 if mode=='merge' else 840
  if top:node(543,535,730,120,top,True)
  for i,s in enumerate(arms):
   x=543+(i-(len(arms)-1)/2)*285
   if top:
    l((543,595),(543,cy-105));l((543,cy-105),(x,cy-105));arr((x,cy-105),(x,cy-76))
   if dest:
    l((x,cy+76),(x,953));l((x,953),(543,953))
   node(x,cy,260,148,s)
  if dest:arr((543,953),(543,993));node(543,1050,700,110,dest,True)
 elif mode=='hub':
  pts=[(543,525),(856,785),(543,1045),(230,785)]
  for x,y in pts:l((543,785),(x,y))
  for (x,y),s in zip(pts,items[1:]):node(x,y,242,140,s)
  node(543,785,235,235,items[0],True,True)
 elif mode=='network':
  for i,x in enumerate([305,781]):
   y=715;pts=[(x+136*math.cos(k*math.tau/5-math.pi/2),y+136*math.sin(k*math.tau/5-math.pi/2)) for k in range(5)]
   if i==0:
    for pt in pts:l((x,y),pt)
    d.ellipse((x-23,y-23,x+23,y+23),fill=ink)
   else:
    for j,pt in enumerate(pts):
     for other in pts[j+1:]:l(pt,other)
   for a,b in pts:d.ellipse((a-23,b-23,a+23,b+23),fill=deep,outline=line,width=2)
   a,_,b=items[i].partition('／');t(x,945,a,41,b=True);p(x,1000,b,29,375)
 elif mode=='grid':
  for i,s in enumerate(items):node([308,778][i%2],[620,915][i//2],420,210,s)
 elif mode=='bars':
  for i,(v,s) in enumerate(zip([99.968,32.768],items)):
   y=625+i*290;a,_,b=s.partition('／');t(120,y-64,a,36,ink,'lm',True)
   d.rounded_rectangle((120,y,966,y+76),radius=14,fill=soft,outline=line,width=2)
   d.rounded_rectangle((120,y,120+846*v/100,y+76),radius=14,fill=deep if i else muted)
   t(543,y+119,b,42,b=True)
 elif mode=='chain':
  xs=[130+i*206 for i in range(5)]
  for x,u in zip(xs,xs[1:]):arr((x+70,720),(u-70,720))
  for x,s in zip(xs,items):node(x,720,140,140,s,circle=True)
  t(543,910,'90.39%',100,b=True);t(543,1000,'整体成功概率（独立假设）',32,muted)
 elif mode in ('rows','principles'):
  n=len(items);step=min(158,670/n);start=510+(670-n*step)/2
  for i,s in enumerate(items):
   y=start+i*step;a,_,b=s.partition('／');t(114,y+20,str(i+1).zfill(2),26,muted)
   if mode=='principles':
    t(200,y+18,a,fit(a,42,260,True),ink,'lm',True);p(475,y+18,b,29,495,muted,'lm')
   else:
    t(200,y+10,a,fit(a,41,730,True),ink,'lm',True);p(202,y+61,b,29,760,muted,'lm')
   l((95,y+step-22),(988,y+step-22))
 else:raise ValueError(mode)
 l((92,1191),(997,1191));p(543,1252,foot,fit(foot,33,916),916,ink)
 return im
def main():
 plan=json.loads((root/'design-system/study-editorial-repair.json').read_text())
 catalog=json.loads((root/'site/catalog.json').read_text())
 for c in catalog['chapters']:
  if not c['id'].startswith('r02-'):continue
  ch=c['id'].split('-')[1]
  if ch not in plan:continue
  base=root/c['path']/'knowledge-cards';mf=base/'cards.json';m=json.loads(mf.read_text())
  assert len(m['cards'])==len(plan[ch]),c['id']
  out=base/'cards';out.mkdir(exist_ok=True)
  for i,(card,record) in enumerate(zip(m['cards'],plan[ch])):
   assert card['id']==str(i+1).zfill(2)
   img=render(ch,record);path=out/('editorial-archive-'+card['id']+'.png')
   img.save(path,format='PNG',optimize=True)
   raw=path.read_bytes();assert raw[:8]==b'\x89PNG\r\n\x1a\n' and img.size==(W,H)
   if 'vectorArtwork' in card:card['legacyVectorArtwork']=card.pop('vectorArtwork')
   card['pngEdition']={'file':'cards/'+path.name,'width':W,'height':H,'sha256':hashlib.sha256(raw).hexdigest()}
   card['preferredEdition']='editorial_archive';card['image']=None;card['status']='png_rendered'
  m['style']='design-system/editorial-archive';m['imageStatus']='editorial_png_pending_visual_review'
  m['contentProvenance']='整章复盘独立 PNG 绘制；第06章实际 PNG 为参照；旧矢量图保留历史'
  mf.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
  (base/'README.md').write_text('# 知识卡片\n\n以第06章实际 PNG 为视觉参照，独立绘制 1086×1448 PNG，成品及 SHA-256 归档。旧 SVG 保留历史，不作为默认图集。自动完整性与人工视觉验收分开。\n')
  print(c['id'],len(plan[ch]),'PNG archived')
if __name__=='__main__':main()
