/* Contrarian, the home page as one screen.
   One idea: everything leans one way, like the bars of the mark. Then something goes against the grain.
   The page does not slide. Every module has its place on one stage, the bars behind it become its object, and the scroll moves from one module to the next.
   index.html works without this file. It only runs when <html> has the class "mo", which the page sets when the visitor has not asked for less motion. */
(()=>{
const root=document.documentElement;
if(!root.classList.contains("mo"))return;
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,span=(v,a,b)=>clamp((v-a)/(b-a)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,soft=t=>t*t*(3-2*t);
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches,coarse=matchMedia("(pointer:coarse)").matches;
const make=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const calm=()=>{const ef=$(".ef");if(ef){ef.classList.remove("ef");$("footer").append(ef)}root.classList.remove("mo","opening");root.classList.add("still");$$(".st,.ch").forEach(e=>e.removeAttribute("style"))};
const F=window.CTField,wall=window.__wall;if(!F||!wall)return calm();
const rgb=F.rgb;

/* COLORS. A room is the color of the screen, the color on it, and the accent */
const RED="#ff4a1c",INK="#0f0e0d",PAPER="#f2efe9",WHITE="#ffffff";
const room=(bg,hud,hi,go,goi)=>({bg,rgb:rgb(bg),hud,hi,go,goi});
const ROOM={red:room(RED,INK,WHITE,INK,PAPER),ink:room(INK,PAPER,RED,RED,INK),paper:room(PAPER,INK,RED,RED,INK)};
/* every project gets a room of its own. By edition number */
const ROOMS={"018":"#efb95f","019":"#2c1d57","002":"#c9cccd","011":"#5b1f12","006":"#3d5f45","009":"#ff9fd6","010":"#e2705f","008":"#d5f014","001":"#b8cfe8","005":"#e4d5c5","003":"#171a45","004":"#b98a67"};
const light=h=>{const [r,g,b]=rgb(h).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const shade=(h,k)=>rgb(h).map(v=>k<0?v*(1+k):v+(1-v)*k);
const paint=h=>{const l=light(h)>.2;return room(h,l?INK:PAPER,l?INK:PAPER,l?INK:PAPER,h)};
const C=(...a)=>a.map(x=>typeof x==="string"?rgb(x):x);
/* LOOKS: how a formation is colored and how it behaves. ry and rx turn it, spin lets it turn on its own, box names the place it stands in */
const L={
open:{form:"mark",cols:C(PAPER,RED,RED),hot:rgb(WHITE),reach:0,fit:1},
hero:{form:"sheet",lit:.55,cols:C("#ec3a0c",WHITE,INK),hot:rgb(WHITE),sway:.2,swell:.5,reach:.42,push:.3,rx:-.5,tilt:.14},
avg:{form:"grid",cols:C("#2f2b28",RED,RED),hot:rgb("#8a8178"),reach:.24,push:.05},
odd:{form:"odd",cols:C("#2f2b28",RED,RED),hot:rgb("#8a8178"),reach:.24,push:.05},
arena:{form:"arena",hush:1,lit:.8,cols:C(INK,WHITE,"#e23c10"),hot:rgb(WHITE),reach:.26,push:.05,flow:3,range:2.6,ry:.3,rx:.5,spin:.12,tilt:.3,box:1,w:.6,h:.78,pad:1},
stream:{form:"stream",hush:1,lit:.8,cols:C(INK,WHITE,"#e23c10"),hot:rgb(WHITE),reach:.24,push:.12,flow:4,range:1.7,ry:-.12,rx:.06,spin:.05,tilt:.22,box:1,w:.6,h:.78,pad:1},
rules:{form:"rules",cols:C(PAPER,RED,"#5d554f"),hot:rgb(RED),reach:.2,push:.1,flow:5,range:.3,shelf:1},
steps:{form:"steps",cols:C(INK,RED,RED),hot:rgb(RED),reach:.2,push:.1,flow:5,range:.3,shelf:1},
quiet:{form:"sheet",lit:.3,cols:C("#e6e1d7",RED,INK),hot:rgb("#ffb69f"),sway:.1,swell:.2,reach:.2,push:.05,rx:-.2,tilt:.06},
road:{form:"road",cols:C(INK,WHITE,"#ee3c0e"),hot:rgb(WHITE),reach:.3,push:.1,flow:2,range:16,fog:.17,tilt:.05},
lane:{form:"road",cols:C("#ee3c0e","#ee3c0e","#ee3c0e"),hot:rgb(WHITE),reach:.3,push:.1,flow:2,range:16,fog:.17,tilt:.05},
floor:{form:"sheet",lit:.3,cols:C("#1d1a18",RED,RED),hot:rgb(RED),sway:.14,swell:.3,reach:0,rx:-.3,tilt:.08},
ask:{form:"ask",cols:C(INK,RED,RED),hot:rgb(RED),reach:.24,push:.16,ry:.4,spin:.42,tilt:.4,box:1,w:.6,h:.93},
storm:{form:"sheet",lit:.3,cols:C("#ea390c",WHITE,INK),hot:rgb(WHITE),sway:.5,swell:.6,reach:.4,push:.24,rx:-.35,tilt:.12}};
const roomLook=h=>({...L.quiet,form:"sheet",lit:.3,cols:C(shade(h,light(h)>.2?-.075:.07),h,h),hot:shade(h,light(h)>.2?-.32:.42),sway:.12,swell:.24});

const start=()=>{
const cv=make("canvas");cv.id="field";cv.setAttribute("aria-hidden","true");const G3=F.make(cv);if(!G3)return calm();document.body.prepend(cv);
let vw=0,vh=0,LH=0,U=1,N=matchMedia("(max-width:820px)").matches?1300:2400,dpr=Math.min(devicePixelRatio||1,2),lost=false;
cv.addEventListener("webglcontextlost",e=>{e.preventDefault();lost=true;calm();scrollTo(0,0)});

/* ---------- THE MODULES ---------- */
const sub=(after,id,html,cls)=>{const st=make("div","st",html);st.id=id;after.after(st);if(cls)st.firstElementChild.className+=" "+cls;return st};
const sts=$$(".st"),[sTop,sWhy,sRisk,sRules,sWork,sWays,sProc,sBrief,sFaq,sEnd]=sts;sRisk.id="risk";sRules.id="rules";
const ch=st=>$(":scope>.ch",st);
/* risk, rules and process get a place for their object */
const obj=()=>{const o=make("div","obj");o.setAttribute("aria-hidden","true");return o};
{const w=$(".wrap",sRisk),d=make("div","duo");d.append($(".lede",w),obj());w.append(d)}
for(const d of [...$$(".rules>div",sRules),...$$(".step",sProc)])d.prepend(obj());
{const h=$("#faq h2"),d=make("div");h.before(d);d.append(h,obj())}
{const f=$("footer .wrap");f.classList.add("ef");ch(sEnd).append(f)}
{const c=$("#ways .cards"),p=make("div","pks");c.before(p);p.append(c,$("#ways .fine"))}
/* the billboard and the concepts leave the wall and get a module each */
const sReel=sub(sWork,"reel",'<section class="ch reel" aria-label="The projects" tabindex="-1"><div class="duo"><div class="pjs"></div><a class="scrn" href="#reel" tabindex="-1" aria-hidden="true"></a></div><div class="bar_"></div></section>');
const sCon=sub(sReel,"concepts",'<section class="ch" aria-label="Concepts" tabindex="-1"></section>');ch(sCon).append($("#con"));$(".bar_",sReel).append($("#tune"));
const scrn=$(".scrn",sReel),pjs=$(".pjs",sReel),yours=(()=>{let c=null;return ()=>{if(c)return c;c=make("canvas");c.width=1600;c.height=1000;const x=c.getContext("2d");x.fillStyle=INK;x.fillRect(0,0,1600,1000);x.fillStyle=RED;x.transform(1,0,-F.LEAN,1,500*F.LEAN,0);for(let i=-3;i<30;i++)x.fillRect(i*64,0,i>9&&i<18?0:34,1000);x.setTransform(1,0,0,1,0,0);x.textAlign="center";x.textBaseline="alphabetic";x.font="400 400px Anton";const m=x.measureText("YOURS?"),w=m.width+110;x.fillStyle=INK;x.fillRect(800-w/2,270,w,460);x.fillStyle=PAPER;x.fillText("YOURS?",800,500+m.actualBoundingBoxAscent/2);return c}})();

/* ---------- PIECES THAT ARRIVE ---------- */
const fx=(els,from=0)=>els.filter(Boolean).map((e,i)=>{e.classList.add("fx");e.style.setProperty("--q",from+i);return e});
const lines=new Map(),words=el=>{const out=[];const walk=n=>{for(const c of [...n.childNodes]){if(c.nodeType===3){const f=document.createDocumentFragment();for(const p of c.data.split(/(\s+)/)){if(!p)continue;if(/^\s+$/.test(p)){f.append(" ");continue}const w=make("span");w.textContent=p;f.append(w);out.push(w)}c.replaceWith(f)}else if(!c.classList.contains("rot"))walk(c);else out.push(c)}};walk(el);return out};
/* headlines arrive line by line, so every line gets a box of its own. Measured again when the width changes */
const split=el=>{let keep=lines.get(el);if(keep==null){keep=el.innerHTML;lines.set(el,keep)}else el.innerHTML=keep;const ws=words(el),rows=[];let y=null;for(const w of ws){const t=w.offsetTop+w.offsetHeight/2;if(y===null||Math.abs(t-y)>10){rows.push([]);y=t}rows[rows.length-1].push(w)}
const out=rows.map((r,i)=>{const ln=make("span","ln"),box=make("span");ln.style.setProperty("--l",i);r.forEach((w,j)=>{const e=w.closest("em,h1 em");if(j)box.append(" ");if(e&&el.contains(e)){const k=e.cloneNode(false);k.textContent=w.textContent;box.append(k)}else box.append(w.textContent)});ln.append(box);return ln});
el.innerHTML="";out.forEach((l,i)=>{if(i)el.append(" ");el.append(l)})};
const rl=(e,k=0)=>{e.classList.add("rl");e.style.setProperty("--q",k);lines.set(e,null);return e};

/* ---------- BEATS: one stop of the scroll. A module has one or more ---------- */
/* hold: how far the scroll goes before a stop lets go. tr: how far it goes to the next one. Both in screen heights */
const beat=(room,look,parts=[],o={})=>({room,look,parts,hold:.02,tr:1.2,...o});
const S=[];const add=(st,map,lab,all,beats,o={})=>{const s={st,ch:ch(st),map,lab,all,beats,one:beats,k:1,...o};s.ch.tabIndex=-1;S.push(s);return s};
add(sTop,0,["Independent design collective","Scroll"],[...fx($$("h1",sTop),3),...fx($$(".hsub,.cta",sTop),5),...fx([$(".stats",sTop)],6),...fx($$(".stats>div",sTop),8),$(".wm",sTop).parentNode],[beat(ROOM.red,L.hero)]);
{const [a,b]=$$(".big>span",sWhy);add(sWhy,1,["01 / What we believe","So why you, Contrarian?"],fx([$(".pb .wrap",sWhy),$("#pbh"),...$$(".pb li",sWhy)],5),[beat(ROOM.ink,L.avg,[rl(a)]),beat(ROOM.ink,L.odd,[rl(b)],{dive:1,tr:1.6})])}
{const [a,b]=$$(".lede>span",sRisk);add(sRisk,2,["01 / What we believe","So why you, Contrarian?"],[],[beat(ROOM.red,L.arena,[rl(a)]),beat(ROOM.red,L.stream,[rl(b)],{flight:.5})],{obj:$(".obj",sRisk)})}
/* 4 things that belong together stand on one screen, one after the other from left to right */
const four=(els,num)=>els.flatMap((d,i)=>[...fx([$(num,d)],i+2),rl($("h3",d),i+2),...fx([$("p",d)],i+4)]);
add(sRules,3,["01 / What we believe","So why you, Contrarian?"],four($$(".rules>div",sRules),"b"),[beat(ROOM.ink,L.rules)],{objs:$$(".obj",sRules)});
add(sWork,4,["02 / The work","Prove it"],[rl($("h2",sWork)),...fx([$(".whead p",sWork),...$$("#fil button",sWork)],2)],[beat(ROOM.paper,L.quiet)]);
const reel=add(sReel,4,["02 / The work","Prove it"],[...fx([$("#tune")],4)],[]);
const con=add(sCon,5,["02 / The work","Prove it"],fx($$("#con>*")),[beat(ROOM.paper,L.quiet)]);
/* a module with more than a small screen can hold has pages. On a large screen they all stand side by side on one screen. On a small one, each page is a whole screen and gets its own push */
const pages=(s,boxes,parts,look)=>{boxes.forEach(e=>e.classList.add("pg"));const n=boxes.length,no=make("p","pgn lab",`1 of ${n}`);no.setAttribute("aria-hidden","true");$("h2",s.ch).after(no);s.no=no;s.one=s.beats=[beat(s.beats[0].room,look,[...boxes,...parts.flat()])];s.many=boxes.map((e,i)=>beat(s.one[0].room,look,[e,...parts[i]],{page:i+1,of:n}));return s};
{const c=$$("#ways .card");pages(add(sWays,6,["03 / Ways to work","What am I signing up for?"],[rl($("h2",sWays)),...fx([$(".phead p",sWays),$("#ways .fine")],3)],[beat(ROOM.red,L.road)]),c,[[],[]],L.road)}
add(sProc,7,["04 / How it works","No endless meetings"],[rl($("h2",sProc)),...four($$(".step",sProc),".d")],[beat(ROOM.paper,L.steps)],{objs:$$(".obj",sProc)});
/* the brief: who you are, what you need, and the rest. The question about a site shares a row with time and budget, so the form stays 1 screen when it shows */
{const when=$("#dl").closest(".two");when.classList.add("when");when.prepend($("#glw"));
const f=$("#f"),box=(els,cls)=>{const d=make("div",cls);els[0].before(d);d.append(...els);return d},kids=$$("#f>*:not(.hp):not(#er)"),at=kids.indexOf($("fieldset",f)),G=[kids.slice(0,at),kids.slice(at,at+2),kids.slice(at+2)].map(g=>fx(g,3)),hold=make("div","pgs");f.prepend(hold);
const boxes=G.map((g,i)=>{const d=make("div");d.append(...g);if(i<2){const b=make("button","btn nx","<i>→</i>Next");b.type="button";b.addEventListener("click",()=>{const n=brief.beats[i+1];n&&jump(n,{d:1.1,focus:false})});d.append(b);g.push(...fx([b],6))}hold.append(d);return d});
var brief=pages(add(sBrief,8,["05 / Start","Two minutes, tops"],[rl($("h2",sBrief)),...fx($$(".bgrid>div>.lede",sBrief),3),...fx([$("#er")],5)],[beat(ROOM.ink,L.floor)]),boxes,G,L.floor)}
/* the questions: 10 in one list, or 5 and 5 */
{const d=$$("details",sFaq),hold=make("div","pgs"),G=[d.slice(0,5),d.slice(5)].map(g=>fx(g,2));d[0].before(hold);const boxes=G.map(g=>{const b=make("div");b.append(...g);hold.append(b);return b});
pages(add(sFaq,8,["06 / Questions","I actually want to learn more"],[rl($("h2",sFaq))],[beat(ROOM.paper,L.ask)],{obj:$(".obj",sFaq)}),boxes,G,L.ask)}
add(sEnd,9,["Make trouble","One of one"],fx([...$$(".row",sEnd).map(r=>{const b=make("div");r.before(b);b.append(r);return b}),...$$(".wrap:not(.ef)>*",sEnd),$(".ef")]),[beat(ROOM.red,L.storm)]);
S.forEach(s=>{if(s.map>7&&s.st!==sBrief)s.map=s.st===sFaq?8:9});

/* the projects of the billboard: the real ones that carry the kind of work that was picked, then the open edition */
const pics=new Map(),pic=src=>{if(!pics.has(src)){const im=new Image(),p={im,tex:null,src};im.decoding="async";im.onload=()=>p.ok=1;im.src=src;pics.set(src,p)}return pics.get(src)};
const kind=t=>wall.F.find(f=>f[0]===t)[1];
const fill=()=>{const k=wall.now(),set=wall.W.filter(w=>!w.c&&(!k||w.tags.split(" ").includes(k))),n=set.length;pjs.innerHTML="";
reel.beats=set.map((w,i)=>{const p=w.pic&&w.pic[k],bg=ROOMS[w.no]||"#dcd6cb",out=w.own?"":' target="_blank" rel="noopener"',go=w.own?w.go||"See how we made it":"Visit the site",e=make("article","pj",`<p class="lab"><b>1/1</b><span>No. ${w.no}</span></p><h3>${esc(w.n)}</h3><p class="say">${esc(w.h)}</p><p class="d">${esc(w.d)}</p><div class="acts"><a class="btn" href="${w.href}"${out}><i>${w.own?"→":"↗"}</i>${esc(go)}</a><span class="kinds">${w.tags.split(" ").map(kind).join(" / ")}</span></div>`);e.setAttribute("aria-label",`${w.n}, edition ${w.no}, ${i+1} of ${n}`);pjs.append(e);
return beat(paint(bg),roomLook(bg),[...fx([$(".lab",e)]),rl($("h3",e),1),...fx([$(".say",e),$(".d",e),$(".acts",e)],3)],{tr:1.2,pj:e,w,pic:p?`work/wall/${p[0]}.jpg?v=7`:w.img,vid:p?"":w.vid,from:+w.from||0,href:w.href,own:w.own,go,at:i+1,n,flight:.3})});
const f=wall.F.find(x=>x[0]===k),e=make("article","pj",`<p class="lab"><b>1/1</b><span>No. ${String(wall.W.length+1).padStart(3,"0")}</span></p><h3>This edition is open.</h3><p class="say">${f?esc(f[4]):"The next one of one could be yours."}</p><div class="acts"><a class="btn" href="#brief"><i>→</i>Start your brief</a></div>`);pjs.append(e);$(".btn",e).addEventListener("click",()=>$("#nxb").dispatchEvent(new Event("click")));
reel.beats.push(beat(ROOM.red,L.hero,[...fx([$(".lab",e)]),rl($("h3",e),1),...fx([$(".say",e),$(".acts",e)],3)],{pj:e,yours:1,href:"#brief",own:1,go:"Start your brief",at:n+1,n,flight:.3}));
con.off=!$$("#con .shot").some(c=>!c.hidden)};

/* ---------- THE WORK: as large as the screen allows, and always the whole picture. Every film and picture is 16 by 10, so the place for it is 16 by 10 too: nothing is ever cut.
   Beside the words on a wide screen, over them on a narrow one. In a squarer window it touches the right edge, and the edition and the tuner stand in the strip beside it ---------- */
const WIDE=1.6,work=()=>{const c=ch(sReel),cs=getComputedStyle(root),nav=parseFloat(cs.getPropertyValue("--nav")),foot=parseFloat(cs.getPropertyValue("--foot")),pad=$(".hud .lab").getBoundingClientRect().left,H=vh-nav-foot,wide=(vw>820||vh<481)&&vw/vh>1.5,v=(k,n)=>c.style.setProperty(k,Math.round(n)+"px");let w;
c.classList.toggle("beside",wide);c.classList.toggle("band",!wide&&vw>820);c.classList.remove("strip","tight");
if(wide){w=Math.min(H*WIDE,vw-pad-clamp(vw*.21,vh<481?300:280,420)-32);v("--tw",vw-w-pad-32)}
else{v("--tw",vw-pad*2);const room=()=>(H-Math.max(...[...pjs.children].map(e=>e.offsetHeight))-28)*WIDE;w=vw;if(room()<vw){c.classList.add(vw>820?"strip":"tight");w=vw>820?Math.max(vw*.5,Math.min(room(),vw-150)):clamp(room(),vw*.6,vw)}}
w=Math.round(w);const h=Math.round(w/WIDE),x=vw-w,y=Math.round(nav+(wide?(H-h)/2:0));board.edge=[nav/U,foot/U];v("--px",x);v("--py",y);v("--pw",w);v("--ph",h);
/* between 2 projects it grows to the largest whole picture the window can hold */
board.r={x:x+w/2,y:y+h/2,w,h};const fw=Math.min(vw,(vh-nav)*WIDE);board.f=fw/w<1.06?board.r:{x:vw/2,y:(vh+nav)/2,w:fw,h:fw/WIDE}};

/* ---------- LAYOUT: where every stop sits on the scroll. Every module is whole on every screen, so nothing ever scrolls inside a module ---------- */
let B=[],end=0;
const place=(e,s)=>{if(!e)return null;let x=0,y=0,p=e;for(;p&&!p.classList.contains("ch");p=p.offsetParent){x+=p.offsetLeft;y+=p.offsetTop}let w=e.offsetWidth,h=e.offsetHeight;if(s&&s.k<1){const t=s.kids.find(k=>k.contains(e));if(t){x=t.offsetLeft+(x-t.offsetLeft)*s.k;y=t.offsetTop+(y-t.offsetTop)*s.k;w*=s.k;h*=s.k}}return {x:x+w/2,y:y+h/2,w,h}};
/* the answers open and close, so the list keeps room for the longest one */
const spare=s=>{const d=s.st===sFaq&&$("details",s.ch);if(!d)return 0;const r=make("details","ruler");r.open=true;r.append(make("summary"),...$$("details p",s.ch).map(p=>p.cloneNode(true)));d.after(r);const h=Math.max(...$$("p",r).map(p=>p.offsetHeight)),o=$("details[open]:not(.ruler) p",s.ch);r.remove();return h-(o?o.offsetHeight:0)};
/* what does not fit gets a little smaller. Where that would be too small to read, the module takes its pages */
const SMALL=.88;
const whole=s=>{const c=s.ch,cs=getComputedStyle(c),W=c.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),H=c.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
const kids=s.kids=[...c.children].filter(e=>{const k=getComputedStyle(e);return k.position!=="absolute"&&k.display!=="none"}),clear=()=>kids.forEach(e=>e.style.cssText="");
/* headlines are cut into lines, and the lines depend on the size of the words */
const lineup=t=>{if(s.cut===t)return;s.cut=t;for(const e of lines.keys())if(c.contains(e)&&lines.get(e)!=null)split(e)};
const measure=()=>{clear();s.k=1;lineup((s.beats!==s.one)+" 1 "+vw+" "+vh);const grow=kids.map(e=>parseFloat(getComputedStyle(e).flexGrow)>0),full=kids.map(e=>e.offsetWidth),x=spare(s),need=k=>{let h=x;kids.forEach((e,i)=>{e.style.cssText=`flex:none;height:auto;max-width:none;width:${k===1||s===con?full[i]:Math.min(W/k,full[i]<W-2?full[i]:1e5)}px`;h+=e.offsetHeight});return h*k};
if(need(1)>H+1){let a=.3,b=1;for(let i=0;i<8;i++){const m=(a+b)/2;need(m)>H?b=m:a=m}s.k=a;need(a);const used=kids.reduce((t,e,i)=>t+(grow[i]?0:e.offsetHeight),0);kids.forEach((e,i)=>{if(grow[i])e.style.height=(H/a-used)/grow.filter(Boolean).length+"px";const h=e.offsetHeight,w=e.offsetWidth;Object.assign(e.style,{transform:`scale(${a.toFixed(4)})`,transformOrigin:"0 0",marginLeft:(W-w*a)/2+"px",marginRight:"0",marginTop:"0",marginBottom:-(1-a)*h+"px",alignSelf:"flex-start"})})}else clear()};
c.classList.remove("paged");s.beats=s.one;measure();
if(s.many&&s.k<SMALL&&!(s===brief&&sBrief.classList.contains("done"))){c.classList.add("paged");s.beats=s.many;measure()}
if(s.k<1)lineup((s.beats!==s.one)+" "+s.k.toFixed(3)+" "+vw+" "+vh)};
const layout=re=>{const w=root.clientWidth,h=sTop.firstElementChild.offsetHeight,wide=w!==vw;vw=w;vh=h;U=vh/2;if(wide||!LH||Math.abs(h-LH)>140||!coarse)LH=h;
if(wide||re)for(const e of lines.keys())if(e.isConnected)split(e);
B=[];let y=0;S.forEach((s,i)=>{if(s.st!==sReel&&s.st!==sEnd&&!s.off)whole(s);s.box=place(s.obj,s);s.boxes=(s.objs||[]).map(o=>place(o,s));for(const b of s.beats)b.room_=b.look.hush?place(b.parts[0],s):null;
if(s.off){s.st.style.height="0px";return}
const y_=y;s.beats.forEach((b,j)=>{b.s=s;b.step=j;b.i=B.length;b.y0=y;b.y1=y+Math.round(b.hold*LH);B.push(b);y=b.y1+Math.round(b.tr*LH)});
if(i===S.length-1){const b=B[B.length-1];b.y1=b.y0;y=b.y1+LH}s.st.style.height=y-y_+"px"});end=B[B.length-1].y1;work()};
/* measure again, and stay at the same module */
const again=f=>{const c=find(Y),b=c.p>.5?c.b:c.a,s=b.s,y=b.y0,n=b.step||0;f();const t=B.includes(b)?b:s.beats[Math.min(n,s.beats.length-1)];if(t===b&&b.y0===y)return;go=null;scrollTo(0,t.y0);ly=scrollY;Y=scrollY;V=0;if(t!==b)now=null};

/* ---------- STATE ---------- */
let Y=scrollY,V=0,go=null,now=null,part=new Set(),on=null,hudRoom=null,t0=0,drift=0,dir=1;const mouse={x:-9,y:-9,t:-9e9,k:0},P3={x:0,y:0,k:0},rings=[];
const board={r:null,vm:0,vb:null,edge:[0,0]};
/* a browser that is zoomed in or out can rest a part of a pixel beside a stop. That is at the stop, or its film would never start */
const find=y=>{for(let i=0;i<B.length;i++){if(y<=B[i].y1+1.5)return {a:B[i],b:B[i],p:0};if(B[i+1]&&y<B[i+1].y0-1.5)return {a:B[i],b:B[i+1],p:(y-B[i].y1)/(B[i+1].y0-B[i].y1)}}const l=B[B.length-1];return {a:l,b:l,p:0}};
const turn=(el,v)=>{if(el._v===v)return;el._v=v;while(el.children.length>1)el.firstChild.remove();const o=el.firstChild,n=make("span");n.textContent=v;el.append(n);if(!o)return;const k={duration:620,easing:"cubic-bezier(.6,0,.1,1)"};n.animate([{transform:"translateY(0)"},{transform:"translateY(-100%)"}],k);o.animate([{transform:"translateY(0)"},{transform:"translateY(-100%)"}],k).onfinish=()=>o.remove()};
const hud=make("div","hud",'<div class="lab roll"></div><div class="map10" role="navigation" aria-label="The page"></div><div class="rt"><div class="lab roll"></div></div>');document.body.append(hud);const [hl,hr]=$$(".roll",hud),map=$(".map10",hud);
["Start","What we believe","The risk","The rules","The work","Concepts","Ways to work","Process","Start your brief","Make trouble"].forEach((n,i)=>{const s=S.find(s=>s.map===i),a=make("a",i>3&&i<7?"n":"","<i></i>");a.href="#"+s.st.id;a.dataset.n=n;a.setAttribute("aria-label",n);map.append(a)});
const ticks=[...map.children],mot=$("#mot");(matchMedia("(max-width:820px)").matches?$(".ef"):$(".rt",hud)).append(mot);

/* the concepts: every film on the wall runs while its screen is there. A card that shows a picture for a filter keeps its picture */
const minis=go_=>{$$("#con .mini").forEach((c,i)=>{const v=$("video",c);clearTimeout(c._t);c.classList.toggle("run",go_);if(!v)return;if(!go_){v.pause();v.classList.remove("on");return}if(saver||c.hidden||c.classList.contains("pic"))return;c._t=setTimeout(()=>{if(!v.getAttribute("src"))v.src=v.dataset.src;v.muted=true;v.play().catch(()=>{})},120+i*90)})};
const saver=navigator.connection&&navigator.connection.saveData;
const colors=r=>{if(hudRoom===r)return;hudRoom=r;const s=root.style;s.setProperty("--room",r.bg);s.setProperty("--hud",r.hud);s.setProperty("--hi",r.hi);s.setProperty("--go",r.go);s.setProperty("--goi",r.goi)};
const stage=(b)=>{/* which module is on, and which of its pieces */
if(now===b)return;const was=now;now=b;const s=b&&b.s,want=new Set(b?[...s.all,...b.parts]:[]);
if(b){const old=was||stage.last;dir=old&&b.i<old.i&&!go?-1:1;root.style.setProperty("--dir",dir);stage.last=b}
for(const e of part)if(!want.has(e))e.classList.remove("on");for(const e of want)if(!part.has(e))e.classList.add("on");part=want;
if(on!==s){if(on===con||s===con)minis(s===con);on&&on.ch.classList.remove("on");s&&s.ch.classList.add("on");if(s){on=s;turn(hl,s.lab[0]);turn(hr,s.lab[1]);ticks.forEach((a,i)=>{a.classList.toggle("now",i===s.map);a.classList.toggle("was",i<s.map);i===s.map?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current")})}else on=null}
if(b&&b.page)s.no.textContent=`${b.page} of ${b.of}`;
if(b&&b.pj){for(const x of pjs.children)x.classList.toggle("cur_",x===b.pj);scrn.href=b.href;scrn.target=b.own?"":"_blank";scrn.rel="noopener";$("#tune small").textContent=`${String(Math.min(b.at,b.n)).padStart(2,"0")}/${String(b.n).padStart(2,"0")}`}};

/* the picture on a side of the billboard. Until it is here the slats carry the color of the room */
const face=b=>{if(!b||!b.pj)return null;if(b.yours){if(!b.tex)b.tex=face.y||(face.y=G3.texture(yours()));return b.tex}const p=pic(b.pic);if(p.ok&&!p.tex)p.tex=G3.texture(p.im);return p.tex||(b.blank||(b.blank=G3.flat("#"+shade(b.room.bg,light(b.room.bg)>.2?-.12:.1).map(v=>Math.round(v*255).toString(16).padStart(2,"0")).join(""))))};
/* the films. The next ones are fetched before their screen arrives, so a film runs as soon as its screen is there. Some films start outside and go in, and then repeat from the door */
const films=new Map(),getFilm=b=>{let f=films.get(b.vid);if(!f){const v=make("video");v.muted=true;v.playsInline=true;v.loop=!b.from;v.preload="auto";v.src=b.vid;if(b.from)v.addEventListener("ended",()=>{v.currentTime=b.from;v.play().catch(()=>{})});films.set(b.vid,f={v,tex:null,at:-1,wait:0})}return f};
const film=(a,b,p,t,dt)=>{if(saver)return null;const c=go?go.b:p<.5?a:b,near=[0,1,2,-1].map(k=>k?B[c.i+k]:c).filter(x=>x&&x.pj&&x.vid);near.forEach(getFilm);
for(const [k,f] of films)if(!near.some(x=>x.vid===k)&&k!==a.vid){f.v.pause();f.v.removeAttribute("src");f.v.load();if(f.tex)G3.gl.deleteTexture(f.tex);films.delete(k)}
const on_=b!==a&&p>.72?b:a,act=on_.pj&&films.get(on_.vid);
for(const f of films.values()){if(f===act){if(f.v.paused&&!f.v.ended&&t>f.wait){f.wait=t+800;f.v.play().catch(()=>{})}}else if(!f.v.paused){f.v.pause();f.v.currentTime=0}}
const f=a.pj&&films.get(a.vid);if(board.vb!==a.vid){board.vb=a.vid;board.vm=0}if(!f)return null;
if(f===act&&f.v.readyState>1&&!f.v.paused&&f.at!==f.v.currentTime){f.at=f.v.currentTime;f.tex=G3.texture(f.v,f.tex,true)}
if(f.tex&&a===b)board.vm=Math.min(1,board.vm+dt/.8);return f.tex&&board.vm>0?f.tex:null};

const putBox=(b,t)=>{const s=b.s,lk=b.look,o={look:lk,x:0,y:0,z:0,s:1,ry:lk.ry||0,rx:lk.rx||0};const q=P3.k;
o.ry+=(lk.turn?t*lk.turn*2.2:0)+(lk.spin?Math.sin(t*.55)*lk.spin:0)+P3.x*.16*(lk.tilt||0)*(.4+.6*q)+drift*(lk.box?.5:0);o.rx+=-P3.y*.3*(lk.tilt||0)*(.4+.6*q)+(lk.spin?Math.cos(t*.43)*lk.spin*.25:0);
if(lk.box&&s&&s.box){const r=s.box,sc=Math.min(r.h/2/U/(lk.h||1),r.w/2/U/(lk.w||1))*(lk.pad||.94);o.x=(r.x-vw/2)/U;o.y=-(r.y-vh/2)/U+(lk.bob?Math.sin(t*1.1)*lk.bob:0);o.s=sc}else if(lk.form==="sheet")o.z=-.25;if(b.room_){const r=b.room_,x=(r.x-vw/2)/U,y=-(r.y-vh/2)/U,w=r.w/2/U,h=r.h/2/U;o.q=[x-w,y-h,x+w,y+h]}if(lk.fit)o.s=Math.min(1,vw/vh*.72);return o};

/* The page follows the scroll the way a heavy thing follows a light push: it starts soft, it never rushes, it stops soft. */
const follow=(raw,dt)=>{if(go){V=0;return}const st=.36,max=Math.max(LH*1.05,Math.abs(raw-Y)/2),q=2/st,x=q*dt,e=1/(1+x+.48*x*x+.235*x*x*x),d=clamp(Y-raw,-max*st,max*st),to=Y-d,m=(V+q*d)*dt;V=(V-q*m)*e;Y=to+(d+m)*e;if(Math.abs(raw-Y)<.5&&Math.abs(V)<12){Y=raw;V=0}};

const roomMid=(a,b,p)=>a.rgb.map((v,i)=>lerp(v,b.rgb[i],p));
const frame=(ms,dt)=>{
const t=ms/1000,py=Y;pace=lerp(pace,clamp(dt*1000,8,120),.15);follow(aim(),dt);drift=lerp(drift,clamp((Y-py)/vh/Math.max(dt,.004)*.16,-.5,.5),.1);
let a,b,p;if(go){go.t+=dt/go.d;if(go.t>=1){const f=go;go=null;Y=aim();({a,b,p}=find(Y));f.done&&f.done()}else{a=go.a;b=go.b;p=go.t}}if(!a)({a,b,p}=find(Y));
/* the words leave first, the bars travel, and the words of the next module arrive */
const same=a.s===b.s&&!a.pj,lo=a.pj?.04:same?.12:.05,hi=a.dive?.7:b.pj?.76:same?.5:.54;stage(a.i<0&&p<=hi?null:p===0?a:p<lo?a:p>hi?b:null);
if(a!==b||!colors.set){colors.set=1;colors(p>(a.dive?.3:.52)?b.room:a.room)}else colors(a.room);
/* pointer: the grain follows a little late. With no pointer, something still walks through it */
const live=ms-mouse.t<2600,ax=live?(mouse.x-vw/2)/U:Math.sin(t*.37)*vw/vh*.72,ay=live?-(mouse.y-vh/2)/U:Math.sin(t*.53+1)*.62,pk=1-Math.pow(live?2e-6:.12,dt);P3.x+=(ax-P3.x)*pk;P3.y+=(ay-P3.y)*pk;P3.k=lerp(P3.k,live?1:0,.06);
for(const r of rings)r.t+=dt;while(rings.length&&rings[0].t>2.2)rings.shift();const R=new Float32Array(12);for(let i=0;i<3;i++){const r=rings[rings.length-1-i];R.set(r?[r.x,r.y,r.t,r.p*(1-r.t/2.2)]:[9,9,9,0],i*4)}
const s={t,p,a:putBox(a,t),b:putBox(b,t),edge:board.edge,pointer:[P3.x,P3.y,coarse&&!live?.75:lerp(.8,1,P3.k)],rings:R,roomA:a.room.rgb,roomB:b.room.rgb,roomP:a.room.bg===b.room.bg?0:span(p,.12,.88),flight:a.flight&&b.flight?a.flight:a.look.form===b.look.form&&a.look.form==="sheet"?.25:b.flight&&!b.pj?1:.6,sizeA:1,dive:0};
if(a.dive&&b!==a){if(p<.6){s.dive=p/.6;s.p=0;s.roomP=0}else{s.p=(p-.6)/.4;s.sizeA=0;s.roomA=b.room.rgb;s.roomP=0}if(!go||go.a===a)s.a.x*=1}
s.a.bg=s.b.bg=null;const mid=roomMid(a.room,b.room,s.roomP);s.a.bg=s.b.bg=a.look.fog||b.look.fog?mid:mid;
/* billboard */
const A=face(a),Bb=face(b),V=film(a,b,p,ms,dt);
if((A||Bb)&&board.r){/* between 2 projects the picture takes the whole screen, and then makes room for the words */
const g=a===b?0:(A?soft(span(p,0,.34)):1)*(Bb?1-soft(span(p,.52,.87)):1),f=board.f,r0=board.r,r={x:lerp(r0.x,f.x,g),y:lerp(r0.y,f.y,g),w:lerp(r0.w,f.w,g),h:lerp(r0.h,f.h,g)},w=r.w/U,h=r.h/U;const op=A&&Bb?1:A?1-span(p,.3,.85):span(p,.16,.74);
const q=A&&Bb&&a!==b?span(p,.16,.84):0;board.sy=lerp(board.sy||0,P3.y*P3.k,.06);board.sx=lerp(board.sx||0,P3.x/(vw/vh)*P3.k,.06);
s.board={A:A||Bb,B:Bb||A,V:A?V:null,vm:soft(board.vm),x:(r.x-vw/2)/U,y:-(r.y-vh/2)/U,w,h,q,open:op,n:vw<821?9:14,ry:0,rx:0,sx:board.sx*.8,sy:board.sy*.8};
if(a.pj&&p<.5||b.pj){const i=(p<.5?a:b).i;for(const d of [1,2,-1]){const n=B[i+d];n&&n.pj&&n.pic&&pic(n.pic)}}}
G3.draw(s)};

/* ---------- LOOP. If a computer can't keep up, the picture gets a little softer before it gets slower ---------- */
let last=0,slow=0,n=0;const size=()=>{G3.resize(vw,vh,dpr);cv.style.height=vh+"px";cv.style.width=vw+"px"};

/* ---------- SCROLL ---------- */
/* when the scroll stops between 2 modules, the page finishes the move */
let idle=0,touching=false,ly=scrollY,sdir=1;const put=y=>{scrollTo(0,y);ly=scrollY};
const halt=()=>{idle=performance.now()};
/* 1 push of the wheel, the trackpad or the finger brings 1 module, however hard it is. The rest of its momentum is let go. Push again, or keep pushing, and the next one comes */
let pace=16;/* ms for one picture: a slow computer sends the wheel in lumps, and a lump is not a new push */
let lim=null,ldir=0,from=0,wheel=0,wlast=0,wsum=0,peak=0,push0=0;
const aim=()=>typing?typing.y0:lim==null?scrollY:(ldir>0?scrollY>=lim:scrollY<=lim)||!finger&&Math.abs(scrollY-from)>LH*.045?lim:scrollY;
const reach=(y,d)=>{const {a,b}=find(y);if(a!==b)return d>0?b.y0:a.y0;const n=B[a.i+d];return (n||a).y0};
let finger=false;const push=d=>{const on_=lim!=null&&ldir===d&&(d>0?Y<lim-4:Y>lim+4),n=reach(on_?lim:Y,d);if(on_&&Math.abs(n-Y)>LH*2.6)return;const c=find(Y);from=on_||c.a!==c.b?-1e9:scrollY;lim=n;ldir=d;push0=wheel};
addEventListener("wheel",e=>{const m=Math.abs(e.deltaY)*(e.deltaMode===1?33:e.deltaMode===2?vh:1),d=Math.sign(e.deltaY),ms=e.timeStamp;if(!d||e.ctrlKey)return;const gap=ms-wheel,was=wlast;wheel=ms;wlast=m;const fresh=lim==null||d!==ldir||gap>Math.max(260,pace*7)||gap>Math.max(150,pace*5)&&m>=was*.98||m>wsum*1.7&&m>24&&ms-push0>420;
if(fresh)push(d);else if(Math.abs(lim-Y)<LH*.16&&m>peak*.6)push(d);wsum=fresh?m:wsum*.8+m*.2;peak=fresh?m:Math.max(peak,m)},{passive:true});
addEventListener("scroll",()=>{const y=scrollY;if(y!==ly){sdir=y>ly?1:-1;idle=performance.now();if(finger&&(lim==null||ldir!==sdir))push(sdir)}ly=y},{passive:true});
for(const e of ["wheel","touchstart","keydown"])addEventListener(e,halt,{passive:true});addEventListener("pointerdown",e=>{if(e.clientX>=vw)halt()},{passive:true});
addEventListener("touchstart",()=>{if(lim!=null){const y=aim();lim=null;if(Math.abs(y-scrollY)>1)put(y)}finger=touching=true},{passive:true});for(const e of ["keydown","pointerdown"])addEventListener(e,e=>{if(e.pointerType!=="touch"){lim=null;finger=false}},{passive:true});for(const e of ["touchend","touchcancel"])addEventListener(e,ev=>{touching=ev.touches.length>0;idle=performance.now()},{passive:true});
const settle=ms=>{if(typing){if(document.activeElement===field)return;const b=typing;typing=field=null;lim=null;idle=0;if(Math.abs(scrollY-b.y0)>1)put(b.y0);return}if(go||touching||!idle||ms-idle<150)return;idle=0;const y=aim();lim=null;finger=false;const {a,b,p}=find(y);if(a===b){if(Math.abs(y-scrollY)>1)put(y);return}
put((sdir>0?p>.03:p>.97)?b.y0:a.y0)};
/* on a phone the keyboard can push the page while a person types. The module holds still until the field is left, or until a swipe after the keyboard is closed */
let typing=null,field=null;const text="input:not([type=checkbox]):not([type=radio]),textarea";
if(coarse){document.addEventListener("focusin",e=>{if(e.target.matches(text)){field=e.target;const b=brief.beats.find(b=>b.parts.some(p=>p.contains(field)));if(b)setTimeout(()=>{if(document.activeElement===field)typing=b},0)}});
addEventListener("touchmove",()=>{const v=visualViewport;if(typing&&v&&v.height>innerHeight*.82)field.blur()},{passive:true})}
/* a link, a tick of the map or a filter cuts straight to its module */
const jump=(b,o={})=>{idle=0;lim=null;const c=find(Y),a=o.from||(c.p>.5?c.b:c.a);scrollTo(0,o.y==null?b.y0:o.y);ly=scrollY;V=0;if(a===b){Y=scrollY;return}go={a,b,t:0,d:o.d||1.5,done:()=>{Y=aim();if(o.focus!==false)b.s.ch.focus({preventScroll:true})}};rings.push({x:0,y:-1.3,t:0,p:.6})};
const first=id=>{if(id==="pricing")id="ways";if(id==="wall"||id==="said")id="reel";const s=S.find(s=>s.st.id===id);return s&&(s.off?null:s.beats[0])};
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey)return;const b=first(a.getAttribute("href").slice(1)||"top");if(!b)return;e.preventDefault();if(a.hash!==location.hash)history.pushState(null,"",a.hash==="#top"?location.pathname+location.search:a.hash);jump(b)});
addEventListener("popstate",()=>{const b=first(location.hash.slice(1)||"top");if(b)requestAnimationFrame(()=>{const c=find(scrollY);Y=scrollY;if(location.hash&&c.a!==b)jump(b,{focus:false})})});
/* page keys go from stop to stop */
addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest("input,select,textarea,[contenteditable]"))return;const btn=e.target.closest("button,a,summary"),d=e.key==="PageDown"||e.key==="ArrowRight"&&on===reel||e.key===" "&&!e.shiftKey&&!btn?1:e.key==="PageUp"||e.key==="ArrowLeft"&&on===reel||e.key===" "&&e.shiftKey&&!btn?-1:0;if(!d)return;
const c=find(scrollY),i=c.a===c.b?c.a.i+d:d>0?c.b.i:c.a.i,b=B[clamp(i,0,B.length-1)];
e.preventDefault();idle=0;put(b.y0)});
/* keyboard: the module of the control that gets the focus comes on */
document.addEventListener("focusin",e=>{const el=e.target,s=S.find(s=>s.ch.contains(el)&&s.ch!==el);if(!s||s.off||!el.matches(":focus-visible"))return;let b=s.beats.find(b=>b.parts.some(p=>p.contains(el)))||s.beats[s.beats.length-1];const cur=go?go.b:find(Y).a;if(cur!==b)jump(b,{focus:false,d:.7})});

/* ---------- FILTERS ---------- */
document.addEventListener("ct-pick",e=>{const old=go?go.b:find(Y).a;fill();layout();reel.beats.forEach(b=>lines.forEach((v,el)=>{if(b.pj.contains(el)&&v==null)split(el)}));for(const el of [...lines.keys()])if(!el.isConnected)lines.delete(el);now=null;
const b=reel.beats[0];if(on===reel&&old.pj)stage(null);jump(b,{from:old,focus:e.detail.jump!==0})});

/* ---------- HERO: the last word of the headline changes. Screen readers get the one line ---------- */
const rotator=()=>{const em=$(".rot"),W=["trouble.","brands.","sites.","packaging.","stores.","campaigns."];const v=make("span","vh");v.textContent="trouble.";
const set=(t,c)=>{const o=make("span",c);o.setAttribute("aria-hidden","true");for(const x of t)o.append(Object.assign(make("span"),{textContent:x}));return o};
em.textContent="";em.append(v);let cur=set(W[0],"c"),i=0,busy=false;em.append(cur);
const step=()=>{setTimeout(step,i===0?2300:1800);if(document.hidden||busy||on!==S[0])return;busy=true;i=(i+1)%W.length;const old=cur,nw=set(W[i],"c");old.classList.add("o");em.append(nw);cur=nw;
const run=(box,a,b,ez)=>[...box.children].map((s,k)=>{const d=k%2?-1:1;return s.animate([{transform:`translateY(${a*d}%)`},{transform:`translateY(${b*d}%)`}],{duration:620,delay:k*24,easing:ez,fill:"both"})});
run(old,0,-112,"cubic-bezier(.7,0,.2,1)");const a=run(nw,112,0,"cubic-bezier(.7,0,.15,1)");a[a.length-1].finished.then(()=>{old.remove();busy=false}).catch(()=>{busy=false})};setTimeout(step,4600)};

/* ---------- THE LIST: a picture follows the pointer. One kind of work turns to the next through ten bars ---------- */
const LEAN=F.LEAN,cut=(x,W,H,a,b,t)=>{const draw=(im,dy)=>{if(!im||!im.naturalWidth)return;const s=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;x.drawImage(im,(W-w)/2,Math.min(0,(H-h)/2)+dy,w,h)};
if(t>=1||!a){draw(b,0);return}const sw=W/10,k=H*LEAN/2;for(let i=-1;i<11;i++){const d=i>=4&&i<=6?1:-1,q=ease(span(t,(i+1)*.035,.58+(i+1)*.035));x.save();x.beginPath();x.moveTo(i*sw+k,0);x.lineTo((i+1)*sw+k+1,0);x.lineTo((i+1)*sw-k+1,H);x.lineTo(i*sw-k,H);x.clip();draw(a,d*q*H);draw(b,d*(q-1)*H);x.restore()}};
const jobs=[];
if(fine){const pk=make("div","peek","<canvas></canvas>"),c=pk.firstChild,x=c.getContext("2d");document.body.append(pk);let set=[],at=0,a=null,b=null,t=1,shown=false,hold=0,px=0,py=0,skew=0;const cache=new Map(),get=s=>{if(!cache.has(s)){const im=new Image();im.src=s;cache.set(s,im)}return cache.get(s)};
const fil=$("#fil"),next=im=>{if(t<1&&b){a=b}else a=b;b=im;t=a?0:1;hold=0},hide=()=>{shown=false;pk.classList.remove("on");$$("button",fil).forEach(z=>z._on=false);setTimeout(()=>{if(!shown){pk.style.visibility="";a=b=null}},460)};
fil.addEventListener("pointerover",e=>{const r=e.target.closest("button");if(!r||r._on)return;$$("button",fil).forEach(z=>z._on=z===r);const k=r.dataset.t;set=wall.W.filter(w=>!k||w.tags.split(" ").includes(k)).slice(0,8).map(w=>k&&w.pic&&w.pic[k]?`work/wall/${w.pic[k][0]}.jpg?v=7`:w.img);at=0;set.slice(0,3).forEach(get);next(get(set[0]));if(!shown){shown=true;px=e.clientX;py=e.clientY;pk.style.visibility="visible";requestAnimationFrame(()=>pk.classList.add("on"))}});
fil.addEventListener("pointerleave",hide);
jobs.push((ms,dt)=>{if(shown&&(!on||on.st!==sWork))hide();if(!shown&&!b)return;const W=pk.offsetWidth,H=pk.offsetHeight,d=Math.min(devicePixelRatio||1,2);if(c.width!==Math.round(W*d)){c.width=W*d;c.height=H*d}
const tx=clamp(mouse.x+W*.62,W/2+8,vw-W/2-12),ty=clamp(mouse.y,H/2+10,vh-H/2-10),k=1-Math.pow(.86,dt*60),ox=px;px+=(tx-px)*k;py+=(ty-py)*k;skew=lerp(skew,clamp((px-ox)*-.5,-14,14),.18);
pk.style.transform=`translate(${(px-W/2).toFixed(1)}px,${(py-H/2).toFixed(1)}px) skewX(${skew.toFixed(2)}deg)`;
if(b&&b.complete&&t<1)t=Math.min(1,t+dt/.85);else if(t>=1&&shown){hold+=dt;if(hold>.85&&set.length>1){at=(at+1)%set.length;get(set[(at+1)%set.length]);next(get(set[at]))}}
x.setTransform(d,0,0,d,0,0);x.fillStyle=INK;if(!a)x.fillRect(0,0,W,H);cut(x,W,H,a,b,t)})}

/* ---------- THE END: 2 lines against each other. They lean with the speed of the scroll ---------- */
{const [a,b]=$$(".end .row");let o=0,sk=0,w=0;const size=()=>w=a.scrollWidth/2;size();new ResizeObserver(size).observe(a);
jobs.push((ms,dt)=>{if(on&&on.st!==sEnd)return;o+=dt*(70+Math.abs(drift)*900);sk=lerp(sk,drift*-26,.12);const m=((o%w)+w)%w,n=((o*.85)%w+w)%w;a.style.transform=`translate3d(${-m.toFixed(1)}px,0,0) skewX(${sk.toFixed(2)}deg)`;b.style.transform=`translate3d(${(n-w).toFixed(1)}px,0,0) skewX(${(-sk).toFixed(2)}deg)`})}

/* ---------- POINTER ---------- */
document.addEventListener("pointermove",e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.t=performance.now()},{passive:true});
document.addEventListener("pointerdown",e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.t=performance.now();if(e.target.closest("form,details,#fil"))return;rings.push({x:(e.clientX-vw/2)/U,y:-(e.clientY-vh/2)/U,t:0,p:1})},{passive:true});
{const f0=frame;jobs.unshift(f0)}

