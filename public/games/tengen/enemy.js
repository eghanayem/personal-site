class Enemy {
  constructor(x, y, size, color, speed, movePattern) {
    this.x = x;
    this.y = y;
    this.startY = y;
    this.size = size;
    this.color = color;
    this.speed = speed;
    this.movePattern = movePattern;
    this.counter = 0;
  }

  moveEnemy() {
    this.counter++;
    if(this.movePattern == 0) {
      // Enemy moves left and right
      this.x += this.speed;
      this.turnAfter(150);
    }
    else if(this.movePattern == 1) {
      // Enemy moves up and down
      this.y += this.speed;
      this.turnAfter(100);
    }
    else if(this.movePattern == 2) {
      // Enemy moves based on some function. In this case a sine function
      this.x += this.speed;
      this.y = 80 * sin(2 * PI / 80 * this.x) + this.startY;
      this.turnAfter(150);
    }
    else if(this.movePattern == 3) {
      // Enemy moves based on some function. In this case an exponential function
      this.x += this.speed;
      this.y = 2 * 2 ** (this.x / 60);
      this.turnAfter(125);
    }
    this.bounce();
  }

  turnAfter(frames) {
    if(this.counter % frames == 0) {
      this.speed *= -1;
    }
  }

  // Turn around at the edges, so no enemy spends the level off screen,
  // and at the starting strip, so no one gets hit before they move
  bounce() {
    let r = this.size / 2;
    if(this.movePattern == 1) {
      if(this.y < r || this.y > WORLD_H - r) {
        this.speed *= -1;
        this.counter = 0;
      }
    }
    else if(this.x < SAFE + r || this.x > WORLD_W - r || (this.movePattern == 3 && this.y > WORLD_H - r)) {
      this.speed *= -1;
      this.counter = 0;
      if(this.movePattern == 3) {
        this.x = min(this.x, 60 * Math.log2((WORLD_H - r) / 2));
      }
    }
    this.x = constrain(this.x, SAFE + r, WORLD_W - r);
    this.y = constrain(this.y, r, WORLD_H - r);
  }

  show() {
    fill(this.color);
    stroke(this.color);
    circle(this.x, this.y, this.size);
  }

  update(){
    this.moveEnemy();
    this.show();
  }
}
