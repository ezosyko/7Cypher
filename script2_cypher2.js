const ZOOM = 0.7;

initJeu();

function initJeu() {

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  let flip = false; // [MODIF] état du miroir
  let flipTimer = 0; // [MODIF] temps écoulé depuis le dernier flip

  // [MODIF] premier flip aléatoire entre 3 et 8 secondes
  let flipInterval = 3000 + Math.random() * 5000;

  // [MODIF] resizeCanvas() appelée immédiatement + sur resize fenêtre
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width  = rect.width;
    canvas.height = rect.height;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const PIPE_WIDTH = 60;
  const GAP        = 220;
  const PLAYER_SCALE = 0.02;

  let x = 120, vx = 0;
  let y, vy = 0;
  let pipes   = [];
  let score   = 0;
  let best    = 0;
  let running = false;

  // [MODIF] rayon dynamique (H * 0.035) au lieu de 12px fixe
  function playerRadius() { return Math.round(canvas.height * PLAYER_SCALE); }

  function initPos() { y = canvas.height / 2; }
  spawnFirstPipe(); // [MODIF] premier obstacle placé dès le départ
  initPos();

  /* CONTROLES */
  function flap() { running = true; vy = -9; }
  document.addEventListener("keydown", e => {
    if (e.code === "Space")      flap();
    if (e.code === "ArrowLeft")  vx = -5;
    if (e.code === "ArrowRight") vx = 5;
  });
  document.addEventListener("keyup", e => {
    if (e.code === "ArrowLeft" || e.code === "ArrowRight") vx = 0;
  });
  canvas.addEventListener("click", flap);

  /* PIPES */

  // [MODIF] spawn initial à x = W * 0.5 pour réduire le vide de départ
  function spawnFirstPipe() {
    const W = canvas.width, H = canvas.height;
    const margin = 80;
    const gapY = Math.random() * (H - GAP - margin * 2) + margin;
    pipes.push({ x: Math.round(W * 0.5), gapY, passed: false });
  }

  function spawnPipe() {
    const W = canvas.width, H = canvas.height;
    let gapY = Math.random() * (H - GAP - 160) + 80;
    pipes.push({ x: W, gapY, passed: false });
  }

  /* RESET */
  function reset() {
    if (score > best) best = score;
    // [MODIF] envoie le best au menu (et non le dernier score)
    window.parent.postMessage({ type: "score", value: best }, "*");
    x = 120; y = canvas.height / 2;
    vy = 0; vx = 0; pipes = []; score = 0; running = false;
    spawnFirstPipe(); // [MODIF] repart avec un obstacle déjà en place
  }

  /* LOOP */
  function loop() {
    requestAnimationFrame(loop);
    // [MODIF] W et H relus à chaque frame (dynamiques)
    const W = canvas.width, H = canvas.height;
    const R = playerRadius();

    ctx.fillStyle = "#65737e";
    ctx.fillRect(0, 0, W, H);

    flipTimer += 16; // ~1 frame à 60fps
  if (flipTimer >= flipInterval) {
    flip = !flip;
    flipTimer = 0;
    flipInterval = 3000 + Math.random() * 5000; // 3 à 8 s
  }

if (flip) {
  ctx.save();
  ctx.translate(W, 0);
  ctx.scale(-1, 1);
}

    if (running) {
      vy += 0.35; y += vy;
      x += vx;
      if (x < R)     x = R;
      if (x > W - R) x = W - R;

      // [MODIF] seuil W * 0.22 → espacement dynamique, 3-4 obstacles visibles
      if (pipes.length === 0 || pipes[pipes.length - 1].x < W - W * 0.22) spawnPipe();
      pipes.forEach(p => p.x -= 2.2);
    }

    if (flip) ctx.restore();

    pipes.forEach(p => {
      drawPipe(p.x, 0, PIPE_WIDTH, p.gapY);
      // [MODIF] hauteur pipe bas corrigée
      drawPipe(p.x, p.gapY + GAP, PIPE_WIDTH, H - (p.gapY + GAP));
    });

    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2); // [MODIF] rayon R dynamique
    ctx.fill();

    pipes.forEach(p => {
      if (!p.passed && p.x + PIPE_WIDTH < x) { p.passed = true; score++; }
      // [MODIF] collision utilise R dynamique
      let collisionX = x + R > p.x && x - R < p.x + PIPE_WIDTH;
      let inGap = y > p.gapY && y < p.gapY + GAP;
      if (collisionX && !inGap) reset();
    });
    pipes = pipes.filter(p => p.x > -PIPE_WIDTH);

    ctx.fillStyle = "#c0c5ce";
    ctx.font = "bold 26px Arial";
    ctx.textAlign = "left";  ctx.fillText("Score : " + score, 20, 40);
    ctx.textAlign = "right"; ctx.fillText("Best : " + best, W - 20, 40);

    if (!running) {
      ctx.fillStyle = "white"; ctx.textAlign = "center"; ctx.font = "28px Arial";
      ctx.fillText("Appuie pour jouer", W / 2, H / 2);
    }
  }

  function drawPipe(x, y, w, h) {
    ctx.fillStyle = "#222021";
    ctx.fillRect(x, y, w, h);
  }

  loop();
}
