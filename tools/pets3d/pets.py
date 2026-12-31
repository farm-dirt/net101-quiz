from sdf import *
DK='#231d1b'
def both(f):
    for d in(-1,1):f(d)
def eyes(M,x,y,z,r=(5,6.2,4),ring=None,white=None):
    M.L('eyes')
    for d in(-1,1):
        if ring:M.L('face').ell((d*x,y,z-1.6),(r[0]+3.2,r[1]+2.6,3.4),ring,0,.35);M.L('eyes')
        M.ell((d*x,y,z),r,DK,0,.95)
        M.L('joy');q=[(d*x+a,y-1.6+5.2*(1-(a/6.4)**2),z+1.4) for a in(-6.4,-4.4,-2.2,0,2.2,4.4,6.4)];[M.cap(u,v,1.25,1.25,DK,0,.4) for u,v in zip(q,q[1:])];M.L('eyes')
        M.ell((d*x-1.7,y+2.3,z+r[2]*.80),(1.75,2.0,1.2),'#ffffff',0,.1);M.ell((d*x+1.7,y-2.3,z+r[2]*.80),(.85,.95,.7),'#e9e4dc',0,.1)
def body(M,fur,belly,r=(18.5,22,16.5),feet=None,arms=None,flen=11):
    feet=feet or fur;arms=arms or fur
    M.L('body').ell((0,32,0),r,fur,0,.12).ell((0,20,0),(r[0]+2.6,15,r[2]+2),fur,10,.12)
    M.paint((0,26,r[2]+4),(14,18,15),belly,1.6)
    for d,n in((-1,'fl'),(1,'fr')):M.L(n).ell((d*11.5,6.4,8),(9.6,6.9,flen+1.5),feet,0,.12).cap((d*11,8,0),(d*9.5,17,-1),6.5,7,fur,6,.12)
    for d,n in((-1,'al'),(1,'ar')):M.L(n).cap((d*16,43,2),(d*26.5,27,9),5.4,6.9,arms,0,.12)
def skull(M,fur,y=76,r=(30,26,25),cheek=None):
    M.L('skull').ell((0,y,0),r,fur,0,.12)
    both(lambda d:M.ell((d*13,y-9,5),(16.5,13.5,18),cheek or fur,11,.12))
def blush(M,x,y,z,c='#e58a78'):
    M.L('skull');both(lambda d:M.paint((d*x,y,z),(5.4,3.6,7),c,2.6))
def smile(M,y,z,w=3.6,c='#3b2520'):
    M.L('face')
    for d in(-1,1):
        P=[(0,y,z),(d*w*.5,y-1.5,z-.1),(d*w,y-1.2,z-.7),(d*w*1.35,y+.2,z-1.4)]
        for a,b in zip(P,P[1:]):M.cap(a,b,.62,.62,c,0,.1)
