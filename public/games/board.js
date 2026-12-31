"use strict";
// The leaderboard, shared by everyone who plays. The site keeps one for each game in its database.
// dodger: one game is one score. tengen: the site counts every level you complete, even across visits.
const Board = {
  game: document.currentScript.dataset.game,
  size: 5,
  list: [],
  run: Promise.resolve(null),
  open: false,
  async send(method, body) {
    let answer = await fetch("/api/scores?game=" + this.game, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body || {})
    });
    return answer.json();
  },
  async refresh() {
    try { this.list = await (await fetch("/api/scores?game=" + this.game)).json(); } catch {}
  },
  // Tells the site a game has started, so it can check the score against the time played
  begin() {
    this.run = this.send("PUT").then(r => r.run).catch(() => null);
  },
  best() {
    return this.list.length ? this.list[0].score : 0;
  },
  qualifies(score) {
    return score > 0 && (this.list.length < this.size || score > this.list[this.list.length - 1].score);
  },
  // Asks for initials, then calls done once they're saved or given up on
  ask(score, done) {
    let failed = false;
    let saving = false;
    this.open = true;
    form.hidden = false;
    label.textContent = "you made the board. your initials:";
    try { input.value = localStorage.getItem("initials") || ""; } catch {}
    input.focus();
    input.select();
    form.onsubmit = async event => {
      event.preventDefault();
      if(saving) {
        return;
      }
      saving = true;
      let result = "bad";
      try {
        let answer = await this.send("POST", { run: await this.run, name: input.value, score: score });
        this.list = answer.top;
        result = answer.result;
      } catch {}
      if(result == "rude") {
        // Those initials don't exist here, and now neither does this page
        window.top.location.assign("/nice-try");
        return;
      }
      saving = false;
      if(result == "name") {
        label.textContent = "try other initials, letters and numbers only:";
        input.select();
        return;
      }
      if(result == "bad" && !failed) {
        // One more try, then move on without saving
        failed = true;
        label.textContent = "that didn't save. try once more:";
        return;
      }
      if(result == "ok") {
        Sound.play("save");
        try { localStorage.setItem("initials", input.value.trim().toLowerCase()); } catch {}
      }
      form.hidden = true;
      this.open = false;
      input.blur();
      done();
    };
  }
};

document.body.insertAdjacentHTML("beforeend", `
  <form id="entry" hidden>
    <label for="initials"></label>
    <input id="initials" maxlength="3" autocomplete="off" autocapitalize="off" spellcheck="false" required>
    <button>save</button>
  </form>`);
const form = document.getElementById("entry");
const label = form.querySelector("label");
const input = form.querySelector("input");

// M turns the sound off and on, unless it's one of your initials
addEventListener("keydown", function(event) {
  if(event.key.toLowerCase() == "m" && !event.repeat && !event.ctrlKey && !event.metaKey && !Board.open) {
    Sound.set(!Sound.on);
  }
});
