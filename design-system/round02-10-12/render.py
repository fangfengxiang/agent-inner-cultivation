"""Render chapter 10–12 editorial PNGs. Requires Pillow 11.3.0 and Songti SC TTC.
Usage: python render.py /System/Library/Fonts/Supplemental/Songti.ttc [10 11 12]
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from functools import lru_cache
import json,hashlib,math,sys,io,random
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
FONTS=Path(sys.argv[1])
W,H=1086,1448
INK='#193c2e'; MUTE='#4e6557'; LINE='#739080'; LIGHT='#e3eadb'; PALE='#eff0e5'; MID='#ceddce'; RED='#a14b38'; WHITE='#f7f2e7'
@lru_cache(None)
def font(size,bold):
 return ImageFont.truetype(str(FONTS),size,index=1 if bold else 6)

def render(ch,i,c):
 title,sub,foot,kind,layout=c
 im=Image.new('RGB',(W,H),WHITE); d=ImageDraw.Draw(im)
 def txt(x,y,s,size,col=INK,anchor='mm',bold=False,maxw=920):
  while d.textlength(s,font=font(size,bold))>maxw and size>20: size-=1
  assert d.textlength(s,font=font(size,bold))<=maxw,(ch,i,s)
  d.text((x,y),s,fill=col,font=font(size,bold),anchor=anchor)
  return size
 def horizontal(x1,x2,y,c=LINE): d.line((x1,y,x2,y),fill=c,width=2)
 # Grain is intentionally faint, deterministic, kept outside the core reading contrast.
 rng=random.Random(2120)
 for _ in range(24000):
  x,y=rng.randrange(W),rng.randrange(H); d.point((x,y),fill=rng.choice(('#f3eee3','#f9f4e9','#f5f0e5')))
 d.rounded_rectangle((30,30,1056,1418),radius=5,outline='#9ba99a',width=2)
 # Three separated ink-wash ridgelines; quiet bottom margin.
 for base,amp,phase,color in [(1369,43,.3,'#ebede1'),(1398,49,1.7,'#e2e8dc'),(1412,31,2.6,'#d7e2d5')]:
  d.polygon([(31,1417)]+[(x,base-int(amp*(.70+.30*math.sin(x/131+phase))*(math.sin(x/122+phase)**2))) for x in range(31,1056,4)]+[(1055,1417)],fill=color)
 txt(83,99,'Agent 内功心法',42,anchor='lm')
 txt(85,155,f'研习篇 · 第{ch}章',30,MUTE,'lm'); horizontal(84,828,191)
 d.rounded_rectangle((948,79,1004,181),radius=7,fill=RED)
 txt(976,109,'内',28,WHITE);txt(976,151,'功',28,WHITE)
 txt(82,289,title,69,INK,'lm',True);txt(84,374,sub,34,MUTE,'lm')
 def arrow(a,b,arr=True,col=LINE):
  ax,ay=a;bx,by=b;d.line([a,b],fill=col,width=3)
  if arr:
   th=math.atan2(by-ay,bx-ax)
   d.line([(bx-16*math.cos(th-.49),by-16*math.sin(th-.49)),b,(bx-16*math.cos(th+.49),by-16*math.sin(th+.49))],fill=col,width=3)
 def node(p):
  x,y,w,h,shape,style,a,b=p
  bounds=(x-w//2,y-h//2,x+w//2,y+h//2)
  fill={'d':INK,'l':LIGHT,'p':PALE,'m':MID}[style]
  color=WHITE if style=='d' else INK; desc='#e7eee3' if style=='d' else MUTE
  if shape=='o': d.ellipse(bounds,fill=fill,outline=LINE,width=2)
  else:d.rounded_rectangle(bounds,radius=15,fill=fill,outline=LINE,width=2)
  cap=int(w*(.80 if shape=='o' else .90))
  txt(x,y-(22 if b else 0),a,39,color,bold=True,maxw=cap)
  if b:txt(x,y+31,b,29,desc,maxw=cap)
 if kind=='map':
  ps,edges,notes=layout
  for (ax,ay,bx,by,*rest) in edges:arrow((ax,ay),(bx,by),not rest)
  for n in ps:node(n)
  for x,y,s in notes:txt(x,y,s,28,MUTE,maxw=860)
 elif kind=='topology':
  # Diagram shows the same five participants in both cases; n=10 is the separate calculation.
  for col,(cx,caption,subcaption,result) in enumerate(layout):
   cy=742; r=164
   pts=[(cx+r*math.cos(k*math.tau/5-math.pi/2),cy+r*math.sin(k*math.tau/5-math.pi/2)) for k in range(5)]
   for j,(x,y) in enumerate(pts):
    for u,v in pts[j+1:]:
     if col==0 or j==0: d.line((x,y,u,v),fill=LINE,width=3)
   for j,(x,y) in enumerate(pts):
    d.ellipse((x-27,y-27,x+27,y+27),fill=INK if col==1 and j==0 else MID,outline=LINE,width=2)
   txt(cx,519,caption,43,bold=True)
   txt(cx,934,subcaption,31,MUTE)
   txt(cx,1008,result,39,bold=True)
 elif kind=='lens':
  # Three observational surfaces; concentric rings indicate depth, not inclusion of data.
  for r,f in [(291,PALE),(215,LIGHT),(138,INK)]:
   d.ellipse((395-r,785-r,395+r,785+r),fill=f,outline=LINE,width=2)
  for index,(y,name,guide) in enumerate(layout):
   src=[(526,532),(567,663),(531,800)][index]
   d.ellipse((src[0]-5,src[1]-5,src[0]+5,src[1]+5),fill=LINE)
   arrow(src,(723,y),False)
   d.ellipse((699,y-4,707,y+4),fill=LINE)
   txt(744,y-15,name,41,anchor='lm',bold=True,maxw=250)
   txt(744,y+35,guide,29,MUTE,'lm',maxw=250)
  txt(395,785,'实效',56,WHITE,bold=True)
 elif kind=='steps':
  y=526 if len(layout)>3 else 565
  for j,(a,b) in enumerate(layout):
   d.ellipse((90,y-24,146,y+32),fill=LIGHT,outline=LINE,width=2);txt(118,y+3,str(j+1).zfill(2),24)
   txt(176,y-13,a,42,anchor='lm',bold=True,maxw=790)
   txt(178,y+48,b,30,MUTE,'lm',maxw=790)
   if j+1<len(layout): horizontal(175,992,y+83,'#b1c2b0')
   y+=min(176,647/max(1,len(layout)))
 elif kind=='bars':
  axis=115; length=858
  for j,(a,b,v) in enumerate(layout):
   y=541+j*173
   txt(axis,y,a,37,anchor='lm',bold=True)
   txt(969,y,b,31,MUTE,'rm')
   d.rounded_rectangle((axis,y+39,axis+length,y+75),radius=12,fill=PALE,outline=LINE,width=2)
   d.rounded_rectangle((axis,y+39,axis+int(length*v),y+75),radius=12,fill=[INK,MID,'#91ac9a'][j])
 else:raise ValueError(kind)
 horizontal(84,1002,1161,'#aebfae');txt(543,1237,foot,34,bold=True,maxw=915)
 return im

chapters=sys.argv[2:] or ('10','11','12')
assert all(ch in ('10','11','12') for ch in chapters)
for ch in chapters:
 records=json.loads((HERE/f'{ch}.json').read_text())
 base=next((ROOT/'chapters/round-02').glob(f'r02-{ch}-*'))/'knowledge-cards'
 mf=base/'cards.json'; doc=json.loads(mf.read_text())
 assert len(records)==len(doc['cards'])
 for i,(record,c) in enumerate(zip(records,doc['cards']),1):
  buf=io.BytesIO(); render(ch,i,record).save(buf,format='PNG',optimize=True)
  data=buf.getvalue(); digest=hashlib.sha256(data).hexdigest()
  edition=4 if ch=='10' else 3
  name=f'study-v{edition}-{i:02d}-{digest[:10]}.png'
  path=base/'cards'/name; path.write_bytes(data)
  c.update(title=record[0],subtitle=record[1],takeaway=record[2],
    diagram='／'.join(x[6] for x in record[4][0]) if record[3]=='map' else '／'.join(str(x[1] if record[3] in ('topology','lens') else x[0]) for x in record[4]),
    pngEdition=dict(file=f'cards/{name}',width=W,height=H,sha256=digest),
    preferredEdition='editorial_archive',status='png_rendered',image=None)
 doc['style']='design-system/round02-10-12'
 doc['contentProvenance']='以同章 lesson.md、summary.md 和课堂案例为依据重新编排；早期浅青宋式卡片提供视觉基准，非历史原图复刻。'
 doc['imageStatus']='editorial_png_pending_visual_review'
 mf.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
