import numpy as np, json
from scipy.ndimage import gaussian_filter
rd=lambda n,t,k:np.fromfile('g1.'+n,t).reshape(-1,k)
P=rd('pos','f',3).astype(float);N=rd('nor','f',3).astype(float);UV=rd('uv','f',2);T=rd('idx','u4',3)
# the flat underside is never seen
tc=P[T].mean(1);fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-12
T=T[~((tc[:,1]<-.822)&(fn[:,1]<-.9))]
use,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3);P,N,UV=P[use],N[use],UV[use]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
A=np.array
def seg(p,a,b):
    d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1),t
SH=[A([.225,.34,-.04]),A([-.205,.34,0.])];EL=[A([.262,-.035,-.028]),A([-.25,-.03,.04])];WR=[A([.2225,-.08,.334]),A([-.228,-.084,.365])]
B0=[[(.150,-.05,.452),(.161,-.045,.445),(.188,-.045,.445),(.212,-.06,.445),(.234,-.085,.44)],[(-.170,-.062,.485),(-.186,-.045,.485),(-.209,-.045,.482),(-.230,-.055,.478),(-.253,-.08,.472)]]
TP=[[None,(.141,-.078,.540),(.164,-.106,.568),(.187,-.109,.568),(.208,-.124,.525)],[(-.155,-.085,.570),(-.172,-.079,.592),(-.177,-.121,.625),(-.216,-.122,.611),(-.246,-.126,.566)]]
n=len(P);nb=39
W=np.zeros((n,nb))
x,y,z=P.T
isarm=np.zeros(n,bool);J=[]
for s in(0,1):
    sg=1 if s==0 else -1
    dU,_=seg(P,SH[s],EL[s]);dF,_=seg(P,EL[s],WR[s])
    a=((dU<.064)&(y<.235)|(dF<.068)&(z<WR[s][2]+.02))&(y>-.125)&(x*sg>.17+.0*y)
    if s==0: a&=~((z<-.074)|((x>.312)&(z<-.02)))
    a&=~((abs(x)<.19)&(z<.12)&(y<.1))
    hand=(z>WR[s][2]-.03)&(x*sg>.115)&(x*sg<.33)&(y<.0)&(y>-.135)
    # the gown below the hands stays out
    a|=hand
    isarm|=a;i=np.where(a)[0];p=P[i]
    dF_=(WR[s]-EL[s]);dF_/=np.linalg.norm(dF_);dS=(SH[s]-EL[s]);dS/=np.linalg.norm(dS)
    wF=sm(-.022,.022,(p-EL[s])@dF_-(p-EL[s])@dS)
    k0=A(B0[s][2]);dH=k0-WR[s];dH/=np.linalg.norm(dH);wH=sm(-.012,.012,(p-WR[s])@dH)
    chest=sm(.15,.24,p[:,1])
    W[i]=0;W[i,1]=chest*(1-wF);W[i,3+s]=(1-chest)*(1-wF);W[i,5+s]=wF*(1-wH);W[i,7+s]=wF*wH
    fingers=[]
    H=np.where(a&hand&(z>k0[2]-.02))[0];q=P[H]
    segs={f:[A(B0[s][f]),A(TP[s][f])] for f in range(5) if TP[s][f]}
    poly={f:[b+(t-b)*u for u in(0,.42,.74,1)] for f,(b,t) in segs.items()}
    for f in poly: poly[f][1][1]+=.018;poly[f][2][1]+=.014
    for it in range(4):
        D=np.stack([np.min([seg(q,poly[f][j],poly[f][j+1])[0] for j in range(3)],0) for f in poly],1);own=A(list(poly))[D.argmin(1)]
        for f in poly:
            b,t=segs[f];d=(t-b)/np.linalg.norm(t-b);L=np.linalg.norm(t-b);m=q[own==f];u=(m-b)@d/L
            for j,c in((1,.42),(2,.74)):
                g=m[abs(u-c)<.07]
                if len(g)>8: poly[f][j]=(g.min(0)+g.max(0))/2
    for f in poly:
        k=own==f;m=q[k];h=H[k];b=poly[f]
        d=[(b[j+1]-b[j])/np.linalg.norm(b[j+1]-b[j]) for j in range(3)]
        w0=sm(-.007,.009,(m-b[0])@d[0]);w1=sm(-.006,.006,(m-b[1])@(d[0]+d[1])/2);w2=sm(-.005,.005,(m-b[2])@(d[1]+d[2])/2)
        pal=W[h,7+s].copy();W[h,7+s]=pal*(1-w0);B=9+s*15+f*3
        W[h,B]=pal*w0*(1-w1);W[h,B+1]=pal*w0*w1*(1-w2);W[h,B+2]=pal*w0*w1*w2
    if 0 not in poly: # this hand hides its thumb
        b=A(B0[s][0]);poly[0]=[b+A([-sg*.02,-.03,.07])*u for u in(0,.42,.74,1)]
    J.append(dict(S=SH[s],E=EL[s],W=WR[s],F=[poly[f] for f in range(5)]))
