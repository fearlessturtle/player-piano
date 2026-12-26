import numpy as np, subprocess, json
d=np.load('p.npz');P=d['P'];T=d['T'];C=P[T].mean(1);x,y,z=C.T
v=d['UVv'];UT=d['UT'].astype('u4');r=lambda a,b,ca,cb:np.hypot(a-ca,b-cb)
part=np.zeros(len(T),int);names=['body']
def cut(n,m): names.append(n);part[m&(part==0)]=len(names)-1;print(n,m.sum())
cut('-keys',(abs(x)<.6865)&(y>-.352)&(y<-.150)&(z<-.02)&(z>-.095))
cut('-ham',(abs(x)<.665)&(((y>-.0445)&(y<.0035)&(z>.403)&(z<.46))|((y>-.0405)&(y<-.0185)&(z>.189)&(z<=.403)&~((r(y,z,-.06,.369)<.0365)))))
cut('rotor',(r(x,z,.1175,-.42)<.088)&(y<-.05)&(y>-.1))
cut('g1',(r(x,z,-.325,-.31)<.064)&(y<-.0145)&(y>-.05))
cut('g2',(r(x,z,-.105,-.331)<.096)&(y<-.0265)&(y>-.11))
cut('g4',(r(x,z,-.0825,-.485)<.0535)&(y<-.018)&(y>-.05))
cut('g3',(r(x,z,-.244,-.4725)<.1)&(y<-.0165)&(y>-.0515)&(z<-.41))
for s,n in((-1,'sl'),(1,'sr')):
    X=x*s;cut(n,(r(y,z,.121,.38)<.106)&(X>.845)&(X<.906))
    cut('-low'+n,((r(y,z,.074,-.46)<.115)|(r(y,z,.184,-.36)<.045))&(X>.855)&(X<.9095)&(z>-.535)&(y<.255)&(y>.02))
R=lambda a:np.c_[a[:,0],a[:,2],-a[:,1]].astype('f') # y up, front +z
PP=R(P[v]);NN=R(d['N'][v]);UV=d['UV'].astype('f')
S=.8894
PP=PP*S+np.array([0,.7277*S,-.111],'f')
tg=dict(body=230000,rotor=5000,g1=2500,g2=4000,g4=2000,g3=3500,sl=3000,sr=3000)
ps=[]
for i,n in enumerate(names):
    if n[0]=='-': continue
    t=UT[part==i];u,inv=np.unique(t,return_inverse=True)
    PP[u].tofile(f'P_{n}.pos');NN[u].tofile(f'P_{n}.nor');UV[u].tofile(f'P_{n}.uv');inv.reshape(-1).astype('u4').tofile(f'P_{n}.idx')
    print(n,len(t),PP[u].min(0).round(3),PP[u].max(0).round(3))
    ps.append(subprocess.Popen(['node','slim.mjs',f'P_{n}',f'q_{n}',str(tg[n]),'0.01']))
    if n!='body': pass
for p in ps:p.wait()
def con(outs,out):
    o=0;A={k:[] for k in('pos','nor','uv','idx')}
    for n in outs:
        c=len(np.fromfile(f'q_{n}.pos','f'))//3
        for k in A:
            a=np.fromfile(f'q_{n}.{k}','u4' if k=='idx' else 'f');A[k].append(a+o if k=='idx' else a)
        o+=c
    for k in A: np.concatenate(A[k]).tofile(out+'.'+k)
con([n for n in names if n[0]!='-'],'q_all');con([n for n in names if n[0]!='-' and n!='body'],'q_gears')
