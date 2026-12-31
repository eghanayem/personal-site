class Level {
  constructor(player) {
    this.barriers = [];
    this.enemies = [];
    this.player = player;
    [this.startingX, this.startingY] = place(this.player.size, across() / 2);
    this.path = [];
    this.goal = null;
  }

  addGoal(x, y, size, color) {
    this.goal = new Goal(x, y, size, color);
  }

  // A secret way through: from the start to the goal with a few random turns.
  // Walls are only added where they leave it open, so every level can be finished.
  makePath() {
    let turns = floor(random(2, 5));
    let corners = [[this.startingX, this.startingY]];
    for(let i = 1; i <= turns; i++) {
      corners.push(place(100 + (this.goalAlong - 100) * i / (turns + 1), random(40, across() - 40)));
    }
    corners.push([this.goal.x, this.goal.y]);
    this.path = [];
    for(let i = 1; i < corners.length; i++) {
      let [ax, ay] = corners[i - 1];
      let [bx, by] = corners[i];
      let steps = ceil(dist(ax, ay, bx, by) / 6);
      for(let j = 0; j <= steps; j++) {
        this.path.push([lerp(ax, bx, j / steps), lerp(ay, by, j / steps)]);
      }
    }
  }

  // Adds a wall unless it would block the path, crowd the goal or cover the starting strip
  addBarrier(barrier) {
    let room = this.player.size / 2 + 8;
    if(barrier.points.some(([x, y]) => (world.tall ? world.h - y : x) < SAFE + 10)
      || barrier.distanceTo(this.goal.x, this.goal.y) < this.goal.size
      || this.path.some(([x, y]) => barrier.distanceTo(x, y) < room)) {
      return false;
    }
    this.barriers.push(barrier);
    return true;
  }

  addEnemy(x, y, size, color, speed, movePattern) {
    // Adds an Enemy to the Level
    this.enemies.push(new Enemy(x, y, size, color, speed, movePattern));
  }

  // Plays the level ahead of time, to be sure the enemies can be beaten and not just the walls.
  // Every 2 frames is a turn, long enough to move one point along the secret path, and each turn keeps every point
  // a player could be standing on: ahead, back or waiting, minus the ones an enemy touches.
  // A hit puts the enemies back where they began too, so every new try is the one that was checked here.
  // Returns the way through, as the point to be at on each turn.
  // If there isn't one it returns null, and this.blocker is the enemy that got in the way the most.
  wayThrough() {
    let points = this.path.length;
    let longest = points + 225; // enough turns to walk the whole path, plus 7.5 seconds of waiting and backing up
    let shadows = this.enemies.map(enemy => this.shadow(enemy, longest));
    let hits = shadows.map(() => 0);
    let turns = [new Uint8Array(points)];
    turns[0][0] = 1;
    for(let turn = 1; turn < longest; turn++) {
      let last = turns[turn - 1];
      let next = new Uint8Array(points);
      for(let i = 0; i < points; i++) {
        if(last[i] || last[i - 1] || last[i + 1]) {
          let hit = shadows.findIndex(shadow => shadow[turn * points + i]);
          if(hit == -1) {
            next[i] = 1;
          }
          else {
            hits[hit]++;
          }
        }
      }
      turns.push(next);
      if(next[points - 1]) {
        return this.trace(turns);
      }
    }
    this.blocker = this.enemies[hits.indexOf(max(...hits))];
    return null;
  }

  // Every point on the path that an enemy will touch, turn by turn. It's kept until the enemy changes size,
  // so trying a new size for one enemy doesn't mean working out all the others again.
  shadow(enemy, longest) {
    if(enemy.shadowSize == enemy.size) {
      return enemy.shadow;
    }
    const ROOM = 10; // how much closer than touching still counts as a hit, so it never takes a perfect dodge
    // Squared distances and plain lists of numbers, because this runs a million times or so
    let touching = ((this.player.size + enemy.size) / 2 + ROOM) ** 2;
    let points = this.path.length;
    let xs = Float64Array.from(this.path, point => point[0]);
    let ys = Float64Array.from(this.path, point => point[1]);
    let shadow = new Uint8Array(longest * points);
    let ghost = Object.assign(Object.create(Enemy.prototype), enemy);
    for(let frame = 2; frame < longest * 2; frame++) {
      ghost.moveEnemy();
      let { x, y } = ghost;
      let row = floor(frame / 2) * points;
      for(let i = 0; i < points; i++) {
        let dx = xs[i] - x;
        let dy = ys[i] - y;
        if(dx * dx + dy * dy <= touching) {
          shadow[row + i] = 1;
        }
      }
    }
    enemy.shadowSize = enemy.size;
    enemy.shadow = shadow;
    return shadow;
  }

  // Walks back from the goal through the points that led to it
  trace(turns) {
    let at = this.path.length - 1;
    let way = [at];
    for(let turn = turns.length - 2; turn >= 0; turn--) {
      at = [at - 1, at, at + 1].find(i => turns[turn][i]);
      way.unshift(at);
    }
    return way;
  }

  // Back to how the level began, which is known to be winnable
  startOver() {
    this.player.x = this.startingX;
    this.player.y = this.startingY;
    for(let enemy of this.enemies) {
      enemy.startOver();
    }
  }

  enemyCollision() {
    // If the Player is touching any Enemy, everyone goes back to where they started.
    for(let i = 0; i < this.enemies.length; i++) {
      let distance = dist(this.player.x, this.player.y, this.enemies[i].x, this.enemies[i].y);
      // Touching means the distance is no more than both radii added together
      if(distance <= this.player.size / 2 + this.enemies[i].size / 2) {
        this.startOver();
        return true;
      }
    }
    return false;
  }

  reachGoal() {
    let distance = dist(this.player.x, this.player.y, this.goal.x, this.goal.y);
    return distance <= this.player.size / 2 + this.goal.size / 2;
  }

  movePlayer() {
    let dx = 0;
    let dy = 0;
    if(keyIsDown(65) || keyIsDown(LEFT_ARROW)) dx -= 1;
    if(keyIsDown(68) || keyIsDown(RIGHT_ARROW)) dx += 1;
    if(keyIsDown(87) || keyIsDown(UP_ARROW)) dy -= 1;
    if(keyIsDown(83) || keyIsDown(DOWN_ARROW)) dy += 1;
    // On a phone, hold a finger down and the player heads toward it.
    // Touches are in screen pixels, so they're turned into places in the level first.
    if(touches.length > 0) {
      let toX = (touches[0].x - worldLeft()) / worldScale() - this.player.x;
      let toY = (touches[0].y - worldTop()) / worldScale() - this.player.y;
      if(abs(toX) > this.player.speed) dx = Math.sign(toX);
      if(abs(toY) > this.player.speed) dy = Math.sign(toY);
    }
    // Moving one direction at a time lets the player slide along walls
    let newX = this.player.x + dx * this.player.speed;
    if(this.canMove(newX, this.player.y, this.player.size / 2)) {
      this.player.x = newX;
    }
    let newY = this.player.y + dy * this.player.speed;
    if(this.canMove(this.player.x, newY, this.player.size / 2)) {
      this.player.y = newY;
    }
  }

  canMove(x, y, radius) {
    // Determines if the player is attempting to go off the screen
    if(x - radius < 0 || x + radius > world.w || y - radius < 0 || y + radius > world.h) {
      return false;
    }
    // Determine if the player is attempting to go through a barrier
    for(let i = 0; i < this.barriers.length; i++) {
      if(this.barriers[i].distanceTo(x, y) <= radius) {
        return false;
      }
    }
    return true;
  }

  show() {
    for(let i = 0; i < this.barriers.length; i++) {
      this.barriers[i].show();
    }
    this.goal.show();
  }

  // Runs one frame. Returns true if the player got hit.
  update() {
    this.show();
    for(let i = 0; i < this.enemies.length; i++) {
      this.enemies[i].update();
    }
    this.movePlayer();
    let hit = this.enemyCollision();
    this.player.show();
    return hit;
  }
}
