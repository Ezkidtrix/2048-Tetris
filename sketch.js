// noprotect
let grid, tileGrid;

let lastX = 2, lastY = 0;
let minPower = 1, maxPower = 5;

let score = 0;
let gameOver = false;

let frames = 0;
let moves = 0, taps = 0;

let paused = false;
let pauseBtn, resetBtn;

let tileSize = 60;
let colors = {}, sizes = {};

let combining = false, moving = false;
let fallSpeed = 0.25, softSpeed = 12, softDrop = false;

let dropped = false;
let nextValue = null, sessionTime = 0;

let layout;
let baseColors = [
  "#FF008C", 
  "#990054", 
  "#FCA566", 
  "#B86209", 
  "#FF8080", 
  "#CE0000",
  "#f4d33c",
  "#e99f0f",
  "#00BEFf",
  "#0053Ff",
  "#9645dd",
  "#5c149b",
  "#FE75D1",
  "#00D914",
  "#029A10",
  "#A1A1A1",
  "#787878"
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  layout = getLayout();
  tileSize = layout.tileSize;
  
  init(false);
}

function draw() {
  background(255, 100, 100);
  
  layout = getLayout();
  tileSize = layout.tileSize;
  
  if (grid) display();
  if (!gameOver && !paused && !combining) {
    move();
    if (focused) sessionTime += deltaTime;
  }
  
  pauseBtn.elt.innerHTML = paused ? 
    `<svg viewBox="0 0 64 64" preserveAspectRatio="xMidYMid meet"><polygon fill="#fff" points="22,16 22,48 46,32"/></svg>` :
    `<svg viewBox="0 0 64 64" preserveAspectRatio="xMidYMid meet"><rect fill="#fff" x="20" y="16" width="8" height="32"/><rect fill="#fff" x="36" y="16" width="8" height="32"/></svg>`;
}

function getLayout() {
  let cols = 5, rows = 7;
  let w = width, h = height;

  let mxTileWidth = w / (cols + 2);
  let mxTileHeight = h / (rows + 6);

  let tileSize = min(mxTileWidth, mxTileHeight);
  let boardW = cols * tileSize, boardH = rows * tileSize;
  
  let boardX = width / 2 - boardW / 2;
  let boardY = height / 2 - boardH / 2;

  return {
    tileSize,
    boardX,
    boardY,
    boardW,
    boardH,
    cols,
    rows
  };
}

async function init(e) {
  if (!e) {
    grid = createGrid();
    tileGrid = createGrid();
    
    newTile();
  } else paused = true;
  
  pauseBtn = createButton(`<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" viewBox="0 0 64 64"><rect fill="#fff" x="8" y="10" width="6" height="24"/><rect fill="#fff" x="18" y="10" width="6" height="24"/></svg>`);

  pauseBtn.style("outline", "none");
  pauseBtn.style("cursor", "pointer");
  
  pauseBtn.size(tileSize, tileSize);
  pauseBtn.position(width - tileSize * 1.2, tileSize * 0.3);
  
  pauseBtn.style("background", "lime");
  pauseBtn.style("border-radius", "5px");
  pauseBtn.style("border", "2px solid rgb(0, 200, 0)");
  
  pauseBtn.mousePressed(() => {
    paused = paused === false ? true : false;
  });
  
  pauseBtn.style("padding", "0");
  pauseBtn.style("display", "flex");
  
  pauseBtn.style("align-items", "center");
  pauseBtn.style("justify-content", "center");
  
  resetBtn = createButton(`<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" viewBox="0 0 32 32" xml:space="preserve"><path d="M29 18c0 3.472-1.353 6.736-3.808 9.192S19.473 31 16 31a12.92 12.92 0 0 1-9.192-3.807C4.353 24.737 3 21.472 3 18s1.353-6.737 3.808-9.192A12.9 12.9 0 0 1 16 5h2.172l-1.586-1.586A2 2 0 1 1 19.414.586l5 5a2 2 0 0 1 0 2.828l-5 5a2.01 2.01 0 0 1-2.828 0 2 2 0 0 1 0-2.828L18.172 9H16a8.94 8.94 0 0 0-6.364 2.636C7.937 13.336 7 15.596 7 18s.937 4.664 2.636 6.364A8.94 8.94 0 0 0 16 27a8.94 8.94 0 0 0 6.364-2.636A8.95 8.95 0 0 0 25 18a2 2 0 0 1 4 0" style="fill:#fff"/></svg>`);
  resetBtn.mousePressed(reset);
  
  resetBtn.style("outline", "none");
  resetBtn.style("cursor", "pointer");
  
  resetBtn.size(tileSize, tileSize);
  resetBtn.position(width - tileSize * 1.2, tileSize * 1.6);
  
  resetBtn.style("background", "red");
  resetBtn.style("border-radius", "5px");
  resetBtn.style("border", "2px solid rgb(200, 0, 0)");
  
  fixButton(pauseBtn);
  fixButton(resetBtn);
  
  let style = document.createElement("style");
  style.innerHTML = `
    button svg {
      width: 72%;
      height: 72%;
      display: block;
    }
  `;
  
  document.head.appendChild(style);
  loaded = true;
}

