class Goal {
  constructor(x, y, size, color="white") {
    this.x = x;
    this.y = y;
    this.size = size;
    this.color = color;
  }

  show() {
    fill(this.color);
    stroke(this.color);
    circle(this.x, this.y, this.size);
    // A slow ring, so it's easy to spot
    noFill();
    strokeWeight(3);
    circle(this.x, this.y, this.size + 12 + 6 * sin(frameCount / 20));
    strokeWeight(1);
  }
}