def pigeon():
    M=Model();F='#8fa3b8';D='#6d8299'
    M.L('tail');[M.ell((x,14,-17),(6,17,3),D if i%2 else F,2,.15,rot(22,0,a)) for i,(x,a) in enumerate([(-11,-22),(0,0),(11,22),(-5,-11),(6,11)])]
    body(M,F,'#dfe6ec',feet='#ee8b4e',arms=F)
    M.L('body').paint((0,56,6),(25,9.5,24),'#5fa08c',4).paint((0,60,4),(22,5,22),'#8a6fae',4)
    for n,d in(('fl',-1),('fr',1)):
        i=M.layers.index(n);M.p=[p for p in M.p if p[21]!=i];M.L(n)
        M.cap((d*10,16,0),(d*10.5,5,2),3.4,3,'#ee8b4e',0,.3)
        for a in(-5,0,5):M.cap((d*10.5,3.4,2),(d*10.5+a,3,12-abs(a)*.4),3.1,2.7,'#ee8b4e',2,.3)
    for n,d in(('al',-1),('ar',1)):
        i=M.layers.index(n);M.p=[p for p in M.p if p[21]!=i];M.L(n)
        M.ell((d*21.5,33,2),(6,17.5,13),F,0,.12,rot(0,0,d*17));M.ell((d*26.5,20,0),(4.6,13,8),D,4,.12,rot(0,0,d*18))
        M.paint((d*27,33,6),(9,2.6,16),'#4e6178',1,rot(0,0,d*10)).paint((d*28.5,25,6),(9,2.6,16),'#4e6178',1,rot(0,0,d*10))
    skull(M,F,r=(28,26,25));M.L('skull').cap((0,100,-1),(4,109,-5),3.6,1.4,F,5,.12).cap((-3,100,-1),(-4,107,-5),3,1.2,F,4,.12)
    blush(M,19,67,20)
    M.L('face').ell((0,71,25),(5.6,4,4),'#f4f1ea',3,.3).cap((0,68,26),(0,63.5,36),5,1.5,'#f3a63f',0,.5)
    eyes(M,12.5,77,22.2,(4.9,5.9,4),ring='#f7c667')
    R=rot(0,0,-12);M.L('sig').box((9,57.5,36),(10.5,7,1.3),1,'#fdf6e4',0,.25,R)
    M.cap((-1,64.2,37.4),(8.8,56.5,37.6),.5,.5,'#cbb893').cap((8.8,56.5,37.6),(20,60.5,37.4),.5,.5,'#cbb893').ell((9,56.4,37.6),(2.6,2.6,1.2),'#d6473a',0,.7)
    return M,dict(fur=[F,D],sig='face')
def squirrel():
    M=Model();F='#d0763a';C='#f8e4c3'
    M.L('tail');pts=[(12,8,-14,8),(26,16,-17,11),(35,31,-18,13.5),(36,48,-18,14.5),(33,65,-18,14),(38,79,-18,11.5),(47,84,-17,8.5)]
    for a,b in zip(pts,pts[1:]):M.cap(a[:3],b[:3],a[3],b[3],F,7,.1)
    M.paint((49,87,-14),(11,9,16),C,3).paint((34,46,-4),(5,27,8),'#e79a5c',4)
    body(M,F,C)
    for n,d in(('el',-1),('er',1)):M.L(n).cap((d*17,92,-2),(d*24,111,-4),8,3.2,F,0,.12).cap((d*24,110,-4),(d*27,121,-6),2.6,.5,'#8f4a22',2,.1).paint((d*20,102,5),(4,9,6),'#f0b592',1.5,rot(0,0,-d*20))
    skull(M,F);blush(M,21,67,19)
    M.L('skull').paint((0,90,24),(5,17,16),'#e59a5e',3)
    M.L('face');both(lambda d:M.ell((d*5.2,66,23),(8,6.6,7),C,4,.15))
    M.ell((0,70.2,30),(3.6,2.5,2.4),'#4a2a22',0,.8).box((-1.6,59.6,28.2),(1.7,3.1,.9),.7,'#fffdf5',0,.6).box((1.7,59.6,28.2),(1.7,3.1,.9),.7,'#fffdf5',0,.6);smile(M,65,30.4)
    eyes(M,12.6,78,22)
    M.L('sig').ell((25,25,19),(7,8,7),'#c98a45',0,.6).ell((25,30.5,19),(8.2,5,8.2),'#7a4d2c',0,.2).cap((25,34,19),(26.5,38.5,19),1.3,1,'#5b3820')
    return M,dict(fur=[F,'#e79a5c','#e59a5e'],sig='hand')
