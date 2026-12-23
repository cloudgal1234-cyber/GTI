from load import *
import trimesh, scipy.sparse as sp, fast_simplification as fs, base64
from scipy.spatial import cKDTree, ConvexHull
BN=['hips','torso','head','armL','foreL','handL','legL','shinL','footL','armR','foreR','handR','legR','shinR','footR']
bones=skel['bones']
def cls(b):
    s='L' if b.endswith('.L') else 'R'; n=b.split('.')[0]
    if n.startswith(('finger','metacarpal','wrist')): return 'hand'+s
    if n.startswith('lowerarm'): return 'fore'+s
    if n.startswith('upperarm'): return 'arm'+s
    if n.startswith(('shoulder','clavicle','breast','spine01','spine02','spine03','spine04','neck01')): return 'torso'
    if n.startswith('upperleg'): return 'leg'+s
    if n.startswith('lowerleg'): return 'shin'+s
    if n.startswith(('foot','toe')): return 'foot'+s
    if n.startswith(('root','pelvis','spine05')): return 'hips'
    return 'head'
WT=np.zeros((len(V),15))
for b,l in W.items():
    k=BN.index(cls(b))
    for i,w in l: WT[i,k]+=w
z=WT.sum(1)<1e-4
WT/=np.maximum(WT.sum(1,keepdims=True),1e-6)
def nrm(v,f):
    n=np.zeros_like(v); c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for k in range(3): np.add.at(n,f[:,k],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def lap(v,f,it,lam=.5,mask=None):
    n=len(v); e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)).tocsr(); A.data[:]=1; d=np.array(A.sum(1)).ravel(); P=sp.diags(1/np.maximum(d,1))@A
    for _ in range(it):
        w=v+lam*(P@v-v); v=w if mask is None else np.where(mask[:,None],w,v)
    return v
def sub(f):
    u,i=np.unique(f,return_inverse=True); return u,i.reshape(-1,3)
