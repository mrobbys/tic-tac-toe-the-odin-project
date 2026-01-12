// game board module
const gameBoard = (function () {
  const boardArray = ["", "", "", "", "", "", "", "", ""];

  const getBoard = () => [...boardArray];

  const placeMark = (index, mark) => {
    if (boardArray[index] === "") {
      boardArray[index] = mark;
      return true;
    } else {
      return false;
    }
  };

  const resetBoard = () => {
    for (let i = 0; i < boardArray.length; i++) {
      boardArray[i] = "";
    }
  };

  return { getBoard, placeMark, resetBoard };
})();

// player factory
const Player = (name, mark) => {
  return { name, mark };
};

// game controller module
const gameController = (function () {
  let players = [];
  let currentPlayerIndex = 0;
  let gameOver = false;

  const getCurrentPlayer = () => players[currentPlayerIndex];

  const start = (name1, name2) => {
    players = [Player(name1, "X"), Player(name2, "O")];
    gameBoard.resetBoard();
    gameOver = false;
    currentPlayerIndex = 0;
    displayController.updateMessage(
      `Game started between ${players[0].name} and ${players[1].name}`
    );
    displayController.render();
    displayController.updateMessage(`${players[0].name}'s turn (X)`);
  };

  const checkWinner = () => {
    const board = gameBoard.getBoard();
    const winningCombinations = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];

    for (const combination of winningCombinations) {
      const [a, b, c] = combination;
      if (board[a] !== "" && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return board.includes("") ? null : "tie";
  };

  const playRound = (index) => {
    if (players.length === 0) {
      displayController.updateMessage("Please start a new game.");
      return;
    }

    if (gameOver) return;

    const currentMark = players[currentPlayerIndex].mark;

    const switchPlayerTurn = () => {
      currentPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
    };

    if (gameBoard.placeMark(index, currentMark)) {
      displayController.updateMessage(
        `${players[currentPlayerIndex].name} placed ${currentMark} at position ${index}`
      );

      displayController.render();

      const result = checkWinner();
      if (result) {
        gameOver = true;
        displayController.updateMessage(
          result === "tie"
            ? "It's a tie!"
            : `Winner is ${players[currentPlayerIndex].name}!`
        );
      } else {
        switchPlayerTurn();
        displayController.updateMessage(
          `${players[currentPlayerIndex].name}'s turn (${players[currentPlayerIndex].mark})`
        );
      }
    } else {
      displayController.updateMessage("Invalid move, try again.");
    }
  };

  return { start, getCurrentPlayer, playRound };
})();

// display module
const displayController = (function () {
  const gameBoardDiv = document.getElementById("game-board");
  const messageDiv = document.getElementById("message");
  const restartBtn = document.getElementById("start-btn");

  const render = () => {
    gameBoardDiv.innerHTML = "";

    const board = gameBoard.getBoard();

    board.forEach((mark, index) => {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.index = index;
      cell.textContent = mark;

      if (mark === "X") cell.classList.add("mark-x");
      if (mark === "O") cell.classList.add("mark-o");

      gameBoardDiv.appendChild(cell);
    });
  };

  const updateMessage = (msg) => {
    messageDiv.textContent = msg;
  };

  const bindEvents = () => {
    gameBoardDiv.addEventListener("click", (e) => {
      if (e.target.classList.contains("cell")) {
        const index = parseInt(e.target.dataset.index);
        gameController.playRound(index);
      }
    });

    restartBtn.addEventListener("click", () => {
      const p1 = document.getElementById("player1").value;
      const p2 = document.getElementById("player2").value;

      if (!p1 || !p2) {
        updateMessage("Please enter names for both players.");
        return;
      }

      gameController.start(p1, p2);
    });
  };

  return { render, updateMessage, bindEvents };
})();

displayController.bindEvents();