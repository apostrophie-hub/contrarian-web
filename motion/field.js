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
uniform vec4 WA,WB;/* lean, swell, fog, flow: 1 along x, 2 along z, 3 an arena, 4 a stream, 5 a shelf of objects */
uniform vec3 XA,XB;/* range of the flow, reach of the pointer, push */
uniform vec4 QA,QB;uniform vec2 ED;/* the place of the words, and of the menu and the bottom row: the bars make room for them */
uniform vec3 G;uniform vec4 SH[3];uniform vec2 DV,LT;
out vec3 col;
mat3 rot(vec3 e){float a=sin(e.x),b=cos(e.x),c=sin(e.y),d=cos(e.y),f=sin(e.z),g=cos(e.z);
return mat3(d,0,-c,0,1,0,c,0,d)*mat3(1,0,0,0,b,a,0,-a,b)*mat3(g,f,0,-f,g,0,0,0,1);}
float hush(vec2 p,vec4 q){if(q.z<=q.x)return 0.;float e=length(max(max(q.xy-p,p-q.zw),0.));
return max(1.-smoothstep(.05,.33,e),max(smoothstep(1.-ED.x-.1,1.-ED.x+.04,p.y),smoothstep(1.-ED.y-.1,1.-ED.y+.04,-p.y)));}
/* a stream that parts around something that does not move: where a line of the stream is at the height y */
float part(float o,float y){float a=.48,g=o<0.?-1.:1.,q=abs(o),Y=y*.5,x=sqrt(q*q+a*a*a*a/(a*a+Y*Y));
for(int i=0;i<5;i++){float d=x*x+Y*Y;x=max(x-(x-q-a*a*x/d)/max(.25,1.-a*a*(Y*Y-x*x)/(d*d)),q);}return x*g;}
void place(int id,int r,mat3 M,vec4 O,vec3 C[3],vec4 W,vec3 X,vec3 hi,out vec3 c,out vec3 s,out float f,out mat3 R,out vec3 k){
vec4 a=texelFetch(F,ivec2(id,r),0),b=texelFetch(F,ivec2(id,r+1),0),e=texelFetch(F,ivec2(id,r+2),0);
vec3 p=a.xyz;
int i=int(a.w+.5);k=i==0?C[0]:i==1?C[1]:C[2];s=b.xyz;mat3 S=mat3(1.);vec3 tw=vec3(0.);
if(W.w>4.5){vec4 o=texelFetch(F,ivec2(id,r+3),0);S=rot(vec3(e.w+sin(T*.5+o.x*3.)*X.x*.3,o.w+sin(T*.6+o.x*2.3)*X.x,0.));p=vec3(o.xy,0.)+S*(p-vec3(o.xy,0.));}
else if(W.w>3.5){if(id>0){p.y=mod(p.y+T*e.w+X.x,2.*X.x)-X.x;float x=part(p.x,p.y),x2=part(p.x,p.y+.02),l=(x2-x)*50.;p.z+=.16*exp(-pow((length(vec2(x,p.y*.5))-.58)/.2,2.));p.x=x+p.y*LEAN;tw.z=atan(LEAN)-atan(LEAN+l);}}
else if(W.w>2.5){if(id>0){float d=mod(length(p.xz)-T*.5,X.x)-X.x*.5,v=exp(-d*d/.022);s.y*=1.+1.15*v;p.y+=b.y*.575*v;k=mix(k,i==2?mix(k,hi,.35):hi,v);}}
else if(W.w>1.5)p.z=-mod(-p.z-T*e.w,X.x);else if(W.w>.5)p.x=mod(p.x+T*e.w+X.x,2.*X.x)-X.x;
float w=sin(p.x*1.9+p.y*1.1-T*.62)*.6+sin(p.y*2.3-p.x*.8+T*.47)*.4;
p.z+=w*W.y;f=clamp(b.w+W.x*(.5+.5*w),0.,1.);
c=M*(p*O.w)+O.xyz;s*=O.w;R=M*S*rot(e.yxz+tw);}
void main(){
int id=gl_InstanceID;float h=fract(float(id)*.61803398),h2=fract(float(id)*.7548776),h3=fract(float(id)*.5698402);
vec3 ca,cb,sa,sb,ka,kb;float fa,fb;mat3 Ra,Rb;
place(id,ra,MA,OA,CA,WA,XA,HA,ca,sa,fa,Ra,ka);place(id,rb,MB,OB,CB,WB,XB,HB,cb,sb,fb,Rb,kb);sa*=SA;
float del=.55*h+.45*clamp(.5+.5*ca.x/asp,0.,1.),m=ease(clamp(P*1.8-del*.8,0.,1.)),arc=sin(3.14159*m);
vec3 c=mix(ca,cb,m);c.z+=arc*(h2*1.1-.15)*J;c.xy+=arc*vec2(h3-.5,h-.5)*.5*J;
vec2 sc=c.xy*D/max(.2,D-c.z);float rc=mix(XA.y,XB.y,m),g=0.;
if(rc>0.){vec2 d=sc-G.xy;g=exp(-dot(d,d)/(rc*rc))*G.z;}
for(int i=0;i<3;i++){float e=length(sc-SH[i].xy)-SH[i].z*1.9;g+=SH[i].w*(1.-smoothstep(0.,.34,abs(e+.14)));}
g=clamp(g,0.,1.);if(id==0&&max(sa.y,sb.y)>.5)g=0.;float f=mix(fa,fb,m);f=mix(f,1.-f,g);
c.z+=g*mix(XA.z,XB.z,m);
vec3 s=mix(sa,sb,m);if(id>0)s*=1.-mix(hush(sc,QA),hush(sc,QB),m);vec3 v=q*s*(1.+vec3(.55,.16,0.)*g);v.x+=v.y*LEAN*(1.-2.*f);
float tw=6.28318*m*(floor(h*3.)-1.)*min(J,1.);float st=sin(tw),ct=cos(tw);mat3 tum=mat3(1,0,0,0,ct,st,0,-st,ct);
vec3 l=mix(Ra*v,Rb*v,m);l=tum*l;vec3 N=normalize(tum*mix(Ra*n,Rb*n,m)+vec3(0.,0.,1e-4));
vec3 k=mix(ka,kb,m);float hot=smoothstep(.3,.85,g);k=mix(k,mix(HA,HB,m),hot);
if(id==0&&DV.x>0.){float z=DV.x*DV.x*(3.-2.*DV.x);c=mix(ca,vec3(0.,0.,.3),z);l=(Ra*v)*vec3(1.,1.,1.-DV.x);l.xy*=exp(DV.y*pow(DV.x,1.5));}
vec3 w=c+l;float L=clamp(.43+.665*dot(N,normalize(vec3(-.28,.42,.86))),.3,1.12);L=mix(1.,L,mix(LT.x,LT.y,m)*(id==0?.45:1.));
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
void main(){vec2 u=c>=0.?ua:ub;if(u.x<0.||u.x>1.||abs(c)<.02)discard;vec3 k=c>=0.?(clamp(s,0.,.999)<clamp(vm*1.7-w*.7,0.,1.)*1.002-.001?texture(V,fit(u,kv)).rgb:texture(A,fit(u,ka)).rgb):texture(B,fit(u,kb)).rgb;float l=abs(c);o=vec4(k*(.25+.75*l*(2.-l)),1.);}`;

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
/* every formation goes into one texture: 4 rows each, one column for each bar. Row 4 is the middle of the object a bar belongs to, and how that object is turned */
const load=(list,count)=>{N=count;const names=Object.keys(list),data=new Float32Array(N*names.length*4*4);rows={};
names.forEach((k,r)=>{rows[k]=r*4;const L=list[k],n=L.length,o=r*4*N*4;for(let i=0;i<N;i++){const j=n>=N?i:Math.floor(i*n/N),first=n>=N||i===0||Math.floor((i-1)*n/N)!==j,b=L[j],a=o+i*4;
data.set([b.x,b.y,b.z||0,b.c||0],a);if(first)data.set([b.w,b.h,b.d||.02,b.f||0],a+N*4);else data.set([0,0,0,b.f||0],a+N*4);data.set([b.ry||0,b.rx||0,b.rz||0,b.v||0],a+N*8);if(b.o)data.set(b.o,a+N*12)}});
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,F);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,N,names.length*4,0,gl.RGBA,gl.FLOAT,data);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)};
const aniso=gl.getExtension("EXT_texture_filter_anisotropic");
const texture=(src,old,live)=>{const t=old||gl.createTexture();t.asp=(src.videoWidth||src.naturalWidth||src.width)/(src.videoHeight||src.naturalHeight||src.height)||1.6;gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);
if(!old){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,live?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);if(!live&&aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}
if(!live)gl.generateMipmap(gl.TEXTURE_2D);return t};
const flat=h=>{const c=document.createElement("canvas");c.width=c.height=2;const x=c.getContext("2d");x.fillStyle=h;x.fillRect(0,0,2,2);return texture(c)};
const mat=(y,x)=>{const a=Math.sin(x),b=Math.cos(x),c=Math.sin(y),d=Math.cos(y);return [d,0,-c,c*a,b,d*a,c*b,-a,d*b]};
const side=(u,s,k)=>{const f=s.look;gl.uniform1i(u["r"+k.toLowerCase()],rows[f.form]);gl.uniformMatrix3fv(u["M"+k],false,mat(s.ry,s.rx));gl.uniform4f(u["O"+k],s.x,s.y,s.z,s.s);gl.uniform3fv(u["C"+k],f.cols.flat());gl.uniform3fv(u["H"+k],f.hot);gl.uniform3fv(u["B"+k],s.bg);gl.uniform4f(u["W"+k],f.sway||0,f.swell||0,f.fog||0,f.flow||0);gl.uniform4fv(u["Q"+k],s.q||[0,0,0,0]);gl.uniform3f(u["X"+k],f.range||1,f.reach==null?.3:f.reach,f.push==null?.12:f.push)};
const draw=s=>{
gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(quad);gl.useProgram(room.p);gl.uniform3fv(room.u.A,s.roomA);gl.uniform3fv(room.u.B,s.roomB);gl.uniform1f(room.u.P,s.roomP);gl.uniform1f(room.u.asp,asp);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,F);const u=bars.u;gl.useProgram(bars.p);gl.bindVertexArray(box);gl.uniform1i(u.F,0);side(u,s.a,"A");side(u,s.b,"B");
gl.uniform1f(u.P,s.p);gl.uniform1f(u.T,s.t);gl.uniform1f(u.asp,asp);gl.uniform1f(u.J,s.flight);gl.uniform1f(u.SA,s.sizeA);gl.uniform2f(u.ED,s.edge[0],s.edge[1]);gl.uniform3fv(u.G,s.pointer);gl.uniform4fv(u.SH,s.rings);gl.uniform2f(u.LT,s.a.look.lit==null?1:s.a.look.lit,s.b.look.lit==null?1:s.b.look.lit);gl.uniform2f(u.DV,s.dive,Math.log(70*Math.max(1,asp/1.8)));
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
/* an arena. One thing stands in the middle, and every seat looks at it */
const arena=(n,tall)=>{const L=[],H=.98,y0=-.5;for(let j=0;L.length<n-1;j++){const r=.5+j*.118,m=Math.round(6.2832*r/.092);if(r>4)break;for(let i=0;i<m&&L.length<n-1;i++){const a=(i+(j%2)*.5)/m*6.2832,far=(r-(tall?.95:1.15))/.75+(rnd()-.5)*.5;L.push({x:Math.sin(a)*r,y:y0+.055+j*.03,z:Math.cos(a)*r,w:.046,h:.11,d:.04,c:far>.5?2:0,ry:a})}}
const S=sort(L);S.unshift({x:0,y:y0+H/2,z:0,w:.25,h:H,d:.2,c:1,f:1});return S};
/* a stream. Everything goes by, and one thing does not move */
const stream=(n,tall)=>{const L=[],X0=tall?-1.6:-3.4,X1=1.9,Y=1.7,dx=.088,dy=.15,nx=Math.floor((X1-X0)/dx),ny=Math.floor(Math.min(2*Y/dy,(n-1)/nx)),st=2*Y/ny;for(let i=0;i<nx;i++){const x=X0+(i+.5)*dx,o=rnd()*st;for(let j=0;j<ny;j++){const far=(Math.abs(x)-.75)/.7+(rnd()-.5)*.5;L.push({x,y:-Y+j*st+o,z:0,w:.05,h:st*.66,d:.05,c:far>.5?2:0,v:.3})}}
const S=sort(L);S.unshift({x:0,y:0,z:.2,w:.3,h:1.3,d:.24,c:1,f:1});return S};
const road=n=>{const L=[],Z=16;for(let i=0;i<Z*3;i++)for(const s of [-1,1])for(let k=0;k<3;k++)L.push({x:s*(.95+k*.62+(k?rnd()*.3:0)),y:-.9+(k===0?.13:.2+k*.06),z:-i/3-(s>0?.16:0),w:.05,h:k?.5+rnd()*.5:.28,d:.05,c:k===0?0:2,f:s>0?0:1,v:-1.1});
for(let i=0;i<Z*2;i++)for(let k=-1;k<=1;k++)L.push({x:k*.035,y:-.92,z:-i/2-.1,w:.03,h:.012,d:.3,c:1,v:-1.1});
while(L.length<Math.min(n,1500))L.push({x:(rnd()*2-1)*9,y:-.94,z:-rnd()*Z,w:.02,h:.008,d:.16,c:2,v:-1.1});return sort(L)};
const mark=n=>{const L=[],m=[[7,0],[21,0],[35,0],[49,0],[65,1],[79,1],[93,1],[109,0],[123,0],[137,0]],k=Math.max(1,Math.floor(n/10/40)),s=1/70;for(const [cx,f] of m)for(let j=0;j<10;j++)for(let i=0;i<4;i++)for(let l=0;l<k&&l<3;l++){const y=(4.5-j)*2.8;L.push({x:(cx-72+y*LEAN*(f?-1:1)+(i-1.5)*1.5)*s,y:y*s,z:-l*.03,w:1.52*s,h:2.84*s,d:.028,c:f,f})}return sort(L)};
const glyph=(t,font)=>(x,w,h)=>{x.fillStyle=R;x.textAlign="center";x.font=`400 ${h*1.18}px Anton`;const m=x.measureText(t);x.textBaseline="alphabetic";x.fillText(t,w/2,h/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)};
const poly=(x,c,p)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill()};
/* a shelf: 4 objects on one screen, each on its own place and each turned its own way. An object is its bars, half its width, half its height, and its turn */
const RULES=few=>{const c=few?[.1,.16]:[.07,.115],k=few?10:14,m=few?6:9,s=1.36/m,fast=[],cube=[];
for(let c=0;c<3;c++)for(let j=0;j<k;j++)for(let i=0;i<4;i++)for(let l=0;l<2;l++){const y=(j-(k-1)/2)*1.5/k;fast.push({x:-.62+c*.6+i*.09-Math.abs(y)*.62,y,z:-l*.12,w:.064,h:1.5/k*.92,d:.1,c:c===2?1:0,f:y>0?1:0})}
for(let x=0;x<m;x++)for(let y=0;y<m;y++)for(let z=0;z<m;z++){const e=[x,y,z].filter(v=>v===0||v===m-1).length;if(e)cube.push({x:(x-(m-1)/2)*s,y:(y-(m-1)/2)*s,z:(z-(m-1)/2)*s,w:s*(e>1?.94:.78),h:s*(e>1?.98:.9),d:s*(e>1?.94:.78),c:e>1?1:2})}
return [[from(2.4,1.6,c,(x,w,h)=>{for(const a of [.12,.89])poly(x,R,[[w*(a-.02),h*.1],[w*(a+.1),h*.1],[w*(a+.1),h*.9],[w*(a-.05),h*.9],[w*(a-.05),h*.33],[w*(a-.13),h*.4],[w*(a-.13),h*.24]]);poly(x,G,[[w*.57,0],[w*.72,0],[w*.43,h],[w*.28,h]])},{layers:2,dz:.12}),1.2,.8,.2,0],
[fast,1.02,.78,-.25,0],
[from(1.3,1.72,few?[.1,.123]:[.065,.0955],(x,w,h)=>{x.fillStyle=B;x.fillRect(0,0,w,h);x.fillStyle=R;const l=(a,y,b,k)=>x.fillRect(w*a,h*y,w*b,h*k);l(.1,.11,.5,.11);[.333,.5,.666].forEach((y,i)=>l(.1,y,[.8,.8,.5][i],.055));x.fillStyle=G;l(.1,.833,.8,.11)},{layers:1,dz:.08}).map(b=>({...b,z:b.c===2?0:.04,c:[2,1,0][b.c]})),.74,.9,-.42,0],
[cube,1.12,1.16,.7,.42]]};
const STEPS=few=>{const c=few?[.076,.118]:[.055,.086],o={layers:2,dz:.11};return [
[from(1.9,1.5,c,(x,w,h)=>{poly(x,R,[[w*.98,h*.04],[0,h*.46],[w*.34,h*.62]]);poly(x,G,[[w*.98,h*.04],[w*.44,h*.68],[w*.72,h*.94]]);poly(x,R,[[w*.34,h*.62],[w*.44,h*.68],[w*.36,h*.98]])},o),.98,.8,-.35,0],
[from(2,1.6,c,(x,w,h)=>{x.fillStyle=R;x.fillRect(0,0,w*.62,h*.5);poly(x,R,[[w*.12,h*.45],[w*.34,h*.45],[w*.12,h*.72]]);x.fillStyle=G;x.fillRect(w*.42,h*.38,w*.58,h*.44);poly(x,G,[[w*.9,h*.78],[w*.68,h*.78],[w*.9,h]]);x.clearRect(w*.12,h*.13,w*.38,h*.055);x.clearRect(w*.12,h*.26,w*.24,h*.055);x.clearRect(w*.54,h*.51,w*.34,h*.055);x.clearRect(w*.54,h*.64,w*.2,h*.055)},o),1.04,.84,.3,0],
[from(1.5,1.9,c,(x,w,h)=>poly(x,G,[[w*.62,0],[w*.08,h*.58],[w*.46,h*.58],[w*.3,h],[w*.94,h*.38],[w*.55,h*.38],[w*.78,0]]),o),.8,.98,.35,0],
[from(1.5,1.9,c,(x,w,h)=>{poly(x,G,[[w*.5,0],[w,h*.42],[w*.72,h*.42],[w*.72,h*.7],[w*.28,h*.7],[w*.28,h*.42],[0,h*.42]]);x.fillStyle=R;x.fillRect(w*.28,h*.76,w*.44,h*.08);x.fillRect(w*.28,h*.9,w*.44,h*.08)},o),.8,.98,-.35,0]]};
const shelf=(n,set,places)=>sort(set(n<2000).flatMap(([bars,w,h,ry,rx],i)=>{const q=places[i],k=Math.min(q.w/w,q.h/h);return bars.map(b=>({...b,x:q.x+b.x*k,y:q.y+b.y*k,z:b.z*k,w:b.w*k,h:b.h*k,d:b.d*k,v:rx,o:[q.x,q.y,0,ry]}))}));
const build=(n,asp,odd,places)=>({
mark:mark(n),sheet:sheet(asp,n),grid:grid(asp,n,{...odd,on:false}),odd:grid(asp,n,{...odd,on:true}),arena:arena(n,asp<.9),stream:stream(n,asp<.9),rules:shelf(n,RULES,places.rules),steps:shelf(n,STEPS,places.steps),
road:road(n),
ask:from(1.1,1.8,[.05,.078],glyph("?"),{layers:3}).map(b=>b.y<-.5?{...b,c:1}:b)
});
return {make,build,rgb,LEAN,D}})();
