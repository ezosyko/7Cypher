const ZOOM = 0.7;
initJeu();

function initJeu() {

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  // [MODIF] resizeCanvas() appelée immédiatement + sur resize fenêtre
  // → le canvas s'adapte à l'espace sous les topbars au lieu d'une taille fixe
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width  = rect.width;
    canvas.height = rect.height;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = Math.min(window.innerWidth * 0.9, 600);
canvas.height = Math.min(window.innerHeight * 0.9, 800);

const W = canvas.width;
const H = canvas.height;

const PIPE_WIDTH = 60;
const GAP = 220;
const PLAYER_X = 120;
const PLAYER_SCALE = 0.02;

let y = H/2, vy = 0;
let pipes = [];
let score = 0;
let best = 0;
let running = false;

let rotation = 0;
let rotationSpeed = 0;
let flipHorizontal = false;

let speed = 2.2;
let mode = 0;
let timer = 0;

function playerRadius() { return Math.round(canvas.height * PLAYER_SCALE); }

  function initPos() { y = canvas.height / 2; }
  spawnFirstPipe(); // [MODIF] premier obstacle placé dès le départ
  initPos();

function flap(){
   running = true; vy = -9;
}

document.addEventListener("keydown", e=>{
  if(e.code==="Space") flap();
});

canvas.addEventListener("click", flap);

function spawnPipe(){
  let gapY = Math.random()*(H-GAP-160)+80;
  pipes.push({ x:W, gapY, passed:false });
}

function reset(){
  window.parent.postMessage({type:"score", value:score},"*");

  if(score > best) best = score;

  y = H/2;
  vy = 0;
  pipes = [];
  score = 0;
  running = false;

  rotation = 0;
}

function changeMode(){
  mode = Math.floor(Math.random()*4);
  speed = [1.2,2.2,4][Math.floor(Math.random()*3)];
}

function loop(){
  requestAnimationFrame(loop);

  ctx.fillStyle="#65737e";
  ctx.fillRect(0,0,W,H);

  if(running){
    vy += 0.35;
    y += vy;

    timer++;
    if(timer >= 400){
      timer = 0;
      changeMode();
    }

    if(pipes.length===0 || pipes[pipes.length-1].x < W-250){
      spawnPipe();
    }

    pipes.forEach(p=>p.x -= speed);

    // reset effets
    flipHorizontal = false;
    rotationSpeed = 0;

    if(mode === 1){
      flipHorizontal = true;
    }

    if(mode === 2){
      rotationSpeed = (Math.random()-0.5)*0.4;
    }

    if(mode === 3){
      flipHorizontal = true;
      rotationSpeed = (Math.random()-0.5)*0.4;
    }

    rotation += rotationSpeed;
  }

  ctx.save();
  ctx.translate(W/2,H/2);
  ctx.scale(ZOOM,ZOOM);
  ctx.rotate(rotation);
  if(flipHorizontal) ctx.scale(-1,1);
  ctx.translate(-W/2,-H/2);

  pipes.forEach(p=>{
    drawPipe(p.x,0,PIPE_WIDTH,p.gapY);
    drawPipe(p.x,p.gapY+GAP,PIPE_WIDTH,H);
  });

  ctx.fillStyle="white";
  ctx.beginPath();
  ctx.arc(PLAYER_X,y,12,0,Math.PI*2);
  ctx.fill();

  ctx.restore();

  pipes.forEach(p=>{
    let collisionX = PLAYER_X+12 > p.x && PLAYER_X-12 < p.x+PIPE_WIDTH;
    let inGap = y > p.gapY && y < p.gapY+GAP;

    if(!p.passed && p.x+PIPE_WIDTH < PLAYER_X){
      p.passed = true;
      score++;
    }

    if(collisionX && !inGap){
      reset();
    }
  });

  ctx.fillText("Score : "+score, 20, 40);

  ctx.fillStyle="#c0c5ce";
  ctx.font="bold 26px Arial";

  // score
  ctx.textAlign="left";
  ctx.fillText("Score : "+score, 20, 40);

  // timer
  ctx.textAlign="center";
  ctx.fillText("Time : "+Math.floor(timer), W/2, 40);

  // best
  ctx.textAlign="right";
  ctx.fillText("Best : "+best, W - 20, 40);

}

function drawPipe(x,y,w,h){
  ctx.fillStyle="#222021";
  ctx.fillRect(x,y,w,h);
}

loop();
}