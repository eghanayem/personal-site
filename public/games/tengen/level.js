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

  resetPlayer() {
    this.player.x = this.startingX;
    this.player.y = this.startingY;
  }

  enemyCollision() {
    // If the Player is touching any Enemy, send them back to the starting point.
    for(let i = 0; i < this.enemies.length; i++) {
      let distance = dist(this.player.x, this.player.y, this.enemies[i].x, this.enemies[i].y);
      // Touching means the distance is no more than both radii added together
      if(distance <= this.player.size / 2 + this.enemies[i].size / 2) {
        this.resetPlayer();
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
