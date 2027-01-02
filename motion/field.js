/* Contrarian, the grain in 3D. One set of bars, the bars of the mark, that never leaves the screen.
   A formation is a place for every bar: a sheet, a wall, a cube, a question mark. The scroll moves the bars from one formation to the next.
   All movement is worked out on the graphics card, so 2,400 bars cost about as much as one picture. */
window.CTField=(()=>{
const LEAN=Math.tan(16*Math.PI/180),D=3.2;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const COMMON=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
const float LEAN=${LEAN.toFixed(5)},D=${D.toFixed(2)};
float ease(float t){return t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;}
`;
const VS=COMMON+`
in vec3 q;in vec3 n;
uniform sampler2D F;uniform int ra,rb;uniform float P,T,asp,J,SA;
uniform mat3 MA,MB;uniform vec4 OA,OB;uniform vec3 CA[3],CB[3],HA,HB,BA,BB;
uniform vec4 WA,WB;/* lean, swell, fog, flow axis */
uniform vec3 XA,XB;/* flow range, reach of the pointer, push */
uniform vec3 G;uniform vec4 SH[3];uniform vec2 DV,LT;
out vec3 col;
mat3 rot(vec3 e){float a=sin(e.x),b=cos(e.x),c=sin(e.y),d=cos(e.y),f=sin(e.z),g=cos(e.z);
return mat3(d,0,-c,0,1,0,c,0,d)*mat3(1,0,0,0,b,a,0,-a,b)*mat3(g,f,0,-f,g,0,0,0,1);}
void place(int id,int r,mat3 M,vec4 O,vec3 C[3],vec4 W,vec3 X,out vec3 c,out vec3 s,out float f,out mat3 R,out vec3 k){
vec4 a=texelFetch(F,ivec2(id,r),0),b=texelFetch(F,ivec2(id,r+1),0),e=texelFetch(F,ivec2(id,r+2),0);
vec3 p=a.xyz;
if(W.w>1.5)p.z=-mod(-p.z-T*e.w,X.x);else if(W.w>.5)p.x=mod(p.x+T*e.w+X.x,2.*X.x)-X.x;
float w=sin(p.x*1.9+p.y*1.1-T*.62)*.6+sin(p.y*2.3-p.x*.8+T*.47)*.4;
p.z+=w*W.y;f=clamp(b.w+W.x*(.5+.5*w),0.,1.);
c=M*(p*O.w)+O.xyz;s=b.xyz*O.w;R=M*rot(e.yxz);
int i=int(a.w+.5);k=i==0?C[0]:i==1?C[1]:C[2];}
void main(){
int id=gl_InstanceID;float h=fract(float(id)*.61803398),h2=fract(float(id)*.7548776),h3=fract(float(id)*.5698402);
vec3 ca,cb,sa,sb,ka,kb;float fa,fb;mat3 Ra,Rb;
place(id,ra,MA,OA,CA,WA,XA,ca,sa,fa,Ra,ka);place(id,rb,MB,OB,CB,WB,XB,cb,sb,fb,Rb,kb);sa*=SA;
float del=.55*h+.45*clamp(.5+.5*ca.x/asp,0.,1.),m=ease(clamp(P*1.8-del*.8,0.,1.)),arc=sin(3.14159*m);
vec3 c=mix(ca,cb,m);c.z+=arc*(h2*1.1-.15)*J;c.xy+=arc*vec2(h3-.5,h-.5)*.5*J;
vec2 sc=c.xy*D/max(.2,D-c.z);float rc=mix(XA.y,XB.y,m),g=0.;
if(rc>0.){vec2 d=sc-G.xy;g=exp(-dot(d,d)/(rc*rc))*G.z;}
for(int i=0;i<3;i++){float e=length(sc-SH[i].xy)-SH[i].z*1.9;g+=SH[i].w*(1.-smoothstep(0.,.34,abs(e+.14)));}
g=clamp(g,0.,1.);if(id==0&&max(sa.y,sb.y)>.5)g=0.;float f=mix(fa,fb,m);f=mix(f,1.-f,g);
c.z+=g*mix(XA.z,XB.z,m);
vec3 s=mix(sa,sb,m);vec3 v=q*s*(1.+vec3(.55,.16,0.)*g);v.x+=v.y*LEAN*(1.-2.*f);
float tw=6.28318*m*(floor(h*3.)-1.)*min(J,1.);float st=sin(tw),ct=cos(tw);mat3 tum=mat3(1,0,0,0,ct,st,0,-st,ct);
vec3 l=mix(Ra*v,Rb*v,m);l=tum*l;vec3 N=normalize(tum*mix(Ra*n,Rb*n,m)+vec3(0.,0.,1e-4));
vec3 k=mix(ka,kb,m);float hot=smoothstep(.3,.85,g);k=mix(k,mix(HA,HB,m),hot);
if(id==0&&DV.x>0.){float z=DV.x*DV.x*(3.-2.*DV.x);c=mix(ca,vec3(0.,0.,.3),z);l=(Ra*v)*vec3(1.,1.,1.-DV.x);l.xy*=exp(DV.y*pow(DV.x,1.5));}
vec3 w=c+l;float L=clamp(.43+.665*dot(N,normalize(vec3(-.28,.42,.86))),.3,1.12);L=mix(1.,L,mix(LT.x,LT.y,m));
float fog=mix(WA.z,WB.z,m);k*=L;if(fog>0.)k=mix(k,mix(BA,BB,m),clamp(-c.z*fog,0.,1.));col=k;
float W=D-w.z;gl_Position=vec4(w.x*D/asp,w.y*D,W*1.00837-.200837,W);if(W<.1)gl_Position=vec4(2.,2.,2.,1.);}`;
const FS=`#version 300 es
precision mediump float;in vec3 col;out vec4 o;void main(){o=vec4(col,1.);}`;
/* the room: 10 bars of the next color cross the screen, 7 one way and 3 the other */
const BV=`#version 300 es
in vec2 q;out vec2 u;void main(){u=q;gl_Position=vec4(q*2.-1.,0.,1.);}`;
const BF=COMMON+`in vec2 u;uniform vec3 A,B;uniform float P,asp;out vec4 o;
void main(){float x=((u.x-.5)*asp-(u.y-.5)*2.*LEAN*.5)/asp*10.+5.,i=floor(x);bool n=i>3.5&&i<6.5;
float d=abs(i-4.5)*.055,q=ease(clamp(P*1.3-d,0.,1.)),y=n?1.-u.y:u.y,a=clamp((q*1.002-y)/fwidth(y)+.5,0.,1.);if(q<=0.)a=0.;if(q>=1.)a=1.;o=vec4(mix(A,B,a),1.);}`;
/* the billboard: leaning slats with a picture on each side. They turn one after the other, and 3 of them turn against the rest */
const SV=COMMON+`in vec2 q;uniform vec4 R;uniform mat3 M;uniform float Q,O,asp,N;uniform int off;out vec2 ua,ub;out float s;flat out float c,w;
void main(){float i=float(gl_InstanceID-off),sw=R.z/N,t=(i+.5)/N;int g=int(floor(t*10.));bool n=g>3&&g<7;
float d=clamp(t,0.,1.)*.5+.5*fract(float(gl_InstanceID)*.618),e=ease(clamp(Q*1.6-d*.6,0.,1.)),op=ease(clamp(O*1.6-d*.6,0.,1.)),th=(e*3.14159265+(1.-op)*1.5707)*(n?-1.:1.);
float y=(q.y-.5)*R.w,ax=(t-.5)*R.z+y*LEAN,lx=(q.x-.5)*sw*1.004;c=cos(th);s=q.x;w=d;
ua=vec2((ax+lx)/R.z+.5,q.y);ub=vec2((ax-lx)/R.z+.5,q.y);
vec3 p=M*vec3(ax+lx*cos(th),y,lx*sin(th))+vec3(R.xy,0.);float W=D-p.z;gl_Position=vec4(p.x*D/asp,p.y*D,W*1.00837-.200837,W);}`;
const SF=`#version 300 es
precision highp float;in vec2 ua,ub;in float s;flat in float c,w;uniform sampler2D A,B,V;uniform float vm;uniform vec2 ka,kb,kv,sh;out vec4 o;
vec2 fit(vec2 u,vec2 k){vec2 t=(u-.5)*k+.5+(1.-k)*.5*sh;return vec2(t.x,1.-t.y);}
void main(){vec2 u=c>=0.?ua:ub;if(u.x<0.||u.x>1.||abs(c)<.02)discard;vec3 k=c>=0.?(s<clamp(vm*1.7-w*.7,0.,1.)*1.002-.001?texture(V,fit(u,kv)).rgb:texture(A,fit(u,ka)).rgb):texture(B,fit(u,kb)).rgb;float l=abs(c);o=vec4(k*(.25+.75*l*(2.-l)),1.);}`;

const make=cv=>{
const gl=cv.getContext("webgl2",{antialias:true,alpha:false,powerPreference:"high-performance"});if(!gl)return null;
const prog=(v,f,loc)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
loc.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name.replace("[0]","");u[k]=gl.getUniformLocation(p,k)}return {p,u}};
const bars=prog(VS,FS,["q","n"]),room=prog(BV,BF,["q"]),slat=prog(SV,SF,["q"]);
/* a box: 5 faces are enough, nobody sees the back. The back is kept for bars that tumble */
const V=[];for(const [n,a,b] of [[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]])for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])V.push(...[0,1,2].map(i=>(n[i]+a[i]*s+b[i]*t)/2),...n);
const vao=(data,size)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return v};
const box=vao(V);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
const quad=vao([0,0,1,0,0,1,1,1]);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const F=gl.createTexture();let N=0,rows={},W=1,H=1,asp=1;
const resize=(w,h,d)=>{W=w;H=h;asp=w/h;cv.width=Math.round(w*d);cv.height=Math.round(h*d);gl.viewport(0,0,cv.width,cv.height)};
/* every formation goes into one texture: 3 rows each, one column for each bar */
const load=(list,count)=>{N=count;const names=Object.keys(list),data=new Float32Array(N*names.length*3*4);rows={};
names.forEach((k,r)=>{rows[k]=r*3;const L=list[k],n=L.length,o=r*3*N*4;for(let i=0;i<N;i++){const j=n>=N?i:Math.floor(i*n/N),first=n>=N||i===0||Math.floor((i-1)*n/N)!==j,b=L[j],a=o+i*4;
data.set([b.x,b.y,b.z||0,b.c||0],a);if(first)data.set([b.w,b.h,b.d||.02,b.f||0],a+N*4);else data.set([0,0,0,b.f||0],a+N*4);data.set([b.ry||0,b.rx||0,b.rz||0,b.v||0],a+N*8)}});
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,F);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,N,names.length*3,0,gl.RGBA,gl.FLOAT,data);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)};
const aniso=gl.getExtension("EXT_texture_filter_anisotropic");
const texture=(src,old,live)=>{const t=old||gl.createTexture();t.asp=(src.videoWidth||src.naturalWidth||src.width)/(src.videoHeight||src.naturalHeight||src.height)||1.6;gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);
if(!old){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,live?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);if(!live&&aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}
if(!live)gl.generateMipmap(gl.TEXTURE_2D);return t};
const flat=h=>{const c=document.createElement("canvas");c.width=c.height=2;const x=c.getContext("2d");x.fillStyle=h;x.fillRect(0,0,2,2);return texture(c)};
const mat=(y,x)=>{const a=Math.sin(x),b=Math.cos(x),c=Math.sin(y),d=Math.cos(y);return [d,0,-c,c*a,b,d*a,c*b,-a,d*b]};
const side=(u,s,k)=>{const f=s.look;gl.uniform1i(u["r"+k.toLowerCase()],rows[f.form]);gl.uniformMatrix3fv(u["M"+k],false,mat(s.ry,s.rx));gl.uniform4f(u["O"+k],s.x,s.y,s.z,s.s);gl.uniform3fv(u["C"+k],f.cols.flat());gl.uniform3fv(u["H"+k],f.hot);gl.uniform3fv(u["B"+k],s.bg);gl.uniform4f(u["W"+k],f.sway||0,f.swell||0,f.fog||0,f.flow||0);gl.uniform3f(u["X"+k],f.range||1,f.reach==null?.3:f.reach,f.push==null?.12:f.push)};
const draw=s=>{
gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(quad);gl.useProgram(room.p);gl.uniform3fv(room.u.A,s.roomA);gl.uniform3fv(room.u.B,s.roomB);gl.uniform1f(room.u.P,s.roomP);gl.uniform1f(room.u.asp,asp);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,F);const u=bars.u;gl.useProgram(bars.p);gl.bindVertexArray(box);gl.uniform1i(u.F,0);side(u,s.a,"A");side(u,s.b,"B");
gl.uniform1f(u.P,s.p);gl.uniform1f(u.T,s.t);gl.uniform1f(u.asp,asp);gl.uniform1f(u.J,s.flight);gl.uniform1f(u.SA,s.sizeA);gl.uniform3fv(u.G,s.pointer);gl.uniform4fv(u.SH,s.rings);gl.uniform2f(u.LT,s.a.look.lit==null?1:s.a.look.lit,s.b.look.lit==null?1:s.b.look.lit);gl.uniform2f(u.DV,s.dive,Math.log(70*Math.max(1,asp/1.8)));
gl.drawArraysInstanced(gl.TRIANGLES,0,36,N);
const b=s.board;if(b&&b.open>0){const v=slat.u,n=b.n,x=Math.ceil(b.h*LEAN/(b.w/n)/2)+1;gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(slat.p);gl.bindVertexArray(quad);[b.A,b.B,b.V||b.A].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.uniform1i(v.A,1);gl.uniform1i(v.B,2);gl.uniform1i(v.V,3);gl.uniform1f(v.vm,b.V?b.vm:0);const cover=(u,t)=>{const k=b.w/b.h/t.asp;gl.uniform2f(u,Math.min(1,k),Math.min(1,1/k))};cover(v.ka,b.A);cover(v.kb,b.B);cover(v.kv,b.V||b.A);gl.uniform2f(v.sh,b.sx||0,b.sy||0);
gl.uniform4f(v.R,b.x,b.y,b.w,b.h);gl.uniformMatrix3fv(v.M,false,mat(b.ry,b.rx));gl.uniform1f(v.Q,b.q);gl.uniform1f(v.O,b.open);gl.uniform1f(v.asp,asp);gl.uniform1f(v.N,n);gl.uniform1i(v.off,x);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n+2*x)}};
return {gl,resize,load,texture,flat,draw}};

/* ---------- formations. 1 unit is half the height of the screen ---------- */
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
/* neighbors stay neighbors: bars are handed out from left to right */
const sort=L=>{const o=L.map(b=>[b.x+(rnd()-.5)*.35,b]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);return o};
/* a drawing becomes bars. Red, green and blue in the drawing are color 1, 2 and 3 */
const from=(w,h,cell,fn,o={})=>{const [cw,ch]=cell,nx=Math.round(w/cw),ny=Math.round(h/ch),k=6,c=document.createElement("canvas");c.width=nx*k;c.height=ny*k;const x=c.getContext("2d",{willReadFrequently:true});x.scale(nx*k/w,ny*k/h);fn(x,w,h);const d=x.getImageData(0,0,nx*k,ny*k).data,L=[],z=o.layers||2,dz=o.dz||.09;
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let n=0;const t=[0,0,0];for(let a=0;a<k;a++)for(let b=0;b<k;b++){const p=((j*k+b)*nx*k+i*k+a)*4;if(d[p+3]>127){n++;t[d[p]>127?0:d[p+1]>127?1:2]++}}if(n<k*k*.5)continue;const col=t.indexOf(Math.max(...t));
for(let l=0;l<z;l++)L.push({x:(i+.5)*cw-w/2,y:h/2-(j+.5)*ch,z:(l-(z-1)/2)*-dz,w:cw*.66,h:ch*.9,d:dz*.72,c:col,f:o.flip&&col===o.flip?1:0})}return sort(L)};
const R="#f00",G="#0f0",B="#00f";
const sheet=(asp,n,z=1)=>{const A=asp*1.34+.3,Hh=1.42,r=Math.sqrt(n/(A*Hh*4)*.62),nx=Math.floor(A*2*r/.78),ny=Math.floor(n/nx),L=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)L.push({x:-A+(i+.5+(j%2)*.5)*2*A/nx,y:-Hh+(j+.5)*2*Hh/ny,z:0,w:.0125*z,h:2*Hh/ny*.58,d:.012});return sort(L)};
const grid=(asp,n,odd)=>{const A=asp+.12,ny=17,nx=Math.min(Math.floor((n-1)/ny),Math.round(A*2/.078)),L=[],ox=odd.x,oy=odd.y,k=odd.on;
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let x=-A+(i+.5)*2*A/nx,y=-1.06+(j+.5)*2.12/ny;if(k){const dx=x-ox-(y-oy)*-LEAN,dy=(y-oy)*.62,d=Math.hypot(dx,dy)||.001,p=.4*odd.h*Math.exp(-d*d/(.22*odd.h*odd.h));x+=dx/d*p;y+=dy/d*p}L.push({x,y,w:.017,h:.078,d:.02})}
const S=sort(L);S.unshift(k?{x:ox,y:oy,z:.22,w:.169*odd.h,h:odd.h,d:.135*odd.h,c:1,f:1}:{x:ox,y:oy,w:.017,h:.078,d:.02});return S};
const wall=n=>{const nx=22,ny=13,nz=Math.min(3,Math.floor(n/(nx*ny)))||1,L=[];for(let l=0;l<nz;l++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)L.push({x:(i-(nx-1)/2)*.094,y:(j-(ny-1)/2)*.152,z:-l*.12,w:.07,h:.13,d:.085,c:0});return sort(L)};
const burst=(n,asp)=>sort(wall(n).map((b,i)=>{const big=i%4===0,k=rnd(),tall=asp<.9,x=tall?(rnd()*2-1)*asp*1.05:asp*(.1+.95*rnd()),y=tall?.36+(rnd()*2-1)*(big?.3:.42):(rnd()*2-1)*(big?.6:.74),q=(big?.75+k*.5:.14+k*.2)*(tall?.6:1);return {...b,x,y,z:big?k*k*1.1-.6:rnd()*1.3-.5,w:b.w*q,h:b.h*q,d:b.d*q,c:i%12===0?1:0,ry:rnd()*6,rx:rnd()*6,rz:rnd()*6}}));
const cube=()=>{const n=11,s=1.36/n,L=[];for(let x=0;x<n;x++)for(let y=0;y<n;y++)for(let z=0;z<n;z++){const e=[x,y,z].filter(v=>v===0||v===n-1).length;if(!e)continue;L.push({x:(x-(n-1)/2)*s,y:(y-(n-1)/2)*s,z:(z-(n-1)/2)*s,w:s*(e>1?.9:.5),h:s*(e>1?.98:.78),d:s*(e>1?.9:.5),c:e>1?1:0})}return sort(L)};
const fast=n=>{const L=[];for(let c=0;c<3;c++)for(let j=0;j<18;j++)for(let i=0;i<5;i++)for(let l=0;l<2;l++){const y=(j-8.5)*.082;L.push({x:-.62+c*.56+i*.072-Math.abs(y)*.62,y,z:-l*.12,w:.05,h:.076,d:.09,c:c===2?1:0,f:y>0?1:0})}
while(L.length<Math.min(n,1100))L.push({x:(rnd()*2-1)*3,y:(rnd()*2-1)*1.05,z:-rnd()*1.8-.1,w:.1+rnd()*.5,h:.006+rnd()*.008,d:.006,c:2,v:1});return sort(L)};
const road=n=>{const L=[],Z=16;for(let i=0;i<Z*3;i++)for(const s of [-1,1])for(let k=0;k<3;k++)L.push({x:s*(.95+k*.62+(k?rnd()*.3:0)),y:-.9+(k===0?.13:.2+k*.06),z:-i/3-(s>0?.16:0),w:.05,h:k?.5+rnd()*.5:.28,d:.05,c:k===0?0:2,f:s>0?0:1,v:-1.1});
for(let i=0;i<Z*2;i++)for(let k=-1;k<=1;k++)L.push({x:k*.035,y:-.92,z:-i/2-.1,w:.03,h:.012,d:.3,c:1,v:-1.1});
while(L.length<Math.min(n,1500))L.push({x:(rnd()*2-1)*9,y:-.94,z:-rnd()*Z,w:.02,h:.008,d:.16,c:2,v:-1.1});return sort(L)};
const mark=n=>{const L=[],m=[[7,0],[21,0],[35,0],[49,0],[65,1],[79,1],[93,1],[109,0],[123,0],[137,0]],k=Math.max(1,Math.floor(n/10/40)),s=1/70;for(const [cx,f] of m)for(let j=0;j<10;j++)for(let i=0;i<4;i++)for(let l=0;l<k&&l<3;l++){const y=(4.5-j)*2.8;L.push({x:(cx-72+y*LEAN*(f?-1:1)+(i-1.5)*1.5)*s,y:y*s,z:-l*.03,w:1.52*s,h:2.84*s,d:.028,c:f,f})}return sort(L)};
const glyph=(t,font)=>(x,w,h)=>{x.fillStyle=R;x.textAlign="center";x.font=`400 ${h*1.18}px Anton`;const m=x.measureText(t);x.textBaseline="alphabetic";x.fillText(t,w/2,h/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)};
const poly=(x,c,p)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill()};
const build=(n,asp,odd)=>({
mark:mark(n),sheet:sheet(asp,n),grid:grid(asp,n,{...odd,on:false}),odd:grid(asp,n,{...odd,on:true}),wall:wall(n),burst:burst(n,asp),
one:from(2.4,1.6,[.05,.084],(x,w,h)=>{for(const a of [.12,.89])poly(x,R,[[w*(a-.02),h*.1],[w*(a+.1),h*.1],[w*(a+.1),h*.9],[w*(a-.05),h*.9],[w*(a-.05),h*.33],[w*(a-.13),h*.4],[w*(a-.13),h*.24]]);poly(x,G,[[w*.57,0],[w*.72,0],[w*.43,h],[w*.28,h]])},{layers:3}),
fast:fast(n),
paper:from(1.3,1.72,[.05,.078],(x,w,h)=>{x.fillStyle=B;x.fillRect(0,0,w,h);x.fillStyle=R;const l=(a,y,b,k=.06)=>x.fillRect(w*a,h*y,w*b,h*k);l(.12,.09,.5,.092);[.318,.455,.591].forEach((y,i)=>l(.12,y,[.76,.76,.44][i],.046));x.fillStyle=G;l(.12,.773,.76,.137)},{layers:1,dz:.06}).map(b=>b.c===2?b:{...b,z:.035,d:.07}),
cube:cube(),
plane:from(1.9,1.5,[.05,.078],(x,w,h)=>{poly(x,R,[[w*.98,h*.04],[0,h*.46],[w*.34,h*.62]]);poly(x,G,[[w*.98,h*.04],[w*.44,h*.68],[w*.72,h*.94]]);poly(x,R,[[w*.34,h*.62],[w*.44,h*.68],[w*.36,h*.98]])},{layers:2}),
talk:from(2,1.6,[.05,.08],(x,w,h)=>{x.fillStyle=R;x.fillRect(0,0,w*.62,h*.5);poly(x,R,[[w*.12,h*.45],[w*.34,h*.45],[w*.12,h*.72]]);x.fillStyle=G;x.fillRect(w*.42,h*.38,w*.58,h*.44);poly(x,G,[[w*.9,h*.78],[w*.68,h*.78],[w*.9,h]]);x.clearRect(w*.12,h*.13,w*.38,h*.055);x.clearRect(w*.12,h*.26,w*.24,h*.055);x.clearRect(w*.54,h*.51,w*.34,h*.055);x.clearRect(w*.54,h*.64,w*.2,h*.055)},{layers:2}),
bolt:from(1.5,1.9,[.05,.078],(x,w,h)=>poly(x,G,[[w*.62,0],[w*.08,h*.58],[w*.46,h*.58],[w*.3,h],[w*.94,h*.38],[w*.55,h*.38],[w*.78,0]]),{layers:3}),
up:from(1.5,1.9,[.05,.078],(x,w,h)=>{poly(x,G,[[w*.5,0],[w,h*.42],[w*.72,h*.42],[w*.72,h*.7],[w*.28,h*.7],[w*.28,h*.42],[0,h*.42]]);x.fillStyle=R;x.fillRect(w*.28,h*.76,w*.44,h*.08);x.fillRect(w*.28,h*.9,w*.44,h*.08)},{layers:3}),
road:road(n),
ask:from(1.1,1.8,[.05,.078],glyph("?"),{layers:3}).map(b=>b.y<-.5?{...b,c:1}:b)
});
return {make,build,rgb,LEAN,D}})();
