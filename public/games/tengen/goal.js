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
  }
}
