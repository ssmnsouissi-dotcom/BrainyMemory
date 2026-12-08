// ===== 1. Les données du jeu =====

// 8 emojis (chacun sera utilisé 2 fois = 16 cartes)
const emojis = ["🍎", "🐱", "🚀", "⚽", "🎵", "🌈", "🍕", "🐼"];

// Variables qui changent pendant la partie
let premiereCarte = null; // première carte cliquée
let deuxiemeCarte = null; // deuxième carte cliquée
let blocage = false; // true = on empêche de cliquer (pendant la vérification)
let moves = 0; // nombre de mouvements
let pairesTrouvees = 0; // nombre de paires trouvées
let secondes = 0; // temps écoulé en secondes
let chrono = null; // stocke le setInterval du chronomètre

// ===== 2. Récupération des éléments HTML =====
const board = document.querySelector("#board");
const movesText = document.querySelector("#moves");
const timerText = document.querySelector("#timer");
const pairsText = document.querySelector("#pairs");
const victory = document.querySelector("#victory");
const victoryText = document.querySelector("#victory-text");
const restartBtn = document.querySelector("#restart-btn");
const playAgainBtn = document.querySelector("#play-again-btn");

// ===== 3. Mélanger les cartes =====
function melangerCartes() {
  // On met chaque emoji 2 fois dans un tableau
  const liste = [];
  for (let i = 0; i < emojis.length; i++) {
    liste.push(emojis[i]);
    liste.push(emojis[i]);
  }

  // Mélange avec Math.random() : on échange chaque case avec une case au hasard
  for (let i = 0; i < liste.length; i++) {
    const j = Math.floor(Math.random() * liste.length);
    const temp = liste[i];
    liste[i] = liste[j];
    liste[j] = temp;
  }
  return liste;
}

// ===== 4. Créer les 16 cartes dans la page =====
function creerPlateau() {
  board.textContent = ""; // on vide le plateau
  const liste = melangerCartes();

  for (let i = 0; i < liste.length; i++) {
    // On crée la carte avec ses deux faces
    const carte = document.createElement("div");
    carte.classList.add("card");
    carte.setAttribute("data-emoji", liste[i]); // on garde l'emoji dans la carte
    carte.innerHTML =
      '<div class="card-inner">' +
      '<div class="card-front">?</div>' +
      '<div class="card-back">' +
      liste[i] +
      "</div>" +
      "</div>";

    // Quand on clique sur la carte, on appelle retournerCarte
    carte.addEventListener("click", function () {
      retournerCarte(carte);
    });

    board.appendChild(carte);
  }
}

// ===== 5. Retourner une carte =====
function retournerCarte(carte) {
  // On ne fait rien si le jeu est bloqué ou si la carte est déjà visible
  if (blocage) return;
  if (carte.classList.contains("flipped")) return;

  // Le chronomètre démarre au tout premier clic
  if (chrono === null) {
    demarrerChrono();
  }

  carte.classList.add("flipped"); // déclenche l'animation CSS

  if (premiereCarte === null) {
    // C'est la première carte du tour
    premiereCarte = carte;
  } else {
    // C'est la deuxième carte : on compte un mouvement et on vérifie
    deuxiemeCarte = carte;
    moves++;
    movesText.textContent = moves;
    verifierPaire();
  }
}

// ===== 6. Vérifier si les deux cartes sont identiques =====
function verifierPaire() {
  blocage = true; // on bloque les clics pendant la vérification

  const emoji1 = premiereCarte.getAttribute("data-emoji");
  const emoji2 = deuxiemeCarte.getAttribute("data-emoji");

  if (emoji1 === emoji2) {
    // Paire trouvée : les cartes restent visibles
    premiereCarte.classList.add("matched");
    deuxiemeCarte.classList.add("matched");
    pairesTrouvees++;
    pairsText.textContent = pairesTrouvees + " / 8";
    nouveauTour();

    if (pairesTrouvees === 8) {
      finDuJeu();
    }
  } else {
    // Différentes : on les retourne après 0,9 seconde
    setTimeout(function () {
      premiereCarte.classList.remove("flipped");
      deuxiemeCarte.classList.remove("flipped");
      nouveauTour();
    }, 900);
  }
}

// Prépare le tour suivant
function nouveauTour() {
  premiereCarte = null;
  deuxiemeCarte = null;
  blocage = false; // on autorise de nouveau les clics
}

// ===== 7. Chronomètre =====
function demarrerChrono() {
  chrono = setInterval(function () {
    secondes++;
    timerText.textContent = formaterTemps(secondes);
  }, 1000); // toutes les 1000 ms = 1 seconde
}

// Transforme 75 secondes en "01:15"
function formaterTemps(total) {
  const minutes = Math.floor(total / 60);
  const sec = total % 60;
  let texteMin = String(minutes);
  let texteSec = String(sec);
  if (minutes < 10) texteMin = "0" + texteMin;
  if (sec < 10) texteSec = "0" + texteSec;
  return texteMin + ":" + texteSec;
}

// ===== 8. Fin du jeu =====
function finDuJeu() {
  clearInterval(chrono); // on arrête le chronomètre
  victoryText.textContent =
    "Tu as trouvé toutes les paires en " +
    moves +
    " mouvements et " +
    formaterTemps(secondes) +
    ".";

  // On laisse 0,6 s pour voir la dernière carte, puis on affiche le message
  setTimeout(function () {
    victory.classList.remove("hidden");
  }, 600);
}

function fermerVictoire() {
  victory.classList.add("hidden");
}

// ===== 9. Recommencer la partie =====
function recommencer() {
  clearInterval(chrono);
  chrono = null;
  premiereCarte = null;
  deuxiemeCarte = null;
  blocage = false;
  moves = 0;
  pairesTrouvees = 0;
  secondes = 0;

  movesText.textContent = "0";
  timerText.textContent = "00:00";
  pairsText.textContent = "0 / 8";

  fermerVictoire();
  creerPlateau();
}

// ===== 10. Événements =====

// Clic sur les boutons
restartBtn.addEventListener("click", recommencer);
playAgainBtn.addEventListener("click", recommencer);

// Événement clavier : se déclenche à chaque touche pressée
document.addEventListener("keydown", function (event) {
  // event.key contient le nom de la touche pressée
  if (event.key === "r" || event.key === "R") {
    recommencer();
  }
  if (event.key === "Escape") {
    fermerVictoire();
  }
});

// ===== 11. Lancer le jeu au chargement de la page =====
creerPlateau();
