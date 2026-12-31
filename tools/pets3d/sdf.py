"""A small 3D renderer: soft round shapes that melt into each other, lit like a vinyl toy. Saves each part of an animal as its own picture."""
import numpy as np, math
from numba import njit, prange
# prim row: 0 type,1-3 centre,4-6 radii,7-15 rotation (world->local),16-18 colour,19 blend k,20 gloss,21 layer,22 paint flag,23 paint softness
N=24
def rot(rx=0,ry=0,rz=0):
    a,b,c=[math.radians(v) for v in(rx,ry,rz)]
    X=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]);Y=np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]]);Z=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]])
    return Z@Y@X
def hx(h):
    h=h.lstrip('#');v=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]);return np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
class Model:
    def __init__(s): s.p=[];s.layers=[];s.fur=set()
    def L(s,n):
        if n not in s.layers:s.layers.append(n)
        s.cur=s.layers.index(n);return s
    def add(s,t,c,r,col,k=0,gloss=.25,R=None,paint=0,soft=1.5):
        R=np.eye(3) if R is None else R
        s.p.append(np.r_[t,c,r,(R.T).ravel(),hx(col),k,gloss,s.cur,paint,soft]);return s
    def ell(s,c,r,col,k=0,gloss=.25,R=None): return s.add(0,c,r if hasattr(r,'__len__') else(r,)*3,col,k,gloss,R)
    def cap(s,a,b,r1,r2,col,k=0,gloss=.25):
        a,b=np.array(a,float),np.array(b,float);d=b-a;h=np.linalg.norm(d);y=d/h;x=np.cross(y,[0,0,1.]);x=x/np.linalg.norm(x) if np.linalg.norm(x)>1e-6 else np.array([1.,0,0]);z=np.cross(x,y)
        return s.add(1,a,(r1,r2,h),col,k,gloss,np.c_[x,y,z])
    def box(s,c,r,rd,col,k=0,gloss=.25,R=None): return s.add(2,c,r,col,k,gloss,R)._sr(rd)
    def _sr(s,rd): s.p[-1][23]=rd;return s
    def tor(s,c,r,t,col,k=0,gloss=.25,R=None,sy=1): return s.add(3,c,(r,t,sy),col,k,gloss,R)
    def paint(s,c,r,col,soft=1.5,R=None): return s.add(0,c,r if hasattr(r,'__len__') else(r,)*3,col,0,0,R,1,soft)
    def arr(s): return np.array(s.p,dtype=np.float64)
@njit(fastmath=True,inline='always')
def prim(p,x,y,z):
    dx=x-p[1];dy=y-p[2];dz=z-p[3]
    a=p[7]*dx+p[8]*dy+p[9]*dz;b=p[10]*dx+p[11]*dy+p[12]*dz;c=p[13]*dx+p[14]*dy+p[15]*dz
    t=p[0]
    if t==0:
        k0=math.sqrt((a/p[4])**2+(b/p[5])**2+(c/p[6])**2);k1=math.sqrt((a/p[4]**2)**2+(b/p[5]**2)**2+(c/p[6]**2)**2)
        return k0*(k0-1)/k1 if k1>1e-9 else -min(p[4],p[5],p[6])
    if t==1:
        r1,r2,h=p[4],p[5],p[6];q=math.sqrt(a*a+c*c);bb=(r1-r2)/h;aa=math.sqrt(max(0.,1-bb*bb));kk=-bb*q+aa*b
        if kk<0:return math.sqrt(q*q+b*b)-r1
        if kk>aa*h:return math.sqrt(q*q+(b-h)**2)-r2
        return q*aa+b*bb-r1
    if t==2:
        rd=p[23];qx=abs(a)-p[4]+rd;qy=abs(b)-p[5]+rd;qz=abs(c)-p[6]+rd
        return math.sqrt(max(qx,0)**2+max(qy,0)**2+max(qz,0)**2)+min(max(qx,qy,qz),0)-rd
    q=math.sqrt(a*a+(b/p[6])**2)-p[4]
    return (math.sqrt(q*q+c*c)-p[5])*min(1,p[6])
@njit(fastmath=True)
def scene(P,vis,x,y,z):
    d=1e9
    for i in range(P.shape[0]):
        p=P[i]
        if p[22]>0 or not vis[int(p[21])]:continue
        e=prim(p,x,y,z);k=p[19]
        if k>0 and d<1e8:
            h=max(k-abs(d-e),0)/k;d=min(d,e)-h*h*k*.25
        else:d=min(d,e)
    return d
@njit(fastmath=True)
def colour(P,vis,x,y,z,o):
    d=1e9;r=g=b=0.;gl=0.
    for i in range(P.shape[0]):
        p=P[i]
        if not vis[int(p[21])]:continue
        e=prim(p,x,y,z)
        if p[22]>0:
            w=min(1.,max(0.,.5-e/(2*p[23])));w=w*w*(3-2*w);r+=(p[16]-r)*w;g+=(p[17]-g)*w;b+=(p[18]-b)*w;continue
        k=max(p[19],.05)
        t=min(1.,max(0.,.5+.5*(d-e)/(k if k<3 else k*.45))) if d<1e8 else 1.
        r+=(p[16]-r)*t;g+=(p[17]-g)*t;b+=(p[18]-b)*t;gl+=(p[20]-gl)*t
        if p[19]>0 and d<1e8:
            h=max(p[19]-abs(d-e),0)/p[19];d=min(d,e)-h*h*p[19]*.25
        else:d=min(d,e)
    o[0]=r;o[1]=g;o[2]=b;o[3]=gl
