// ======================================================================================
// Program: tengen
// Author: elias
// Description: A game with 10 randomly generated levels that the player must move
//              through as fast as they can.
// Date Last Modified: 12/30/2026
// Version: 1.1 - timer and best time, every level can be finished, same size for everyone
// ======================================================================================

// YOU ARE THE BLUE CIRCLE, AND YOU MUST DODGE THE RED CIRCLES TO GET TO THE WHITE CIRCLE
// GOOD LUCK

// Every level is this size and gets scaled to fit the window, so times are fair to compare
const WORLD_W = 1280;
const WORLD_H = 680;
const BAR = 48;
const NUM_LEVELS = 10;

let currentLevel = 0;
let levels = [];
let player;
let state = "title"; // "title", "playing" or "done"
let frames = 0;
let hits = 0;
let best = 0;
let newBest = false;

function worldScale() { return min(width / WORLD_W, height / (WORLD_H + BAR)); }
function worldTop() { return BAR * worldScale(); }

function setup() {
  createCanvas(windowWidth, windowHeight);
  try { best = Number(localStorage.getItem("tengen-best")) || 0; } catch {}
  player = new Player(30, WORLD_H / 2, 30, "skyblue", 3);
  createLevels();
}

function createLevels() {
  levels = [];
  while(levels.length < NUM_LEVELS) {
    let level = createLevel();
    if(level.canBeFinished()) {
      levels.push(level);
    }
  }
}

function createLevel() {
  let level = new Level(player);
  let goalSize = 50;
  let goalX = random(WORLD_W / 1.5, WORLD_W - goalSize);
  let goalY = random(goalSize, WORLD_H - goalSize);
  level.addGoal(goalX, goalY, goalSize);
  let numBarriers = random(4, 40);
  for(let i = 0; i < numBarriers; i++) {
    let x = random(100, WORLD_W);
    let y = random(WORLD_H);
    let w = random(WORLD_W / 5);
    let h = random(WORLD_H / 6);
    let xClamp = max(x, min(goalX, x + w));
    let yClamp = max(y, min(goalY, y + h));
    // Leave some room around the goal
    if(dist(xClamp, yClamp, goalX, goalY) >= goalSize) {
      level.addBarrier(x, y, w, h, color(random(0, 100)));
    }
  }
  let numEnemies = random(4, 17);
  for(let i = 0; i < numEnemies; i++) {
    level.addEnemy(random(200, WORLD_W), random(WORLD_H), player.size * 1.5,
                   color(random(130, 256), 0, 0), random(1, 10), floor(random(4)));
  }
  return level;
}

function startGame() {
  currentLevel = 0;
  frames = 0;
  hits = 0;
  newBest = false;
  levels[0].resetPlayer();
  state = "playing";
}

function seconds(f) { return (f / 60).toFixed(1) + "s"; }

function draw() {
  background("gray");
  scale(worldScale());
  drawBar();
  translate(0, BAR);
  if(state == "playing") {
    frames++;
    if(levels[currentLevel].update()) {
      hits++;
    }
    if(levels[currentLevel].reachGoal()) {
      nextLevel();
    }
  }
  else {
    levels[currentLevel].show();
    drawMessage();
  }
}

function nextLevel() {
  if(currentLevel < levels.length - 1) {
    currentLevel++;
    levels[currentLevel].resetPlayer();
    return;
  }
  state = "done";
  if(best == 0 || frames < best) {
    best = frames;
    newBest = true;
    try { localStorage.setItem("tengen-best", best); } catch {}
  }
}

function drawBar() {
  noStroke();
  fill(40);
  rect(0, 0, WORLD_W, BAR);
  fill("white");
  textStyle(BOLD);
  textSize(24);
  textAlign(LEFT, CENTER);
  text("level " + (currentLevel + 1) + " of " + NUM_LEVELS, 20, BAR / 2);
  textAlign(CENTER, CENTER);
  text(seconds(frames), WORLD_W / 2, BAR / 2);
  textAlign(RIGHT, CENTER);
  text("hits " + hits + (best ? "     best " + seconds(best) : ""), WORLD_W - 20, BAR / 2);
}

function drawMessage() {
  noStroke();
  fill(0, 0, 0, 190);
  rect(0, 0, WORLD_W, WORLD_H);
  fill("white");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(150);
  text(state == "done" ? seconds(frames) : "tengen", WORLD_W / 2, WORLD_H * 0.36);
  textSize(34);
  if(state == "done") {
    text(newBest ? "new best time!" : "best time: " + seconds(best), WORLD_W / 2, WORLD_H * 0.56);
    text("click or press space for 10 new levels.", WORLD_W / 2, WORLD_H * 0.7);
  }
  else {
    text("get the blue circle to the white one. dodge the red ones.", WORLD_W / 2, WORLD_H * 0.56);
    text("wasd, arrow keys, or hold a finger down to move.", WORLD_W / 2, WORLD_H * 0.64);
    text("click or press space to start.", WORLD_W / 2, WORLD_H * 0.76);
    if(height > width) {
      text("on a phone, turn it sideways for a bigger screen.", WORLD_W / 2, WORLD_H * 0.86);
    }
  }
}

function go() {
  if(state == "playing") {
    return;
  }
  if(state == "done") {
    createLevels();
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
  resizeCanvas(windowWidth, windowHeight);
}