function fixButton(btn) {
  btn.style("padding", "0");
  btn.style("display", "flex");
  btn.style("align-items", "center");
  btn.style("justify-content", "center");
  btn.style("line-height", "0");
  btn.style("font-size", "0");
  btn.style("box-sizing", "border-box");
}

function display() {
  let offsetX = layout.boardX, offsetY = layout.boardY;
  fill(75);
  
  stroke(50);
  strokeWeight(5);
  
  rectMode("center");
  rect(offsetX + tileSize * grid.length / 2, offsetY + tileSize * grid[0].length / 2, tileSize * grid.length, tileSize * grid[0].length, 5);
  
  line(offsetX + tileSize, offsetY, offsetX + tileSize, offsetY + (tileSize * grid[0].length));
  line(offsetX + tileSize * 2, offsetY, offsetX + tileSize * 2, offsetY + (tileSize * grid[0].length));
  line(offsetX + tileSize * 3, offsetY, offsetX + tileSize * 3, offsetY + (tileSize * grid[0].length));
  line(offsetX + tileSize * 4, offsetY, offsetX + tileSize * 4, offsetY + (tileSize * grid[0].length));
  
  textAlign("center", "center");
  textFont("font");
  textSize(25);
  
  fill(255);
  noStroke();

  let scoreY = layout.boardY - 20;
  let sessionY = layout.boardY + layout.boardH + 25;
  
  let rangeY = sessionY + 50;
  
  let [mn, mx] = [2 ** minPower, 2 ** maxPower];
  let [fmn, fmx] = [format(colors[mn]), format(colors[mn])];
  
  let arrow = (x, y, s) => {
    push();
    translate(x, y);
    
    line(-s * 0.5, 0, s * 0.4, 0);
    line(s * 0.4, 0, s * 0.2, -s * 0.2);
    
    line(s * 0.4, 0, s * 0.2, s * 0.2);
    pop();
  };
  
  fill(getCached(mn).c);
  rect(width / 2 - tileSize, rangeY, tileSize * 0.9, tileSize * 0.9, 5);
  
  fill(getCached(mx).c);
  rect(width / 2 + tileSize, rangeY, tileSize * 0.9, tileSize * 0.9, 5);
  
  fill(255);
  textSize(getCached(mn).s * 0.85);
  text(format(mn), width / 2 - tileSize, rangeY);
  
  textSize(getCached(mx).s * 0.85);
  text(format(mx), width / 2 + tileSize, rangeY);
  
  stroke(255);
  strokeWeight(4);
  strokeCap(ROUND);
  arrow(width / 2, rangeY, tileSize * 0.4);
  
  noStroke();
  fill(Object.values(hexRGB(getCached(nextValue).c, 100)));
  rect(
    offsetX + tileSize / 2 + lastX * tileSize, offsetY + tileSize / 2, 
    tileSize * 0.75, tileSize * 0.75, 5
  );
  
  fill(255, 100);
  textSize(getCached(nextValue).s * 0.8);
  text(format(nextValue), offsetX + tileSize / 2 + lastX * tileSize, offsetY + tileSize / 2);
  
  for (let x = 0; x < grid.length; x++) {
    for (let y = 0; y < grid[x].length; y++) {
      let tile = grid[x][y];
      
      let tv = tile.v;
      let scl = tile.tileSize;
      
      if (tv > 0) {
        noStroke();
        fill(getCached(tv).c);
        
        rectMode("center");
        rect(tile.x + scl / 2 - (scl - tileSize) / 2, tile.y + scl / 2 - (scl - tileSize) / 2, scl - 5, scl - 5, 2);
        
        textSize(getCached(tv).s);
        textAlign("center", "center");
        
        textFont("font");
        textStyle("bold");

        fill(255);
        noStroke();

        text(format(tv), tile.x + tileSize / 2, tile.y + tileSize / 2);
      }
    }
  }
  
  for (let x = 0; x < tileGrid.length; x++) {
    for (let y = 0; y < tileGrid[x].length; y++) {
      let tile = tileGrid[x][y];
      
      let tv = tile.v;
      let tileSize = tile.tileSize;
      
      if (tv > 0) {
        noStroke();
        fill(getCached(tv).c);
        
        rectMode("center");
        rect(tile.x + tileSize / 2, tile.y + tileSize / 2, tileSize - 5, tileSize - 5, 2);
        
        textSize(getCached(tv).s);
        textAlign("center", "center");
        
        textFont("font");
        textStyle("bold");

        fill(255);
        noStroke();

        text(format(tv), tile.x + tileSize / 2, tile.y + tileSize / 2);
      }
    }
  }
  
  displayGhostTile();
  
  textAlign("center", "center");
  textFont("font");
  textSize(25);
  
  fill(255);
  noStroke();
  
  text("Score: " + format(score), width / 2, scoreY);
  text("Press Esc to Reset", width / 2, scoreY - 30);
  
  text("Session Time: " + formatTime(sessionTime), width / 2, sessionY);
}