def beaver():
    M=Model();F='#8a5838';C='#d9ab7c'
    M.L('tail').ell((-27,14,-16),(20,11.5,4),'#5d4236',0,.3,rot(0,20,-26))
    for i in range(-3,4):M.paint((-27+i*5.4,14,-12),(.7,20,9),'#47312a',.5,rot(0,0,12)).paint((-27,14+i*4,-12),(26,.6,9),'#47312a',.5,rot(0,0,-26))
    body(M,F,C)
    for n,d in(('el',-1),('er',1)):M.L(n).ell((d*22,96,-2),(7.6,7.6,5),F,0,.12).ell((d*22.5,96,2.2),(4.4,4.4,2.6),'#c98f78',1,.1)
    skull(M,F,r=(31,26,25));blush(M,23,67,18,'#d9805f')
    M.L('face');both(lambda d:M.ell((d*6.6,64.5,22),(10.4,8.2,8.6),C,5,.15))
    M.box((-2.5,55.5,28),(2.5,4.6,1.2),.9,'#fffdf2',0,.6).box((2.5,55.5,28),(2.5,4.6,1.2),.9,'#fffdf2',0,.6)
    M.ell((0,70.6,29.6),(5.6,3.9,3.4),'#33211c',0,.85);smile(M,62.8,30.8,4.4)
    eyes(M,13,79,21.8,(4.8,5.8,4))
    M.L('sig').ell((0,96,0),(27,17,25),'#f0b429',0,.7).ell((0,93,8),(29.5,3.4,25),'#f0b429',3,.7).cap((0,112.5,-10),(0,108,17),2.6,2.4,'#f7cf63',3,.7).paint((0,95,30),(6,5,8),'#ffffff',.8)
    return M,dict(fur=[F],sig='hat')
def hedgehog():
    M=Model();F='#f3dcb4';S='#7a5b48'
    M.L('tail')
    import random;random.seed(4)
    for ring,(rad,ln,n,z) in enumerate([(20,15,15,-8),(17,14,11,-14)]):
        for i in range(n):
            a=math.radians(-20+220*i/(n-1));c,s_=math.cos(a),math.sin(a);M.cap((c*rad,30+s_*rad*.9,z),(c*(rad+ln),30+s_*(rad*.9+ln),z-3),5,.8,S if(i+ring)%2 else '#8d6b55',2,.15)
    body(M,F,'#fff1d6')
    M.L('skull').ell((0,78,-7),(31,28,22),S,0,.12)
    for ring,(rad,ln,n,z,a0,a1) in enumerate([(27,14,17,-8,-32,212),(25,14,14,1,-18,198),(21,12.5,11,9,2,178)]):
        for i in range(n):
            a=math.radians(a0+(a1-a0)*i/(n-1));c,s_=math.cos(a),math.sin(a);M.cap((c*rad*.93,79+s_*rad*.88,z),(c*(rad+ln),79+s_*(rad*.9+ln),z-1),5.2,.7,S if(i+ring)%2 else '#96735b',2,.18)
    M.ell((0,72,4),(24,20.5,22),F,1.5,.12);both(lambda d:M.ell((d*11,65,7),(13,11,16),F,8,.12))
    both(lambda d:M.ell((d*23,87,8),(5,5,3.4),'#e8b98f',2,.12));blush(M,17.5,64,20)
    M.L('face').cap((0,66.5,22),(0,66,31),7,3.4,F,0,.12).ell((0,67.4,34),(3.7,3.2,3),'#33211c',0,.9);smile(M,60.6,28.2,3.4)
    eyes(M,10.6,75.5,23,(4.3,5.3,3.6))
    M.L('sig');both(lambda d:M.tor((d*10.8,75.4,27.5),8.3,1.05,'#e2a932',0,.9))
    M.cap((-2.4,76.6,28.3),(2.4,76.6,28.3),1,1,'#e2a932',0,.9)
    return M,dict(fur=[F],sig='eyes')
