// =============================================================================
// Program: dodger!
// Author: elias
// Description: dodge the circles!
// Date Last Modified: 12/30/2026
// Version: 1.2 - leaderboard, saved high score, text and touch that fit phones

// =============================================================================
// Global Setup
// ^^^^^^^^^^^^
"use strict";


// =============================================================================
let numCircles = 577 / 10;
let xCoords = [];
let yCoords = [];
let diameters = [];
let colors = [];
let collided = false;
let stopped = true;
let started = false;
let highScore = 0;
let beatHighScore = false;
let gameStartFrame = 0;
let lastHit = 0;
let lastScore = 0;
let entry = document.getElementById("entry");
let initials = document.getElementById("initials");

function makeCircles() {
  xCoords = [];
  yCoords = [];
  diameters = [];
  colors = [];
  for(let i = 0; i < numCircles; i++) {
    xCoords.push(random(0, width));
    yCoords.push(random(-height, 0));
    diameters.push(random(5, 25));
    colors.push([random(0, 256), random(0, 256), random(0, 256)]);
  }
}

// The original sizes on a big screen, smaller when the window is narrow
function big() { return min(256, width / 4.6); }
function small() { return min(32, width / 24); }

function setup() {
  createCanvas(windowWidth, windowHeight);
  Board.refresh().then(function() { highScore = max(highScore, Board.best()); });
  makeCircles();
}

function mousePressed(event) {
  // Typing initials should not restart the game
  if(event && event.target.closest && event.target.closest("#entry")) {
    return;
  }
  if(!entry.hidden) {
    return;
  }
  if(collided) {
    makeCircles();
    stopped = false;
    collided = false;
    beatHighScore = false;
    gameStartFrame = frameCount;
    Board.begin();
    loop();
  }
  else if(stopped) {
    stopped = false;
    loop();
  }
  else {
    stopped = true;
    // Draw once more so the play button shows, then hold still
    redraw();
    noLoop();
  }
  if(!started) {
    started = true;
    gameStartFrame = frameCount;
    Board.begin();
  }
  // Phones send a tap as both a touch and a click. This stops the second one,
  // which would pause the game right after starting it.
  return false;
}

// Lets a finger steer without scrolling the page
function touchMoved() {
  return false;
}

function playerX() {
  return constrain(mouseX, 15, width - 15);
}

function circleX(i) {
  return noise(xCoords[i]) * (width * 2) - (width / 2);
}

function titleScreen() {
  background(255);
  fill("black");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(big());
  text("dodger!", width / 2, height / 2);
  textSize(small());
  textStyle(ITALIC);
  text("to move, move your mouse left or right.", width / 2, height - height / 4);
  textStyle(BOLD);
  text("CLICK TO START, PAUSE, OR REPLAY.", width / 2, height - height / 6);
}

function draw() {
  if(!started) {
    titleScreen();
    return;
  }
  // Resizing the window redraws, so keep showing the game over screen
  if(collided) {
    gameOverScreen();
    return;
  }
  background(255);
  for(let i = 0; i < numCircles; i++) {
    if(!stopped) {
      xCoords[i] += 0.001;
      yCoords[i] += 5;
    }
    // Check to see if circle is below the window
    if(yCoords[i] - diameters[i] / 2 > height) {
      yCoords[i] = -diameters[i];
      xCoords[i] = random(0, width);
    }
    fill(colors[i]);
    circle(circleX(i), yCoords[i], diameters[i]);
  }

  // Pause and play button
  fill("black");
  let s = height / 16;
  let left = width - s - 20;
  if(!stopped) {
    rect(left, 16, s / 3, s);
    rect(left + s * 2 / 3, 16, s / 3, s);
  }
  else {
    triangle(left, 16, left, 16 + s, left + s, 16 + s / 2);
  }

  let score = Math.floor((frameCount - gameStartFrame) / 60);
  if(score > highScore) {
    highScore = score;
    beatHighScore = true;
  }
  textSize(small());
  textStyle(BOLD);
  textAlign(LEFT, CENTER);
  text("high score: " + highScore, 24, height / 16);
  text("score: " + score, 24, height / 8);

  fill("gray");
  circle(playerX(), height - 15, 30);

  // Get the distance from the player to each circle
  for(let i = 0; i < numCircles; i++) {
    let distance = dist(playerX(), height - 15, circleX(i), yCoords[i]);
    // check to see if a collision has occurred
    if(!stopped && distance < 15 + diameters[i] / 2) {
      gameOver(i, score);
      return;
    }
  }
}

function gameOver(hit, score) {
  collided = true;
  lastHit = hit;
  lastScore = score;
  noLoop();
  if(Board.qualifies(score)) {
    entry.dataset.score = score;
    entry.hidden = false;
    initials.value = "";
    initials.focus();
  }
  gameOverScreen();
}

function gameOverScreen() {
  background(255);
  fill(colors[lastHit]);
  circle(circleX(lastHit), yCoords[lastHit], diameters[lastHit]);
  fill("gray");
  circle(playerX(), height - 15, 30);

  fill("black");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(big() * 0.7);
  text("you lost.", width / 2, height * 0.27);
  textSize(small());
  text("score: " + lastScore + (beatHighScore ? "   new high score!" : ""), width / 2, height * 0.45);
  if(entry.hidden) {
    showBoard();
  }
}

function showBoard() {
  let list = Board.load();
  let line = small() * 1.35;
  fill("black");
  textAlign(CENTER, CENTER);
  textSize(small() * 0.9);
  for(let i = 0; i < list.length; i++) {
    text((i + 1) + ".  " + list[i].name + "  " + list[i].score, width / 2, height * 0.55 + i * line);
  }
  textStyle(ITALIC);
  text("click to try again.", width / 2, height * 0.55 + (list.length + 0.6) * line);
}

let ask = document.getElementById("ask");
let saving = false;
entry.addEventListener("submit", async function(event) {
  event.preventDefault();
  if(saving) {
    return;
  }
  saving = true;
  let result = await Board.add(initials.value, Number(entry.dataset.score));
  saving = false;
  if(result == "name") {
    ask.textContent = "try other initials, letters and numbers only:";
    initials.select();
    return;
  }
  ask.textContent = "you made the board. your initials:";
  highScore = max(highScore, Board.best());
  entry.hidden = true;
  initials.blur();
  gameOverScreen();
});

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