function displayGhostTile() {
  let tile = tileGrid.flat().find(o => o.v > 0);
  
  if (tile && !dropped) { 
    let offsetX = layout.boardX, offsetY = layout.boardY;
    let c = hexRGB(getCached(tile.v).c) || { r: 0, g: 0, b: 0 };
    
    let tileX = lastX * tileSize + offsetX;
    let tileY = getEndY(lastX) * tileSize + offsetY;
    
    noStroke();
    fill(c.r, c.g, c.b, 40);

    rectMode("center");
    rect(tileX + tileSize / 2, tileY + tileSize / 2, tileSize - 5, tileSize - 5, 2);

    textSize(getCached(tile.v).s);
    textAlign("center", "center");

    textFont("font");
    textStyle("bold");

    fill(255, 40);
    noStroke();

    text(format(tile.v), tileX + tileSize / 2, tileY + tileSize / 2);
  }
  
  displayCombos(tile);
}

function displayCombos(tile) {
  if (dropped) return;
  
  let [x, y] = [lastX, getEndY(lastX)];
  let sources = getCombos(tile.v, x, y);
  
  let xoff = layout.boardX;
  let yoff = layout.boardY;
  
  if (sources) {
    for (let source of sources) {
      let tileX = source.x * tileSize + xoff;
      let tileY = source.y * tileSize + yoff;
      
      noFill();
      let glowState = 90 + sin(frameCount * 0.13) * 90;
      
      stroke(255, glowState);
      strokeWeight(3);
      
      rectMode("center");
      rect(tileX + tileSize / 2, tileY + tileSize / 2, tileSize - 5, tileSize - 5, 2);

      textSize(getCached(tile.v).s);
      textAlign("center", "center");

      textFont("font");
      textStyle("bold");

      fill(255, 40);
      noStroke();

      text(format(tile.v), tileX + tileSize / 2, tileY + tileSize / 2);
    }
  }
}

