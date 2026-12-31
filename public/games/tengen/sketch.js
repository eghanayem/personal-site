// ======================================================================================
// Program: tengen
// Author: elias
// Description: A game with 10 randomly generated levels that the player must move
//              through. The leaderboard counts how many levels each player has completed.
// Date Last Modified: 12/31/2026
// Version: 1.5 - enemies and walls of any size, sounds. 1.4 - no timer, a leaderboard for levels completed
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
let hits = 0;
let completed = 0; // every level this player has ever finished
let counting = Promise.resolve(); // levels are sent to the site one at a time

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

// Any size from low to high, with small ones more common, so a level isn't just a few giants
function anySize(low, high) { return low + (high - low) * random() ** 2.5; }

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("Funnel Sans");
  Board.refresh();
  if(savedRun()) {
    joinRun();
  }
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
      let long = anySize(6, along() * 0.8);
      let short = anySize(6, across() * 0.8);
      if(level.addBarrier(Barrier.random(x, y, world.tall ? short : long, world.tall ? long : short, gray))) {
        break;
      }
    }
  }
  let numEnemies = random(4, 17);
  for(let i = 0; i < numEnemies; i++) {
    let size = anySize(10, across() / 2);
    // The bigger it is, the slower it goes
    let speed = random(1, 10) * constrain(45 / size, 0.3, 1);
    level.addEnemy(...place(random(200, along()), random(across())), size,
                   color(random(130, 256), 0, 0), speed, floor(random(4)));
  }
  // If there's no way past the enemies, the one most in the way gets a new, smaller size until there is
  while(!level.wayThrough()) {
    level.blocker.size = anySize(8, level.blocker.size);
    if(level.blocker.size < 10) {
      level.enemies.splice(level.enemies.indexOf(level.blocker), 1);
    }
  }
  level.startOver();
}

// The site remembers this player's count under an id kept in their browser
let joined = false;
function savedRun() {
  try { return localStorage.getItem("tengen-run"); } catch { return null; }
}
function joinRun() {
  joined = true;
  Board.run = Board.send("PUT", { run: savedRun() }).then(function(answer) {
    completed += answer.done;
    try { localStorage.setItem("tengen-run", answer.run); } catch {}
    return answer.run;
  }).catch(function() { joined = false; return null; });
}

function countLevel() {
  completed++;
  // Each request waits for the one before it, so none are lost or out of order
  counting = counting.then(async function() {
    let answer = await Board.send("PATCH", { run: await Board.run });
    lastCount = answer.done;
  }).catch(function() {});
}
// The count the site has confirmed. completed goes up right away for the player, but only this one goes on the board.
let lastCount = 0;

function startGame() {
  currentLevel = 0;
  if(!joined) {
    joinRun();
  }
  hits = 0;
  createLevel();
  state = "playing";
  Sound.play("start");
  Sound.tune("tengen");
}

function draw() {
  background("black");
  push();
  translate(worldLeft(), worldTop());
  scale(worldScale());
  // A big wall can reach past the edge of the level. This keeps it from being drawn out there.
  drawingContext.beginPath();
  drawingContext.rect(0, 0, world.w, world.h);
  drawingContext.clip();
  noStroke();
  fill("gray");
  rect(0, 0, world.w, world.h);
  fill(145);
  rect(...(world.tall ? [0, world.h - SAFE, world.w, SAFE] : [0, 0, SAFE, world.h]));
  if(state == "playing") {
    if(level.update()) {
      hits++;
      Sound.play("hit");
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
  countLevel();
  if(currentLevel < NUM_LEVELS - 1) {
    currentLevel++;
    Sound.play("level");
    createLevel();
    return;
  }
  state = "done";
  Sound.play("best");
  Sound.tune(null);
  finishSet();
}

// After all ten, see if this player's count belongs on the board
async function finishSet() {
  await counting;
  await Board.refresh();
  completed = max(lastCount, completed);
  if(state == "done" && lastCount > 0 && Board.qualifies(lastCount)) {
    Board.ask(lastCount, function() {});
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
  text("completed " + completed, width / 2, BAR / 2);
  textAlign(RIGHT, CENTER);
  text("hits " + hits, width - 14, BAR / 2);
}

function drawMessage() {
  noStroke();
  fill(0, 0, 0, 200);
  rect(0, BAR, width, height - BAR);
  let phone = matchMedia("(pointer: coarse)").matches;
  // Five empty lines leave room for the initials
  let lines = state == "done"
    ? ["you've completed " + completed + " levels.", "", ...(Board.open ? ["", "", "", "", ""] :
       [...Board.list.map((row, i) => (i + 1) + ".  " + row.name + "  " + row.score), "", (phone ? "tap" : "click or press space") + " for ten new levels."])]
    : ["get the blue circle to the white one.", "dodge the red ones.", "",
       phone ? "hold a finger down to move." : "move with wasd or the arrow keys.",
       phone ? "tap to start." : "click or press space to start."];
  let title = min(width / 5, height / 5, 150);
  let size = constrain(min(width / 24, (height - BAR - title * 1.5) / (lines.length * 1.5 + 1)), 11, 28);
  let y = (height + BAR) / 2 - (title + size * 1.5 * lines.length) / 2 + title / 2;
  fill("white");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(title);
  text(state == "done" ? "all ten!" : "tengen", width / 2, y);
  textSize(size);
  for(let i = 0; i < lines.length; i++) {
    text(lines[i], width / 2, y + title * 0.75 + size + i * size * 1.5);
  }
}

function go() {
  if(state == "playing" || Board.open) {
    return;
  }
  startGame();
}

function mousePressed() {
  go();
}

function keyPressed() {
  // Typing initials should not start or steer the game
  if(Board.open) {
    return;
  }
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
