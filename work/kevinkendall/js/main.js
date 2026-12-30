const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];

// ---- the shop is a page of its own (#shop), shown in this same document so that the song does not stop on the way
let view = 'home';
const root = document.documentElement, viewOf = h => h === '#links' ? view : /^#shop/.test(h) ? 'shop' : 'home', left = { home: 0, shop: 0 };
view = viewOf(location.hash); let byLink = false, last = scrollY;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('scroll', () => { last = scrollY; }, { passive: true });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; byLink = true; left[view] = last; if (a.hash === location.hash) go(); });
function go() {
  const next = viewOf(location.hash), turned = next !== view, spot = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  root.dataset.view = view = next; document.title = next === 'shop' ? 'Shop, Kevin Kendall' : 'Kevin Kendall, Loose Ends';
  if (turned && !byLink) scrollTo(0, left[next]);                                   // Back and Forward return to the same place
  else if (spot) spot.scrollIntoView(); else if (turned) scrollTo(0, 0);
  if (turned && byLink) (next === 'shop' ? $('#shop h1') : $('#cover a')).focus({ preventScroll: true });
  byLink = false;
}
addEventListener('hashchange', go); if (location.hash) go();

// ---- the dark water loads when it is near, and rests when it is out of sight
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, sea = $('video');
new IntersectionObserver(([e]) => { if (e.isIntersecting && !calm) { if (!sea.src) sea.src = sea.dataset.src; sea.play().catch(() => { }); } else if (sea.src) sea.pause(); }, { rootMargin: '40% 0px' }).observe(sea);

// ---- the player: one song of his, from 0:46 to its end, and then ocean waves until the listener stops them.
// The song's file starts at 0:46, so the clock adds FROM. One <audio> plays both, because phones let only an element that was already playing go on by itself.
const FROM = 46, SONG = 's/deep-and-endless.mp3', WAVES = 's/waves.mp3', TITLE = 'Deep and Endless Streams of Beauty', SURF = 'Ocean waves';
const song = $('#song'), bar = $('#bar'), seek = $('#seek'), clock = $('#t'), buttons = $$('.play');
let waves = false, want = 0, near;
song.volume = .85;
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function draw() {
  const s = waves ? 88 : Math.min(88, FROM + (want || song.currentTime)); clock.textContent = mmss(s); seek.value = s; seek.setAttribute('aria-valuetext', waves ? SURF : mmss(s)); seek.style.setProperty('--p', `${(s - FROM) / 42 * 100}%`);
  if (!waves && !near && song.currentTime > 15) { near = new Audio(); near.preload = 'auto'; near.src = WAVES; }
}
function state() {
  const on = !song.paused && !song.ended;
  buttons.forEach(b => { b.classList.toggle('on', on); $('.lb', b).textContent = on ? 'Pause' : b.id ? 'Listen to Loose Ends' : 'Play'; });
  if (on) { bar.hidden = false; document.body.classList.add('bar'); disarm(); }
}
function tell() { if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata(waves ? { title: SURF } : { title: TITLE, artist: 'Kevin Kendall', album: 'Loose Ends' }); }
function load(w, at = 0) { waves = w; want = at; song.loop = w; song.src = w ? WAVES : SONG; document.body.classList.toggle('waves', w); $('#bar .ti').textContent = w ? SURF : TITLE; tell(); draw(); }
const start = () => song.play().catch(e => { if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') $('#play .lb').textContent = 'The song could not load. Try again'; });
buttons.forEach(b => b.addEventListener('click', async () => { if (!song.paused) return song.pause(); await start(); if (b.id && !bar.hidden) $('#bar .play').focus({ preventScroll: true }); }));
['play', 'pause'].forEach(k => song.addEventListener(k, state)); song.addEventListener('timeupdate', draw);
song.addEventListener('loadedmetadata', () => { if (want) { song.currentTime = want; want = 0; } });
song.addEventListener('ended', () => { if (waves) return; load(true); song.play().catch(() => { load(false); state(); }); });
$('#again').addEventListener('click', () => { load(false); start(); $('#bar .play').focus({ preventScroll: true }); });
seek.addEventListener('input', () => { const at = Math.max(.01, Math.min(seek.value - FROM, 41.9)); if (waves) { load(false, at); start(); } else if (song.readyState) song.currentTime = at; else want = at; draw(); });
tell();

// ---- with data-auto on <html>, the song starts by itself as the page opens. Browsers refuse sound on a first visit until the visitor has clicked, tapped or typed
// (moving the mouse and scrolling do not count), so the song asks again at each of those, and when the tab comes to the front.
// With data-hold too, a refused page rests on the cover, which asks for that one click, and scrolling starts after it.
const wake = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'], held = $('#play .lb'), rest = root.classList;
const first = e => { if (e.type === 'keydown' && /^(Tab|Escape|Shift|Control|Alt|Meta)$/.test(e.key)) return e.key === 'Tab' && free(); if (e.target.closest?.('.play,#bar,a[href^="http"]')) return e.type === 'click' && free(); start(); if (e.type === 'click' || e.type === 'keydown') free(); };
const front = () => { if (document.visibilityState === 'visible') start(); };
function free() { if (!rest.contains('hold')) return; rest.remove('hold'); if (song.paused) held.textContent = 'Listen to Loose Ends'; }
function disarm() { free(); wake.forEach(k => removeEventListener(k, first, true)); document.removeEventListener('visibilitychange', front); }
if ('auto' in root.dataset) {
  wake.forEach(k => addEventListener(k, first, true)); document.addEventListener('visibilitychange', front);
  song.play().catch(e => { if (e.name === 'NotAllowedError' && 'hold' in root.dataset && view === 'home' && !scrollY) { rest.add('hold'); held.textContent = matchMedia('(hover:none)').matches ? 'Tap anywhere to begin' : 'Click anywhere to begin'; } });
}