function getCombos(v, x, y) {
  let count = 1;
  let sources = [];

  if (x > 0 && grid[x - 1][y].v === v) {
    count++;
    sources.push({ x: x - 1, y });
  }

  if (x < grid.length - 1 && grid[x + 1][y].v === v) {
    count++;
    sources.push({ x: x + 1, y });
  }

  if (y < grid[0].length - 1 && grid[x][y + 1].v === v) {
    count++;
    sources.push({ x, y: y + 1 });
  }

  if (count < 2) return null;
  return sources;
}

function hexRGB(h, a = 255) {
  let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(h);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
    a
  } : { r: 0, g: 0, b: 0, a };
}

function format(n) {
  if (n < 1e6) return n.toLocaleString();

  let u = ["M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc", "Ud", "Dd", "Td", "Qad", "Qid", "Sxd", "Spd", "Ocd", "Nod", "Vg", "Uvg", "Dvg", "Tvg", "Qavg", "Qivg", "Tg", "Utg", "Dtg", "Ttg", "Qatg", "Qitg", "Qag", "Uqag", "Dqag", "Tqag", "Qaqag", "Qiqag", "Sg", "Usg", "Dsg", "Tsg", "Qasg", "Qisg", "Og", "Uog", "Dog", "Tog", "Qaog", "Qiog", "Ng", "Ung", "Dng", "Tng", "Qang", "Qing", "Ce"];
  let tier = floor(Math.log10(n) / 3) - 2;
  
  if (tier < 0) tier = 0;
  if (tier >= u.length) return n.toExponential(2);

  let value = n / pow(10, (tier + 2) * 3);
  return value.toFixed(value < 10 ? 2 : value < 100 ? 1 : 0).replace(/\.0+$/, "") + u[tier];
}

function getCached(v) {
  if (!sizes[v]) sizes[v] = v > 0 ? getSize(format(v)) : 0;
  if (!colors[v]) colors[v] = v > 0 ? baseColors[
    (log2(v) - 1) % baseColors.length
  ] : "#969696";
  
  return { s: sizes[v], c: colors[v] };
}

function log2(n) {
  return Math.log2(n);
}

function getEndY(x) {
  for (let y = grid[x].length - 1; y >= 0; y--) {
    if (grid[x][y].v === 0) return y;
  }
  
  return 0;
}

function keyPressed() {
  let k = key.toLowerCase();
  
  if (loaded) {
    let x = lastX, y = lastY;

    if (!gameOver && !paused) {
      if (k === "a" || k === "arrowleft") {
        if (tileGrid[x - 1] !== undefined && grid[x - 1][y].v === 0) {
          tileGrid[x - 1][y].v = tileGrid[x][y].v;
          tileGrid[x][y].v = 0;

          lastX--;
        }
      } else if (k === "d" || k === "arrowright") {
        if (tileGrid[x + 1] !== undefined && grid[x + 1][y].v === 0) {
          tileGrid[x + 1][y].v = tileGrid[x][y].v;
          tileGrid[x][y].v = 0;

          lastX++;
        }
      }
    }

    if (k === "s" && !paused || k === "arrowdown" && !paused) {
      moving = true;
      softDrop = true;
    }

    if (k === "escape") reset();
    if (k === "p") paused = paused === false ? true : false;
  }
}

function touchStarted() {
  if (!paused) {
    let offsetX = width / 2 - (grid.length * tileSize) / 2;
    let offsetY = height / 2 - (grid[0].length * tileSize) / 2 + 20;
    
    let x = mouseX, y = mouseY;
    let gx = checkX(x, y, offsetX, offsetY, grid[0].length);
    
    if (
      tileGrid[lastX][lastY + 1] !== undefined && 
      tileGrid[lastX][lastY + 1].v === 0 && 
      !paused && !moving && !combining && gx >= 0
    ) {
      if (lastX !== gx) {
        tileGrid[gx][lastY].v = tileGrid[lastX][lastY].v;
        tileGrid[lastX][lastY].v = 0;
      }

      lastX = gx;
      softDrop = true;
    }
  }
}