body=~isarm
hw=sm(.40,.56,y);dh=np.linalg.norm(P-A([-.05,.58,.09]),axis=1);hw=np.maximum(hw,1-sm(.13,.19,dh))
# ── meters, seated: the skirt has to fit under the keys
K=.8;RAISE=.045
soft=lambda v,a,m:np.where(v<a,v,m-(m-a)*np.exp(-(np.maximum(v,a)-a)/(m-a)))
def seat(p):
    q=p*K;q[:,1]+=.8283*K;h=q[:,1];q[:,1]=h+RAISE*sm(0,.5,h);return q
Q=seat(P.copy());h=Q[:,1]
sk=body&(h<.62)
def fit(q):
    o=q.copy();c=.56-.13*sm(.24,.39,q[:,2]);o[:,1]=np.minimum(q[:,1],c) if 0 else soft(q[:,1],c-.05,c)
    o[:,0]=np.sign(q[:,0])*soft(abs(q[:,0]),.46,.62);o[:,2]=soft(q[:,2],.44,.585);return o
Q0=Q.copy();far=sm(.18,.26,Q[:,2])[:,None]
F_=fit(Q);F_[:,1]=np.where(1,Q[:,1]*(1-far[:,0])+F_[:,1]*far[:,0],0)
Q[sk]=F_[sk];h=Q[:,1]
HWA=(-.15+.8283)*K+RAISE;D=1.03-HWA
r=np.hypot(Q[:,0],Q[:,2]);out=sm(.135,.20,r);tw=sm(HWA-.05,HWA+.03,h)*(1-out)+sm(HWA+.01,HWA+.16,h)*out
i=body;W[i]=0;W[i,2]=hw[i]*tw[i];W[i,1]=(1-hw[i])*tw[i];W[i,0]=1-tw[i]
# ── the standing gown: each point keeps its place along the cloth, from the waist to the hem
r=np.hypot(Q[:,0],Q[:,2]);th=np.arctan2(Q[:,0],Q[:,2]);ph=np.arctan2(h,r);R=np.hypot(r,h)
NT,NP=72,48;PH1=np.arctan2(HWA,.13)
s=body&(h<HWA+.0)
it=((th[s]/(2*np.pi)%1)*NT).astype(int)%NT;ip=np.clip((ph[s]/PH1*NP).astype(int),0,NP-1)
S=np.full((NT,NP),np.nan)
for a in range(NT):
    for b in range(NP):
        m=R[s][(it==a)&(ip==b)]
        if len(m)>2:S[a,b]=np.percentile(m,88)
m=~np.isnan(S);w=gaussian_filter(np.pad(np.where(m,1.,0),((NT,NT),(0,0)),'wrap'),(2.2,1.3),mode='nearest');v=gaussian_filter(np.pad(np.where(m,S,0),((NT,NT),(0,0)),'wrap'),(2.2,1.3),mode='nearest');S=(v/np.maximum(w,1e-6))[NT:2*NT]
pc=(np.arange(NP)+.5)/NP*PH1
cx,cy=S*np.cos(pc),S*np.sin(pc)
def curve(back):
    end=.50+.24*back
    c=A([(.125,1.03),(.15,.985),(.20,.88),(.255,.70),(.31,.48),(.36,.27),(.41,.10),(.45,.035),(end-.05,.016),(end,.008)])
    t=np.linspace(0,1,len(c));u=np.linspace(0,1,241);from scipy.interpolate import PchipInterpolator as I
    d=np.c_[I(t,c[:,0])(u),I(t,c[:,1])(u)];l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(d,axis=0),axis=1))];l/=l[-1]
    return np.c_[np.interp(np.linspace(0,1,241),l,d[:,0]),np.interp(np.linspace(0,1,241),l,d[:,1])]
