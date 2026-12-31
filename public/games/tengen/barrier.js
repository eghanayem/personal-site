// A wall with any number of corners. Every shape is a list of points, so one collision check fits all of them.
class Barrier {
  constructor(points, color) {
    this.points = points;
    this.color = color;
  }

  // A random shape around the middle point: a rectangle, a tilted rectangle, a triangle or an oval
  static random(x, y, w, h, color) {
    let kind = random(["box", "box", "box", "tilted", "tilted", "triangle", "oval"]);
    let points = [];
    if(kind == "triangle") {
      for(let i = 0; i < 3; i++) {
        let angle = TWO_PI * (i + random(-0.2, 0.2)) / 3;
        points.push([cos(angle) * max(w, 50) / 2, sin(angle) * max(h, 50) / 2]);
      }
    }
    else if(kind == "oval") {
      for(let i = 0; i < 24; i++) {
        points.push([cos(TWO_PI * i / 24) * w / 2, sin(TWO_PI * i / 24) * h / 2]);
      }
    }
    else {
      points = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
    }
    let turn = kind == "box" ? 0 : random(TWO_PI);
    return new Barrier(points.map(([px, py]) =>
      [x + px * cos(turn) - py * sin(turn), y + px * sin(turn) + py * cos(turn)]), color);
  }

  // How far a point is from this wall. Inside the wall is 0.
  distanceTo(x, y) {
    let inside = false;
    let closest = Infinity;
    for(let i = 0; i < this.points.length; i++) {
      let [ax, ay] = this.points[i];
      let [bx, by] = this.points[(i + 1) % this.points.length];
      // Count how many edges a line to the right crosses: an odd number means the point is inside
      if((ay > y) != (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) {
        inside = !inside;
      }
      // The closest spot on this edge
      let long = (bx - ax) ** 2 + (by - ay) ** 2;
      let t = long == 0 ? 0 : constrain(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / long, 0, 1);
      closest = min(closest, dist(x, y, ax + t * (bx - ax), ay + t * (by - ay)));
    }
    return inside ? 0 : closest;
  }

  show() {
    fill(this.color);
    stroke(this.color);
    beginShape();
    for(let [x, y] of this.points) {
      vertex(x, y);
    }
    endShape(CLOSE);
  }
}
