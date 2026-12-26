# a mantilla of thin cloth falls over her head and shoulders
import bpy,numpy as np,sys,time
P=np.fromfile('hc.pos','f').reshape(-1,3);T=np.fromfile('hc.idx','u4').reshape(-1,3)
C=P[T].mean(1);T=T[(C[:,1]>-.5)&(abs(C[:,0])<.55)&(C[:,2]<.35)]
_,f,w=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True);w=w.reshape(-1);T=w[T];u,i=np.unique(T,return_inverse=True)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
me=bpy.data.meshes.new('b');me.from_pydata(P[f][u].tolist(),[],i.reshape(-1,3).tolist());b=bpy.data.objects.new('b',me);sc.collection.objects.link(b)
b.modifiers.new('c','COLLISION');b.collision.thickness_outer=.006;b.collision.thickness_inner=.02;b.collision.cloth_friction=1.5;b.collision.damping=.6
yaw=float(-.20);H=.0112;a,fr,bk=.60,.235,.95
X=np.arange(-.76,.761,H);Z=np.arange(-1.06,.32,H);gx,gz=np.meshgrid(X,Z);rr=np.hypot(gx/a,np.where(gz>0,gz/fr,gz/bk))
ok=rr<1.03;id=-np.ones(ok.shape,int);id[ok]=np.arange(ok.sum());q=np.c_[gx[ok],gz[ok]]
F=[(id[j,k],id[j+1,k],id[j+1,k+1],id[j,k+1]) for j in range(len(Z)-1) for k in range(len(X)-1) if ok[j,k] and ok[j+1,k] and ok[j+1,k+1] and ok[j,k+1]]
c,s=np.cos(yaw),np.sin(yaw);cx,cz=-.012,.072
r=np.hypot(q[:,0],q[:,1])
# start as a wide shallow tent, so that it falls evenly
V=np.c_[q[:,0]*c+q[:,1]*s+cx,.842-np.maximum(0,r-.05)*.22,-q[:,0]*s+q[:,1]*c+cz]
m=bpy.data.meshes.new('v');m.from_pydata(V.tolist(),[],F);o=bpy.data.objects.new('v',m);sc.collection.objects.link(o)
B=P[f][u];B=B[B[:,1]>.6]
m0=np.hypot(B[:,0]-cx,B[:,2]-cz)<.11;bx,bz=B[m0,0]-cx,B[m0,2]-cz
top=np.array([B[m0,1][(np.hypot(bx-i0*.02,bz-j0*.02)<.016)].max(initial=0) for i0 in range(-5,6) for j0 in range(-5,6)]);gx0=np.array([(i0*.02,j0*.02) for i0 in range(-5,6) for j0 in range(-5,6)]);kk=top>.7
Mx=lambda a:np.c_[a[:,0]*0+1,a,a[:,0]**2,a[:,1]**2,a[:,0]*a[:,1]];co=np.linalg.lstsq(Mx(gx0[kk]),top[kk],rcond=None)[0];up=(top[kk]-Mx(gx0[kk])@co).max();print('dome',co.round(3),up)
def on(k):
    w=np.c_[V[k,0]-cx,V[k,2]-cz];return Mx(w)@co+up*.7+.011
kc=r<.11;V[kc,1]=on(kc)
edge=V[(r<.11)&(r>.098),1].mean();V[r>=.11,1]=edge-(r[r>=.11]-.11)*.3
m.vertices.foreach_set('co',V.astype('f').ravel());m.update()
g=o.vertex_groups.new(name='pin')
for k in np.where(r<.055)[0]:g.add([int(k)],1,'REPLACE')
# the edge above the forehead is held by a comb
for k in np.where((abs(q[:,0])<.075)&(q[:,1]>0)&(r<.105))[0]:g.add([int(k)],1,'REPLACE')
cl=o.modifiers.new('cl','CLOTH');S=cl.settings;S.quality=6;S.mass=.06;S.air_damping=5;S.tension_stiffness=S.compression_stiffness=9;S.shear_stiffness=3;S.bending_model='ANGULAR';S.bending_stiffness=.6;S.tension_damping=S.compression_damping=3;S.shear_damping=2;S.bending_damping=.3;S.vertex_group_mass='pin'
K=cl.collision_settings;K.collision_quality=4;K.distance_min=.004;K.use_self_collision=False;K.self_distance_min=.0035;K.self_friction=.5
S.effector_weights.gravity=1;sc.gravity=(0,-3,0);n=int(sys.argv[-1]);sc.frame_start=1;sc.frame_end=n;cl.point_cache.frame_end=n
t=time.time()
for k in range(1,n+1):
    sc.frame_set(k)
    if k%20==0:
        e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data;W=np.empty(len(e.vertices)*3,'f');e.vertices.foreach_get('co',W);W=W.reshape(-1,3);print(k,round(time.time()-t),W.min(0).round(2),W.max(0).round(2),flush=True)
    if k%20==0:np.savez('veil.npz',P=W,F=np.array(F),q=q,rr=rr[ok],shape=[a,fr,bk])