function checkX(x, y, xoff, yoff, len) {
  for (let i = 0; i < 5; i++) {
    if (
      x > xoff + tileSize * i && 
      x < xoff + tileSize * (i + 1) &&
      y > yoff + tileSize && 
      y < yoff + tileSize * len
    ) {
      return i;
    }
  }

  return -1;
}

async function move() {
  let x = lastX, y = floor(lastY);
  moves = 0;
  
  for (let x = 0; x < tileGrid.length; x++) {
    let offsetY = height / 2 - (grid[0].length * tileSize) / 2 + 20;
    let endY = (height / 2 - (grid[0].length * tileSize) / 2 + 20) + (tileSize * (grid[x].length - 1));
    
    let tile = tileGrid[x][0];
    let tileY = getMaxY(tileGrid[x][0]);
    
    let gy = floor(tileY) + 1;
    if (grid[x][0].v !== 0) gameOver = true;
    
    if (
      grid[x][gy] !== undefined && 
      grid[x][gy].v === 0 &&
      grid[x][0].v === 0
    ) {
      if (focused) {
        let pixelSpeed = (!softDrop ? fallSpeed : softSpeed) * tileSize;
        tile.y += (pixelSpeed * deltaTime) / 1000;
      }
    } else {
      if (
        grid[x] !== undefined && grid[x][tileY] !== undefined && 
        grid[x][0].v === 0 && tileGrid[x][0].v !== 0
      ) {
        softDrop = false;
        moving = false;
        
        grid[x][tileY].v = tileGrid[x][0].v;
        tileGrid = createGrid();
        
        if (
          (isValid(x, tileY, 0, 1) && 
          grid[x][tileY + 1].v !== 0) ||
          tileY >= grid[0].length - 2
        ) {
          await combine();
          
          if (tile.y > endY) {
            gameOver = true;
          }
        }
      }
    }
  }
}

function getMaxY(tile) {
  let offsetY = height / 2 - (grid[0].length * tileSize) / 2 + 20;
  
  for (let y = grid[0].length - 1; y >= 0; y--) {
    let tileY = round((tile.y - offsetY) / tileSize);
    if (grid[lastX][y].v === 0) return tileY;
  }
  
  return 0;
}

