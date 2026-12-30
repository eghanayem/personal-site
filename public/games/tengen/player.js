class Player {
  constructor(x, y, size, color, speed=5) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.color = color;
    this.speed = speed;
  }

  show() {
    // Shows the Player
    fill(this.color);
    stroke(this.color);
    circle(this.x, this.y, this.size);
  }

}