U=np.zeros((NT,NP));C=np.zeros((NT,241,2))
for a in range(NT):
    X=np.r_[.125,cx[a,::-1]];Y=np.r_[HWA,cy[a,::-1]];l=np.r_[0,np.cumsum(np.hypot(np.diff(X),np.diff(Y)))];U[a]=(l/l[-1])[1:][::-1]
    t=(a+.5)/NT*2*np.pi;C[a]=curve((1-np.cos(t))/2)
G=np.gradient(C,axis=1);G/=np.linalg.norm(G,axis=2)[...,None]+1e-9;NR=np.stack([-G[...,1],G[...,0]],2)
from scipy.ndimage import map_coordinates as mc
def lk(tab,a,b):return mc(np.pad(tab,((2,2),(0,0)),'wrap'),[a+2,b],order=1,mode='nearest')
ta=(th/(2*np.pi)%1)*NT-.5;tb=ph/PH1*NP-.5
u=lk(U,ta,np.clip(tb,0,NP-1));Rs=lk(S,ta,np.clip(tb,0,NP-1));off=np.clip(R-Rs,-.09,.05)
g=lambda k,tab:lk(tab[...,k],ta,u*240)
nr=g(0,C)+g(0,NR)*off;nh=np.maximum(g(1,C)+g(1,NR)*off,.003)
M=np.c_[np.sin(th)*nr,nh,np.cos(th)*nr]
wm=1-tw
up=Q+A([0,D,0]);tgt=up*(1-wm[:,None])+M*wm[:,None]
stand=np.where(body[:,None],tgt-A([0,1,0])*(tw*D)[:,None],Q)  # what the bones then raise
full=np.where(body[:,None],tgt,Q+A([0,D,0]))
# ── normals follow the bending of the cloth
_,wi=np.unique(np.round(P,6),axis=0,return_inverse=True);wi=wi.reshape(-1)
def gn(p):
    f=np.cross(p[T[:,1]]-p[T[:,0]],p[T[:,2]]-p[T[:,0]]);o=np.zeros((wi.max()+1,3))
    for k in range(3):np.add.at(o,wi[T[:,k]],f)
    o/=np.linalg.norm(o,axis=1)[:,None]+1e-15;return o[wi]
def turn(n,a,b): # rotate n by the rotation that takes a to b
    v=np.cross(a,b);c=(a*b).sum(1);k=1/np.maximum(1+c,.15);return n*c[:,None]+np.cross(v,n)+v*((v*n).sum(1)*k)[:,None]
g0,g1,g2=gn(P),gn(Q),gn(full);nm=lambda a:a/(np.linalg.norm(a,axis=1)[:,None]+1e-12)
N1=nm(turn(N,g0,g1));N2=nm(turn(N,g0,g2))
o=np.argsort(-W,axis=1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1)[:,None]
jt=lambda p:[round(float(v),5) for v in seat(A([p],float))[0]]
info=dict(waist=HWA,rise=D,joints=[dict(S=jt(j['S']),E=jt(j['E']),W=jt(j['W']),F=[[jt(q) for q in f] for f in j['F']]) for j in J],neck=jt((-.02,.45,.02)),bones=nb)
np.savez('rig.npz',P=Q,N=N1,UV=UV,T=T,I=o,W=w,S=stand,SN=N2);json.dump(info,open('rig.json','w'))
for nme,p,nn in(('sit',Q,N1),('up',full,N2)):
    p.astype('f').tofile(f't_{nme}.pos');nn.astype('f').tofile(f't_{nme}.nor');UV.tofile(f't_{nme}.uv');T.astype('u4').tofile(f't_{nme}.idx')
print(n,len(T),'arms',isarm.sum(),json.dumps(info)[:900])
Q.astype('f').tofile('G.pos');N1.astype('f').tofile('G.nor');UV.tofile('G.uv');T.astype('u4').tofile('G.idx')
o.astype('u1').tofile('G.si');wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1);wq.astype('u1').tofile('G.sw')
(stand-Q).astype('f').tofile('G.dp');N2.astype('f').tofile('G.n2');print('uv',UV.min(),UV.max())