function combine() {
  dropped = true;
  
  let ms = 50;
  let didCombine = true;
  
  combining = true;
  moves = 0;
  
  return new Promise(async r => {
    didCombine = false;
    await moveDown();

    for (let x = 0; x < grid.length; x++) {
      for (let y = 0; y < grid[x].length; y++) {
        if (grid[x][y].v > 0) {
          let p = log2(grid[x][y].v);
          let all = getTiles(0, x, y, 0, 1, -1, 0, 1, 0);

          if (
            !all.includes(null) && 
            all[0].v === all[1].v &&
            all[1].v === all[2].v &&
            all[2].v === all[3].v &&
            all[0].v > 0
          ) {
            let [x1, x2, x3, x4] = [
              decodeX(all[0].x), 
              decodeX(all[1].x), 
              decodeX(all[2].x),
              decodeX(all[3].x)
            ];

            let p = Math.log2(all[0].v);
            grid[x1][min(y + 1, 6)].v = 2 ** (p + 3);

            grid[x1][y].v = 0;
            grid[x2][y].v = 0;
            grid[x3][y].v = 0;
            grid[x4][y].v = 0;

            score += grid[x1][min(y + 1, 6)].v;
            if (p + 3 > maxPower + 3) {
              let v = p + 3;
              [maxPower, minPower] = [v - 4, v - 8];
            }

            await sizeTile(grid[x1][y]);
            await moveDown();
            
            await delay(ms);
            didCombine = true;
            
            break;
          }
        }
      }

      if (didCombine) return combine();
    }
    
    for (let x = 0; x < grid.length; x++) {
      for (let y = 0; y < grid[x].length; y++) {
        if (grid[x][y].v > 0) {
          let left_down = getTiles(1, x, y, 0, 1, -1, 0);

          if (
            !left_down.includes(null) && 
            left_down[0].v === left_down[1].v &&
            left_down[1].v === left_down[2].v &&
            left_down[0].v > 0
          ) {
            let [x1, x2, x3] = [
              decodeX(left_down[0].x), 
              decodeX(left_down[1].x), 
              decodeX(left_down[2].x)
            ];

            let p = log2(grid[x1][y].v);
            grid[x1][min(y + 1, 6)].v = 2 ** (p + 2);

            grid[x1][y].v = 0;
            grid[x2][y].v = 0;
            grid[x3][y].v = 0;

            score += grid[x1][min(y + 1, 6)].v;
            if (p + 2 > maxPower + 3) {
              let v = p + 2;
              [maxPower, minPower] = [v - 4, v - 8];
            }

            await sizeTile(grid[x1][min(y + 1, 6)]);
            await moveDown();
            
            await delay(ms);
            didCombine = true;
            
            break;
          }

          let right_down = getTiles(1, x, y, 0, 1, 1, 0);

          if (
            !right_down.includes(null) && 
            right_down[0].v === right_down[1].v &&
            right_down[1].v === right_down[2].v &&
            right_down[0].v > 0
          ) {
            let [x1, x2, x3] = [
              decodeX(right_down[0].x), 
              decodeX(right_down[1].x), 
              decodeX(right_down[2].x)
            ];

            let p = log2(grid[x1][y].v);
            grid[x1][min(y + 1, 6)].v = 2 ** (p + 2);

            grid[x1][y].v = 0;
            grid[x2][y].v = 0;
            grid[x3][y].v = 0;

            score += grid[x1][min(y + 1, 6)].v;
            if (p + 2 > maxPower + 3) {
              let v = p + 2;
              [maxPower, minPower] = [v - 4, v - 8];
            }

            await sizeTile(grid[x1][min(y + 1, 6)]);
            await moveDown();
            
            await delay(ms);
            didCombine = true;
            
            break;
          }

          let left_right = getTiles(1, x, y, 1, 0, -1, 0);

          if (
            !left_right.includes(null) && 
            left_right[0].v === left_right[1].v &&
            left_right[1].v === left_right[2].v &&
            left_right[0].v > 0
          ) {
            let [x1, x2, x3] = [
              decodeX(left_right[0].x), 
              decodeX(left_right[1].x), 
              decodeX(left_right[2].x)
            ];

            let p = log2(grid[x1][y].v);
            grid[x1][y].v = 2 ** (p + 2);

            grid[x2][y].v = 0;
            grid[x3][y].v = 0;

            score += grid[x1][y].v;
            if (p + 2 > maxPower + 3) {
              let v = p + 2;
              [maxPower, minPower] = [v - 4, v - 8];
            }

            await sizeTile(grid[x1][y]);
            await moveDown();
            
            await delay(ms);
            didCombine = true;
            
            break;
          }
        }
      }

      if (didCombine) return combine();
    }
    
    if (didCombine) return combine();

    for (let x = 0; x < grid.length; x++) {
      for (let y = 0; y < grid[x].length; y++) {
        if (grid[x][y].v > 0) {
          let down = getTiles(2, x, y, 0, 1);

          if (down[1] !== null && down[0].v === down[1].v && down[0].v > 0) {
            let p = Math.log2(down[0].v);

            down[0].v = 0;
            down[1].v = 2 ** (p + 1);

            score += down[1].v;
            if (p + 1 > maxPower + 3) {
              let v = p + 1;
              [maxPower, minPower] = [v - 4, v - 8];
            }

            await sizeTile(down[1]);
            await moveDown();
            
            await delay(ms);
            didCombine = true;
            
            break;
          }

          let left = getTiles(2, x, y, -1, 0);

          if (!left.includes(null) && left[0].v === left[1].v && left[0].v > 0) {
            let nx = getX(decodeX(left[0].x), decodeX(left[1].x));
            let p = log2(grid[x][y].v);

            grid[nx.x1][y].v = 2 ** (p + 1);
            grid[nx.x2][y].v = 0;

            score += grid[nx.x1][y].v;
            if (p + 1 > maxPower + 3) {
              let v = p + 1;
              [maxPower, minPower] = [v - 4, v - 8];
            }

            await sizeTile(grid[nx.x1][y]);
            await moveDown();
            
            await delay(ms);
            didCombine = true;
            
            break;
          }

          let right = getTiles(2, x, y, 1, 0);

          if (!right.includes(null) && right[0].v === right[1].v && right[0].v > 0) {
            let nx = getX(decodeX(right[0].x), decodeX(right[1].x));
            let p = log2(grid[x][y].v);

            grid[nx.x1][y].v = 2 ** (p + 1);
            grid[nx.x2][y].v = 0;

            score += grid[nx.x1][y].v;
            if (p + 1 > maxPower + 3) {
              let v = p + 1;
              [maxPower, minPower] = [v - 4, v - 8];
            }

            await sizeTile(grid[nx.x1][y]);
            await moveDown();
            
            await delay(ms);
            didCombine = true;
            
            break;
          }
        }
      }

      if (didCombine) return combine();
    }

    for (let i = 0; i < 6; i++) {
      for (let x = 0; x < grid.length; x++) {
        for (let y = 0; y < grid[x].length; y++) {
          if (grid[x][y].v !== 0 && grid[x][y].v < 2 ** minPower) {
            grid[x][y].v = 0;
            return combine();
          }

          await moveDown();
        }
      }
    }
    
    combining = false;
    tileGrid = createGrid();
    
    dropped = false;
    outlineState = 0;
    
    newTile();
    r();
  });
}

