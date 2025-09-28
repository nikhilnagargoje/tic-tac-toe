const cells = document.querySelectorAll('[data-cell]');
const statusText = document.getElementById('status');
const restartButton = document.getElementById('restartButton');
const resetScoreButton = document.getElementById('resetScoreButton');
const modeSelect = document.getElementById('modeSelect');
const winningLine = document.getElementById('winning-line');

let currentPlayer = 'X';
let gameActive = true;
let board = ['', '', '', '', '', '', '', '', ''];
let mode = 'human';

let xScore = 0, oScore = 0, drawScore = 0;

const winningConditions = [
  [0,1,2], [3,4,5], [6,7,8],
  [0,3,6], [1,4,7], [2,5,8],
  [0,4,8], [2,4,6]
];

function handleCellClick(e) {
  const cell = e.target;
  const cellIndex = Array.from(cells).indexOf(cell);

  if (board[cellIndex] !== '' || !gameActive) return;

  makeMove(cellIndex, currentPlayer);

  if (mode === 'computer' && gameActive && currentPlayer === 'O') {
    setTimeout(computerMove, 500);
  }
}

function makeMove(index, player) {
  board[index] = player;
  cells[index].textContent = player;
  blinkScreen(player);
  checkResult();
}

function blinkScreen(player) {
  document.body.classList.add(player === 'X' ? 'blink-red' : 'blink-blue');
  setTimeout(() => {
    document.body.classList.remove('blink-red', 'blink-blue');
  }, 300);
}

function checkResult() {
  let roundWon = false;
  let winCombo = null;

  for (let i = 0; i < winningConditions.length; i++) {
    const [a, b, c] = winningConditions[i];
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      roundWon = true;
      winCombo = [a, b, c];
      break;
    }
  }

  if (roundWon) {
    statusText.textContent = `${currentPlayer} Wins! 🎉`;
    updateScore(currentPlayer);
    highlightWinner(winCombo);
    triggerConfetti();
    gameActive = false;
    return;
  }

  if (!board.includes('')) {
    statusText.textContent = "Draw!";
    alert("It's a Draw!");
    drawScore++;
    document.getElementById('drawScore').textContent = drawScore;
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  statusText.textContent = `${currentPlayer}'s Turn`;
}

function highlightWinner(combo) {
  combo.forEach(i => {
    cells[i].classList.add('winner');
  });

  const first = cells[combo[0]].getBoundingClientRect();
  const last = cells[combo[2]].getBoundingClientRect();
  const boardRect = document.querySelector('.board').getBoundingClientRect();

  const x1 = first.left + first.width / 2 - boardRect.left;
  const y1 = first.top + first.height / 2 - boardRect.top;
  const x2 = last.left + last.width / 2 - boardRect.left;
  const y2 = last.top + last.height / 2 - boardRect.top;

  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;

  winningLine.style.left = `${x1}px`;
  winningLine.style.top = `${y1}px`;
  winningLine.style.transform = `rotate(${angle}deg)`;
  winningLine.style.width = `${length}px`;
}

function updateScore(winner) {
  if (winner === 'X') {
    xScore++;
    document.getElementById('xScore').textContent = xScore;
  } else {
    oScore++;
    document.getElementById('oScore').textContent = oScore;
  }
}

function triggerConfetti() {
  var duration = 2 * 1000;
  var end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 5,
      spread: 120,
      origin: { y: 0.6 }
    });
    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
}

function computerMove() {
  let bestScore = -Infinity;
  let move;
  for (let i = 0; i < board.length; i++) {
    if (board[i] === '') {
      board[i] = 'O';
      let score = minimax(board, 0, false);
      board[i] = '';
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  makeMove(move, 'O');
}

function minimax(newBoard, depth, isMaximizing) {
  let result = checkWinnerForAI(newBoard);
  if (result !== null) {
    if (result === 'X') return -10 + depth;
    else if (result === 'O') return 10 - depth;
    else return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < newBoard.length; i++) {
      if (newBoard[i] === '') {
        newBoard[i] = 'O';
        let score = minimax(newBoard, depth + 1, false);
        newBoard[i] = '';
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < newBoard.length; i++) {
      if (newBoard[i] === '') {
        newBoard[i] = 'X';
        let score = minimax(newBoard, depth + 1, true);
        newBoard[i] = '';
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

function checkWinnerForAI(b) {
  for (let [a, b1, c] of winningConditions) {
    if (b[a] && b[a] === b[b1] && b[a] === b[c]) {
      return b[a];
    }
  }
  if (!b.includes('')) return 'draw';
  return null;
}

function restartGame() {
  board = ['', '', '', '', '', '', '', '', ''];
  gameActive = true;
  currentPlayer = 'X';
  statusText.textContent = `${currentPlayer}'s Turn`;
  cells.forEach(cell => {
    cell.textContent = '';
    cell.classList.remove('winner');
  });
  winningLine.style.width = 0;
}

function resetScoreboard() {
  xScore = 0; oScore = 0; drawScore = 0;
  document.getElementById('xScore').textContent = xScore;
  document.getElementById('oScore').textContent = oScore;
  document.getElementById('drawScore').textContent = drawScore;
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartButton.addEventListener('click', restartGame);
resetScoreButton.addEventListener('click', resetScoreboard);
modeSelect.addEventListener('change', e => {
  mode = e.target.value;
  restartGame();
});

statusText.textContent = `${currentPlayer}'s Turn`;
