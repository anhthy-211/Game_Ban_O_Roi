const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const restartBtn = document.getElementById("restartBtn");

// ✅ Nút điều khiển
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const shootBtn = document.getElementById("shootBtn");

const W = canvas.width;
const H = canvas.height;

let player, bullets, blocks, score, lives, frame, running;
let shooting = false;
let lastShotTime = 0;

function initGame() {
  player = {
    x: W/2 - 25,
    y: H - 40,
    w: 50,
    h: 15,
    speed: 7
  };
  bullets = [];
  blocks = [];
  score = 0;
  lives = 3;
  frame = 0;
  running = true;
  shooting = false;
  lastShotTime = 0;
  restartBtn.style.display = "none";
}

function drawPlayer(){
  ctx.fillStyle = "cyan";
  ctx.fillRect(player.x, player.y, player.w, player.h);
}

function drawBullets(){
  ctx.fillStyle = "yellow";
  bullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));
}

function drawBlocks(){
  ctx.fillStyle = "tomato";
  blocks.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));
}

function drawHUD(){
  ctx.fillStyle = "#fff";
  ctx.font = "18px Arial";
  ctx.fillText("Điểm: " + score, 10, 20);
  ctx.fillText("Mạng: " + lives, W - 100, 20);
}

function spawnBlock(){
  let size = 30;
  let x = Math.random() * (W - size);
  blocks.push({
    x: x,
    y: -size,
    w: size,
    h: size,
    vy: 1 + Math.random()*1.5
  });
}

function update(){
  frame++;
  if(frame % 200 === 0){
    spawnBlock();
  }

  // bắn
  if (shooting && running) {
    let now = Date.now();
    if (now - lastShotTime > 100) {
      bullets.push({
        x: player.x + player.w/2 - 2,
        y: player.y,
        w: 4,
        h: 10,
        vy: 6
      });
      lastShotTime = now;
    }
  }

  // đạn
  bullets.forEach((b,i) => {
    b.y -= b.vy;
    if(b.y + b.h < 0) bullets.splice(i,1);
  });

  // blocks
  blocks.forEach((b,i) => {
    b.y += b.vy;
    if(b.y > H){
      blocks.splice(i,1);
      lives--;
      if(lives <= 0){
        running = false;
        restartBtn.style.display = "block";
      }
    }
  });

  // va chạm
  for(let i=blocks.length-1; i>=0; i--){
    for(let j=bullets.length-1; j>=0; j--){
      let b = blocks[i];
      let bl = bullets[j];
      if(bl.x < b.x+b.w && bl.x+bl.w > b.x && bl.y < b.y+b.h && bl.y+bl.h > b.y){
        blocks.splice(i,1);
        bullets.splice(j,1);
        score++;
        break;
      }
    }
  }
}

function draw(){
  ctx.clearRect(0,0,W,H);
  drawPlayer();
  drawBullets();
  drawBlocks();
  drawHUD();

  if(!running){
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0, H/2-40, W, 80);
    ctx.fillStyle = "#fff";
    ctx.font = "28px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", W/2, H/2);
  }
}

function loop(){
  if(running){
    update();
  }
  draw();
  requestAnimationFrame(loop);
}

// Bàn phím
document.addEventListener("keydown", e => {
  if(e.key === "ArrowLeft"){
player.x = Math.max(0, player.x - player.speed);
  } else if(e.key === "ArrowRight"){
    player.x = Math.min(W-player.w, player.x + player.speed);
  } else if(e.key === " "){
    shooting = true;
  }
});
document.addEventListener("keyup", e => {
  if(e.key === " "){
    shooting = false;
  }
});

// ✅ Nút điều khiển bằng chuột/touch
leftBtn.addEventListener("mousedown", () => { player.x = Math.max(0, player.x - player.speed*2); });
rightBtn.addEventListener("mousedown", () => { player.x = Math.min(W-player.w, player.x + player.speed*2); });
shootBtn.addEventListener("mousedown", () => { shooting = true; });
shootBtn.addEventListener("mouseup", () => { shooting = false; });
shootBtn.addEventListener("mouseleave", () => { shooting = false; });

// Restart
restartBtn.addEventListener("click", () => {
  initGame();
});

// Start
initGame();
loop();