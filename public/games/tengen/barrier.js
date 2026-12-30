class Barrier {
  constructor(x, y, width, height, color="black") {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
  }

  show() {
    // Shows the Barrier
    fill(this.color);
    stroke(this.color);
    rect(this.x, this.y, this.width, this.height);
  }
}
