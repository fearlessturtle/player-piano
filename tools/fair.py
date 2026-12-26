# the mirrored half must not wear a second cross: smooth it out of the cloth
import numpy as np
from scipy.sparse import coo_matrix,diags
P=np.fromfile('h1.pos','f').reshape(-1,3).astype(float);N=np.fromfile('h1.nor','f').reshape(-1,3);T=np.fromfile('h1.idx','u4').reshape(-1,3);PX=.005
A=np.array
def d2(p,a,b):
    a,b=A(a),A(b);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)
q=np.c_[2*PX-P[:,0],P[:,1]]
L=[((-.0,.42),(-.055,.31)),((-.145,.43),(-.075,.32)),((-.085,.45),(-.068,.32)),((-.075,.33),(-.08,.185)),((-.04,.255),(-.112,.255)),((-.0,.27),(-.05,.24)),((.0,.40),(-.02,.36))]
m=np.min([d2(q,a,b) for a,b in L],0)<.024
m&=(P[:,0]>PX)&(P[:,2]<-.05)&(P[:,1]>.12)&(P[:,1]<.455)
ctr=(abs(P[:,0]-PX)<.022)&(P[:,2]<-.05)&(P[:,1]>.17)&(P[:,1]<.40);m|=ctr
_,f,w=np.unique(np.round(P,6),axis=0,return_index=True,return_inverse=True);w=w.reshape(-1);t=w[T];n=len(f)
e=np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]];e=np.r_[e,e[:,::-1]];G=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr();G.data[:]=1
D=diags(1/np.asarray(G.sum(1)).ravel());W=D@G;X=P[f].copy();mm=np.zeros(n,bool);mm[w[m]]=1
for i in range(500):X[mm]=(W@X)[mm]
P2=X[w];fn=np.cross(P2[T[:,1]]-P2[T[:,0]],P2[T[:,2]]-P2[T[:,0]]);nn=np.zeros((n,3))
for k in range(3):np.add.at(nn,t[:,k],fn)
nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12;ring=np.asarray((W@mm.astype(float)))>.01;ring|=mm
N2=N.copy();N2[ring[w]]=nn[w][ring[w]]
P2.astype('f').tofile('h1.pos');N2.astype('f').tofile('h1.nor');np.save('plain.npy',ring[w]);print('smoothed',m.sum())
# close the small holes, and put a skull under the cap
import bpy,bmesh
bm=bmesh.new();uvl=bm.loops.layers.uv.new('u')
vs=[bm.verts.new(p) for p in P2[f]];bm.verts.ensure_lookup_table()
U=np.fromfile('h1.uv','f').reshape(-1,2);pl=ring[w]
for a in t:
    if len(set(a))==3:
        try:bm.faces.new([vs[i] for i in a])
        except ValueError:pass
