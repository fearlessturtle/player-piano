// thread by thread: everything is a white line on nothing
const TAU=Math.PI*2;
export const rnd=s=>()=>((s=Math.imul(s^(s>>>15),2246822519)+0x9e3779b9|0)>>>0)/4294967296;
export function petal(g,len,wide,lines,fill){ // from 0,0 upward (-y)
  const path=()=>{g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-wide*.9,-len*.25,-wide,-len*.95,-wide*.12,-len);g.quadraticCurveTo(0,-len*.93,wide*.12,-len);g.bezierCurveTo(wide,-len*.95,wide*.9,-len*.25,0,0)};
  g.save();path();g.globalAlpha=fill;g.fill();g.save();path();g.clip();g.globalAlpha=.62;const w=g.lineWidth;g.lineWidth=w*.42;for(let i=-lines;i<=lines;i++){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(i/lines*wide*.9,-len*.5,i/lines*wide*1.05,-len);g.stroke()}g.lineWidth=w*.36;for(let k=3;k<9;k++){g.beginPath();g.arc(0,0,len*k/9,Math.PI*1.1,Math.PI*1.9);g.stroke()}g.restore();g.globalAlpha=1;path();g.lineWidth=w;g.stroke();g.restore();
}
export function flower(g,x,y,r,rot,n=6,fill=.42){g.save();g.translate(x,y);g.rotate(rot);const w=g.lineWidth;
  for(let i=0;i<n;i++){g.save();g.rotate(i/n*TAU);petal(g,r,r*.52,4,fill);g.restore()}
  g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(0,0,r*.5,0,TAU);g.fill();g.restore();
  for(let i=0;i<n;i++){g.save();g.rotate((i+.5)/n*TAU);g.lineWidth=w*.85;petal(g,r*.56,r*.3,3,fill+.12);g.restore()}
  g.beginPath();g.arc(0,0,r*.15,0,TAU);g.globalAlpha=.75;g.fill();g.globalAlpha=1;g.stroke();for(let i=0;i<8;i++){g.beginPath();g.arc(Math.cos(i*.785)*r*.24,Math.sin(i*.785)*r*.24,r*.035,0,TAU);g.fill()}g.restore()}
export function leaf(g,x,y,len,rot,fill=.22){g.save();g.translate(x,y);g.rotate(rot);const w=len*.24,path=()=>{g.beginPath();g.moveTo(0,0);g.bezierCurveTo(w,-len*.3,w,-len*.7,0,-len);g.bezierCurveTo(-w,-len*.7,-w,-len*.3,0,0)};path();g.globalAlpha=fill;g.fill();g.globalAlpha=1;g.stroke();const l=g.lineWidth;g.lineWidth=l*.6;g.beginPath();g.moveTo(0,0);g.lineTo(0,-len*.92);for(let i=1;i<6;i++){const q=-len*i/6.6,b=w*.62*Math.sin(i/6.3*3.14);g.moveTo(0,q);g.lineTo(b,q-len*.1);g.moveTo(0,q);g.lineTo(-b,q-len*.1)}g.stroke();g.restore()}
export function spray(g,x,y,len,rot,bend,n=6){ // a curved stem with leaves and buds
  g.save();g.translate(x,y);g.rotate(rot);g.beginPath();const P=t=>[bend*len*t*t,-len*t];g.moveTo(0,0);for(let i=1;i<=14;i++)g.lineTo(...P(i/14));g.stroke();
  for(let i=1;i<=n;i++){const t=i/(n+.4),[a,b]=P(t),d=Math.atan2(2*bend*t,1);const s=i%2?1:-1;leaf(g,a,b,len*(.3-.13*t),d+s*.85)}
  const[a,b]=P(1);g.beginPath();g.arc(a,b,len*.045,0,TAU);g.fill();g.restore()}