async function moveDown() {
  return new Promise(async r => {
    for (let i = 0; i < 5; i++) {
      for (let x = 0; x < grid.length; x++) {
        for (let y = grid[x].length - 1; y >= 0; y--) {
          if (isValid(x, y, 0, 1) && (grid[x][y].v !== 0 && grid[x][y + 1].v === 0)) {
            let originTile = grid[x][y].v;
            
            let tileY = getMaxY(grid[x][y]);
            let offsetY = height / 2 - (grid[0].length * tileSize) / 2 + 20;
            
            tileGrid[x][y] = { ...grid[x][y] };
            let tile = tileGrid[x][y];
            
            for (let i = 0; i < tileSize * grid[0].length; i++) {
              let maxY = (tileY + 1) * tileSize + offsetY;
              
              if (tile.y < maxY) {
                grid[x][y].v = 0;
                
                let pixelSpeed = 2 * tileSize;
                tile.y += (pixelSpeed * deltaTime) / 1000;
              } else {
                tileGrid[x][y] = 0;
                grid[x][y + 1].v = originTile;
                
                break;
              }
              
              await delay(1);
            }
          }
        }
      }
    }
    
    r();
  });
}

function getX(x1, x2, refX = lastX) {
  return abs(x1 - refX) <= abs(x2 - refX) ? 
    { x1, x2 } : { x1: x2, x2: x1 };
}

function decodeX(x) {
  let offsetX = width / 2 - (grid.length * tileSize) / 2;
  return round((x - offsetX) / tileSize);
}

function getTiles(d, x, y, dx1, dy1, dx2, dy2, dx3, dy3) {
  if (d === 0) {
    return [
      grid[x][y],
      isValid(x, y, dx1, dy1) ? grid[x + dx1][y + dy1] : null,
      isValid(x, y, dx2, dy2) ? grid[x + dx2][y + dy2] : null,
      isValid(x, y, dx3, dy3) ? grid[x + dx3][y + dy3] : null
    ];
  } else if (d === 1) {
    return [
      grid[x][y],
      isValid(x, y, dx1, dy1) ? grid[x + dx1][y + dy1] : null,
      isValid(x, y, dx2, dy2) ? grid[x + dx2][y + dy2] : null
    ];
  }
  
  return [
    grid[x][y],
    isValid(x, y, dx1, dy1) ? grid[x + dx1][y + dy1] : null
  ];
}

