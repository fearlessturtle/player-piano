// one small file per model: a JSON header, then meshopt streams
import {MeshoptEncoder as E} from 'meshoptimizer';import fs from 'fs';
await E.ready;
const rd=(f,T)=>{const b=fs.readFileSync(f);return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
export function pack(out,meshes,extra={}){
  const head={...extra,meshes:[]},bufs=[];let off=0;const put=b=>{const r=[off,b.length];bufs.push(b);off+=b.length;const p=(4-off%4)%4;if(p){bufs.push(new Uint8Array(p));off+=p}return r};
  for(const {name,base,skin,delta,lace} of meshes){
    let I=rd(base+'.idx',Uint32Array);const [map,n]=E.reorderMesh(I,true,true);
    const A={};const re=(X,k,T)=>{const o=new T(n*k),N=X.length/k;for(let i=0;i<N;i++)if(map[i]!==0xffffffff)for(let j=0;j<k;j++)o[map[i]*k+j]=X[i*k+j];return o};
    const q=(X)=>{let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<X.length;i++){lo[i%3]=Math.min(lo[i%3],X[i]);hi[i%3]=Math.max(hi[i%3],X[i])}const s=Math.max(...hi.map((h,i)=>h-lo[i]))/65535,o=new Uint16Array(n*4);for(let i=0;i<n;i++)for(let j=0;j<3;j++)o[i*4+j]=Math.round((X[i*3+j]-lo[j])/s);return{o,lo,s}};
    const nq=X=>{const o=new Int8Array(n*4);for(let i=0;i<n;i++)for(let j=0;j<3;j++)o[i*4+j]=Math.round(X[i*3+j]*127);return o};
    const v=(T,size)=>put(E.encodeVertexBuffer(new Uint8Array(T.buffer),n,size));
    const m={name,n,t:I.length,streams:{}};
    const P=q(re(rd(base+'.pos',Float32Array),3,Float32Array));m.streams.pos=[...v(P.o,8),P.lo,P.s];
    m.streams.nor=v(nq(re(rd(base+'.nor',Float32Array),3,Float32Array)),4);
    const U=re(rd(base+'.uv',Float32Array),2,Float32Array),u=new Uint16Array(n*2);for(let i=0;i<U.length;i++)u[i]=Math.round(Math.min(1,Math.max(0,U[i]))*65535);m.streams.uv=v(u,4);
    if(skin){m.streams.si=v(re(rd(base+'.si',Uint8Array),4,Uint8Array),4);m.streams.sw=v(re(rd(base+'.sw',Uint8Array),4,Uint8Array),4)}
    if(lace){const L=re(rd(base+'.lc',Float32Array),4,Float32Array),o=new Uint16Array(n*4);for(let i=0;i<L.length;i++)o[i]=Math.round(L[i]*65535);m.streams.lc=v(o,8)}
    if(delta){const D=q(re(rd(base+'.dp',Float32Array),3,Float32Array));m.streams.dp=[...v(D.o,8),D.lo,D.s];m.streams.dn=v(nq(re(rd(base+'.n2',Float32Array),3,Float32Array)),4)}
    m.streams.idx=put(E.encodeIndexBuffer(new Uint8Array(I.buffer),I.length,4));head.meshes.push(m);
  }
  let h=Buffer.from(JSON.stringify(head));h=Buffer.concat([h,Buffer.alloc((4-h.length%4)%4,32)]);const l=Buffer.alloc(4);l.writeUInt32LE(h.length);
  fs.writeFileSync(out,Buffer.concat([l,h,...bufs.map(b=>Buffer.from(b.buffer,b.byteOffset,b.length))]));console.log(out,fs.statSync(out).size,head.meshes.map(m=>m.name+':'+m.t/3).join(' '));
}
const D='/home/user/player-piano/public/models/';fs.mkdirSync(D,{recursive:true});
if(process.argv[2]!='g')pack(D+'piano.bin',['body','rotor','g1','g2','g3','g4','sl','sr'].map(n=>({name:n,base:'q_'+n})).concat({name:'angel',base:'an'}));
if(process.argv[2]!='p')pack(D+'girl.bin',[{name:'girl',base:'G',skin:1,delta:1,lace:1},{name:'veil',base:'V',skin:1}],JSON.parse(fs.readFileSync('rig.json')));
