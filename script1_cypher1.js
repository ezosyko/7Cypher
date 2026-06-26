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

  const PIPE_WIDTH = 60;
  const GAP        = 220;
  const PLAYER_X   = 120;
  const PLAYER_SCALE = 0.02;

  let y, vy = 0;
  let pipes   = [];
  let score   = 0;
  let best    = 0;
  let running = false;
  let timer   = 0;

  // [MODIF] rayon dynamique (H * 0.035) au lieu de 12px fixe
  // → joueur légèrement plus grand et proportionnel à la hauteur du canvas
  function playerRadius() { return Math.round(canvas.height * PLAYER_SCALE); }

  function initPos() { y = canvas.height / 2; }
  spawnFirstPipe(); // [MODIF] premier obstacle placé dès le départ
  initPos();

  /* CONTROLES */
  function flap() { running = true; vy = -9; }
  document.addEventListener("keydown", e => { if (e.code === "Space") flap(); });
  canvas.addEventListener("click", flap);

  /* PIPES */

  // [MODIF] spawn initial à x = W * 0.5 (milieu du canvas)
  // → réduit de moitié le vide sans obstacle au démarrage et après reset
  function spawnFirstPipe() {
    const W = canvas.width, H = canvas.height;
    const margin = 80;
    const gapY = Math.random() * (H - GAP - margin * 2) + margin;
    pipes.push({ x: Math.round(W * 0.5), gapY, passed: false });
  }

  function spawnPipe() {
    const W = canvas.width, H = canvas.height;
    let margin = 80;
    let gapY = Math.random() * (H - GAP - margin * 2) + margin;
    pipes.push({ x: W, gapY, passed: false });
  }

  /* RESET */
  function reset() {
    if (score > best) best = score;
    // [MODIF] envoie le best au menu (et non le dernier score)
    window.parent.postMessage({ type: "score", value: best }, "*");
    y = canvas.height / 2;
    vy = 0; pipes = []; score = 0; running = false;
    spawnFirstPipe(); // [MODIF] repart avec un obstacle déjà en place
    timer = 0;
  }

  /* LOOP */
  function loop() {
    requestAnimationFrame(loop);
    // [MODIF] W et H relus à chaque frame (dynamiques, pas figés au démarrage)
    const W = canvas.width, H = canvas.height;
    const R = playerRadius();

    ctx.fillStyle = "#65737e";
    ctx.fillRect(0, 0, W, H);

    if (running) {
      vy += 0.35; y += vy;
      timer += 1 / 60;

      // [MODIF] seuil W * 0.22 au lieu de W - 250 fixe
      // → espacement dynamique, garantit 3-4 obstacles visibles simultanément
      if (pipes.length === 0 || pipes[pipes.length - 1].x < W - W * 0.22) {
        spawnPipe();
      }
      pipes.forEach(p => p.x -= 2.2);
    }

    /* DRAW PIPES */
    pipes.forEach(p => {
      drawPipe(p.x, 0, PIPE_WIDTH, p.gapY);
      // [MODIF] hauteur pipe bas = H - (gapY + GAP) au lieu de H
      // → évite que le pipe bas dépasse le bas du canvas
      drawPipe(p.x, p.gapY + GAP, PIPE_WIDTH, H - (p.gapY + GAP));
    });

    /* JOUEUR */
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(PLAYER_X, y, R, 0, Math.PI * 2); // [MODIF] rayon R dynamique
    ctx.fill();

    /* COLLISIONS */
    pipes.forEach(p => {
      if (!p.passed && p.x + PIPE_WIDTH < PLAYER_X) { p.passed = true; score++; }
      // [MODIF] collision utilise R dynamique au lieu de 12 fixe
      let collisionX = PLAYER_X + R > p.x && PLAYER_X - R < p.x + PIPE_WIDTH;
      let inGap = y > p.gapY && y < p.gapY + GAP;
      if (collisionX && !inGap) reset();
    });
    pipes = pipes.filter(p => p.x > -PIPE_WIDTH);

    /* HUD */
    ctx.fillStyle = "#c0c5ce";
    ctx.font = "bold 26px Arial";
    ctx.textAlign = "left";   ctx.fillText("Score : " + score, 20, 40);
    ctx.textAlign = "center"; ctx.fillText("Temps : " + Math.floor(timer), W / 2, 40);
    ctx.textAlign = "right";  ctx.fillText("Best : " + best, W - 20, 40);

    if (!running) {
      ctx.fillStyle = "white"; ctx.textAlign = "center"; ctx.font = "28px Arial";
      ctx.fillText("Clique ou espace", W / 2, H / 2);
    }
  }

  function drawPipe(x, y, w, h) {
    ctx.fillStyle = "#222021";
    ctx.fillRect(x, y, w, h);
  }

  loop();
}
