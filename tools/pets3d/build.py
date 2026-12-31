#!/usr/bin/env python3
"""Draws the 3D animals, the owl, the ink boss and every outfit into img/pets and img/items,
and writes src/js/03a-pets3d.js, which says where each part sits. Needs numpy, scipy, numba, Pillow.
Run from the repo folder: python3 tools/pets3d/build.py [only these names]     then: python3 tools/build.py"""
import sys,os,json,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sdf import *;import pets as P,puff;from PIL import Image
S=5;os.makedirs('img/pets',exist_ok=True);os.makedirs('img/items',exist_ok=True)
NOFX=('sig','joy','pl','pr','brows','hat')
def crop(a):
    ys,xs=np.where(a[...,3]>2);x0,x1=xs.min()//5*5,(xs.max()//5+1)*5;y0,y1=ys.min()//5*5,(ys.max()//5+1)*5;return x0,y0,x1,y1
def pack(sz):
    """shelves, tallest first"""
    W=640;out={};x=y=h=0
    for n,(w,hh) in sorted(sz.items(),key=lambda t:-t[1][1]):
        if x+w+10>W:x=0;y+=h+10;h=0
        out[n]=(x,y);x+=w+10;h=max(h,hh)
    return W,y+h,out
def make(key,M,info,frame):
    pic={}
    layers=[l for l in M.layers if any(int(p[21])==M.layers.index(l) for p in M.p)]
    fur=[hx(c) for c in info.get('fur',[])];lit=M.arr();mk=lit.copy();gy=lit.copy();gy[:,16:19]=hx('#c8c8c8');gy[:,20]=np.minimum(gy[:,20],.12)
    for r in mk:
        t=any(np.abs(r[16:19]-f).max()<1e-6 for f in fur);r[16:19]=1. if t else 0.
    for l in layers:
        occ=[x for x in M.layers if x not in NOFX] if l not in('pl','pr') else [l]
        a=shot(M,[l],occ,frame,S,2);g=(shot(M,[l],occ,frame,S,2,recol=gy),shot(M,[l],occ,frame,S,2,recol=mk,flat=True)) if fur else None;pic[l]=(a,g,crop(a))
    W,H,at=pack({l:(c[2]-c[0],c[3]-c[1]) for l,(_,_,c) in pic.items()});A=Image.new('RGBA',(W,H));G=Image.new('L',(W,H*2)) # top: light and shade on plain grey. Bottom: how much of each spot is fur
    L={}
    for l,(a,g,c) in pic.items():
        x,y=at[l];A.paste(Image.fromarray(a).crop(tuple(map(int,c))),(int(x),int(y)))
        if g is not None:
            for q in(0,1):G.paste(Image.fromarray(g[q][...,1]).crop(tuple(map(int,c))),(int(x),int(y)+H*q))
        L[l]=[int(v) for v in(x,y,c[2]-c[0],c[3]-c[1],c[0],c[1])]
    A.save(f'img/pets/{key}.webp',quality=86,method=6)
    if fur:G.save(f'img/pets/{key}-m.webp',quality=80,method=6)
    return dict(W=W,H=H,F=[round(frame[2]*S),round(frame[3]*S)],L=L,**({'sig':info['sig']} if info.get('sig') else {}))
out='src/js/03a-pets3d.js';old={'P3':{},'I3':{}}
if os.path.exists(out) and os.path.getsize(out)>99:
    t=open(out).read();old=json.loads(t[t.index('/*json*/')+8:t.rindex('/*end*/')])
only=sys.argv[1:]
for k,f in P.PETS.items():
    if only and k not in only:continue
    M,i=f();P.paws(M,*P.PAW[k]);old['P3'][k]=make(k,M,i,(-55,144,110,150));print(k,flush=True)
if not only or 'owl' in only:M,i=P.owl();old['P3']['owl']=make('owl',M,{},P.FO)
if not only or 'boss' in only:M,i=P.boss();old['P3']['boss']=make('boss',M,{},P.FB)
if not only or 'items' in only:
    here=os.path.dirname(os.path.abspath(__file__));os.system(f'cd {here} && node items.mjs')
    for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'raw/*.png'))):
        n=os.path.basename(f)[:-4];im,b=puff.puff(f,7);im.save(f'img/items/{n}.webp',quality=84,method=6);old['I3'][n]=b
open(out,'w').write('/* Made by tools/pets3d/build.py. Where each part of an animal sits in its picture: [x, y, width, height in the picture, x, y on the animal]. */\nconst{P3,I3}=/*json*/'+json.dumps(old,separators=(',',':'),default=int)+'/*end*/;\n')
