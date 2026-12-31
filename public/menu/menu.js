// Based on assets/js/main.js from Wii.JS by andrewplus, GPL-3.0. Changed December 31, 2026:
// no jQuery, original sounds, a Start button that opens the site, a live clock.
const $ = id => document.getElementById(id);
const body = document.body, menu = document.querySelector('.main-menu'), splash = document.querySelector('.splash-screen');
const HOME = '/home';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));

// Same day or night choice as the main site
let theme; try { theme = localStorage.getItem('theme'); } catch {}
document.documentElement.classList.toggle('night', theme ? theme === 'night' : matchMedia('(prefers-color-scheme: dark)').matches);

$('channels').insertAdjacentHTML('beforeend', '<div class="channel-icon blank"></div>'.repeat(9));

// The big name is sized exactly like the site's own landing screen, so the hand-off lines up
function fitName() {
  const n = $('bigname'); n.style.fontSize = '100px';
  n.style.fontSize = 100 * Math.min(innerWidth * .72 / n.offsetWidth, innerHeight * .5 / n.offsetHeight) + 'px';
}
document.fonts.ready.then(fitName); addEventListener('resize', fitName);

let busy = false, opened = $('channel'), kind = '';
async function openChannel(icon) {
  if (busy) return; busy = true;
  opened = icon; kind = icon.dataset.kind || '';
  splash.className = `splash-screen art ${kind}`; $('bigname').textContent = icon.querySelector('.name').textContent; fitName();
  const r = icon.getBoundingClientRect(), origin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
  menu.style.transformOrigin = origin; splash.style.transformOrigin = origin;
  sounds.zip(); body.classList.add('channel-splash');
  await wait(900); busy = false; $('start').focus();
}
async function closeChannel() {
  if (busy || !body.classList.contains('channel-splash')) return; busy = true;
  sounds.back(); body.classList.remove('channel-splash');
  await wait(900); busy = false; opened.focus();
}
// The site's own channel leaves for the site, which picks up the animation from #arrive (src/lib/arrive.ts).
// The gamepad stays here and opens on top.
async function start() {
  if (busy) return; busy = true;
  sounds.start(); music(false); body.classList.add('starting');
  await wait(500);
  if (!kind) return void (location.href = HOME + '#arrive');
  $('play').hidden = false; body.classList.add('playing'); Sound.tune('gamepad'); busy = false; pick().focus();
}

// The gamepad: its screen grows until it fills the window, then the game starts
let picked = '';
const pick = () => $('console').querySelector(`[data-game="${picked || 'dodger'}"]`);
async function playGame(name) {
  if (busy) return; busy = true; picked = name;
  const con = $('console'), s = con.querySelector('.screen').getBoundingClientRect();
  // 5% bigger than needed, so the screen's rounded corners end up outside the window
  const zoom = Math.max(innerWidth / s.width, innerHeight / s.height) * 1.05;
  con.style.transform = `translate(${innerWidth / 2 - s.left - s.width / 2}px, ${innerHeight / 2 - s.top - s.height / 2}px) scale(${zoom})`;
  $('shelf').classList.add('zoomed'); Sound.play('pick'); Sound.tune(null); // the game has its own
  await wait(550);
  const frame = document.createElement('iframe');
  frame.title = name; frame.src = `/games/${name}/index.html`;
  // Keys pressed inside the game don't reach this page, so listen for Escape in there too
  frame.onload = () => { frame.contentWindow.focus(); frame.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape') quit(); }); };
  $('play').append(frame); $('quit').textContent = 'back to the gamepad'; busy = false;
}
// One step at a time: a game goes back to the gamepad, and the gamepad goes back to the menu
async function quit() {
  if ($('play').hidden || busy) return;
  const frame = $('play').querySelector('iframe');
  if (frame) {
    busy = true; putBack(); Sound.play('back'); Sound.tune('gamepad');
    await wait(550); busy = false; pick().focus();
    return;
  }
  Sound.tune(null); openHome();
}
function putBack() {
  $('play').querySelector('iframe')?.remove();
  $('console').style.transform = ''; $('shelf').classList.remove('zoomed'); $('quit').textContent = 'back to the menu';
}

// The home menu, on the way from a channel back to the main menu.
// The site opens it with /menu/#home, so closing it there goes back to the site.
const home = $('homemenu');
const fromSite = () => location.hash === '#home';
function openHome() {
  if (home.open) return;
  home.classList.remove('leaving'); home.showModal(); $('homego').focus(); sounds.zip();
}
async function leaveHome() {
  home.classList.add('leaving'); await wait(300);
  home.close(); home.classList.remove('leaving');
}
async function closeHome() {
  if (busy) return; busy = true;
  sounds.back();
  if (fromSite()) {
    home.classList.add('leaving'); await wait(300); busy = false;
    const cameFromSite = document.referrer.startsWith(location.origin) && history.length > 1;
    return void (cameFromSite ? history.back() : location.href = HOME);
  }
  await leaveHome(); Sound.tune('gamepad'); busy = false; pick().focus();
}
async function toMainMenu() {
  if (busy) return; busy = true;
  sounds.start(); $('play').hidden = true; putBack(); body.className = '';
  document.documentElement.classList.remove('at-home');
  if (fromSite()) history.replaceState(null, '', location.pathname);
  await leaveHome(); music(true); busy = false; opened.focus();
}
$('homeclose').addEventListener('click', closeHome); $('homego').addEventListener('click', toMainMenu);
home.addEventListener('cancel', e => { e.preventDefault(); closeHome(); });
$('console').querySelectorAll('[data-game]').forEach(b => b.addEventListener('click', () => playGame(b.dataset.game)));
splash.addEventListener('click', () => { if (kind) start(); });
$('quit').addEventListener('click', quit);
document.querySelectorAll('.occupied').forEach(icon => icon.addEventListener('click', () => openChannel(icon))); $('back').addEventListener('click', closeChannel); $('start').addEventListener('click', start);
addEventListener('keydown', e => { if (e.key !== 'Escape' || home.open) return; e.preventDefault(); $('play').hidden ? closeChannel() : quit(); });
// Coming here with the browser's back button can restore the page mid-transition
addEventListener('pageshow', e => { if (e.persisted) { body.className = ''; busy = false; $('play').hidden = true; Sound.tune(null); putBack(); home.close(); if (fromSite()) openHome(); } });

// The visitor's own time and date
function tick() {
  const now = new Date();
  $('time').textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  $('date').textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }).toLowerCase().replace(',', '');
}
tick(); setInterval(tick, 5000);

