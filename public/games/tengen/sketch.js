// ======================================================================================
// Program: tengen
// Author: elias
// Description: A game with 10 randomly generated levels that the player must move
//              through as fast as they can.
// Date Last Modified: 12/30/2026
// Version: 1.3 - levels fit any screen, always have a way through, and have more shapes
// ======================================================================================

// YOU ARE THE BLUE CIRCLE, AND YOU MUST DODGE THE RED CIRCLES TO GET TO THE WHITE CIRCLE
// GOOD LUCK

// Levels take the shape of the window but always cover the same area,
// so a tall phone and a wide laptop are equally hard
const AREA = 1280 * 680;
const BAR = 44; // height of the bar on top, in screen pixels
const SAFE = 60; // red circles stay out of this strip, where every level starts
const NUM_LEVELS = 10;

let currentLevel = 0;
let level;
let world = { w: 1280, h: 680, tall: false };
let player;
let state = "title"; // "title", "playing" or "done"
let frames = 0;
let hits = 0;
let best = 0;
let newBest = false;

function shapeWorld() {
  let shape = constrain(width / (height - BAR), 0.42, 2.4);
  world.w = sqrt(AREA * shape);
  world.h = AREA / world.w;
  world.tall = shape < 1;
}
// Wide levels run left to right and tall ones run bottom to top. These let the same code make both.
function along() { return max(world.w, world.h); }
function across() { return min(world.w, world.h); }
function place(far, side) { return world.tall ? [side, world.h - far] : [far, side]; }

function worldScale() { return min(width / world.w, (height - BAR) / world.h); }
function worldLeft() { return (width - world.w * worldScale()) / 2; }
function worldTop() { return BAR + (height - BAR - world.h * worldScale()) / 2; }

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("Funnel Sans");
  try { best = Number(localStorage.getItem("tengen-best")) || 0; } catch {}
  player = new Player(0, 0, 30, "skyblue", 3);
  createLevel();
}

// Everything about a level is random: the goal, the walls, the enemies, how they move and their exact colors
function createLevel() {
  shapeWorld();
  level = new Level(player);
  let goalSize = 50;
  level.goalAlong = random(along() / 1.5, along() - goalSize);
  level.addGoal(...place(level.goalAlong, random(goalSize, across() - goalSize)), goalSize);
  level.makePath();
  let numBarriers = random(4, 40);
  for(let i = 0; i < numBarriers; i++) {
    let gray = color(random(0, 100));
    // A few tries each, because some spots would block the path
    for(let tries = 0; tries < 15; tries++) {
      let [x, y] = place(random(100, along()), random(across()));
      let long = random(12, along() / 5);
      let short = random(12, across() / 6);
      if(level.addBarrier(Barrier.random(x, y, world.tall ? short : long, world.tall ? long : short, gray))) {
        break;
      }
    }
  }
  let numEnemies = random(4, 17);
  for(let i = 0; i < numEnemies; i++) {
    level.addEnemy(...place(random(200, along()), random(across())), player.size * 1.5,
                   color(random(130, 256), 0, 0), random(1, 10), floor(random(4)));
  }
  level.resetPlayer();
}

function startGame() {
  currentLevel = 0;
  frames = 0;
  hits = 0;
  newBest = false;
  createLevel();
  state = "playing";
}

function seconds(f) { return (f / 60).toFixed(1) + "s"; }

function draw() {
  background("black");
  push();
  translate(worldLeft(), worldTop());
  scale(worldScale());
  noStroke();
  fill("gray");
  rect(0, 0, world.w, world.h);
  fill(145);
  rect(...(world.tall ? [0, world.h - SAFE, world.w, SAFE] : [0, 0, SAFE, world.h]));
  if(state == "playing") {
    frames++;
    if(level.update()) {
      hits++;
    }
    if(level.reachGoal()) {
      nextLevel();
    }
  }
  else {
    level.show();
  }
  pop();
  drawBar();
  if(state != "playing") {
    drawMessage();
  }
}

function nextLevel() {
  if(currentLevel < NUM_LEVELS - 1) {
    currentLevel++;
    createLevel();
    return;
  }
  state = "done";
  if(best == 0 || frames < best) {
    best = frames;
    newBest = true;
    try { localStorage.setItem("tengen-best", best); } catch {}
  }
}

// The bar and messages use screen pixels, so they stay readable on phones
function drawBar() {
  noStroke();
  fill("black");
  rect(0, 0, width, BAR);
  fill("white");
  textStyle(BOLD);
  textSize(constrain(width / 30, 13, 20));
  textAlign(LEFT, CENTER);
  text("level " + (currentLevel + 1) + " of " + NUM_LEVELS, 14, BAR / 2);
  textAlign(CENTER, CENTER);
  text(seconds(frames), width / 2, BAR / 2);
  textAlign(RIGHT, CENTER);
  text("hits " + hits + (best ? "   best " + seconds(best) : ""), width - 14, BAR / 2);
}

function drawMessage() {
  noStroke();
  fill(0, 0, 0, 200);
  rect(0, BAR, width, height - BAR);
  let phone = matchMedia("(pointer: coarse)").matches;
  let lines = state == "done"
    ? [newBest ? "new best time!" : "best time: " + seconds(best), "", (phone ? "tap" : "click or press space") + " for 10 new levels."]
    : ["get the blue circle to the white one.", "dodge the red ones.", "",
       phone ? "hold a finger down to move." : "move with wasd or the arrow keys.",
       phone ? "tap to start." : "click or press space to start."];
  let size = constrain(min(width / 24, height / 18), 13, 28);
  let title = min(width / 5, height / 4.5, 150);
  let y = (height + BAR) / 2 - (title + size * 1.5 * lines.length) / 2 + title / 2;
  fill("white");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(title);
  text(state == "done" ? seconds(frames) : "tengen", width / 2, y);
  textSize(size);
  for(let i = 0; i < lines.length; i++) {
    text(lines[i], width / 2, y + title * 0.75 + size + i * size * 1.5);
  }
}

function go() {
  if(state == "playing") {
    return;
  }
  startGame();
}

function mousePressed() {
  go();
}

function keyPressed() {
  if(key == " ") {
    go();
  }
  // Stop arrow keys and space from scrolling the page
  if(key == " " || key.startsWith("Arrow")) {
    return false;
  }
}

function touchMoved() {
  return false;
}

function windowResized() {
  let before = width / height;
  resizeCanvas(windowWidth, windowHeight);
  textFont("Funnel Sans");
  // Turning a phone or reshaping the window makes a new level that fits. Small changes only rescale it.
  let change = (width / height) / before;
  if(state != "playing" || change > 1.25 || change < 0.8) {
    createLevel();
  }
}