/* ---------- GO ---------- */
const forms=()=>{const asp=vw/vh;const at=st=>S.find(s=>s.st===st).boxes.map(b=>({x:(b.x-vw/2)/U,y:-(b.y-vh/2)/U,w:b.w/2/U,h:b.h/2/U}));G3.load(F.build(N,asp,asp<.9?{x:asp*.5,y:.62,h:.34}:{x:asp*.56,y:.06,h:.74},{rules:at(sRules),steps:at(sProc)}),N)};
let fw=0,fh=0;const fit=re=>{layout(re);size();if(vw!==fw||Math.abs(vh-fh)>140){fw=vw;fh=vh;forms()}};
fill();fit(true);rotator();
let rz=0;addEventListener("resize",()=>{if(coarse&&typing&&root.clientWidth===vw)return;clearTimeout(rz);rz=setTimeout(()=>again(()=>fit()),120)});
new ResizeObserver(()=>{if(!typing)again(()=>layout())}).observe($("#brief .bgrid"));
/* a brief that is sent, or that has to go by email, takes the whole screen in place of the form */
{const f=$("#f"),out=$("#out"),back=make("button","sm bk","Change the brief");back.type="button";$("#cs").before(back);back.addEventListener("click",()=>out.classList.remove("on"));
const sent=()=>{const d=f.hidden||out.classList.contains("on");if(d===sBrief.classList.contains("done"))return;sBrief.classList.toggle("done",d);if(!on&&!root.classList.contains("mo"))return;const here=find(Y),at=(here.p>.5?here.b:here.a).s===brief;if(document.activeElement&&f.contains(document.activeElement))document.activeElement.blur();typing=field=null;again(()=>layout());if(!at)return;const b=brief.beats[brief.beats.length-1];go=null;idle=0;lim=null;now=null;b.s.ch.scrollTop=0;scrollTo({top:b.y0,behavior:"instant"});ly=Y=scrollY;V=0};
const o=new MutationObserver(sent);o.observe(f,{attributes:true,attributeFilter:["hidden"]});o.observe(out,{attributes:true,attributeFilter:["class"]})}
const loop=ms=>{if(lost)return;const dt=Math.min((ms-last)/1000||.016,.05),d=ms-last;last=ms;if(++n>40&&d<250){slow=lerp(slow||d,d,.05);if(slow>25&&dpr>1.75&&n>90){dpr=Math.max(1.75,dpr-.25);n=0;slow=0;size()}}try{settle(ms);for(const j of jobs)j(ms,dt)}catch(e){console.error(e);lost=true;calm();scrollTo(0,0);return}requestAnimationFrame(loop)};
window.__ct={B:()=>B,S,jump,find,frame,get Y(){return Y},set Y(v){Y=v;V=0},state:()=>({go:!!go,auto:Y!==aim(),on:on&&on.st.id,dpr}),still(ms){for(const j of jobs)j(ms,.016)}};
const begin=()=>{fit(true);if("scrollRestoration" in history&&!location.hash&&!new URLSearchParams(location.search).get("work"))Y=scrollY;
const b=location.hash.length>1?first(location.hash.slice(1)):wall.now()?reel.beats[0]:null;if(b){scrollTo(0,b.y0);Y=scrollY}
/* the first visit opens with the mark. Its bars fly apart and become the grain */
if(root.classList.contains("opening")){const o=beat(ROOM.ink,L.open);o.s={all:[],beats:[o],k:1,kids:[],box:null,lab:["",""]};o.i=-1;const t=find(Y).a;go={a:o,b:t,t:-.55,d:1.35};const g=go;setTimeout(()=>root.classList.remove("opening"),1300)}
last=performance.now();requestAnimationFrame(loop)};
const f=document.fonts;f?Promise.race([Promise.all([f.load("400 40px Anton"),f.load("700 20px 'Inter Tight'"),f.ready]),new Promise(r=>setTimeout(r,1800))]).then(begin,begin):begin()};
try{start()}catch(e){console.error(e);calm()}
})();