def turtle():
    M=Model();F='#8cc07a';D='#4d7a52'
    M.L('tail').ell((0,34,-9),(36,33,17),D,0,.45).tor((0,34,-7),32,4.2,'#e6c98a',2,.3,sy=.94)
    for a in range(0,360,60):M.paint((28*math.cos(math.radians(a)),34+27*math.sin(math.radians(a)),0),(7,7,20),'#6a9a63',1.4)
    body(M,F,'#f6e6b4',r=(18.5,22,16.5))
    M.L('body');[M.paint((0,y,22),(15,.6,14),'#d9c284',.6) for y in(20,30,39)]
    for n,d in(('al',-1),('ar',1)):
        i=M.layers.index(n);M.p=[p for p in M.p if p[21]!=i];M.L(n).ell((d*25,31,6),(6.8,16,4.6),F,0,.2,rot(0,-d*20,d*32));[M.paint((d*(22.5+q*2.6),37-q*6,10),(2.4,2.6,7),'#6da35f',.9) for q in range(4)]
    skull(M,F,r=(29,26,25));blush(M,20,67,20)
    M.L('skull');[M.paint((x,y,z),(r,r,9),'#6da35f',1) for x,y,z,r in[(-10,97,16,3.6),(1,101,12,3),(11,96,16,4),(18,89,15,2.6),(-19,89,14,2.8)]]
    M.L('face');both(lambda d:M.ell((d*2.4,71.6,27.2),(.75,.95,.6),'#4d7a52',0,.1))
    for a,b in(((-7,66.4,26.4),(-3.6,64,27.6)),((-3.6,64,27.6),(0,63.2,28)),((0,63.2,28),(3.6,64,27.6)),((3.6,64,27.6),(7,66.4,26.4))):M.cap(a,b,.85,.85,'#335a3b',0,.2)
    eyes(M,13,78,21.6,(5.1,6.3,4))
    M.L('sig').tor((0,52,2),17.5,5,'#d8483b',0,.2,rot(90,0,0)).cap((8,50,19),(12,36,22),4.4,5.2,'#d8483b',2,.2).paint((11.6,37,22),(8,1.5,9),'#fff0d6',.7).paint((10.6,41,22),(8,1.1,9),'#fff0d6',.7)
    return M,dict(fur=[F,'#6da35f'],sig='neck')
def cat():
    M=Model();F='#eda54f';D='#c97a2f';C='#fff0d5'
    M.L('tail');pts=[(12,12,-14,6),(29,11,-17,6.6),(40,22,-17,6.8),(41,38,-17,6.6),(35,50,-17,6),(38,60,-17,5.2)]
    for a,b in zip(pts,pts[1:]):M.cap(a[:3],b[:3],a[3],b[3],F,5,.1)
    M.paint((40,63,-12),(9,8,14),C,2);[M.paint((x,y,-12),(12,2.4,14),D,.8,rot(0,0,a)) for x,y,a in((34,15,-50),(42,29,0),(39,44,15))]
    body(M,F,C);M.L('body');both(lambda d:[M.paint((d*24,y,4),(8,1.8,16),D,.8,rot(0,0,d*10)) for y in(38,30,22)])
    for n,d in(('el',-1),('er',1)):M.L(n).cap((d*18,92,-1),(d*25,112,-3),10,2.4,F,0,.12).paint((d*21,101,8),(5.4,9.5,7),'#f3a99a',1.4,rot(0,0,-d*18))
    skull(M,F);M.L('skull');[M.paint((x,98,17),(1.9,8,14),D,.9,rot(0,0,a)) for x,a in((-7,8),(0,0),(7,-8))];both(lambda d:[M.paint((d*28,y,10),(7,1.5,16),D,.8,rot(0,0,d*a)) for y,a in((74,10),(67,-6))]);blush(M,21,66,19)
    M.L('face');both(lambda d:M.ell((d*5,66,23),(7.8,6.2,6.8),C,4,.15))
    M.ell((0,70.2,29.4),(3,2.1,2),'#e8786f',0,.7);smile(M,66,30)
    both(lambda d:[M.cap((d*13,66+a,25),(d*30,67+a*2.6,23),.42,.2,'#fff7e8') for a in(-1.6,1.4)])
    eyes(M,12.8,78,22)
    M.L('sig').ell((-4,103,2),(27,9.5,25),'#cf3f35',0,.15,rot(6,0,12)).ell((-2,97,3),(24,3.4,23),'#a92f2a',2,.15,rot(6,0,10)).cap((-6,111,2),(-7.5,117,2),1.6,1.3,'#a92f2a',1)
    return M,dict(fur=[F],sig='hat')
