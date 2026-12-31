"use strict";
// Sounds for the gamepad and its games, made in the browser. The channel menu, the site's gamepad and both games
// load this file, and one saved choice turns it off for all of them.
window.Sound = (function() {
  // The tune, in hertz. 0 is a rest.
  const LINE = [262, 330, 392, 494, 440, 392, 330, 0, 220, 262, 330, 440, 392, 330, 294, 0];
  // The same tune everywhere, at its own speed (milliseconds a note) and pitch
  const TUNES = { gamepad: [330, 1], dodger: [230, 1.125], tengen: [390, 0.84] };
  // Each sound is a few notes, one right after the other
  const EFFECTS = {
    open: [392, 523, 659], pick: [523, 659, 784], back: [523, 392], start: [392, 523, 784],
    pause: [440, 330], resume: [330, 440], level: [523, 659, 784, 1047], best: [659, 784, 988, 1319], save: [784, 988, 1175]
  };
  let audio;
  let timer;
  let wanted = null; // the tune that should be playing whenever sound is on

  function saved() {
    try { return localStorage.getItem("sound") != "off"; } catch { return true; }
  }

  // Browsers only allow sound after a tap, click or key press
  function wake() {
    if(!sound.on) {
      return;
    }
    audio = audio || new AudioContext();
    if(audio.state != "running") {
      audio.resume();
    }
  }
  for(let name of ["pointerdown", "touchend", "click", "keydown"]) {
    addEventListener(name, wake, true);
  }

  // One note. With an end, its pitch slides there.
  function note(freq, when, length, loud, type, end) {
    let o = audio.createOscillator();
    let g = audio.createGain();
    let at = audio.currentTime + when;
    o.type = type;
    o.frequency.setValueAtTime(freq, at);
    if(end) {
      o.frequency.exponentialRampToValueAtTime(end, at + length);
    }
    o.connect(g).connect(audio.destination);
    // Fading in and out quickly avoids the click that a sound makes when it starts or stops at full volume
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(loud, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    o.start(at);
    o.stop(at + length + 0.02);
  }

  function restart() {
    clearInterval(timer);
    if(!sound.on || !wanted) {
      return;
    }
    let [speed, pitch] = TUNES[wanted];
    let i = 0;
    timer = setInterval(function() {
      if(document.hidden || !audio || audio.state != "running") {
        return;
      }
      let freq = LINE[i % LINE.length];
      if(freq) {
        note(freq * pitch, 0, 0.55, 0.025, "sine");
      }
      // A low note under every eighth one, going back and forth between two
      if(i % 8 == 0) {
        note((i % 16 ? 110 : 131) * pitch, 0, 1.6, 0.035, "sine");
      }
      i++;
    }, speed);
  }

  function changed() {
    wake();
    restart();
    sound.changed(sound.on);
  }
  // The gamepad and the game inside it are separate pages. This keeps them agreeing.
  addEventListener("storage", function(event) {
    if(event.key == "sound") {
      sound.on = saved();
      changed();
    }
  });

  const sound = {
    on: saved(),
    changed: function() {}, // replaced by whatever shows the sound button
    set(on) {
      sound.on = on;
      try { localStorage.setItem("sound", on ? "on" : "off"); } catch {}
      changed();
    },
    // Starts a tune, or stops it with null
    tune(name) {
      if(name != wanted) {
        wanted = name;
        restart();
      }
    },
    play(name) {
      if(!sound.on) {
        return;
      }
      wake();
      if(name == "hit") {
        note(240, 0, 0.3, 0.09, "triangle", 70);
        return;
      }
      EFFECTS[name].forEach((freq, i) => note(freq, i * 0.075, 0.3, 0.06, "triangle"));
    }
  };
  return sound;
})();
