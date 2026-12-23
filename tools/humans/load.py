import numpy as np, json
D='repo/makehuman/data/'
V=[];VT=[];F=[];G=[];g=None
for l in open('base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f': F.append([int(x.split('/')[0])-1 for x in p[1:]]); G.append(g)
V=np.array(V); G=np.array(G)
def target(n):
    import os
    d=np.zeros_like(V); f=D+'targets/macrodetails/'+n+'.target'
    for l in open(f):
        if l[0]=='#': continue
        p=l.split()
        if len(p)==4: d[int(p[0])]+=[float(x) for x in p[1:]]
    return d
def faces(gr):
    o=[]
    for f,h in zip(F,G):
        if h==gr:
            o.append([f[0],f[1],f[2]])
            if len(f)==4: o.append([f[0],f[2],f[3]])
    return np.array(o)
skel=json.load(open('default.mhskel')); W=json.load(open('default_weights.mhw'))['weights']
