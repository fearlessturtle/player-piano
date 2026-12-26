import numpy as np
rd=lambda n,t,k:np.fromfile('g0.'+n,t).reshape(-1,k)
P,N,U,T=rd('pos','f',3),rd('nor','f',3),rd('uv','f',2),rd('idx','u4',3)
f=np.load('first.npz');sel,first=f['sel'],f['first'];PX=.005
C=P[T].mean(1);A=np.array
def seg(p,a,b):
    d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)
SH=[A([.225,.34,-.04]),A([-.205,.34,0.])];EL=[A([.262,-.035,-.028]),A([-.25,-.03,.04])];WR=[A([.2225,-.08,.334]),A([-.228,-.084,.365])]
c=C[sel];x,y,z=c.T
arm=np.zeros(len(sel),bool)
for s,sg in((0,1),(1,-1)):
    a=((seg(c,SH[s],EL[s])<.06)&(y<.24)|(seg(c,EL[s],WR[s])<.068))&(y>-.125)&(x*sg>.17)
    if s==0:a&=~((z<-.076)|((x>.314)&(z<-.02)))
    else:a&=~((y>.15)&(seg(c,SH[s],EL[s])>.052))
    arm|=a
jaw=(y<.54)&((((x+.045)/.115)**2+((y-.56)/.12)**2+((z-.115)/.085)**2<1)&(y>.44))
cable=(y>.42)&(y<.60)&(np.hypot(x-.0,z-.04)<.105)&~first&(np.hypot(x-.0,z-.02)<.1)
keep=np.zeros(len(sel),bool)
R=x<PX
hi=y>.44
out=(np.hypot(x,z-.065)>.150)&(y<.66)&(z<.13)
keep|=hi&((first&~out)|jaw|cable)
keep|=~hi&R&(first|~((y>.3)&(x>-.06)&(z<-.08)))
keep|=~hi&~R&((y<=.1)|((y<.2)&(x>.115)))&(y>-.115)&first
tail=(x>.15)&(z<-.045)
keep|=(y<=-.115)&(first|~tail)
keep|=arm
mir=R&~hi&~arm&(((y>.1)&(first|~((y>.3)&(x>-.06)&(z<-.08))))|((y<=.1)&(y>.0)&~first))
mir&=~((y<.3)&(seg(c,SH[1],EL[1])<.05))
mask=np.ones(len(T),bool);mask[sel]=keep
T1=T[mask];T2=T[sel[mir]]
# both halves end exactly on the plane
def snap(t,Q,ylo,yhi):
    u,n=np.unique(np.sort(np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]],1),axis=0,return_counts=True)
    b=np.unique(u[n==1]);k=b[(abs(Q[b,0]-PX)<.006)&(Q[b,1]>ylo)&(Q[b,1]<yhi)];Q[k,0]=PX
# weld uv copies by position before looking for edges
_,first_id,pid=np.unique(P,axis=0,return_index=True,return_inverse=True);pid=first_id[pid.reshape(-1)]
Q=P.copy()
def snapall(t):
    tt=pid[t];u,n=np.unique(np.sort(np.r_[tt[:,[0,1]],tt[:,[1,2]],tt[:,[2,0]]],1),axis=0,return_counts=True)
    b=np.unique(u[n==1]);k=b[(abs(P[b,0]-PX)<.006)&(P[b,1]>.03)&(P[b,1]<.45)];h=np.zeros(len(P),bool);h[k]=1;return h[pid]
h=snapall(T2)|snapall(T1);Q[h,0]=PX
u2,i2=np.unique(T2,return_inverse=True);M=Q[u2].copy();M[:,0]=2*PX-M[:,0];MN=N[u2].copy();MN[:,0]*=-1
o=len(P);PP=np.r_[Q,M];NN=np.r_[N,MN];UU=np.r_[U,U[u2]];TT=np.r_[T1,(i2.reshape(-1,3)+o)[:,::-1]];mv=np.r_[np.zeros(o),np.ones(len(M))]
# loose flakes fall off
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
_,f1,w=np.unique(np.round(PP,6),axis=0,return_index=True,return_inverse=True);tt=w.reshape(-1)[TT];n=len(f1)
k,l=cc(coo_matrix((np.ones(len(tt)*2,'i1'),(np.r_[tt[:,0],tt[:,1]],np.r_[tt[:,1],tt[:,2]])),shape=(n,n)),False)
cnt=np.bincount(l[tt[:,0]],minlength=k);print('pieces',np.sort(cnt)[::-1][:14]);TT=TT[cnt[l[tt[:,0]]]>4000]
# the cap closes on the skull instead of standing off like a bell
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
q=PP;rr=np.hypot(q[:,0],q[:,2]-.065);t=sm(.80,.66,q[:,1])*(q[:,1]>.60);lim=.139;g=(rr>lim)&(q[:,1]>.60)&(q[:,1]<.81);k=np.where(g,1-t*(1-lim/np.maximum(rr,1e-6))*.96,1);dz=np.where(q[:,2]>.12,1-sm(.12,.17,q[:,2]),1);k=1-(1-k)*dz
PP[:,0]*=k;PP[:,2]=.065+(PP[:,2]-.065)*k
v,i=np.unique(TT,return_inverse=True)
PP[v].astype('f').tofile('h0.pos');NN[v].astype('f').tofile('h0.nor');UU[v].astype('f').tofile('h0.uv');i.reshape(-1).astype('u4').tofile('h0.idx');np.save('h0_mir.npy',mv[v].astype('u1'))
print(len(T),'->',len(TT),'mirrored',len(T2))
