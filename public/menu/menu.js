// Based on assets/js/main.js from Wii.JS by andrewplus, GPL-3.0. Changed December 30, 2026:
// no jQuery, original sounds, a Start button that opens the site, a live Chicago clock.
const $ = id => document.getElementById(id);
const body = document.body, menu = document.querySelector('.main-menu'), splash = document.querySelector('.splash-screen');
const HOME = '/';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));

// Same day or night choice as the main site
let theme; try { theme = localStorage.getItem('theme'); } catch {}
document.documentElement.classList.toggle('night', theme ? theme === 'night' : matchMedia('(prefers-color-scheme: dark)').matches);

$('channels').insertAdjacentHTML('beforeend', '<div class="channel-icon blank"></div>'.repeat(11));

// The big name is sized exactly like the site's own landing screen, so the hand-off lines up
function fitName() {
  const n = $('bigname'); n.style.fontSize = '100px';
  n.style.fontSize = 100 * Math.min(innerWidth * .72 / n.offsetWidth, innerHeight * .5 / n.offsetHeight) + 'px';
}
document.fonts.ready.then(fitName); addEventListener('resize', fitName);

let busy = false;
async function openChannel() {
  if (busy) return; busy = true;
  const r = $('channel').getBoundingClientRect(), origin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
  menu.style.transformOrigin = origin; splash.style.transformOrigin = origin;
  sounds.zip(); body.classList.add('channel-splash');
  await wait(900); busy = false; $('start').focus();
}
async function closeChannel() {
  if (busy || !body.classList.contains('channel-splash')) return; busy = true;
  sounds.back(); body.classList.remove('channel-splash');
  await wait(900); busy = false; $('channel').focus();
}
async function start() {
  if (busy) return; busy = true;
  sounds.start(); music(false); body.classList.add('starting');
  await wait(500);
  location.href = HOME + '#arrive';
}
$('channel').addEventListener('click', openChannel); $('back').addEventListener('click', closeChannel); $('start').addEventListener('click', start);
addEventListener('keydown', e => { if (e.key === 'Escape') closeChannel(); });
// Coming here with the browser's back button can restore the page mid-transition
addEventListener('pageshow', e => { if (e.persisted) { body.className = ''; busy = false; } });

function tick() {
  const now = new Date(), zone = { timeZone: 'America/Chicago' };
  $('time').textContent = now.toLocaleTimeString('en-US', { ...zone, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).toLowerCase();
  $('date').textContent = now.toLocaleDateString('en-US', { ...zone, weekday: 'short', month: 'numeric', day: 'numeric' }).toLowerCase().replace(',', '');
}
tick(); setInterval(tick, 5000);

/* Original sounds, made in the browser */
let audio, soundOn = true, tune = 0;
function note(freq, when = 0, length = .16, loud = .07, type = 'triangle') {
  if (!audio || !soundOn) return;
  const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + when;
  o.type = type; o.frequency.value = freq; o.connect(g).connect(audio.destination);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + length);
  o.start(at); o.stop(at + length + .02);
}
const chime = list => list.forEach((f, i) => note(f, i * .075, .3));
const sounds = { hover: () => note(880, 0, .06, .03), zip: () => chime([392, 523, 659, 784]), back: () => chime([523, 392]), start: () => chime([523, 659, 784, 1047]) };
function music(on) {
  clearInterval(tune); tune = 0;
  if (!on || !soundOn || !audio) return;
  const line = [262, 330, 392, 494, 440, 392, 330, 0, 220, 262, 330, 440, 392, 330, 294, 0]; let i = 0;
  tune = setInterval(() => {
    if (document.hidden) return;
    const f = line[i % line.length]; if (f) note(f, 0, .55, .025, 'sine');
    if (i % 8 === 0) note(i % 16 ? 110 : 131, 0, 1.6, .035, 'sine');
    i++;
  }, 330);
}
// Browsers only allow sound after a click or key press
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => {
  audio ??= new AudioContext(); audio.resume(); if (!tune && !body.classList.contains('starting')) music(true);
}, true));
document.querySelectorAll('button, a').forEach(b => b.addEventListener('pointerenter', sounds.hover));
$('sound').addEventListener('click', () => { soundOn = !soundOn; $('sound').textContent = soundOn ? 'sound on' : 'sound off'; $('sound').setAttribute('aria-pressed', soundOn); music(soundOn); });