nf=len(bm.faces);b=[e for e in bm.edges if e.is_boundary and e.verts[0].co.y>.1 and e.verts[0].co.y<.43 and abs(e.verts[0].co.x)<.2]
new=bmesh.ops.holes_fill(bm,edges=b,sides=0)['faces'];r=bmesh.ops.triangulate(bm,faces=new)['faces']
bm.verts.index_update();rep=np.zeros(n,int);rep[w[::-1]]=np.arange(len(w))[::-1]
H=np.array([[v.index for v in q.verts] for q in r]) if r else np.zeros((0,3),int);print('filled',len(H))
o=len(P2);hv,hi=np.unique(H,return_inverse=True)
PH=P2[f][hv];NH=nn[hv];UH=U[rep[hv]]
sb=bmesh.new();bmesh.ops.create_icosphere(sb,subdivisions=4,radius=1);sb.verts.ensure_lookup_table();S=A([v.co[:] for v in sb.verts]);SF=A([[v.index for v in q.verts] for q in sb.faces])
R=A([.131,.142,.138]);SP=S*R+A([.0,.672,.047]);SN=S/R;SN/=np.linalg.norm(SN,axis=1)[:,None]
# a lining for the back of the cape
L=S*A([.168,.150,.096])+A([.0,.31,-.022]);LN=S/A([.168,.150,.096]);LN/=np.linalg.norm(LN,axis=1)[:,None];LF=SF[(S[SF][:,:,2]<.0).all(1)]
SF=np.r_[SF,LF+len(SP)];SP=np.r_[SP,L];SN=np.r_[SN,LN]
k=np.argmin(np.linalg.norm(P2-A([.02,.50,-.075]),axis=1));SU=np.repeat(U[k][None],len(SP),0)
np.r_[P2,PH,SP].astype('f').tofile('h1.pos');np.r_[N2,NH,SN].astype('f').tofile('h1.nor');np.r_[U,UH,SU].astype('f').tofile('h1.uv')
np.r_[T,hi.reshape(-1,3)+o,SF+o+len(PH)].astype('u4').tofile('h1.idx');np.save('plain.npy',np.r_[pl,np.ones(len(PH),bool),np.ones(len(SP),bool)])
# ── the loose lace over her left brow and ear goes; the rest of the cap stays
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
P=np.fromfile('h1.pos','f').reshape(-1,3);U=np.fromfile('h1.uv','f').reshape(-1,2);T=np.fromfile('h1.idx','u4').reshape(-1,3)
im=np.asarray(Image.open('g_Image_0.jpg').convert('L').resize((4096,4096),Image.BOX));C=P[T].mean(1);uv=U[T].mean(1)
l=im[np.clip(((1-uv[:,1])*4096).astype(int),0,4095),np.clip((uv[:,0]*4096).astype(int),0,4095)]
sk=np.arange(len(T))>=len(T)-len(SF)
c=A([-.02,.62,.05]);d=C-c;r=np.linalg.norm(d,axis=1);th=np.arctan2(d[:,0],d[:,2]);ph=np.arcsin(d[:,1]/r)
near=(r<.24)&~sk&(C[:,1]>.5);g=np.full((180,90),9.);a=((th+np.pi)/np.pi*90).astype(int)%180;b=np.clip(((ph/np.pi+.5)*90).astype(int),0,89)
np.minimum.at(g,(a[near],b[near]),r[near])
from scipy.ndimage import minimum_filter
g=minimum_filter(g,(3,3),mode='wrap')
drop=np.zeros(len(T),bool)
T=T[~drop];T.astype('u4').tofile('h1.idx')

# ── whatever hole is left between the shoulders gets a patch
_,wf,w=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True);w=w.reshape(-1);t=w[T];e=np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]
ek,cnt=np.unique(np.sort(e,1),axis=0,return_counts=True);es={tuple(x) for x in ek[cnt==1]}
q=P[wf];ed=[x for x in e if tuple(sorted(x)) in es and .2<q[x[0]][1]<.43 and q[x[0]][2]<-.03 and abs(q[x[0]][0])<.12]
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
ed=A(ed);_,lab=connected_components(coo_matrix((np.ones(len(ed)),ed.T),(len(q),)*2),False)
N=np.fromfile('h1.nor','f').reshape(-1,3);pl=np.load('plain.npy')
for L in np.unique(lab[ed[:,0]]):
    g=ed[lab[ed[:,0]]==L];v=np.unique(g);c=q[v].mean(0);size=np.ptp(q[v],axis=0).max();print('loop',len(g),c.round(3),size.round(3))
    if len(g)<6 or size>.09:continue
    n0=N[wf[v]].mean(0);n0/=np.linalg.norm(n0);o=len(P);P=np.r_[P,q[v],c[None]].astype('f');N=np.r_[N,N[wf[v]],n0[None]].astype('f');U=np.r_[U,U[wf[v]],U[wf[v[:1]]]].astype('f');pl=np.r_[pl,np.ones(len(v)+1,bool)]
    ix={k:o+i for i,k in enumerate(v)};T=np.r_[T,A([[ix[b],ix[a],o+len(v)] for a,b in g]).astype('u4')]
P.tofile('h1.pos');N.tofile('h1.nor');U.tofile('h1.uv');T.astype('u4').tofile('h1.idx');np.save('plain.npy',pl)
