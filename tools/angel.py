# the small stone angel on the lid of the piano in the diorama
import numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
Image.MAX_IMAGE_PIXELS=None
d=np.load('d.npz');P,T,N,UV,UT=d['P'],d['T'],d['N'],d['UV'],d['UT'];print(N.shape,P.shape)
im=np.asarray(Image.open('d_Image_0.jpg').convert('RGB').resize((4096,4096),Image.BOX)).astype(float)
C=P[T].mean(1);m=(C[:,0]>.43)&(C[:,0]<.63)&(C[:,1]>-.19)&(C[:,1]<.0)&(C[:,2]>.197)&(C[:,2]<.4)
T=T[m];UT=UT[m];u,i=np.unique(T,return_inverse=True);i=i.reshape(-1,3);n=len(u)
_,l=connected_components(coo_matrix((np.ones(len(i)*2),(np.r_[i[:,0],i[:,1]],np.r_[i[:,1],i[:,2]])),(n,n)),False)
c=np.bincount(l[i[:,0]]);print(sorted(c)[-5:]);k=l[i[:,0]]==c.argmax();i=i[k];UT=UT[k];v,j=np.unique(i,return_inverse=True);p=P[u][v];j=j.reshape(-1,3)
uv=np.zeros((len(p),2));uv[j.ravel()]=UV[UT.ravel()]
print(len(p),len(j),p.min(0),p.max(0))
g=im[np.clip(((1-uv[:,1])*4096).astype(int),0,4095),np.clip((uv[:,0]*4096).astype(int),0,4095)].mean(1)/255
print('tone',np.percentile(g,[5,50,95]))
q=np.c_[p[:,0],p[:,2],-p[:,1]];q-=[(q[:,0].min()+q[:,0].max())/2,q[:,1].min(),(q[:,2].min()+q[:,2].max())/2];s=1/q[:,1].max();q*=s
f=np.cross(q[j[:,1]]-q[j[:,0]],q[j[:,2]]-q[j[:,0]]);nn=np.zeros_like(q)
for a in range(3):np.add.at(nn,j[:,a],f)
nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12
q.astype('f').tofile('an.pos');nn.astype('f').tofile('an.nor');np.c_[np.clip(g/np.percentile(g,95),0,1),g*0].astype('f').tofile('an.uv');j.astype('u4').tofile('an.idx')
