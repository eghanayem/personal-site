"use strict";
// The leaderboard, shared by everyone who plays. The site keeps it in its database.
const Board = {
  size: 5,
  list: [],
  run: null,
  async refresh() {
    try { this.list = await (await fetch("/api/scores")).json(); } catch {}
  },
  // Tells the site a game has started, so it can check the score against the time played
  begin() {
    this.run = fetch("/api/scores", { method: "PUT" })
      .then(r => r.json()).then(r => r.run).catch(() => null);
  },
  best() {
    return this.list.length ? this.list[0].score : 0;
  },
  qualifies(score) {
    return score > 0 && (this.list.length < this.size || score > this.list[this.list.length - 1].score);
  },
  // Returns "ok", "name" if the initials can't be used, or "bad"
  async add(name, score) {
    try {
      let answer = await (await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ run: await this.run, name: name, score: score })
      })).json();
      this.list = answer.top;
      return answer.result;
    } catch {
      return "bad";
    }
  }
};