@njit(parallel=True,fastmath=True)
def render(P,vis,occ,W,H,x0,y1,s,flat):
    out=np.zeros((H,W,4),np.float32)
    lx,ly,lz=-.46,.66,.60;n=math.sqrt(lx*lx+ly*ly+lz*lz);lx/=n;ly/=n;lz/=n
    hxx,hy,hz=lx,ly,lz+1;n=math.sqrt(hxx*hxx+hy*hy+hz*hz);hxx/=n;hy/=n;hz/=n
    for j in prange(H):
        o=np.zeros(4)
        for i in range(W):
            x=x0+(i+.5)/s;y=y1-(j+.5)/s;z=95.;hit=False
            for q in range(110):
                d=scene(P,vis,x,y,z)
                if d<.03:hit=True;break
                z-=d*.85
                if z<-70:break
            if not hit:continue
            e=.06
            nx=scene(P,vis,x+e,y,z)-scene(P,vis,x-e,y,z);ny=scene(P,vis,x,y+e,z)-scene(P,vis,x,y-e,z);nz=scene(P,vis,x,y,z+e)-scene(P,vis,x,y,z-e)
            m=math.sqrt(nx*nx+ny*ny+nz*nz)+1e-9;nx/=m;ny/=m;nz/=m
            colour(P,vis,x,y,z,o)
            if flat:
                out[j,i,0]=o[0];out[j,i,1]=o[1];out[j,i,2]=o[2];out[j,i,3]=1;continue
            sh=1.;t=1.2
            for q in range(26):
                d=scene(P,occ,x+lx*t+nx*.3,y+ly*t+ny*.3,z+lz*t+nz*.3);sh=min(sh,7*d/t)
                t+=max(.7,min(d,5))
                if sh<.01 or t>70:break
            sh=min(1.,max(0.,sh));sh=sh*sh*(3-2*sh)
            ao=0.;w=1.
            for q in range(1,6):
                h=1.6*q;ao+=(h-scene(P,occ,x+nx*h,y+ny*h,z+nz*h))*w;w*=.62
            ao=min(1.,max(.0,1-ao*.075))
            nl=nx*lx+ny*ly+nz*lz;wrap=max(0.,(nl+.35)/1.35);dif=wrap*(.42+.58*sh) if nl>0 else wrap*.6
            sky=.5+.5*ny;fill=max(0.,nx*.75+nz*.45+ny*.1)
            rim=(1-max(nz,0.))**2.6
            R=dif*1.02+ao*(.20+.17*sky)+fill*.13*ao;G=dif*.97+ao*(.21+.19*sky)+fill*.14*ao;B=dif*.88+ao*(.24+.23*sky)+fill*.17*ao
            # light glows a little through the edge of the shade, like soft vinyl
            ss=max(0.,.32-abs(nl-.02))*.42;R+=ss*.9;G+=ss*.35;B+=ss*.22
            R=max(R,.30);G=max(G,.27);B=max(B,.27) # no part is ever quite black
            gl=o[3];sp=max(0.,nx*hxx+ny*hy+nz*hz)
            spec=(gl*.55*sp**26*.6+gl*gl*1.9*sp**160)*(.3+.7*sh)
            fz=rim*.30*(.35+.65*sky)*ao*(1-.6*min(1.,gl))
            out[j,i,0]=o[0]*R+spec+fz*(.4*o[0]+.45);out[j,i,1]=o[1]*G+spec+fz*(.4*o[1]+.43);out[j,i,2]=o[2]*B+spec+fz*(.4*o[2]+.40);out[j,i,3]=1
    return out
def tone(a):
    a=np.clip(a,0,None);a=a*(1+a*.12)/(1+a*.22);return np.where(a<=.0031308,a*12.92,1.055*np.clip(a,0,1)**(1/2.4)-.055)
def shot(M,show,occ=None,frame=(-55,144,110,150),s=5,ss=2,recol=None,flat=False):
    """picture of the shown layers. frame: left, top, width, height in model units"""
    P=M.arr() if recol is None else recol;vis=np.array([l in show for l in M.layers]);oc=np.array([(occ is None and True) or l in(occ or[]) or l in show for l in M.layers]) if occ is not None else np.ones(len(M.layers),bool)
    W,H=round(frame[2]*s)*ss,round(frame[3]*s)*ss;o=render(P,vis,oc,W,H,frame[0],frame[1],s*ss,flat).astype(np.float64)
    o=o.reshape(H//ss,ss,W//ss,ss,4);al=o[...,3].mean((1,3));c=((o[...,:3] if flat else tone(o[...,:3]))*o[...,3:]).sum((1,3))/np.maximum(o[...,3].sum((1,3)),1e-6)[...,None]
    return(np.dstack([np.clip(c,0,1),al])*255+.5).astype(np.uint8)
