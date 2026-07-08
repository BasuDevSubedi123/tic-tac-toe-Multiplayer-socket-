
// // const http = require("http");
// // const { Server } = require("socket.io");

// // const app = express();
// // const server = http.createServer(app);
// // const io = new Server(server);

// // app.use(express.static("public"));

// // let waitingPlayer = null;

// // const rooms = {};

// // io.on("connection", (socket) => {
// //   if (waitingPlayer) {
// //     const room = socket.id + waitingPlayer.id;

// //     socket.join(room);
// //     waitingPlayer.join(room);

// //     rooms[room] = {
// //       board: Array(9).fill(""),
// //       turn: "X",
// //     };

// //     socket.emit("startGame", {
// //       symbol: "O",
// //       room,
// //     });

// //     waitingPlayer.emit("startGame", {
// //       symbol: "X",
// //       room,
// //     });

// //     waitingPlayer = null;
// //   } else {
// //     waitingPlayer = socket;
// //     socket.emit("waiting");
// //   }

// //   socket.on("move", ({ room, index, symbol }) => {
// //     const game = rooms[room];
// //     if (!game) return;

// //     if (game.board[index] !== "") return;

// //     if (game.turn !== symbol) return;

// //     game.board[index] = symbol;
// //     game.turn = symbol === "X" ? "O" : "X";

// //     io.to(room).emit("boardUpdate", game);
// //   });

// //   socket.on("disconnect", () => {
// //     if (waitingPlayer === socket) waitingPlayer = null;
// //   });
// // });

// // server.listen(3000, () => {
// //   console.log("Server running on http://localhost:3000");
// // });

// const express = require("express");
// const http = require("http");
// const { Server } = require("socket.io");

// const app = express();

// const server = http.createServer(app);
// const io = new Server(server);

// app.use(express.static("public"));

// let waitingPlayer = null;
// const rooms = {};

// // function checkWinner(board) {
// //   const wins = [
// //     [0, 1, 2],
// //     [3, 4, 5],
// //     [6, 7, 8],
// //     [0, 3, 6],
// //     [1, 4, 7],
// //     [2, 5, 8],
// //     [0, 4, 8],
// //     [2, 4, 6],
// //   ];

// //   for (let combo of wins) {
// //     const [a, b, c] = combo;

// //     if (board[a] && board[a] === board[b] && board[a] === board[c]) {
// //       return board[a];
// //     }
// //   }

// //   if (!board.includes("")) {
// //     return "draw";
// //   }

// //   return null;
// // }
// function checkWinner(board) {
//   const wins = [
//     [0, 1, 2],
//     [3, 4, 5],
//     [6, 7, 8],
//     [0, 3, 6],
//     [1, 4, 7],
//     [2, 5, 8],
//     [0, 4, 8],
//     [2, 4, 6],
//   ];

//   for (let combo of wins) {
//     const [a, b, c] = combo;
//     if (board[a] && board[a] === board[b] && board[a] === board[c]) {
//       return { winner: board[a], line: combo };
//     }
//   }

//   if (!board.includes("")) {
//     return { winner: "draw", line: [] };
//   }

//   return null;
// }

// io.on("connection", (socket) => {
//   console.log("Player connected:", socket.id);

//   if (waitingPlayer) {
//     const room = socket.id + waitingPlayer.id;

//     socket.join(room);
//     waitingPlayer.join(room);

//     rooms[room] = {
//       board: Array(9).fill(""),
//       turn: "X",
//     };

//     socket.emit("startGame", {
//       room,
//       symbol: "O",
//     });

//     waitingPlayer.emit("startGame", {
//       room,
//       symbol: "X",
//     });

//     waitingPlayer = null;
//   } else {
//     waitingPlayer = socket;

//     socket.emit("waiting", "Waiting for another player...");
//   }

//   socket.on("move", (data) => {
//     const { room, index, symbol } = data;

//     const game = rooms[room];

//     if (!game) return;

//     // wrong turn
//     if (game.turn !== symbol) return;

//     // already filled
//     if (game.board[index] !== "") return;

//     game.board[index] = symbol;

//     const winner = checkWinner(game.board);

//     if (winner) {
//       io.to(room).emit("gameOver", {
//         winner,
//       });

//       delete rooms[room];

//       return;
//     }

//     game.turn = symbol === "X" ? "O" : "X";

//     io.to(room).emit("boardUpdate", game);
//   });

//   socket.on("disconnect", () => {
//     console.log("Player disconnected");

//     if (waitingPlayer === socket) {
//       waitingPlayer = null;
//     }
//   });
// });

// server.listen(3000, () => {
//   console.log("Server running at http://localhost:3000");
// });

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);

const io = new Server(server);

app.use(express.static("public"));

let waitingPlayer = null;

const rooms = {};

// Check winner
function checkWinner(board) {
  const wins = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (let combo of wins) {
    const [a, b, c] = combo;

    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        winner: board[a],
        line: combo,
      };
    }
  }

  if (!board.includes("")) {
    return {
      winner: "draw",
      line: [],
    };
  }

  return null;
}

io.on("connection", (socket) => {
  console.log("Player connected:", socket.id);

  // Match players

  if (waitingPlayer) {
    const room = waitingPlayer.id + "-" + socket.id;

    socket.join(room);
    waitingPlayer.join(room);

    rooms[room] = {
      board: Array(9).fill(""),

      turn: "X",

      finished: false,
    };

    socket.room = room;
    waitingPlayer.room = room;

    socket.symbol = "O";
    waitingPlayer.symbol = "X";

    socket.emit("startGame", {
      room,
      symbol: "O",
    });

    waitingPlayer.emit("startGame", {
      room,
      symbol: "X",
    });

    console.log("Game started:", room);

    waitingPlayer = null;
  } else {
    waitingPlayer = socket;

    socket.emit("waiting", "Waiting for another player...");
  }

  // Player move

  socket.on("move", (data) => {
    const { room, index, symbol } = data;

    const game = rooms[room];

    if (!game) return;

    // stop moves after game end

    if (game.finished) return;

    // wrong player turn

    if (game.turn !== symbol) return;

    // cell already filled

    if (game.board[index] !== "") return;

    // update board

    game.board[index] = symbol;

    // Check winner

    const result = checkWinner(game.board);

    if (result) {
      game.finished = true;

      // send final board first
      io.to(room).emit("boardUpdate", game);

      // send winner information

      io.to(room).emit("gameOver", {
        winner: result.winner,
        line: result.line,
      });

      return;
    }

    // Change turn

    game.turn = symbol === "X" ? "O" : "X";

    io.to(room).emit("boardUpdate", game);
  });

  // Restart game

  socket.on("restart", (room) => {
    const game = rooms[room];

    if (!game) return;

    game.board = Array(9).fill("");

    game.turn = "X";

    game.finished = false;

    io.to(room).emit("boardUpdate", game);

    io.to(room).emit("restarted");
  });

  // Player disconnect

  socket.on("disconnect", () => {
    console.log("Player disconnected:", socket.id);

    if (waitingPlayer === socket) {
      waitingPlayer = null;
    }

    if (socket.room) {
      io.to(socket.room).emit("opponentLeft");

      delete rooms[socket.room];
    }
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});