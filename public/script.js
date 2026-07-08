
const socket = io();

const boardDiv = document.getElementById("board");
const statusElement = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");
const PlayerSymbol = document.getElementById("PlayerSymbol");



let room = "";
let mySymbol = "";
let board = Array(9).fill("");
let currentTurn = "X";
let gameStarted = false;

// Check connection
socket.on("connect", () => {
  console.log("Connected to server:", socket.id);
});

// Create board
for (let i = 0; i < 9; i++) {
  const cell = document.createElement("div");

  cell.className = "cell";

  cell.addEventListener("click", () => {
    if (!gameStarted) return;

    if (currentTurn !== mySymbol) return;

    if (board[i] !== "") return;

    socket.emit("move", {
      room: room,
      index: i,
      symbol: mySymbol,
    });
  });

  boardDiv.appendChild(cell);
}

// Waiting for player
socket.on("waiting", (message) => {
  statusElement.textContent = message || "Waiting for another player...";
});

// Game started
socket.on("startGame", (data) => {
  room = data.room;
  mySymbol = data.symbol;

  gameStarted = true;

  board = Array(9).fill("");

  clearBoard();

  if (mySymbol === "X") {
    PlayerSymbol.textContent = "Your Symbol: X";
    statusElement.textContent = "Game started! Your turn.";
  } else {
    PlayerSymbol.textContent = "Your Symbol: O";
    statusElement.textContent = "Game started! Opponent's turn.";
  }

  console.log("Room:", room, "Symbol:", mySymbol);
});

// Update board
socket.on("boardUpdate", (game) => {
  board = game.board;

  currentTurn = game.turn;

  board.forEach((value, index) => {
    boardDiv.children[index].textContent = value;

    boardDiv.children[index].classList.remove("win");
  });

  if (currentTurn === mySymbol) {
    statusElement.textContent = "Your Turn";
  } else {
    statusElement.textContent = "Opponent's Turn";
  }
});

// Game over
socket.on("gameOver", (data) => {
  gameStarted = false;

  const winner = data.winner;
  const line = data.line || [];

  // highlight winning cells
  line.forEach((index) => {
    boardDiv.children[index].classList.add("win");
  });

  if (winner === "draw") {
    statusElement.textContent = "Draw Game";
  } else if (winner === mySymbol) {
    statusElement.textContent = "🎉 You Win!";
    line.forEach((index) => {
      boardDiv.children[index].classList.add("win");
    });
  } else {
    statusElement.textContent = "You Lose!";
  }

  if (restartBtn) {
    restartBtn.style.display = "inline-block";
  }
});

// Restart
if (restartBtn) {
  restartBtn.addEventListener("click", () => {
    socket.emit("restart", room);
  });
}

socket.on("restarted", () => {
  board = Array(9).fill("");

  currentTurn = "X";

  gameStarted = true;

  clearBoard();

  if (restartBtn) {
    restartBtn.style.display = "none";
  }

  if (mySymbol === "X") {
    statusElement.textContent = "Game restarted! Your turn.";
  } else {
    statusElement.textContent = "Game restarted! Opponent's turn.";
  }
});

// Opponent leaves
socket.on("opponentLeft", () => {
  gameStarted = false;
  statusElement.textContent = "Opponent disconnected";
});

function clearBoard() {
  [...boardDiv.children].forEach((cell) => {
    cell.textContent = "";

    cell.classList.remove("win");
  });
}