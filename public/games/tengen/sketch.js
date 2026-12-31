// ======================================================================================
// Program: tengen
// Author: elias
// Description: A game with 10 randomly generated levels that the player must move
//              through as fast as they can.
// Date Last Modified: 12/30/2026
// Version: 1.2 - safe starting strip, readable on phones, centered, new colors
// ======================================================================================

// YOU ARE THE BLUE CIRCLE, AND YOU MUST DODGE THE RED CIRCLES TO GET TO THE WHITE CIRCLE
// GOOD LUCK

// Every level is this size and gets scaled to fit the window, so times are fair to compare
const WORLD_W = 1280;
const WORLD_H = 680;
const BAR = 44; // height of the bar on top, in screen pixels
const SAFE = 60; // red circles stay out of this strip on the left, where every level starts
const NUM_LEVELS = 10;

let currentLevel = 0;
let levels = [];
let player;
let state = "title"; // "title", "playing" or "done"
let frames = 0;
let hits = 0;
let best = 0;
let newBest = false;

function worldScale() { return min(width / WORLD_W, (height - BAR) / WORLD_H); }
function worldLeft() { return (width - WORLD_W * worldScale()) / 2; }
function worldTop() { return BAR + (height - BAR - WORLD_H * worldScale()) / 2; }

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("Funnel Sans");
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
      level.addBarrier(x, y, w, h, color(random(18, 62), random(20, 64), random(40, 92)));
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
  background("#0b1030");
  push();
  translate(worldLeft(), worldTop());
  scale(worldScale());
  noStroke();
  fill("#8b8d9c");
  rect(0, 0, WORLD_W, WORLD_H);
  fill("#9d9fad");
  rect(0, 0, SAFE, WORLD_H);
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
  }
  pop();
  drawBar();
  if(state != "playing") {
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

// The bar and messages use screen pixels, so they stay readable on phones
function drawBar() {
  noStroke();
  fill("#0b1030");
  rect(0, 0, width, BAR);
  fill("#f0efe0");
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
  fill(11, 16, 48, 215);
  rect(0, BAR, width, height - BAR);
  let phone = matchMedia("(pointer: coarse)").matches;
  let lines = state == "done"
    ? [newBest ? "new best time!" : "best time: " + seconds(best), "", (phone ? "tap" : "click or press space") + " for 10 new levels."]
    : ["get the blue circle to the white one.", "dodge the red ones.", "",
       phone ? "hold a finger down to move." : "move with wasd or the arrow keys.",
       phone ? "tap to start." : "click or press space to start."];
  if(phone && height > width) {
    lines.push("", "turn your phone sideways for a bigger screen.");
  }
  let size = constrain(min(width / 24, height / 18), 13, 28);
  let title = min(width / 5, height / 4.5, 150);
  let y = (height + BAR) / 2 - (title + size * 1.5 * lines.length) / 2 + title / 2;
  fill("#f0efe0");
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
