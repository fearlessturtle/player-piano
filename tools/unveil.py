# takes the thick sculpted veil off: what is not the first thing seen from the axis of the body belongs to it
import numpy as np, bpy, bmesh
from mathutils.bvhtree import BVHTree
from mathutils import Vector
rd=lambda n,t,k:np.fromfile('g0.'+n,t).reshape(-1,k)
P,N,U,T=rd('pos','f',3),rd('nor','f',3),rd('uv','f',2),rd('idx','u4',3)
C=P[T].mean(1);sel=np.where((C[:,1]>-.25)&(C[:,1]<.70)&(np.abs(C[:,0])<.45)&(C[:,2]>-.36)&(C[:,2]<.27))[0]
x,y,z=C[sel].T
t=T[sel];u,inv=np.unique(t,return_inverse=True)
bvh=BVHTree.FromPolygons(P[u].tolist(),inv.reshape(-1,3).tolist())
ax=np.interp(y,[.42,.44,.48,.53],[0,.01,.02,0]);az=np.interp(y,[-.1,.1,.42,.48,.53],[.0,-.02,-.02,-.01,.065])
first=np.ones(len(sel),bool)
for i in range(len(sel)):
    o=Vector((ax[i],y[i],az[i]));d=Vector((x[i]-ax[i],0,z[i]-az[i]));l=d.length
    if l<1e-4: continue
    h=bvh.ray_cast(o,d/l,l-.0035)
    if h[0] is not None: first[i]=False
np.savez('first.npz',sel=sel,first=first);print(len(sel),first.sum())