/* Original sounds and music for the menu, made in the browser */
let audio, out, tune = 0;
// A soft bell: a pure tone with a quieter, shorter overtone
function bell(freq, at, length = 1.2, loud = .05) {
  [[1, 1, 1], [2, .35, .6], [4, .12, .25]].forEach(([times, share, last]) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq * times; o.connect(g).connect(out);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud * share, at + .008); g.gain.exponentialRampToValueAtTime(.0001, at + length * last);
    o.start(at); o.stop(at + length * last + .02);
  });
}
// A slow, breathy chord underneath
function pad(freqs, at, length) {
  freqs.forEach(freq => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'triangle'; o.frequency.value = freq; o.connect(g).connect(out);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.012, at + length * .4); g.gain.linearRampToValueAtTime(0, at + length);
    o.start(at); o.stop(at + length + .02);
  });
}
// A pitch that slides, for zooming in and out
function slide(from, to, length, loud = .05) {
  const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime;
  o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + length); o.connect(g).connect(out);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + length * .3); g.gain.exponentialRampToValueAtTime(.0001, at + length);
  o.start(at); o.stop(at + length + .02);
}
const ready = f => () => { if (audio && Sound.on) f(audio.currentTime); };
const sounds = {
  hover: ready(at => bell(1175, at, .12, .025)),
  zip: ready(at => { slide(220, 880, .5); bell(784, at + .1, .5); bell(1175, at + .28, .9); }),
  back: ready(at => { slide(700, 200, .3); bell(587, at, .4); }),
  start: ready(at => [587, 740, 880, 1175].forEach((f, i) => bell(f, at + i * .07, 1))),
};
// Four calm bars in D, with rests so it can loop without getting tiring. 0 is a rest.
const BARS = [
  { chord: [147, 220, 277, 330], line: [740, 0, 0, 880, 0, 0, 659, 0] },
  { chord: [123, 185, 220, 294], line: [0, 587, 0, 0, 740, 0, 0, 0] },
  { chord: [98, 196, 247, 370], line: [494, 0, 587, 0, 0, 740, 0, 659] },
  { chord: [110, 196, 277, 330], line: [0, 0, 554, 0, 0, 0, 0, 0] },
];
const STEP = .36;
function music(on) {
  clearInterval(tune); tune = 0;
  if (!on || !Sound.on || !audio) return;
  let i = 0;
  tune = setInterval(() => {
    if (document.hidden || audio.state !== 'running') return;
    const bar = BARS[Math.floor(i / 8) % 4], step = i % 8, at = audio.currentTime + .03;
    if (step === 0) pad(bar.chord, at, STEP * 8.6);
    if (bar.line[step]) bell(bar.line[step], at, 1.6, .04);
    if (step % 4 === 2) bell(bar.chord[2] * 2, at, .5, .012);
    i++;
  }, STEP * 1000);
}
// Browsers only allow sound after a click or key press
['pointerdown', 'click', 'keydown'].forEach(ev => addEventListener(ev, () => {
  if (!audio) { audio = new AudioContext(); out = audio.destination; }
  audio.resume(); if (!tune && !home.open && !body.classList.contains('starting')) music(true);
}, true));
document.querySelectorAll('button, a').forEach(b => b.addEventListener('pointerenter', sounds.hover));
// Two buttons, one choice: the menu's own, and the one on the gamepad, which also reaches the game inside it (games/sound.js)
function showSound() {
  for (const b of [$('sound'), $('hush')]) { b.textContent = Sound.on ? 'sound on' : 'sound off'; b.setAttribute('aria-pressed', Sound.on); }
}
Sound.changed = showSound; showSound();
$('sound').addEventListener('click', () => { Sound.set(!Sound.on); music(Sound.on); });
$('hush').addEventListener('click', () => { Sound.set(!Sound.on); $('play').querySelector('iframe')?.contentWindow.focus(); });

// Last, because it needs everything above
if (fromSite()) openHome();
