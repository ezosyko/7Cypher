let unlockedLevel = 1;
let currentLevel = 1;

// stocke le BEST de chaque niveau (et non le dernier score)
let scores = [0, 0, 0, 0, 0, 0, 0];

/* ===================== */
/* LIENS JEUX */
/* ===================== */

const games = {
  1: "cypher1.html",
  2: "cypher2.html",
  3: "cypher3.html",
  4: "cypher4.html",
  5: "cypher5.html",
  6: "cypher6.html",
  7: "cypher7.html"
};

const levelNames = {
  1: "Cypher 1 - Classic",
  2: "Cypher 2 - Left & Right",
  3: "Cypher 3 - Circus",
  4: "Cypher 4 - Speed challenge",
  5: "Cypher 5 - Reversed",
  6: "Cypher 6 - Mixed",
  7: "Cypher 7 - 7Chaos"
};

/* ===================== */
/* MENU */
/* ===================== */

function initMenu() {
  let container = document.getElementById("levels");
  container.innerHTML = "";

  for (let i = 1; i <= 7; i++) {
    let btn = document.createElement("button");
    btn.innerText = i;

    if (i > unlockedLevel) {
      btn.classList.add("locked");
    }

    if (i === currentLevel) {
      btn.classList.add("active");
    }

    btn.onclick = () => loadGame(i);
    container.appendChild(btn);
  }

  updateProgress();
}

/* ===================== */
/* LOAD GAME */
/* ===================== */

function loadGame(level) {
  if (level > unlockedLevel) {
    alert("🔒 Level Locked (20 points to unlock)");
    return;
  }

  currentLevel = level;
  document.getElementById("gameFrame").src = games[level];
  document.getElementById("levelName").innerText = levelNames[level];
  initMenu();
}

/* ===================== */
/* SCORE DES JEUX
   CORRIGÉ : on reçoit le best depuis les scripts enfants.
   On ne met à jour scores[] que si la valeur reçue est supérieure
   au best déjà enregistré (double sécurité). */
/* ===================== */

window.addEventListener("message", (event) => {
  if (event.data.type === "score") {
    let receivedBest = event.data.value;

    // ne garder que le meilleur
    if (receivedBest > scores[currentLevel - 1]) {
      scores[currentLevel - 1] = receivedBest;
    }

    let best = scores[currentLevel - 1];

    // débloquer le niveau suivant si le best atteint 30
    if (best >= 20 && currentLevel === unlockedLevel) {
      unlockedLevel++;
      alert("New level is unlocked !");
    }

    updateProgress();
    initMenu();
  }
});

/* ===================== */
/* PROGRESSION
   Affiche le best (et non le dernier score) */
/* ===================== */

function updateProgress() {
  let best = scores[currentLevel - 1];
  let txt = `Unlocked : ${unlockedLevel}/7`;

  if (best > 0) {
    txt += ` | Best : ${best}/20`;
  }

  document.getElementById("progress").innerText = txt;
}

/* ===================== */
/* INIT */
/* ===================== */

window.onload = () => {
  initMenu();
  loadGame(1);
};