def rabbit():
    M=Model();F='#efe2cd';P='#f2aea3'
    M.L('tail').ell((20,16,-17),(9,9,9),'#fffaf0',0,.05)
    body(M,F,'#fffaf0')
    M.L('el').cap((-11,94,-3),(-15,128,-5),7.2,7.6,F,0,.12).paint((-14,114,5),(4.2,17,6),P,1.4,rot(0,0,6))
    M.L('er').cap((11,94,-3),(17,117,-4),7.2,7.6,F,0,.12).cap((17,117,-4),(28,125,2),7.4,6.6,F,3,.12).paint((14.5,108,5),(4,13,6),P,1.4,rot(0,0,-14)).paint((24,122.5,9),(7,3.6,6),P,1.4,rot(0,0,34))
    skull(M,F,r=(29,26,25));blush(M,20,66,20,'#f09a8f')
    M.L('face');both(lambda d:M.ell((d*4.8,66,23.4),(7.2,6,6.4),'#fffaf0',4,.12))
    M.ell((0,70,29.2),(3,2.1,2),'#e8786f',0,.7).box((-1.6,60,27.8),(1.6,2.9,.9),.7,'#ffffff',0,.6).box((1.6,60,27.8),(1.6,2.9,.9),.7,'#ffffff',0,.6);smile(M,65.6,29.6)
    eyes(M,12.4,78,22)
    M.L('sig').tor((0,90,0),22.6,4.4,'#d8483b',0,.15,rot(80,0,0)).paint((0,90.5,26),(40,.9,30),'#fff0d6',.5)
    return M,dict(fur=[F],sig='hat')
def mouse():
    M=Model();F='#b3a9a3';P='#f0aca2'
    M.L('tail');pts=[(10,10,-14),(30,8,-16),(42,18,-16),(40,32,-16),(46,42,-16)]
    for a,b in zip(pts,pts[1:]):M.cap(a,b,2.6,2.2,P,2,.2)
    body(M,F,'#efe7df')
    for n,d in(('el',-1),('er',1)):M.L(n).ell((d*25,99,-4),(15,15,5),F,0,.12).ell((d*25,99,.4),(10.4,10.4,2.6),P,1,.1)
    skull(M,F,r=(28,25.5,25));blush(M,20,66,20)
    M.L('face').cap((0,68,21),(0,67,30),8,4,F,0,.12).ell((0,68.4,33.6),(3.4,3,2.8),'#e8786f',0,.8);smile(M,61.4,28,3.4);eyes(M,12.4,78,22)
    M.L('sig')
    return M,dict(fur=[F],sig='none')
def owl():
    M=Model();F='#9a6b45';D='#7b5236';C='#f7e3bd'
    M.L('feet');[M.cap((d*11+a,3.4,4),(d*11+a*1.5,3,15),3.3,2.8,'#f0a03c',2,.3) for d in(-1,1) for a in(-4.6,0,4.6)]
    M.L('body').ell((0,38,0),(30,36,25),F,0,.12).ell((0,72,0),(32,27,25),F,16,.12).paint((0,28,24),(20,25,20),C,1.8)
    [M.paint((x,y,24),(2.6,1.5,14),'#d9b27a',.8) for y,xs in((41,(-6,0,6)),(34,(-10,-3.4,3.4,10)),(27,(-7,0,7)),(20,(-4,4))) for x in xs]
    M.cap((-20,92,-2),(-31,109,-3),8,1.8,D,5,.12).cap((20,92,-2),(31,109,-3),8,1.8,D,5,.12)
    both(lambda d:M.ell((d*13.6,74,15),(15.5,15.5,11),C,1.2,.12));both(lambda d:M.paint((d*23,63,20),(5,3.2,8),'#e58a78',2.4))
    for n,d in(('wl',-1),('wr',1)):M.L(n).ell((d*31,38,1),(7.6,23,15),D,0,.12,rot(0,0,d*11));[M.paint((d*(32+q*1.4),40-q*8.5,8),(9,1.5,16),'#5f3e29',.8,rot(0,0,d*12)) for q in range(3)]
    M.L('beak').cap((0,69,26),(0,62,33),4.6,1.3,'#f3a63f',0,.55)
    eyes(M,12.6,75,23.2,(6.8,7.6,4.6))
    M.L('brows');both(lambda d:M.cap((d*5,87.4,27),(d*19,92,22),1.7,1.5,'#4a2f20',0,.2))
    M.L('hat').ell((0,101,0),(26,9.5,22),'#cf3f35',0,.2).ell((0,95,1),(24,6,22),'#2c4260',2,.3).ell((0,91.5,17),(20,2.6,11),'#22344e',0,.75,rot(14,0,0)).ell((0,97.5,21.5),(4.4,4.4,2.4),'#f2bd45',0,.9)
    return M,dict(fur=[],sig='')
