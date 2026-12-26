import bpy,sys,numpy as np
f,out=sys.argv[-2:]
bpy.ops.wm.open_mainfile(filepath=f,load_ui=False,use_scripts=False)
m=[o for o in bpy.data.objects if o.type=='MESH'][0].data
m.calc_loop_triangles()
P=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',P)
L=np.empty(len(m.loop_triangles)*3,'i');m.loop_triangles.foreach_get('loops',L)
V=np.empty(len(m.loops),'i');m.loops.foreach_get('vertex_index',V)
U=np.empty(len(m.loops)*2,'f');m.uv_layers[0].data.foreach_get('uv',U)
N=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('normal',N)
U=U.reshape(-1,2)
key=np.c_[V[:,None].astype(np.int64),np.round(U*65536).astype(np.int64)]
k=key[:,0]*(1<<34)+key[:,1]*(1<<17)+key[:,2]
u,first,inv=np.unique(k,return_index=True,return_inverse=True)
np.savez(out,P=P.reshape(-1,3),T=V[L].reshape(-1,3),N=N.reshape(-1,3),UV=U[first],UVv=V[first],UT=inv[L].reshape(-1,3).astype('i'))
print('verts',len(P)//3,'uvverts',len(u))
for i in bpy.data.images:
    open(f'{out}_{i.name}.'+{b'\x89P':'png',b'\xff\xd8':'jpg'}.get(i.packed_file.data[:2],'bin'),'wb').write(i.packed_file.data)