export function net(g,w,h,cell,lw,alpha){ // hexagonal tulle, seamless
  const nx=Math.round(w/cell),sx=w/nx,ny=Math.round(h/(cell*1.732)),sy=h/ny;g.save();g.globalAlpha=alpha;g.lineWidth=lw;g.beginPath();
  for(let j=-1;j<=ny;j++)for(let i=-1;i<=nx;i++)for(const[ox,oy]of[[0,0],[.5,.5]]){const x=(i+ox)*sx,y=(j+oy)*sy,a=sx/2,b=sy/6;g.moveTo(x,y-b*2);g.lineTo(x+a,y-b);g.lineTo(x+a,y+b);g.moveTo(x,y-b*2);g.lineTo(x-a,y-b)}g.stroke();g.restore()}

// the whole mantilla, laid flat. shape = half width, front, back, in model units
export function mantilla(cv,[A,F,B],box,scale){
  cv.width=Math.round(box.w*scale);cv.height=Math.round(box.h*scale);const g=cv.getContext('2d'),R=rnd(3);
  const px=(x,z)=>[(x-box.x)*scale,(z-box.z)*scale];g.strokeStyle=g.fillStyle='#fff';g.lineCap=g.lineJoin='round';
  // the outline, by length. angle 0 is the back
  const N=6000,pt=[];let L=0;for(let i=0;i<=N;i++){const a=i/N*TAU,c=Math.cos(a),x=Math.sin(a)*A,z=-c*(c>0?B:F),p=px(x,z);if(i)L+=Math.hypot(p[0]-pt[i-1].p[0],p[1]-pt[i-1].p[1]);pt.push({p,l:L})}
  const at=s=>{s=(s%L+L)%L;let a=0,b=N;while(b-a>1){const m=a+b>>1;pt[m].l<s?a=m:b=m}const p=pt[a].p,q=pt[b].p,t=(s-pt[a].l)/(pt[b].l-pt[a].l||1),x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,d=Math.atan2(q[1]-p[1],q[0]-p[0]);return{x,y,d}};
  const frame=(s,f)=>{const q=at(s);g.save();g.translate(q.x,q.y);g.rotate(q.d+Math.PI);f();g.restore()}; // -y points inward
  const u=scale/1000*.86,t=u*.6,S=Math.round(L/(46*u)),W=L/S; // scallops
  // sprigs over the field
  for(let j=0;j<16;j++)for(let i=-9;i<=9;i++){const x=(i+(j%2)*.5)*.125,z=.2-j*.098,e=Math.hypot(x/A,z/(z>0?F:B));if(e>.80)continue;const[a,b]=px(x+(R()-.5)*.012,z+(R()-.5)*.012),out=Math.atan2(x,-(z+.0))+Math.PI;g.lineWidth=2.1*t;const r=-out+Math.PI;spray(g,a,b,34*u,r+.5,.4,5);spray(g,a,b,34*u,r-.5,-.4,5);spray(g,a,b,44*u,r,.0,6);flower(g,a,b,13*u,r,5,.35)}
  // the border: a garland of roses with leaves between two cords
  const M=Math.round(L/(148*u)),D=L/M;
  for(let i=0;i<M;i++){frame(i*D,()=>{g.lineWidth=3*t;for(const s of[-1,1]){spray(g,s*22*u,-78*u,70*u,s*1.75,s*.5,7);spray(g,s*18*u,-98*u,74*u,s*.75,s*.35,7);spray(g,s*24*u,-62*u,48*u,s*2.2,-s*.4,5)}spray(g,0,-112*u,86*u,0,0,8);flower(g,0,-82*u,46*u,.2,7,.26)});
    frame((i+.5)*D,()=>{g.lineWidth=2.6*t;for(const s of[-1,1]){spray(g,s*8*u,-64*u,40*u,s*1.2,s*.4,5);spray(g,s*6*u,-78*u,50*u,s*.4,s*.3,5)}flower(g,0,-62*u,25*u,.5,6,.3);flower(g,0,-134*u,13*u,0,5,.4)})}
  for(let i=0;i<S;i++)frame((i+.5)*W,()=>{const w=W/2;
    g.lineWidth=3.4*t;g.beginPath();g.moveTo(-w,-22*u);g.bezierCurveTo(-w*.95,-4*u,-w*.5,0,0,0);g.bezierCurveTo(w*.5,0,w*.95,-4*u,w,-22*u);g.stroke();
    g.lineWidth=2.2*t;g.beginPath();g.moveTo(-w,-29*u);g.bezierCurveTo(-w*.8,-11*u,-w*.4,-8*u,0,-8*u);g.bezierCurveTo(w*.4,-8*u,w*.8,-11*u,w,-29*u);g.stroke();
    for(let k=-3;k<=3;k++){const x=k*w/3.7,y=-(k*k)*1.15*u;g.beginPath();g.arc(x,y+2.5*u,2.6*u,0,TAU);g.stroke();g.lineWidth=1.5*t;g.beginPath();g.moveTo(x,y-8*u);g.lineTo(x*.55,-24*u);g.stroke();g.lineWidth=2.2*t}
    flower(g,0,-26*u,11*u,0,6,.35);g.lineWidth=2.4*t;g.beginPath();g.arc(-w,-31*u,4*u,0,TAU);g.stroke()});
  g.lineWidth=2.4*t;for(const o of[-40,-46])  {g.beginPath();for(let i=0;i<=1600;i++){const q=at(i/1600*L),n=q.d+Math.PI;const x=q.x+Math.sin(n)*-o*u,y=q.y-Math.cos(n)*-o*u;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  // green keeps the shape of the cloth: scalloped, and full of net
  const m=document.createElement('canvas');m.width=cv.width;m.height=cv.height;const h=m.getContext('2d');h.fillStyle='#fff';h.beginPath();
  for(let i=0;i<=S*24;i++){const s=i/24*W,k=(i%24)/12-1,q=at(s),n=q.d+Math.PI,o=22*u*Math.abs(k)**2.6,x=q.x+Math.sin(n)*o,y=q.y-Math.cos(n)*o;i?h.lineTo(x,y):h.moveTo(x,y)}h.fill();
  const a=g.getImageData(0,0,cv.width,cv.height),b=h.getImageData(0,0,cv.width,cv.height).data,d=a.data;for(let i=0;i<d.length;i+=4){d[i]=d[i+3];d[i+1]=Math.max(b[i+3],d[i+3]);d[i+2]=0;d[i+3]=255}g.putImageData(a,0,0);
}
// a square that repeats, for the gown
export function tile(cv,S){cv.width=cv.height=S;const g=cv.getContext('2d'),u=S/1024,t=u*.6;g.fillStyle='#000';g.fillRect(0,0,S,S);g.strokeStyle=g.fillStyle='#fff';g.lineCap=g.lineJoin='round';
  const l=document.createElement('canvas');l.width=l.height=S;const q=l.getContext('2d');q.strokeStyle=q.fillStyle='#fff';q.lineCap='round';
  const all=f=>{for(const x of[-S,0,S])for(const y of[-S,0,S]){q.save();q.translate(x,y);f();q.restore()}};
  net(g,S,S,10*u,1.1*u,.36);
  const R=rnd(8),roses=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++)roses.push([(i+.5)*256+(R()-.5)*110,(j+.25+(i%2)*.5)*256+(R()-.5)*110,(i+j*3)%4==0?74:(i+j)%2?50:34,R()*6]);
  all(()=>{q.lineWidth=2.3*t;
    for(const[x,y,r,o]of roses)for(let k=0;k<6;k++)spray(q,(x+Math.cos(o+k*1.047)*r*.7)*u,(y+Math.sin(o+k*1.047)*r*.7)*u,(k%2?95:78)*u,o+k*1.047+Math.PI/2,k%2?.55:-.55,7);
    for(const[x,y,r,o]of roses){const dx=128,dy=20;flower(q,(x+dx)*u,(y+dy)*u,15*u,o,5,.3);for(let k=0;k<3;k++)spray(q,(x+dx)*u,(y+dy)*u,46*u,o+k*2.1,.4,5)}
    for(const[x,y,r,o]of roses){q.save();q.globalCompositeOperation='destination-out';q.beginPath();q.arc(x*u,y*u,r*.8*u,0,TAU);q.fill();q.restore();flower(q,x*u,y*u,r*u,o,7,.24)}});
  g.drawImage(l,0,0)}
