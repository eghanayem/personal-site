// =============================================================================
// Program: dodger!
// Author: elias
// Description: dodge the circles!
// Date Last Modified: 12/31/2026
// Version: 1.4 - sounds. 1.3 - circles cover the whole screen, arrow keys, tapping no longer pauses, new colors

// =============================================================================
// Global Setup
// ^^^^^^^^^^^^
"use strict";


// =============================================================================
let numCircles = 577 / 10;
let startXs = [];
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
let lostAt = 0;
let player = 0;
let lastMouse = 0;
const PAPER = "#f6f3e8";
const INK = "#25242c";

function makeCircles() {
  // The same crowding on every screen: 577 / 10 circles on a 1280 by 680 window
  numCircles = max(8, round(577 / 10 * (width * height) / (1280 * 680)));
  startXs = [];
  xCoords = [];
  yCoords = [];
  diameters = [];
  colors = [];
  for(let i = 0; i < numCircles; i++) {
    startXs.push(random(0, width * 2));
    xCoords.push(random(0, 1000));
    yCoords.push(random(-height, 0));
    diameters.push(random(5, 25));
    colors.push("hsl(" + floor(random(360)) + ", 70%, 55%)");
  }
}

// The original sizes on a big screen, smaller when the window is narrow
function big() { return min(256, width / 4.6); }
function small() { return min(32, width / 24); }

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("Funnel Sans");
  strokeWeight(1.5);
  player = width / 2;
  Board.refresh().then(function() { highScore = max(highScore, Board.best()); });
  makeCircles();
}

function mousePressed(event) {
  // Typing initials should not restart the game
  if(event && event.target.closest && event.target.closest("#entry")) {
    return;
  }
  if(Board.open) {
    return;
  }
  // A finger steers, so while playing only the pause button pauses
  if(started && !stopped && !collided && touches.length > 0 && !(mouseX > width - 90 && mouseY < 90)) {
    return false;
  }
  press();
  // Phones send a tap as both a touch and a click. This stops the second one,
  // which would pause the game right after starting it.
  return false;
}

function keyPressed() {
  if(Board.open) {
    return;
  }
  if(key == " ") {
    press();
  }
  // Stop arrow keys and space from scrolling the page
  if(key == " " || key.startsWith("Arrow")) {
    return false;
  }
}

// Start, pause or replay
function press() {
  if(collided) {
    // Don't let a click meant for dodging skip the game over screen
    if(millis() - lostAt < 500) {
      return;
    }
    makeCircles();
    stopped = false;
    collided = false;
    beatHighScore = false;
    gameStartFrame = frameCount;
    Board.begin();
    Sound.play("start");
    Sound.tune("dodger");
    loop();
  }
  else if(stopped) {
    stopped = false;
    Sound.play(started ? "resume" : "start");
    Sound.tune("dodger");
    loop();
  }
  else {
    stopped = true;
    Sound.play("pause");
    Sound.tune(null);
    // Draw once more so the play button shows, then hold still
    redraw();
    noLoop();
  }
  if(!started) {
    started = true;
    gameStartFrame = frameCount;
    makeCircles();
    Board.begin();
  }
}

// Lets a finger steer without scrolling the page
function touchMoved() {
  return false;
}

function playerX() {
  return constrain(player, 15, width - 15);
}

// The mouse, a finger or the arrow keys, whichever was used last
function movePlayer() {
  if(mouseX != lastMouse) {
    player = mouseX;
    lastMouse = mouseX;
  }
  if(keyIsDown(LEFT_ARROW) || keyIsDown(65)) player = playerX() - 9;
  if(keyIsDown(RIGHT_ARROW) || keyIsDown(68)) player = playerX() + 9;
}

function circleX(i) {
  // Each circle starts anywhere and sways from there. At an edge it turns back,
  // so there is no safe corner and none are wasted off screen.
  // noise() gives smooth random numbers from 0 to 1, so circles drift instead of jumping
  let x = startXs[i] + (noise(xCoords[i]) - 0.5) * width * 2;
  // Wrap into a space twice as wide as the screen, then fold the far half back over it. That fold is the turn at the edge.
  x = ((x % (width * 2)) + width * 2) % (width * 2);
  return x > width ? width * 2 - x : x;
}

function titleScreen() {
  background(PAPER);
  fill(INK);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(big());
  text("dodger!", width / 2, height / 2);
  textSize(small());
  textStyle(ITALIC);
  let phone = matchMedia("(pointer: coarse)").matches;
  text(phone ? "slide your finger left or right to move." : "to move, use your mouse or the arrow keys.", width / 2, height - height / 4);
  textStyle(BOLD);
  text(phone ? "TAP TO START OR REPLAY." : "CLICK TO START, PAUSE, OR REPLAY.", width / 2, height - height / 6);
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
  background(PAPER);
  for(let i = 0; i < numCircles; i++) {
    if(!stopped) {
      xCoords[i] += 0.001;
      yCoords[i] += 5;
    }
    // Check to see if circle is below the window
    if(yCoords[i] - diameters[i] / 2 > height) {
      yCoords[i] = -diameters[i];
      startXs[i] = random(0, width * 2);
      xCoords[i] = random(0, 1000);
    }
    fill(colors[i]);
    circle(circleX(i), yCoords[i], diameters[i]);
  }

  if(!stopped) {
    movePlayer();
  }

  // Pause and play button
  fill(INK);
  let s = 36;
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
    // Once a game, and not for beating an empty board
    if(!beatHighScore && highScore > 0) {
      Sound.play("best");
    }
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
  lostAt = millis();
  lastHit = hit;
  lastScore = score;
  Sound.play("hit");
  Sound.tune(null);
  noLoop();
  if(Board.qualifies(score)) {
    Board.ask(score, function() {
      highScore = max(highScore, Board.best());
      gameOverScreen();
    });
  }
  gameOverScreen();
}

function gameOverScreen() {
  background(PAPER);
  fill(colors[lastHit]);
  circle(circleX(lastHit), yCoords[lastHit], diameters[lastHit]);
  fill("gray");
  circle(playerX(), height - 15, 30);

  fill(INK);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(big() * 0.7);
  text("you lost.", width / 2, height * 0.27);
  textSize(small());
  text("score: " + lastScore + (beatHighScore ? "   new high score!" : ""), width / 2, height * 0.45);
  if(!Board.open) {
    showBoard();
  }
}

function showBoard() {
  let list = Board.list;
  let line = small() * 1.35;
  fill(INK);
  textAlign(CENTER, CENTER);
  textSize(small() * 0.9);
  for(let i = 0; i < list.length; i++) {
    text((i + 1) + ".  " + list[i].name + "  " + list[i].score, width / 2, height * 0.55 + i * line);
  }
  textStyle(ITALIC);
  text("click or tap to try again.", width / 2, height * 0.55 + (list.length + 0.6) * line);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  textFont("Funnel Sans");
  strokeWeight(1.5);
}
