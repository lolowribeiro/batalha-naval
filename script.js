// Configuração básica
const SIZE = 10;
const SHIPS = [
  { name: "Porta-aviões", len: 5 },
  { name: "Navio-tanque", len: 4 },
  { name: "Fragata", len: 3 },
  { name: "Submarino", len: 3 },
  { name: "Patrulha", len: 2 },
];

let board = [];        // estado das células: '.', 'S', 'H', 'M'
let fleet = [];        // posições dos navios
let shots = 0, hits = 0, sunkCount = 0;

const elBoard = document.getElementById("board");
const elNewGame = document.getElementById("new-game");
const elStatus = document.getElementById("status");
const elShots = document.getElementById("shots");
const elHits = document.getElementById("hits");
const elSunk = document.getElementById("sunk");

// Utilidades
const idx = (r, c) => r * SIZE + c;
const inBounds = (r, c) => r >= 0 && c >= 0 && r < SIZE && c < SIZE;

function resetState() {
  board = Array(SIZE * SIZE).fill(".");
  fleet = [];
  shots = 0; hits = 0; sunkCount = 0;
  updateHUD();
  elStatus.textContent = "Frota posicionada. Boa sorte!";
}

function updateHUD() {
  elShots.textContent = `Tiros: ${shots}`;
  elHits.textContent = `Acertos: ${hits}`;
  elSunk.textContent = `Afundados: ${sunkCount}/${SHIPS.length}`;
}

function createGrid() {
  elBoard.innerHTML = "";
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.r = r;
      cell.dataset.c = c;
      cell.addEventListener("click", onShot);
      elBoard.appendChild(cell);
    }
  }
}

function placeFleet() {
  for (const ship of SHIPS) {
    let placed = false;
    let attempts = 0;
    while (!placed && attempts < 500) {
      attempts++;
      const horizontal = Math.random() < 0.5;
      const r = Math.floor(Math.random() * SIZE);
      const c = Math.floor(Math.random() * SIZE);
      const coords = [];

      for (let k = 0; k < ship.len; k++) {
        const rr = r + (horizontal ? 0 : k);
        const cc = c + (horizontal ? k : 0);
        if (!inBounds(rr, cc)) { coords.length = 0; break; }
        coords.push(idx(rr, cc));
      }
      if (!coords.length) continue;

      // Impedir sobreposição e proximidade imediata (opcional)
      let ok = coords.every(i => board[i] === ".");
      if (!ok) continue;

      coords.forEach(i => board[i] = "S");
      fleet.push({ ...ship, coords, hits: new Set() });
      placed = true;
    }
  }
}

function onShot(e) {
  const r = Number(e.currentTarget.dataset.r);
  const c = Number(e.currentTarget.dataset.c);
  const i = idx(r, c);
  const cell = e.currentTarget;

  if (cell.classList.contains("disabled")) return;

  shots++;
  if (board[i] === "S") {
    board[i] = "H";
    hits++;
    cell.classList.add("hit", "disabled");
    checkShipHit(i);
    elStatus.textContent = "Acertou!";
  } else if (board[i] === ".") {
    board[i] = "M";
    cell.classList.add("miss", "disabled");
    elStatus.textContent = "Água!";
  } else {
    // já atacada
    shots--; // não contar tiro repetido
    elStatus.textContent = "Essa célula já foi atacada.";
    return;
  }

  updateHUD();
  if (sunkCount === SHIPS.length) {
    elStatus.textContent = "Você venceu! Frota inimiga afundada.";
    endGame();
  }
}

function checkShipHit(cellIndex) {
  for (const s of fleet) {
    if (s.coords.includes(cellIndex)) {
      s.hits.add(cellIndex);
      if (s.hits.size === s.len) {
        sunkCount++;
        // marcar visualmente o navio afundado
        s.coords.forEach(i => {
          const cell = elBoard.children[i];
          cell.classList.remove("hit");
          cell.classList.add("sunk", "disabled");
        });
        elStatus.textContent = `Afundou: ${s.name}!`;
      }
      return;
    }
  }
}

function endGame() {
  // desabilitar todas as células
  for (const cell of elBoard.children) {
    cell.classList.add("disabled");
  }
}

function newGame() {
  resetState();
  createGrid();
  placeFleet();
}

elNewGame.addEventListener("click", newGame);
window.addEventListener("DOMContentLoaded", newGame);
