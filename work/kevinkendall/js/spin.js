/* The merch turns. Each .spin holds a still picture; where WebGL works, a 3D body wearing Kevin's own front and back pictures takes its place.
   It makes one slow turn when it comes into view, then waits for a hand: drag, or the arrow keys. */
(() => {
const VS = `#version 300 es
in vec3 p; in vec3 n; in vec4 o; uniform mat3 R; uniform vec4 V; out vec3 q, m, w; out vec4 a;
void main(){ vec3 r = R * p; q = p; m = n; w = R * n; a = o; float z = V.z - r.z; gl_Position = vec4(r.x * V.x, r.y * V.y, (z - V.w) * z / 16., z); }`;
const FS = `#version 300 es
precision highp float; in vec3 q, m, w; in vec4 a; uniform sampler2D F, B; uniform vec4 U; uniform vec2 S; uniform vec3 Q; out vec4 c;
float h(vec2 x){ return fract(sin(dot(x, vec2(127.1, 311.7))) * 43758.5453); }
float g(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main(){
  bool out_ = gl_FrontFacing; vec3 n = normalize(m), e = normalize(w) * (out_ ? 1. : -1.);
  vec2 uv = vec2(q.x / U.x + U.y, .5 - q.y);
  float o = 1. - step(.25, a.z), f = smoothstep(S.x, S.y, n.z) * o, b = smoothstep(S.x, S.y, -n.z) * o, s = 1. - f - b;
  vec3 plain = Q * (.985 + .03 * g(vec2(q.z * 300., q.y * 110.)));
  vec3 t = texture(F, uv).rgb * f + texture(B, uv).rgb * b + plain * s;
  float ao = out_ ? mix(1., a.x, .55) : mix(.52 + a.y * .45, .84, smoothstep(.3, .43, q.y));
  if (!out_) t = (n.z < 0. && q.y > U.z) ? texture(F, uv).rgb * .97 : plain * vec3(.93, .9, .86);
  if (!out_ && n.z < 0. && q.y > U.z) ao = max(ao, .86);
  float k = max(dot(e, normalize(vec3(-.5, .55, .75))), 0.), l = .6 + .13 * e.y + .12 * e.z + .34 * k;
  l /= .93; float rim = pow(1. - max(e.z, 0.), 3.) * .1;
  if (a.z > .75) { float r = pow(max(dot(e, normalize(vec3(-.3, .5, .85))), 0.), 14.); c = vec4(vec3(.50, .48, .44) * (.45 + .5 * l * ao) + r * .45 + .22 * smoothstep(.2, .9, e.y), 1.); return; }
  t *= a.w; l = l * ao + rim; c = vec4(pow(t, vec3(1.04)) * mix(vec3(1.02, .985, .95), vec3(1), smoothstep(.55, .95, l)) * l, 1.);
}`;
const all = {}, still = matchMedia('(prefers-reduced-motion:reduce)');
const bytes = s => Uint8Array.from(atob(s), x => x.charCodeAt(0)).buffer;
const load = (el, k) => all[k] ??= new Promise((ok, no) => { (window.SPIN ??= {})[k] = ok; const s = document.createElement('script'); s.src = `m/${k}.js`; s.onerror = no; document.head.append(s); });
const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

async function make(el) {
  const k = el.dataset.m, cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return;
  const M = await load(el, k), [f, b] = await Promise.all([pic(M.f), pic(M.b)]);
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
  const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS));
  ['p', 'n', 'o'].forEach((a, i) => gl.bindAttribLocation(P, i, a)); gl.linkProgram(P); gl.useProgram(P);
  const D = bytes(M.data), n = M.nv, buf = (d, i, c, t) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, t, true, 0, 0); };
  const ps = new Int16Array(D, 0, n * 3), ao = new Uint8Array(n * 4), A = new Uint8Array(D, n * 9, n * 4); for (let i = 0; i < n * 4; i++) ao[(i % n) * 4 + (i / n | 0)] = A[i];
  const fl = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) fl[i] = ps[i] / 20000;
  buf(fl, 0, 3, gl.FLOAT); buf(new Int8Array(D, n * 6, n * 3), 1, 3, gl.BYTE); buf(ao, 2, 4, gl.UNSIGNED_BYTE);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(D.slice(n * 13)), gl.STATIC_DRAW);
  const an = gl.getExtension('EXT_texture_filter_anisotropic');
  [f, b].forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); });
  const u = x => gl.getUniformLocation(P, x); gl.uniform1i(u('F'), 0); gl.uniform1i(u('B'), 1); gl.enable(gl.DEPTH_TEST);
  gl.uniform4f(u('U'), M.ar, M.cx, M.neck, 0); gl.uniform2fv(u('S'), M.soft); gl.uniform3fv(u('Q'), M.plain);
  const tilt = .05; let yaw = 0;
  const draw = () => {
    const d = Math.min(devicePixelRatio || 1, 2), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d); if (!W) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const c = Math.cos(yaw), s = Math.sin(yaw), x = tilt, cx = Math.cos(x), sx = Math.sin(x), Z = M.z, m = .93 * Math.min(1, W / H / M.wide);   // seen from a little above
    gl.uniformMatrix3fv(u('R'), false, [c, sx * -s * -1 * -1, -s * cx, 0, cx, sx, s, -sx * c, c * cx].map((v, i) => i === 1 ? sx * s : v));
    gl.uniform4f(u('V'), 2 * m * Z * H / W, 2 * m * Z, Z, 1);
    gl.drawElements(gl.TRIANGLES, M.nt * 3, gl.UNSIGNED_SHORT, 0);
  };
  // what moves it: one slow turn, a hand, a tap that shows the other side, or the arrow keys
  let raf = 0, job = null, speed = 0, held = null, before = 0; const TAU = Math.PI * 2, name = el.dataset.name;
  const say = () => { const g = ((yaw * 180 / Math.PI) % 360 + 360) % 360; cv.setAttribute('aria-valuenow', Math.round(g)); cv.setAttribute('aria-valuetext', g < 45 || g > 315 ? 'front' : g > 135 && g < 225 ? 'back' : 'side'); };
  const tick = now => {
    const dt = Math.min(now - before, 50); before = now; raf = 0;
    if (job) { const k = Math.min((job.at += dt) / job.ms, 1), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; yaw = job.from + (job.to - job.from) * e; if (k === 1) job = null; }
    else if (!held && speed) { yaw += speed * dt; speed *= .996 ** dt; if (Math.abs(speed) < .00005) speed = 0; }
    draw(); if (job || speed && !held) go(); else say();
  };
  const go = () => { if (!raf) { if (!job && !speed) before = performance.now(); raf = requestAnimationFrame(tick); } };
  const to = (a, ms) => { speed = 0; job = { from: yaw, to: a, ms: still.matches ? 1 : ms, at: 0 }; before = performance.now(); go(); };
  const used = () => { job = null; el.classList.add('used'); };
  cv.tabIndex = 0; for (const [a, v] of [['role', 'slider'], ['aria-label', `Turn the ${name}`], ['aria-valuemin', 0], ['aria-valuemax', 360]]) cv.setAttribute(a, v); say();
  cv.addEventListener('pointerdown', e => { if (e.button) return; used(); speed = 0; held = { x: e.clientX, x0: e.clientX, t: e.timeStamp, v: 0 }; cv.setPointerCapture(e.pointerId); cv.classList.add('held'); });
  cv.addEventListener('pointermove', e => { if (!held) return; const d = (e.clientX - held.x) / Math.max(cv.clientWidth, 320) * TAU * .8, dt = Math.max(e.timeStamp - held.t, 1); held.v = held.v * .6 + d / dt * .4; held.x = e.clientX; held.t = e.timeStamp; yaw += d; before = performance.now(); go(); });
  const drop = e => { if (!held) return; const h = held; held = null; cv.classList.remove('held');
    if (e.type === 'pointerup' && Math.abs(h.x - h.x0) < 5) to((Math.round(yaw / Math.PI) + 1) * Math.PI, 1500);
    else if (!still.matches && e.timeStamp - h.t < 80) { speed = Math.max(-.006, Math.min(.006, h.v)); before = performance.now(); go(); } else say(); };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
  cv.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); used(); to(yaw + s * Math.PI / 6, 260); });
  el.append(cv); draw(); say(); el.classList.add('live');
  new ResizeObserver(draw).observe(cv);
  if (!still.matches) { const o = new IntersectionObserver(x => { if (!x.some(e => e.isIntersecting)) return; o.disconnect(); setTimeout(() => { if (!el.classList.contains('used')) to(yaw + TAU, 8000); }, 500); }, { threshold: .6 }); o.observe(cv); }
  el.spin = { set: a => { job = null; speed = 0; yaw = a; draw(); }, get yaw() { return yaw; } };
}
const ready = new IntersectionObserver(l => l.forEach(x => { if (!x.isIntersecting) return; ready.unobserve(x.target); make(x.target).catch(() => {}).finally(() => x.target.classList.contains('live') || x.target.classList.add('flat')); }), { rootMargin: '1200px 0px' });
document.querySelectorAll('.spin').forEach(e => ready.observe(e)); window.makeSpin = make;
})();
