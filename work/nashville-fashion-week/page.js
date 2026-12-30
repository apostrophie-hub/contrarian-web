{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia("(prefers-reduced-motion:reduce)").matches,phone=matchMedia("(max-width:820px)"),cl=(v,a=0,z=1)=>Math.min(z,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>{t=cl(t);return t*t*(3-2*t)};
const small=phone.matches||(navigator.connection&&navigator.connection.saveData);
const seen=(el,f,o={threshold:.35})=>{const i=new IntersectionObserver(e=>{if(e[0].isIntersecting){i.disconnect();f()}},o);i.observe(el)};
/* the sound. off until someone asks for it. our own 16 second loop, 2 stems, 3 rooms made of noise that fades */
const BPM=120,LOOP=16;let vol=1,room=-1;
const S={on:false,ctx:null,t0:0,
async start(r){room=r;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!S.ctx){const c=S.ctx=new A();S.lp=c.createBiquadFilter();S.lp.type="lowpass";S.lp.Q.value=.6;S.dry=c.createGain();S.wet=c.createGain();S.out=c.createGain();S.mus=c.createGain();S.drm=c.createGain();const k=c.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=4;S.mus.connect(S.lp);S.drm.connect(S.lp);S.lp.connect(S.dry);S.dry.connect(S.out);S.wet.connect(S.out);S.out.connect(k);k.connect(c.destination);S.out.gain.value=0;
S.verbs=ROOMS.map(q=>{const v=c.createConvolver();v.buffer=S.ir(q);const g=c.createGain();g.gain.value=0;S.lp.connect(v);v.connect(g);g.connect(S.wet);return g});S.wet.gain.value=1}
await S.ctx.resume();if(!S.buf){S.buf=await Promise.all(["drums","music"].map(n=>fetch(`audio/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>new Promise((y,n)=>S.ctx.decodeAudioData(b,y,n)))))}
if(!S.on){const t=S.ctx.currentTime+.06;S.src=S.buf.map((b,i)=>{const s=S.ctx.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.2;s.loopEnd=.2+LOOP;s.connect(i?S.mus:S.drm);s.start(t);return s});S.t0=t+.03}
S.on=true;S.set();ui()},
stop(){if(!S.on)return;S.on=false;const c=S.ctx,o=S.out.gain;o.cancelScheduledValues(c.currentTime);o.setTargetAtTime(0,c.currentTime,.12);const s=S.src;setTimeout(()=>{s.forEach(x=>{try{x.stop()}catch(e){}});if(!S.on)c.suspend()},700);ui()},
set(){if(!S.ctx||!S.on)return;const n=S.ctx.currentTime,v=room<0?vol:1;S.out.gain.setTargetAtTime(v<.01?0:.12+.72*v*v,n,.06);S.lp.frequency.setTargetAtTime(v<.01?120:260*Math.pow(70,v),n,.06);S.drm.gain.setTargetAtTime(cl(v*1.5),n,.08);S.mus.gain.setTargetAtTime(cl(.35+v),n,.08);
const q=ROOMS[room];S.dry.gain.setTargetAtTime(q?q.dry:1,n,.1);S.verbs.forEach((g,i)=>g.gain.setTargetAtTime(i===room?q.wet:0,n,.12))},
/* the sound of a room: first bounces, then a tail */
ir(q){const c=S.ctx,r=c.sampleRate,L=Math.round(r*(q.rt*1.05+.1)),b=c.createBuffer(2,L,r);for(let h=0;h<2;h++){const d=b.getChannelData(h);let lp=0;const p=Math.round(q.pre*r);for(let i=p;i<L;i++){const t=(i-p)/r,a=q.dark*(1-Math.exp(-t*3/q.rt))*.75+q.dark*.25;lp+=(Math.random()*2-1-lp)*(1-a);d[i]=lp*Math.exp(-6.9*t/q.rt)*cl(t/.02+.2)*q.tail}q.hits.forEach(([t,g],j)=>{const i=Math.round((t*(1+(h?.045:-.02)*(j%2?1:-1)))*r);for(let k=0;k<60&&i+k<L;k++)d[i+k]+=g*(j%2?-1:1)*Math.exp(-k/9)*(k%2?-.35:1)})}return b}};
const ROOMS=[
{rt:1.15,pre:.018,dark:.42,tail:.55,dry:.8,wet:.42,hits:[[.021,.6],[.033,.45],[.047,.4],[.071,.25]],n:4,fall:.6,lag:.055,bg:"#0b0d22",img:"img/room-0.webp"},
{rt:4.6,pre:.04,dark:.62,tail:.42,dry:.55,wet:.5,hits:[[.043,.35],[.067,.3],[.101,.24]],n:15,fall:.895,lag:.13,bg:"#1d1104",img:"img/room-1.webp"},
{rt:.55,pre:.006,dark:.08,tail:.32,dry:.8,wet:.5,hits:[[.062,.75],[.124,.5],[.186,.33],[.248,.2],[.31,.12]],n:7,fall:.76,lag:.035,bg:"#06131f",img:"img/room-2.webp"}];
/* one clock for the sound and the pictures */
const beat=()=>S.on&&S.ctx?Math.max(0,S.ctx.currentTime-S.t0-(S.ctx.outputLatency||0))*BPM/60:performance.now()/1000*BPM/60;
const kick=b=>Math.exp(-(b%1)*4.2),snap=b=>{const x=(b+1)%2;return Math.exp(-x*3.4)},hatt=b=>Math.exp(-((b+.5)%1)*5);
/* 1. the fader */
const bars=$$(".eq .k"),hero=$("#top"),h1a=$(".h1a"),h1b=$(".h1b"),inp=$("#vol");let shown=calm?1:0,target=1,heroOn=true;
const fit=()=>{const w=hero.clientWidth,h=hero.clientHeight,p=Math.max(w*.044,20);hero.style.setProperty("--fs","100px");const a=h1a.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(h1a);const tw=r.getBoundingClientRect().width;const f=phone.matches?100*(w-2*p)/tw:Math.min(100*(w*.6)/tw,h*.36);hero.style.setProperty("--fs",f+"px");r.selectNodeContents(h1b);hero.style.setProperty("--upw",r.getBoundingClientRect().width+"px")};
const vis=()=>bars.filter(b=>b.offsetWidth);let V=vis();
const draw=()=>{const b=beat(),n=V.length,ph=phone.matches,K=kick(b),N=snap(b),H=hatt(b),amp=(S.on?1:.62)*(calm?0:1);
V.forEach((li,i)=>{const x=i/(n-1),base=ph?mix(.3,.985,Math.pow(x,1)):mix(.155,.985,Math.pow(x,1.95)),on=sm(shown*(n+.9)-i),e=K*Math.max(0,1-x*2.1)+N*Math.max(0,1-Math.abs(x-.5)*2.6)+H*Math.max(0,x*2-1)+.5*Math.sin(b*1.57+i*1.7)*.5,h=mix(.0055,cl(base*(1-.085*amp)+base*.085*amp*e*1.15,0,1),on);li.firstChild.style.transform=`translate3d(0,${((1-h)*100).toFixed(2)}%,0)`;li.classList.toggle("off",on<.02)});
h1b.style.setProperty("--up",(mix(.5,ph?1.12:1.22,shown)*(1+.035*K*amp*shown)).toFixed(3))};
const setV=(v,u)=>{target=v;vol=v;S.set();inp.setAttribute("aria-valuetext",v<.02?"Muted":Math.round(v*100)+" percent");if(u&&v<.02&&S.on)S.set()};
inp.addEventListener("input",()=>setV(inp.value/100,1));setV(1);
/* on a phone the lines under the button start below it, also with large text */
const gap=()=>{const l=$(".leadm");l.style.paddingTop="";if(!l.offsetHeight)return;const need=$(".ht").getBoundingClientRect().bottom+18-l.getBoundingClientRect().top;if(need>parseFloat(getComputedStyle(l).paddingTop))l.style.paddingTop=need+"px"};
const fitg=()=>{fit();gap()};fitg();addEventListener("resize",()=>{fitg();V=vis()});document.fonts&&document.fonts.ready.then(fitg);
/* 4. the bill. the names are drawn as big as the line allows */
const BILL=[["Tuesday, March 20","Marathon Music Works",["Valentine Valentine","by Smith","T. Rains"]],["Wednesday, March 21","Marathon Music Works",["Leona","Wai Ming","SJOBECK","Eva Franco","Zang Toi"]],["Thursday, March 22","Marathon Music Works",["amy.b.","Black by Maria Silver","Brittany Blair","Pink Elephants","Trunk","Tuft","Julianna Bass"]],["Friday, March 23","The Parthenon",["White Rabbit","Reddoll","G-Star Raw","Katharine Kidd","Versace Collection"]],["Saturday, March 24","The Pinnacle",["Jamie & the Jones","Kal Rieman","Sylvia Heisel","Magid Bernard","Randi Rahm"]]];
const m2=document.createElement("canvas").getContext("2d"),wid=t=>{m2.font='100px "Six Caps"';return m2.measureText(t).width},esc=t=>t.replace(/&/g,"&amp;"),CAP=84.4;
/* text pulled to fill its box, both ways */
const pull=t=>`<svg viewBox="0 0 ${wid(t).toFixed(1)} ${CAP}" preserveAspectRatio="none" aria-hidden="true"><text y="${CAP}" font-size="100">${esc(t)}</text></svg>`;
const bill=()=>{const ph=phone.matches;$("#nts").innerHTML=BILL.map(([d,r,n],k)=>{const U=n.map(x=>x.toUpperCase());let L=[U.join("\u00a0\u00a0·\u00a0\u00a0")];if(ph){/* even lines: the split with the least spread in width */const n=U.length,G=Math.max(1,Math.round(wid(U.join(" · "))/560)),W=(i,j)=>wid(U.slice(i,j).join(" · "));let best=[1e9];const go=(i,g,P,mx,mn)=>{if(g===1){const w=W(i,n);const c=Math.max(mx,w)/Math.min(mn,w);if(c<best[0])best=[c,[...P,n]];return}for(let j=i+1;j<=n-g+1;j++){const w=W(i,j);go(j,g-1,[...P,j],Math.max(mx,w),Math.min(mn,w))}};go(0,Math.min(G,n),[],0,1e9);let i=0;L=best[1].map(j=>{const t=U.slice(i,j).join("\u00a0·\u00a0");i=j;return t})}return`<li style="--sh:${[34,42,50,62,78][k]}px"><p><span>${d}</span><span>${r}</span></p><span class="sr">${esc(n.join(", "))}</span><div class="ln">${L.map(pull).join("")}</div></li>`}).join("")};
/* 6. the count. the numbers are the bars */
const CNT=[[105,"volunteers"],[375,"at 3 expert panels"],[575,"at the Tim Gunn show"],[1000,"at parties and receptions"],[1800,"at 5 nights of runway shows"],[2000,"at boutique events across the city"]];
const cols=()=>{$("#cols").innerHTML=CNT.map(([n,t],i)=>`<li style="--h:${n/2000*(phone.matches?1:.95)};--i:${i}"><div>${pull(String(n))}</div><p><span class="sr">${n.toLocaleString("en-US")} </span>${t}</p></li>`).join("")};
const ink=()=>{bill();cols()};ink();document.fonts&&document.fonts.load('100px "Six Caps"').then(()=>{fit();ink()});let was=phone.matches;addEventListener("resize",()=>{if(phone.matches!==was){was=phone.matches;ink()}});
[["#count",.3],["#hush",.45]].forEach(([q,t])=>{const e=$(q);if(calm)e.classList.add("in");else seen(e,()=>e.classList.add("in"),{threshold:t})});
/* 5. the rooms. each beat runs outward through copies of the picture, the way sound comes back from a wall */
const ech=$("#ech"),T=$$(".tabs button"),P=$$(".ri>div");let ri=0,copies=[],roomOn=false;
const lay=()=>{const q=ROOMS[ri],W=ech.clientWidth,H=ech.clientHeight,ph=phone.matches,w0=ph?W*.44:Math.min(H*.36,W*.23),cx=ph?W*.5:W*.67,o=[];let L=cx-w0/2,R=cx+w0/2;o.push([L,w0,0]);let w=w0;for(let k=1;k<=q.n;k++){w=Math.max(w*(ph?.8:.84),26);o.push([R,w,k]);R+=w;L-=w;o.push([L,w,k])}
ech.innerHTML=o.map(([x,w])=>`<span style="left:${x.toFixed(1)}px;width:${(w+1).toFixed(1)}px;background-image:url(${q.img});background-size:auto 100%"></span>`).join("");copies=[...ech.children].map((e,i)=>[e,o[i][2]]);$("#rooms").style.setProperty("--rb",q.bg)};
const drawR=()=>{const q=ROOMS[ri],b=beat()/BPM*60;copies.forEach(([e,k])=>{const t=((b-k*q.lag)%.5+.5)%.5,hit=calm?.5:Math.exp(-t*(q.rt>3?3.2:6.5)),f=Math.pow(q.fall,k);e.style.opacity=(k?f*(.3+.7*hit):.9+.1*hit).toFixed(3)})};
const pickR=(i,f)=>{ri=i;T.forEach((t,j)=>{t.setAttribute("aria-selected",j===i);t.tabIndex=j===i?0:-1});P.forEach((e,j)=>e.classList.toggle("on",j===i));if(f)T[i].focus();lay();drawR();if(S.on){room=i;S.set();ui()}};
T.forEach((t,i)=>{t.onclick=()=>pickR(i);t.addEventListener("keydown",e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();pickR((i+d+3)%3,1)}})});lay();let lt;addEventListener("resize",()=>{clearTimeout(lt);lt=setTimeout(lay,120)});
/* the buttons for the sound */
const B1=$(".ht .snd"),B2=$(".rm"),st=$("#stop"),meters=$$(".btn i");
const ui=()=>{const h=S.on&&room<0,r=S.on&&room>=0;B1.setAttribute("aria-pressed",h);$("span",B1).textContent=h?"Stop the beat":"Play the beat";B2.setAttribute("aria-pressed",r);$("span",B2).textContent=r?"Stop the beat":"Play the beat in this room";st.hidden=!S.on||(room<0&&heroOn)||(room>=0&&roomOn)};
B1.onclick=()=>{if(S.on&&room<0)S.stop();else{if(vol<.05){inp.value=70;setV(.7)}S.start(-1)}};B2.onclick=()=>S.on&&room>=0?S.stop():S.start(ri);st.onclick=()=>{S.stop()};document.addEventListener("visibilitychange",()=>{if(document.hidden)S.stop()});addEventListener("pagehide",()=>S.stop());
/* one loop, and it rests when nothing on screen moves */
new IntersectionObserver(e=>{heroOn=e[0].isIntersecting;ui();wake()}).observe(hero);new IntersectionObserver(e=>{roomOn=e[0].isIntersecting;ui();wake()}).observe($("#rooms"));
let run=0,last=0;const tick=t=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;if(shown!==target){const s=Math.max(.0008,1-Math.exp(-dt*(first?1.5:11)));shown+=(target-shown)*s;if(Math.abs(target-shown)<.002){shown=target;first=false}}if(heroOn)draw();if(roomOn)drawR();if(S.on){const b=beat(),v=[kick(b),snap(b),.4+.4*Math.sin(b*2.2),hatt(b)];meters.forEach(m=>[...m.children].forEach((c,i)=>c.style.height=3+14*v[i]+"px"))}else meters.forEach(m=>{if(m.dataset.z!=="1"){[...m.children].forEach((c,i)=>c.style.height=[6,10,13,17][i]+"px")}});
run=(heroOn||roomOn||S.on)&&!(calm&&shown===target&&!S.on)?requestAnimationFrame(tick):0};let first=true;const wake=()=>{if(!run){last=performance.now();run=requestAnimationFrame(tick)}};inp.addEventListener("input",()=>{first=false;wake()});wake();
/* 3. the film */
{const v=$("#fv"),b=$("#fp"),bx=v.parentNode;let armed=false,want=false,user=calm,it;if(small)v.poster=v.dataset.posterS;
const arm=()=>{if(armed)return;armed=true;v.preload="auto";v.src=small?v.dataset.srcS:v.dataset.src;v.load()},play=()=>{want=true;arm();if(v.readyState>=3)v.play().catch(()=>{})},lab=()=>{b.innerHTML=`<i class="${v.paused?"py":"pz"}"></i>`;b.setAttribute("aria-label",v.paused?"Play the film":"Pause the film")};
v.addEventListener("canplaythrough",()=>{if(want&&v.paused)v.play().catch(()=>{})});["play","pause"].forEach(e=>v.addEventListener(e,lab));
if(!calm)new IntersectionObserver(e=>{if(e[0].isIntersecting)arm()},{rootMargin:"1200px 0px"}).observe(v);new IntersectionObserver(e=>{if(user)return;e[0].isIntersecting?play():(want=false,v.pause())},{threshold:.4}).observe(v);
const wk=()=>{bx.classList.remove("idle");clearTimeout(it);it=setTimeout(()=>{if(!v.paused)bx.classList.add("idle")},2200)};["play","pause"].forEach(e=>v.addEventListener(e,wk));bx.addEventListener("pointermove",wk);b.onclick=v.onclick=()=>{user=true;v.paused?play():(want=false,v.pause())}}
/* chapters */
{const links=$$("#chap a"),secs=links.map(a=>$(a.getAttribute("href"))),spy=()=>{let k=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)k=i});links.forEach((a,i)=>i===k?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"))};let q=false;addEventListener("scroll",()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;spy()})},{passive:true});spy();
const n=$("nav.cn"),b=$("#chb"),set=v=>{n.classList.toggle("on",v);b.setAttribute("aria-expanded",v)};b.onclick=()=>set(!n.classList.contains("on"));links.forEach(a=>a.addEventListener("click",()=>set(false)));addEventListener("keydown",e=>{if(e.key==="Escape"&&n.classList.contains("on")){set(false);b.focus()}});document.addEventListener("click",e=>{if(!n.contains(e.target))set(false)})}
}
