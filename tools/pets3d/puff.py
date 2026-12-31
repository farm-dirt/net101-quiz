"""Turns a flat drawing into a soft, puffy, lit one: every color area is blown up like a cushion, then lit like the animals."""
import numpy as np
from scipy import ndimage as nd
from PIL import Image
PX=12
def puff(path,out=7,soft=False):
    a=np.asarray(Image.open(path).convert('RGBA')).astype(float)/255;al=a[...,3];rgb=a[...,:3]
    m=al>.5;ys,xs=np.where(al>.02);y0,y1,x0,x1=max(ys.min()-14,0),ys.max()+15,max(xs.min()-14,0),xs.max()+15
    al,rgb,m=al[y0:y1,x0:x1],rgb[y0:y1,x0:x1],m[y0:y1,x0:x1]
    q=(rgb*15).round();key=q[...,0]*256+q[...,1]*16+q[...,2];H=np.zeros(m.shape)
    def cush(mask,R):
        d=nd.distance_transform_edt(np.pad(mask,1))[1:-1,1:-1];t=np.clip(d/R,0,1);return np.sqrt(np.clip(1-(1-t)**2,0,1))*R
    big=cush(m,7*PX*.75);reg=np.zeros(m.shape);ks,cn=np.unique(key[m],return_counts=True)
    for k,c in zip(ks,cn):
        if c<260:continue
        r=nd.binary_opening((key==k)&m,iterations=1);d=nd.distance_transform_edt(r);mx=min(d.max(),4.2*PX);
        if mx<3:continue
        reg=np.maximum(reg,cush(r,mx)*min(1,.55+mx/90))
    H=nd.gaussian_filter(big*.62+reg*.85,2.6);H=H*.6+nd.gaussian_filter(H,7)*.4
    gy,gx=np.gradient(H);nx,ny,nz=-gx,gy,np.ones_like(gx)*.92;n=np.sqrt(nx*nx+ny*ny+nz*nz);nx/=n;ny/=n;nz/=n
    L=np.array([-.46,.66,.60]);L/=np.linalg.norm(L);h=L+[0,0,1];h/=np.linalg.norm(h)
    nl=nx*L[0]+ny*L[1]+nz*L[2];wrap=np.clip((nl+.35)/1.35,0,1);ao=np.clip(.72+(H-nd.gaussian_filter(H,16))/26,.42,1.06);sky=.5+.5*ny
    dif=wrap*(.55+.45*np.clip(nl*2+.4,0,1));lin=np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
    sp=np.clip(nx*h[0]+ny*h[1]+nz*h[2],0,1);spec=.10*sp**26+.20*sp**130;rim=(1-np.clip(nz,0,1))**2.6*.18*(.35+.65*sky)
    o=np.stack([lin[...,c]*(dif*w1+ao*(w2+w3*sky)+.06)+spec+rim*(.4*lin[...,c]+.42) for c,(w1,w2,w3) in enumerate(((1.04,.20,.17),(.98,.21,.19),(.89,.24,.23)))],-1)
    o=np.clip(o*(1+o*.12)/(1+o*.22),0,1);o=np.where(o<=.0031308,o*12.92,1.055*o**(1/2.4)-.055)
    im=Image.fromarray((np.dstack([np.clip(o,0,1),al])*255+.5).astype(np.uint8));W=round(im.width*out/PX);Hh=round(im.height*out/PX)
    p=np.asarray(im).astype(float);p[...,:3]*=p[...,3:]/255;pm=Image.fromarray(p.round().astype(np.uint8)).resize((W,Hh),Image.LANCZOS)
    p=np.asarray(pm).astype(float);p[...,:3]=np.where(p[...,3:]>0,p[...,:3]*255/np.maximum(p[...,3:],1),0);im=Image.fromarray(np.clip(p,0,255).astype(np.uint8))
    return im,[round(-62+x0/PX,2),round(-70+y0/PX,2),round((x1-x0)/PX,2),round((y1-y0)/PX,2)]
if __name__=='__main__':
    import glob
    fs=sorted(glob.glob('raw/*.png'));S=Image.new('RGBA',(10*150,-(-len(fs)//10)*150),'#dde6df')
    for i,f in enumerate(fs):
        im,b=puff(f,4);im.thumbnail((140,140));S.alpha_composite(im,((i%10)*150+(150-im.width)//2,(i//10)*150+(150-im.height)//2))
    S.save('items.png')
