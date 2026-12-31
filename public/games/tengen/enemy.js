class Enemy {
  constructor(x, y, size, color, speed, movePattern) {
    this.size = size;
    this.color = color;
    this.movePattern = movePattern;
    this.first = { x, y, speed };
    this.startY = y;
    this.startOver();
  }

  startOver() {
    this.x = this.first.x;
    this.y = this.first.y;
    this.speed = this.first.speed;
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
      // Enemy moves based on some function. In this case an exponential function,
      // which climbs from one corner of the level to the other
      this.x += this.speed;
      this.y = world.h ** (this.x / world.w);
      this.turnAfter(125);
    }
    this.stayInside();
  }

  turnAfter(frames) {
    if(this.counter % frames == 0) {
      this.speed *= -1;
    }
  }

  // Turn around at the edges, and at the starting strip so no one gets hit before they move
  stayInside() {
    let r = this.size / 2;
    let left = world.tall ? r : SAFE + r;
    let right = world.w - r;
    let bottom = world.tall ? world.h - SAFE - r : world.h - r;
    if(this.movePattern == 3) {
      right = min(right, world.w * Math.log(bottom) / Math.log(world.h));
    }
    let place = this.movePattern == 1 ? this.y : this.x;
    let low = this.movePattern == 1 ? r : left;
    let high = this.movePattern == 1 ? bottom : right;
    if(place < low) this.speed = abs(this.speed);
    if(place > high) this.speed = -abs(this.speed);
    this.x = constrain(this.x, left, right);
    this.y = constrain(this.y, r, bottom);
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
