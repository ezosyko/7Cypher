initJeu();

function initJeu() {

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  // [MODIF] resizeCanvas() appelée immédiatement + sur resize fenêtre
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width  = rect.width;
    canvas.height = rect.height;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const PIPE_WIDTH      = 60; // [MODIF] était 100 (sed avait raté sur ce fichier)
  const GAP             = 220;
  const PLAYER_X        = 120;
  const EFFECT_INTERVAL = 200;
  const PLAYER_SCALE = 0.02;

  let y, vy = 0;
  let pipes   = [];
  let score   = 0;
  let best    = 0;
  let timer   = 0;
  let running = false;

  let flipHorizontal = false;
  let rotation       = 0;
  let rotationSpeed  = 0;
  let effectTimer    = 0;

  // [MODIF] rayon dynamique (H * 0.035) au lieu de 12px fixe
  function playerRadius() { return Math.round(canvas.height * PLAYER_SCALE); }

  function initPos() { y = canvas.height / 2; }
  spawnFirstPipe(); // [MODIF] premier obstacle placé dès le départ
  initPos();

  function randomEffect() {
    let r = Math.random();
    flipHorizontal = false; rotationSpeed = 0;
    if (r < 0.33)      { flipHorizontal = true; }
    else if (r < 0.66) { rotationSpeed = (Math.random() - 0.5) * 0.3; }
  }

  function flap() { running = true; vy = -9; }
  document.addEventListener("keydown", e => { if (e.code === "Space") flap(); });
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
    let margin = 80;
    let gapY = Math.random() * (H - GAP - margin * 2) + margin;
    pipes.push({ x: W, gapY, passed: false });
  }

  /* RESET */
  function reset() {
    if (score > best) best = score;
    // [MODIF] envoie le best au menu + manquait complètement dans l'original
    window.parent.postMessage({ type: "score", value: best }, "*");
    y = canvas.height / 2;
    vy = 0; pipes = []; score = 0; running = false;
    spawnFirstPipe(); // [MODIF] repart avec un obstacle déjà en place
    timer = 0; flipHorizontal = false; rotation = 0; rotationSpeed = 0; effectTimer = 0;
  }

  /* LOOP */
  function loop() {
    requestAnimationFrame(loop);
    // [MODIF] W et H relus à chaque frame (dynamiques)
    const W = canvas.width, H = canvas.height;
    const R = playerRadius();

    ctx.save();
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#65737a"); g.addColorStop(1, "#a7adba");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    if (running) {
      vy += 0.35; y += vy;
      timer += 1 / 60;
      effectTimer++;
      if (effectTimer >= EFFECT_INTERVAL) { effectTimer = 0; randomEffect(); }

      // [MODIF] seuil W * 0.22 → espacement dynamique, 3-4 obstacles visibles
      if (pipes.length === 0 || pipes[pipes.length - 1].x < W - W * 0.22) spawnPipe();
      pipes.forEach(p => p.x -= 2.2);
      rotation += rotationSpeed;
      rotationSpeed *= 0.98;
    }

    ctx.translate(W / 2, H / 2);
    ctx.rotate(rotation);
    if (flipHorizontal) ctx.scale(-1, 1);
    ctx.translate(-W / 2, -H / 2);

    pipes.forEach(p => {
      drawPipe(p.x, 0, PIPE_WIDTH, p.gapY);
      // [MODIF] hauteur pipe bas corrigée
      drawPipe(p.x, p.gapY + GAP, PIPE_WIDTH, H - (p.gapY + GAP));
    });

    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(PLAYER_X, y, R, 0, Math.PI * 2); // [MODIF] rayon R dynamique
    ctx.fill();

    ctx.restore();

    pipes.forEach(p => {
      if (!p.passed && p.x + PIPE_WIDTH < PLAYER_X) { p.passed = true; score++; }
      // [MODIF] collision utilise R dynamique
      let collisionX = PLAYER_X + R > p.x && PLAYER_X - R < p.x + PIPE_WIDTH;
      let inGap = y > p.gapY && y < p.gapY + GAP;
      if (collisionX && !inGap) reset();
    });
    pipes = pipes.filter(p => p.x > -PIPE_WIDTH);

    // [MODIF] message de départ ajouté (manquait dans l'original)
    ctx.fillStyle = "#c0c5ce";
    ctx.font = "bold 26px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Score : " + score, 20, 40);
    ctx.textAlign = "center";
    let timeLeft = Math.ceil((EFFECT_INTERVAL - effectTimer) / 60);
    ctx.fillText("Prochain effet : " + timeLeft + "s", W / 2, 40);
    ctx.textAlign = "right";
    ctx.fillText("Best : " + best, W - 20, 40);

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