def boss():
    M=Model();F='#2a2338'
    M.L('b').ell((0,50,0),(33,33,26),F,0,.85)
    for x,y,r in((-30,66,12),(30,64,12),(-33,38,12),(33,36,13),(-16,82,12),(14,84,13),(-18,20,12),(18,19,12),(0,86,11)):M.ell((x,y,-2),(r,r,r),F,9,.85)
    M.cap((-20,20,4),(-21,3,5),5,3.6,F,6,.85).ell((-21,2,5),4.8,F,3,.85).cap((21,18,4),(22,6,5),5,3.4,F,6,.85).ell((22,5,5),4.3,F,3,.85).cap((3,14,6),(3,-3,7),4.6,3.2,F,6,.85).ell((3,-3.5,7),4.4,F,3,.85)
    M.paint((-20,76,10),(16,12,20),'#5a4a86',7).paint((22,30,16),(14,16,18),'#4a3a70',7)
    both(lambda d:M.ell((d*12.5,56,22),(10.5,11.5,6),'#fff8ea',0,.7));both(lambda d:M.ell((d*10.5,54,27.2),(4.4,5,2.4),'#171219',0,.95));both(lambda d:M.ell((d*10.5-1.5,56.4,29.2),(1.4,1.5,.8),'#ffffff',0,.1))
    both(lambda d:M.cap((d*5,65.5,28),(d*24,73,21),3,2.6,'#171219',0,.4))
    q=[(a,36-6*(1-(a/16)**2),28-abs(a)*.18) for a in range(-16,17,4)]
    [M.cap(u,v,2.7,2.7,'#120d15',0,.2) for u,v in zip(q,q[1:])];[M.cap((x,y,30.4-abs(x)*.16),(x,y-3.4,30.2-abs(x)*.16),1.7,.5,'#fff8ea',0,.6) for x,y in((-9,34.2),(-3,32.4),(3,32.4),(9,34.2))]
    return M,dict()
def paws(M,col,toe):
    for n,d in(('pl',-1),('pr',1)):M.L(n).ell((d*25,50,14),(8.4,7.2,8),col,0,.12);[M.paint((d*25+a,52,23),(.55,3.4,5),toe,.5) for a in(-2.8,2.8)]
PAW={'net101':('#8fa3b8','#5b6f86'),'cc105':('#d0763a','#8f4a22'),'ipt101':('#8a5838','#4d2f20'),'gec-sts':('#f3dcb4','#b98f66'),'gec-cworld':('#8cc07a','#5b8f55'),'gec-art':('#eda54f','#a8622a'),'pathfit-4':('#efe2cd','#c9a994'),'_':('#b3a9a3','#7d746f')}
PETS={'net101':pigeon,'cc105':squirrel,'ipt101':beaver,'gec-sts':hedgehog,'gec-cworld':turtle,'gec-art':cat,'pathfit-4':rabbit,'_':mouse}
FO=(-60,117,120,130);FB=(-50,97,100,104);DEF=lambda M:[l for l in M.layers if l not in('joy','brows')]
if __name__=='__main__':
    from PIL import Image
    ims=[]
    for k,f in PETS.items():
        M,_=f();ims.append(Image.fromarray(shot(M,DEF(M),s=2.2)))
    w,h=ims[0].size;S=Image.new('RGBA',(w*5,h*2+10),'#dde6df')
    for i,m in enumerate(ims):S.alpha_composite(m,((i%4)*w,(i//4)*h))
    M,_=owl();S.alpha_composite(Image.fromarray(shot(M,DEF(M),frame=FO,s=2)),(w*4,20))
    M,_=boss();S.alpha_composite(Image.fromarray(shot(M,M.layers,frame=FB,s=2.2)),(w*4,h+40))
    S.save('sheet.png')