function isValid(x, y, dx, dy) {
  return (
    grid[x + dx] !== undefined && 
    grid[x + dx][y + dy] !== undefined ? 
    true : false
  );
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function sizeTile(tile) {
  let scl = 10;
  let ms = 5;
  
  return new Promise(async r => {
    for (let i = 0; i < scl; i++) {
      tile.tileSize++;
      await delay(ms);
    }
    
    for (let i = 0; i < scl; i++) {
      tile.tileSize--;
      await delay(ms);
    }
    r();
  });
}

function findLastMove(x = lastX) {
  for (let y = grid[x].length - 1; y >= 0; y--) {
    if (grid[x][y].v === 0) return y;
  }
  
  return undefined;
}

function newTile() {
  tileGrid[lastX][0].y = layout.boardY - tileSize / 2;
  
  tileGrid[lastX][0].v = nextValue || 2 ** round(random(minPower, maxPower));
  tileGrid[lastX][0].y += fallSpeed;
  
  nextValue = 2 ** round(random(minPower, maxPower));
  lastY = 0;
}

function getSize(v) {
  let scl = 1;
    
  textSize(scl);
  textFont("sans-serif");

  while (textWidth(`${v}`) < tileSize && textAscent() + textDescent() < tileSize) {
    scl++;
    textSize(scl);
  }

  return round(scl / 1.35);
}

function formatTime(t) {
  t = t / 1000;
  let zero = x => x > 9 ? `${x}` : `0${x}`;
  
  return `${zero(floor(t / 60 / 60))}:${zero(floor(t / 60 % 60))}:${zero(floor(t % 60))}`;
}

function reset() {
  maxPower = 5;
  minPower = 1;
  
  lastX = 2;
  lastY = 0;
  
  score = 0;
  moves = 0;
  
  gameOver = false;
  paused = false;
  
  tileGrid = createGrid();
  
  for (let x = 0; x < grid.length; x++) {
    for (let y = 0; y < grid[x].length; y++) {
      grid[x][y].v = 0;
    }
  }
  
  frames = 0;
  taps = 0;
  
  sessionTime = 0;
  nextValue = null;
  
  newTile();
}

function createGrid() {
  let temp = [];
  let offsetX = layout.boardX, offsetY = layout.boardY;
  
  for (let x = 0; x < 5; x++) {
    temp[x] = [];
    for (let y = 0; y < 7; y++) {
      temp[x][y] = {
        v: 0,
        tileSize: tileSize,
        x: x * tileSize + offsetX,
        y: y * tileSize + offsetY,
        oy: y * tileSize + offsetY
      };
    }
  }
  
  return temp;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  
  layout = getLayout();
  tileSize = layout.tileSize;

  for (let x = 0; x < grid.length; x++) {
    for (let y = 0; y < grid[x].length; y++) {
      grid[x][y].x = layout.boardX + x * tileSize;
      grid[x][y].y = layout.boardY + y * tileSize;
      
      grid[x][y].oy = grid[x][y].y;
      grid[x][y].tileSize = tileSize;
    }
  }

  for (let x = 0; x < tileGrid.length; x++) {
    for (let y = 0; y < tileGrid[x].length; y++) {
      tileGrid[x][y].x = layout.boardX + x * tileSize;
      tileGrid[x][y].y = layout.boardY + y * tileSize;
      
      tileGrid[x][y].tileSize = tileSize;
    }
  }

  pauseBtn.size(tileSize, tileSize);
  pauseBtn.position(width - tileSize * 1.2, tileSize * 0.3);

  resetBtn.size(tileSize, tileSize);
  resetBtn.position(width - tileSize * 1.2, tileSize * 1.6);
}
