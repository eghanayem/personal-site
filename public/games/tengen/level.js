class Level {
  constructor(player) {
    this.barriers = [];
    this.enemies = [];
    this.player = player;
    this.startingX = this.player.size;
    this.startingY = WORLD_H / 2;
    this.goal = null;
  }

  addGoal(x, y, size, color) {
    this.goal = new Goal(x, y, size, color);
  }

  addBarrier(x, y, width, height, color="black") {
    // Adds a Barrier to the Level
    this.barriers.push(new Barrier(x, y, width, height, color));
  }

  addEnemy(x, y, size, color, speed, movePattern) {
    // Adds an Enemy to the Level
    this.enemies.push(new Enemy(x, y, size, color, speed, movePattern));
  }

  resetPlayer() {
    this.player.x = this.startingX;
    this.player.y = this.startingY;
  }

  // Is there a way through? Walk outward from the start in small steps and see if the
  // goal is ever reached. Used to throw away levels that can't be finished.
  canBeFinished() {
    let step = 10;
    let radius = this.player.size / 2 + 2;
    let queue = [[this.startingX, this.startingY]];
    let seen = new Set([this.startingX + "," + this.startingY]);
    for(let i = 0; i < queue.length; i++) {
      let [x, y] = queue[i];
      if(dist(x, y, this.goal.x, this.goal.y) <= this.goal.size / 2) {
        return true;
      }
      for(let [nx, ny] of [[x + step, y], [x - step, y], [x, y + step], [x, y - step]]) {
        let key = nx + "," + ny;
        if(!seen.has(key) && this.canMove(nx, ny, radius)) {
          seen.add(key);
          queue.push([nx, ny]);
        }
      }
    }
    return false;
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
    // On a phone, hold a finger down and the player heads toward it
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
    if(x - radius < 0 || x + radius > WORLD_W || y - radius < 0 || y + radius > WORLD_H) {
      return false;
    }
    // Determine if the player is attempting to go through a barrier
    for(let i = 0; i < this.barriers.length; i++) {
      let b = this.barriers[i];
      // The point (xClamp, yClamp) is the closest point of the barrier to the player
      let xClamp = max(b.x, min(x, b.x + b.width));
      let yClamp = max(b.y, min(y, b.y + b.height));
      if(dist(xClamp, yClamp, x, y) <= radius) {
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
