#!/usr/bin/env python3
"""Standalone portrait artwork for 研习篇 06–07; not part of the shared renderer."""
import argparse
from functools import lru_cache
from hashlib import sha256
from pathlib import Path
import json, math, random, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT=Path(__file__).resolve().parents[2]
W,H=1086,1448
INK='#173e2e'; TEXT='#315347'; MIST='#536f61'; EDGE='#73937e'
PALE='#e3e9d9'; SOFT='#eeeee0'; PAPER='#f6f1e2'; WHITE='#fff9ed'; SEAL='#943b2a'

def renderer(fonts, ch, spec, cover=False):
    title, sub, mode, parts, conclusion = spec
    @lru_cache(None)
    def f(z, bold=False):
        if fonts.is_file(): return ImageFont.truetype(str(fonts),z,index=1 if bold else 6)
        return ImageFont.truetype(str(fonts/('NotoSerifCJK-'+('Bold' if bold else 'Regular')+'.ttc')),z,index=2)
    rng=random.Random(527)
    tex=Image.new('L',(181,242)); tex.putdata([rng.randint(0,10) for _ in range(181*242)])
    bg=Image.new('RGB',(W,H),PAPER)
    bg.paste('#c8ae87',(0,0,W,H),tex.resize((W,H),Image.Resampling.BICUBIC))
    water=Image.new('RGBA',(W,H))
    for i, (floor, amp, rgb) in enumerate([(1313,110,(91,122,106,33)),(1391,88,(82,116,100,45)),(1447,98,(72,108,89,56))]):
        layer=Image.new('RGBA',(W,H)); g=ImageDraw.Draw(layer)
        xy=[(x,floor-abs(math.sin(x/221+i*1.38)+.39*math.sin(x/71+i*.7)) * amp*.55 + 3*math.sin(x/18+i)) for x in range(-20,1120,10)]
        g.polygon(xy+[(1120,1450),(-20,1450)],fill=rgb)
        water=Image.alpha_composite(water,layer.filter(ImageFilter.GaussianBlur(4+i*2)))
    bg.paste(water,(0,0),water.getchannel('A'))
    if cover:
        bamboo=Image.new('RGBA',(W,H)); q=ImageDraw.Draw(bamboo)
        q.line([(1057,25),(1020,39),(974,55),(923,88),(875,139)],fill=(66,97,77,102),width=3)
        leaves=[[(1018,40),(975,41),(933,64),(970,56)],[(991,52),(943,60),(901,53),(946,43)],[(971,58),(956,85),(918,115),(931,87)],[(943,73),(912,78),(864,103),(904,91)],[(919,94),(903,127),(870,161),(882,133)],[(1002,49),(986,81),(986,110),(1007,78)]]
        for k,l in enumerate(leaves): q.polygon(l,fill=(65,100,78,68+(k%3)*18))
        bg.paste(bamboo,(0,0),bamboo.getchannel('A'))
    d=ImageDraw.Draw(bg)
    def width(s,z,b=False):return d.textlength(s,font=f(z,b))
    def write(x,y,s,z=32,color=INK,align='mm',bold=False,maxw=930):
        while width(s,z,bold)>maxw and z>24:z-=1
        assert width(s,z,bold)<=maxw,(s,z,maxw)
        d.text((x,y),s,font=f(z,bold),fill=color,anchor=align)
    def wrap(s,z,w):
        if '\n' in s: return [line for part in s.split('\n') for line in wrap(part,z,w)]
        lines=['']
        words=re.findall(r'[0-9A-Za-z_./+%()^-]+|.',s)
        for c in words:
            if lines[-1] and width(lines[-1]+c,z)>w and c not in '，。；；：、！？）':lines.append('')
            lines[-1]+=c
        return lines
    def para(x,y,s,z=31,w=825,color=TEXT,align='mm'):
        lines=wrap(s,z,w)
        assert all(width(v,z)<w+40 for v in lines),(s,z,w)
        for i,v in enumerate(lines):
            write(x,y+i*(z+14),v,z,color,align,maxw=w+40)
        return len(lines)*(z+14)
    def rule(x1,y1,x2,y2,col=EDGE,w=2):d.line((x1,y1,x2,y2),fill=col,width=w)
    def arrow(a,b, col=EDGE):
        d.line((a,b),fill=col,width=3)
        vx,vy=b[0]-a[0],b[1]-a[1]; q=math.atan2(vy,vx)
        d.polygon([b,(b[0]-15*math.cos(q-.49),b[1]-15*math.sin(q-.49)),(b[0]-15*math.cos(q+.49),b[1]-15*math.sin(q+.49))],fill=col)
    def entry(x,y,label,detail,w=790,bold=True,z=39,align='mm',color=INK,subcol=TEXT):
        write(x,y,label,z,color,align,bold,maxw=w)
        para(x,y+57,detail,29,w,subcol,align)
    def circle(x,y,r,p,strong=False):
        d.ellipse((x-r,y-r,x+r,y+r),fill=INK if strong else PALE,outline=EDGE,width=3)
        label,detail=p
        write(x,y-13,label,37,WHITE if strong else INK,bold=True,maxw=2*r-18)
        if detail:
            para(x,y+37,detail,28,2*r-26,WHITE if strong else TEXT)
    # Blank paper, faint margin, restrained seal. Linework is used for data relations, not decoration.
    d.rectangle((29,29,1056,1419),outline='#8d9d86',width=2)
    write(76,96,'Agent 内功心法',42,INK,'lm',True)
    write(78,153,'研习篇 · 第'+ch+'章',31,MIST,'lm')
    rule(76,191,906,191,'#879c83')
    d.rounded_rectangle((961,62,1019,177),radius=6,fill=SEAL)
    write(990,99,'内',32,WHITE)
    write(990,143,'功',32,WHITE)
    write(78,286,title,78 if cover else 65,INK,'lm',True)
    para(80,374,sub,34 if cover else 32,902,MIST,'lm')
    if mode=='cycle':
        cx,cy,R=543,793,218
        angles=[-90,0,90,180]
        for a in angles:
            d.arc((cx-R,cy-R,cx+R,cy+R),a+25,a+61,fill=EDGE,width=3)
            k=math.radians(a+61); x,y=cx+R*math.cos(k),cy+R*math.sin(k)
            arrow((x+13*math.sin(k),y-13*math.cos(k)),(x,y))
        for i,(x,y) in enumerate([(cx,cy-R),(cx+R,cy),(cx,cy+R),(cx-R,cy)]):
            circle(x,y,101,parts[i])
        circle(cx,cy,103,parts[4],True)
        write(543,1137,parts[5][0],33,MIST)
    elif mode=='twins':
        for i,(x,(name,desc)) in enumerate(zip([310,776],parts[:2])):
            circle(x,702,171,(name,''),i==0)
            para(x,741,desc,31,262,WHITE if i==0 else TEXT)
        rule(483,702,601,702)
        rule(543,704,543,917)
        d.ellipse((536,909,550,923),fill=EDGE)
        entry(543,988,*parts[2],w=816)
    elif mode=='steps':
        for i,(lab,det) in enumerate(parts):
            y=511+(610/len(parts))*i
            if i+1<len(parts):rule(142,y+28,142,y+610/len(parts)-27,'#a8b4a1')
            d.ellipse((117,y-25,167,y+25),fill=INK if i==len(parts)-1 else PALE,outline=EDGE,width=2)
            write(142,y,str(i+1).zfill(2),24,WHITE if i==len(parts)-1 else INK)
            entry(201,y,lab,det,w=750,align='lm')
    elif mode=='split':
        head,*rest=parts
        entry(543,505,*head,w=770)
        rule(543,611,543,651); rule(310,651,776,651)
        arrow((310,651),(310,690));arrow((776,651),(776,690))
        for i,(x,p) in enumerate(zip([310,776],rest[:2])):
            d.rounded_rectangle((x-207,707,x+207,930),radius=22,fill=PALE if i==0 else SOFT,outline=EDGE,width=2)
            entry(x,774,*p,w=360)
        entry(543,1018,*rest[2],w=850)
    elif mode=='merge':
        for i,(x,p) in enumerate(zip([219,543,867],parts[:3])):
            circle(x,629,116,(p[0],''));para(x,671,p[1],28,183)
            rule(x,748,x,823)
        rule(219,823,867,823);arrow((543,823),(543,871))
        d.rounded_rectangle((139,884,947,1113),radius=25,fill=PALE,outline=EDGE,width=2)
        entry(543,950,*parts[3])
    elif mode=='levels':
        for i,(lab,desc) in enumerate(parts):
            y=504+i*153; x=122+i*55
            rule(x,y+108,944-i*29,y+108,'#9dad9a')
            entry(x,y,lab,desc,w=810-i*60,align='lm')
            d.ellipse((x-22,y-3,x-13,y+6),fill=SEAL if i==len(parts)-1 else EDGE)
    elif mode=='grid':
        for i,(lab,desc) in enumerate(parts):
            x=92+481*(i%2);y=550+285*(i//2)
            d.rounded_rectangle((x,y-59,x+420,y+167),radius=23,fill=PALE if i in (0,3) else SOFT,outline='#9aab96',width=2)
            entry(x+24,y,lab,desc,w=369,align='lm')
    elif mode=='principles':
        for i,(lab,desc) in enumerate(parts):
            y=495+(610/len(parts))*i
            d.ellipse((116,y-19,154,y+19),fill=PALE,outline='#a4b6a2')
            write(135,y,str(i+1),22,MIST)
            write(183,y,lab,34,bold=True,align='lm')
            para(389,y,desc,29,597,TEXT,'lm')
            rule(116,y+58,972,y+58,'#adb8a8')
    else: raise ValueError(mode)
    rule(78,1196,1006,1196,'#9bad98')
    para(543,1252,conclusion,34,876,INK)
    return bg

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--fonts',required=True,type=Path)
    p.add_argument('--chapter',choices=['06','07','all'],default='all')
    p.add_argument('--preview',type=Path,help='Render 07 cover preview only, never touch source manifest')
    args=p.parse_args()
    plan=json.loads(Path(__file__).with_name('cards.json').read_text())
    if args.preview:
        renderer(args.fonts,'07',plan['07'][0],True).save(args.preview,optimize=True)
        return
    for ch in ('06','07'):
        if args.chapter not in (ch,'all'):continue
        repo=next((ROOT/'chapters/round-02').glob('r02-'+ch+'-*'))/'knowledge-cards'
        path=repo/'cards.json'
        current=json.loads(path.read_text())
        assert len(current['cards'])==len(plan[ch])
        current.update(style='design-system/study-06-07',contentProvenance='按章节教学与核心认知重编，版式为独立复绘；第06章沿用已归档原封面',imageStatus='editorial_png')
        for i,(card,spec) in enumerate(zip(current['cards'],plan[ch])):
            if spec is None:continue
            title, sub, mode, parts, conclusion=spec
            draft=repo/'cards'/('tmp-render-'+card['id']+'.png')
            renderer(args.fonts,ch,spec,i==0).save(draft,optimize=True)
            digest=sha256(draft.read_bytes()).hexdigest()
            final=repo/'cards'/('study-edit-'+card['id']+'-'+digest[:10]+'.png')
            draft.replace(final)
            card.update(title=title, subtitle=sub, diagram='；'.join('：'.join(v) for v in parts if v[1]),takeaway=conclusion,image=None,status='png_rendered',pngEdition=dict(file='cards/'+final.name,width=W,height=H,sha256=digest),preferredEdition='editorial_archive' if ch=='07' else 'editorial_v2')
        path.write_text(json.dumps(current,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':
    main()