def build(name,mix,opt):
    P=V.copy()
    for t,w in mix: P+=w*target(t)
    fb=faces('body'); 
    y0=P[np.unique(fb),1].min(); sc=.1; P[:,1]-=y0; P*=sc; s=opt['h']/P[np.unique(fb),1].max(); P*=s
    def jt(n): return P[skel['joints'][n]].mean(0)
    wt=WT.copy()
    J={}
    for S in 'LR':
        J['arm'+S]=jt(f'upperarm01.{S}____head'); J['fore'+S]=jt(f'lowerarm01.{S}____head'); J['hand'+S]=jt(f'wrist.{S}____head'); J['leg'+S]=jt(f'upperleg01.{S}____head'); J['shin'+S]=jt(f'lowerleg01.{S}____head'); J['foot'+S]=jt(f'foot.{S}____head')
    J['torso']=jt('spine04____head'); J['head']=jt('neck02____head'); J['hips']=(J['legL']+J['legR'])/2; J['hips'][0]=0; J['hips'][1]+=.05
    eyes={S:P[np.unique(faces('helper-%s-eye'%S.lower()))] for S in 'LR'}
    eye={S:((e.min(0)+e.max(0))/2,(e.max(0)-e.min(0)).max()/2) for S,e in eyes.items()}
    mouth=jt('oris05____head') if 'oris05' in bones else None
    # helper weights: nearest body vertex
    bu=np.unique(fb); tr=cKDTree(P[bu]); 
    noW=np.where(z)[0]; _,q=tr.query(P[noW]); wt[noW]=wt[bu[q]]
    # arms down (about z), then slight elbow
    for S,sg in (('L',1),('R',-1)):
        d=J['hand'+S]-J['arm'+S]; ang=np.arctan2(d[0]*sg,-d[1]); rot=-(ang-np.radians(opt.get('armA',4)))*sg
        c,sn=np.cos(rot),np.sin(rot); Rm=np.array([[c,-sn,0],[sn,c,0],[0,0,1]])
        w=wt[:,[BN.index(k+S) for k in('arm','fore','hand')]].sum(1); w=np.clip(w,0,1)
        # soften at shoulder
        o=J['arm'+S]; R=(P-o)@Rm.T+o; P=P+(R-P)*w[:,None]
        for k in('fore','hand'): J[k+S]=(J[k+S]-o)@Rm.T+o
    parts=[]
    def armS(p,wv):  # distance along the arm from the shoulder, 9 when not arm
        s=np.full(len(p),-1.)
        for S in 'LR':
            i=[BN.index(k+S) for k in('arm','fore','hand')]; w=wv[:,i].sum(1); o=J['arm'+S]; d=J['hand'+S]-o; L=np.linalg.norm(d); t=(p-o)@(d/L); s=np.where(w>.35,np.maximum(s,t),s)
        return s
    HY=J['hips'][1]; NK=J['head']
    def cut(g,p,wv):
        y=p[:,1]; a=armS(p,wv); arm=a>-.5; k=g['k']
        if k=='pants':
            c=np.minimum(g['waist']-y, y-g['ank']); return np.where(arm,-1,c)
        c=np.where(arm,9.,y-g['hem']); c=np.minimum(c,np.where(arm,g['slv']-a,9.))
        c=np.minimum(c,NK[1]+.0-y)
        nd=np.linalg.norm((p-(NK+np.array(g['neck'][:3])))*np.array([1,.9,.9]),axis=1)-g['neck'][3]; c=np.minimum(c,nd)
        if 'open' in g:
            o0,o1=g['open']; t=np.clip((y-g['hem'])/(NK[1]-g['hem']),0,1); w=o0+(o1-o0)*t; c=np.minimum(c,np.where((p[:,2]>NK[2]-.02)&~arm,np.abs(p[:,0])-w,9.))
        return c
    ft=faces('helper-tights'); tu,tf=sub(ft); tw=wt[tu]
    btree=None
    bodyP=P[bu]; bodyN=np.zeros_like(P); bodyN[:]=nrm(P,fb); btree=cKDTree(bodyP)
    hidden=np.zeros(len(P),bool)
    for g in opt['gar']:
        v=P[tu].copy(); v=lap(v,tf,g.get('sm',4)); 
        if g['k']=='pants' and 'wide' in g:
            for S in 'LR':
                a=J['leg'+S];b=J['shin'+S];c=J['foot'+S]
                m=(tw[:,[BN.index(q+S) for q in('leg','shin','foot')]].sum(1)>.5)
                y=v[:,1]; ax=np.where((y>b[1])[:,None], b+(a-b)*((y-b[1])/(a[1]-b[1]))[:,None], c+(b-c)*((y-c[1])/(b[1]-c[1]))[:,None]); d=v-ax; d[:,1]=0; r=np.linalg.norm(d,axis=1); lo=np.interp(y,[c[1],b[1],a[1]],g['wide']); k=np.maximum(1,lo/np.maximum(r,1e-4)); v=np.where(m[:,None],ax+d*k[:,None]+np.array([0,1,0])*(y-ax[:,1])[:,None],v)
        n=nrm(v,tf); _,q=btree.query(v,k=4); 
        off=g['off']; 
        for _ in range(3):   # keep outside of the skin
            dd,q=btree.query(v,k=3); bp=bodyP[q].mean(1); bn=bodyN[bu][q].mean(1); bn/=np.linalg.norm(bn,axis=1,keepdims=True)+1e-9; h=((v-bp)*bn).sum(1); v=v+n*np.maximum(0,off-h)[:,None]
            v=lap(v,tf,1,.4)
        c=cut(g,v,tw); keep=(c[tf]>-.012).any(1); f=tf[keep]; u,f=sub(f)
        parts.append(dict(v=v[u],f=f,w=tw[u],c=np.clip(c[u],-.05,.05),mat=g['mat'],col=g['col'],t=g.get('tris')))
        if 'open' not in g:
            cb=np.full(len(P),-1.); cb[bu]=cut(g,P[bu],wt[bu]); hidden|=cb>.03
    # shoes
    for S in 'LR':
        i=BN.index('foot'+S); m=bu[(P[bu,1]<J['foot'+S][1]+.0)&(np.sign(P[bu,0])==np.sign(J['foot'+S][0]))]; p=P[m].copy(); c=p.mean(0); p=(p-c)*np.array([1.10,1.06,1.07])+c; p[:,1]=np.maximum(p[:,1],.0)+.012
        h=trimesh.convex.convex_hull(p); h=h.subdivide().subdivide(); hv=lap(np.array(h.vertices),np.array(h.faces),6); hv[:,1]=np.maximum(hv[:,1],.012)
        # sink the instep so it reads as a low shoe
        toe=(hv[:,2]-c[2]); hv[:,1]-=np.clip(toe-.0,0,1)*np.maximum(hv[:,1]-.05,0)*3.0
        w=np.zeros((len(hv),15)); w[:,i]=1; sole=hv[:,1]<.030
        col=np.where(sole[:,None],opt['sole'],opt['shoe']); parts.append(dict(v=hv,f=np.array(h.faces),w=w,c=np.full(len(hv),.05),mat=3,col=col,t=opt.get('shoeT'))); hidden[m]=True
        # ankle sock/cuff fills the gap
    f=fb[~hidden[fb].all(1)]
    # drop inner mouth: faces far behind lips
    u,f=sub(f); body=dict(v=P[u],f=f,w=wt[u],c=np.full(len(u),.05),mat=0,col=[1,1,1],t=opt.get('bodyT')); parts.insert(0,body)
    # scalp cap / hair shells from head skin
    hd=bu[(wt[bu,2]>.5)]; hm=np.zeros(len(P),bool); hm[hd]=True; fh=fb[hm[fb].all(1)]; hu,hf=sub(fh); hv0=P[hu]; hn=nrm(hv0,hf); top=hv0[:,1].max(); eL=eye['L'][0]
    info=dict(top=float(top),eyeY=float(eL[1]),eyeX=float(eL[0]),eyeZ=float(eL[2]),eyeR=float(eye['L'][1]),headZ=float(P[hd,2].mean()),zmax=float(P[hd,2].max()),zmin=float(P[hd,2].min()),J={k:[float(x) for x in J[k]] for k in BN})
    info['lipY']=float(jt('oris05____tail')[1]) if 'oris05____tail' in skel['joints'] else 0
    for k in ('oris01____tail','oris05____tail','oris06____tail','jaw____head','special04____head','oris03.L____tail'):
        if k in skel['joints']: info[k]=[round(float(x),4) for x in jt(k)]
    for sh in opt['hair']:
        ey=eL[1]; ez=eL[2]; y=hv0[:,1]; zz=hv0[:,2]; x=np.abs(hv0[:,0]); H=top-ey
        if sh['k']=='scalp':   # hairline: forehead arc, temple, down behind the ear
            line=ey+H*sh.get('fore',.62)-(x/.075)**2*H*.10; back=np.interp(zz,[ez-.19,ez-.115,ez-.085,ez-.045,ez-.02,ez+.03],[ey-H*.95,ey-H*.55,ey-H*.12,ey+H*.12,line.mean(),line.mean()]); c=y-np.where(zz>ez-.025,line,back)
        else:  # beard
            ly=info['oris05____tail'][1]; c=np.minimum(ly-.004+ .035*np.clip((ez-.02-zz)/.06,0,1.3)-y+.012*(x<.03)*0, y-(ly-.075-.0*x)); lip=np.hypot(x/.030,(y-ly-.002)/.0125)-1; c=np.minimum(c,lip*.012); must=.0135-np.hypot(np.maximum(x-.026,0),(y-(ly+.0125))); c=np.maximum(c,np.where(zz>ez-.02,must,-1)); c=np.minimum(c,zz-(ez-.105))
        v=lap(hv0+hn*sh['off'],hf,sh.get('sm',2)); keep=(c[hf]>-.012).any(1); u2,f2=sub(hf[keep]); parts.append(dict(v=v[u2],f=f2,w=wt[hu][u2],c=np.clip(c[u2],-.05,.05),mat=4,col=sh['col'],t=sh.get('tris')))
    # assemble
    out=dict(v=[],f=[],w=[],c=[],m=[],col=[]); o=0
    for p in parts:
        v,f=p['v'],p['f']; col=np.broadcast_to(np.array(p['col'],float),(len(v),3)); w,c=p['w'],p['c']
        if p.get('t') and len(f)>p['t']:
            v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=p['t']); _,q=cKDTree(v).query(v2); v,f,w,c,col=v2,f2,w[q],c[q],col[q]
        out['v'].append(v); out['f'].append(f+o); out['w'].append(w); out['c'].append(c); out['m'].append(np.full(len(v),p['mat'])); out['col'].append(col); o+=len(v)
    v=np.vstack(out['v']); f=np.vstack(out['f']); w=np.vstack(out['w']); top4=np.argsort(-w,1)[:,:4]; tw4=np.take_along_axis(w,top4,1); tw4/=tw4.sum(1,keepdims=True); wi=np.round(tw4*255).astype(int); wi[:,0]+=255-wi.sum(1)
    mn,mx=v.min(0),v.max(0); q=np.round((v-mn)/(mx-mn)*65535).astype('<u2')
    b=b''.join([q.tobytes(),f.astype('<u2').ravel().tobytes(),top4.astype('u1').tobytes(),wi.astype('u1').tobytes(),np.round((np.concatenate(out['c'])+.05)/.1*255).astype('u1').tobytes(),np.concatenate(out['m']).astype('u1').tobytes(),np.round(np.vstack(out['col'])*255).astype('u1').tobytes()])
    info.update(n=len(v),nf=len(f),mn=mn.tolist(),mx=mx.tolist()); import zlib
    info['data']=base64.b64encode(zlib.compress(b,9)).decode(); print(name,len(v),len(f),len(info['data'])//1024,'KB',{k:v for k,v in info.items() if k not in('data','J')}); print({k:np.round(v,3).tolist() for k,v in J.items() if k[-1]!='R'}); return info
def hx(h): h=h.lstrip('#'); return [int(h[i:i+2],16)/255 for i in (0,2,4)]
U='universal-%s-young-%smuscle-averageweight'
H={}
fem=[('african-female-young',.55),('caucasian-female-young',.45),(U%('female','average'),.7),(U%('female','max'),.3)]
mal=[('caucasian-male-young',1),(U%('male','average'),.75),(U%('male','max'),.25)]
H['kaya']=build('kaya',fem,dict(h=1.70,shoe=hx('d9d5cc'),sole=hx('efece4'),gar=[
 dict(k='pants',waist=1.03,ank=.80-.0,off=.010,sm=6,mat=2,col=hx('8a7a52')),
 dict(k='shirt',hem=.985,slv=.02,neck=(0,-.055,.075,.085),off=.006,sm=4,mat=1,col=hx('d8d2c4')),
 dict(k='shirt',hem=1.00,slv=.19,neck=(0,-.03,.03,.085),open=(.085,.045),off=.018,sm=10,mat=1,col=hx('2b6d68'))],
 hair=[dict(k='scalp',off=.007,col=hx('1c120e'),fore=.60)]))
H['oren']=build('oren',mal,dict(h=1.83,shoe=hx('4a3526'),sole=hx('241c17'),gar=[
 dict(k='pants',waist=1.08,ank=.055,off=.012,sm=8,wide=(.066,.078,.095),mat=2,col=hx('8f8570')),
 dict(k='shirt',hem=.99,slv=.10,neck=(0,-.02,.035,.075),off=.010,sm=8,mat=1,col=hx('2c3f42')),
 dict(k='shirt',hem=.96,slv=.40,neck=(0,-.02,.02,.088),open=(.075,.05),off=.024,sm=14,mat=1,col=hx('8a4a34'))],
 hair=[dict(k='scalp',off=.008,col=hx('3a2114'),fore=.66),dict(k='beard',off=.004,col=hx('3a2114'),sm=1)]))
S1,S2,S3,S4=[1,0,0],[0,1,0],[0,0,1],[1,1,0]
H['pm']=build('pm',[('caucasian-male-young',.6),('asian-male-young',.4),(U%('male','average'),1)],dict(h=1.78,shoe=[.25,.22,.2],sole=[.8,.8,.78],shoeT=70,bodyT=1100,gar=[
 dict(k='pants',waist=1.05,ank=.06,off=.012,sm=8,wide=(.064,.075,.09),mat=2,col=[1,1,1],tris=420),
 dict(k='shirt',hem=.93,slv=.22,neck=(0,-.02,.03,.078),off=.018,sm=12,mat=1,col=[1,1,1],tris=520)],hair=[dict(k='scalp',off=.010,col=[1,1,1],fore=.64,tris=160)]))
H['pf']=build('pf',[('caucasian-female-young',.5),('asian-female-young',.5),(U%('female','average'),1)],dict(h=1.67,shoe=[.75,.72,.68],sole=[.9,.9,.88],shoeT=70,bodyT=1200,gar=[
 dict(k='pants',waist=1.02,ank=.45,off=.012,sm=10,wide=(.05,.085,.10),mat=2,col=[1,1,1],tris=380),
 dict(k='shirt',hem=.92,slv=.10,neck=(0,-.045,.06,.09),off=.013,sm=8,mat=1,col=[1,1,1],tris=460)],hair=[dict(k='scalp',off=.016,col=[1,1,1],fore=.60,tris=200)]))
json.dump(H,open('humans.json','w'))
