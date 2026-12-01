const game = new Game();
const view = new View(document.getElementById('board'));
 
const scoreElement = document.getElementById('score');
const bestElement = document.getElementById('best');
const undoButton = document.getElementById('undo-btn');
const gameOverElement = document.getElementById('game-over');
const gameOverMessage = document.getElementById('game-over-message');
const finalScoreElement = document.getElementById('final-score');
const saveForm = document.getElementById('save-form');
const nameInput = document.getElementById('player-name');

let recordSaved = false; 
 
// Обновление интерфейса 
 
function updateGameOver() {
  if (!game.over) {
    gameOverElement.classList.add('hidden');
    return;
  }
  finalScoreElement.textContent = game.score;
  gameOverElement.classList.remove('hidden');
  if (recordSaved) {
    gameOverMessage.textContent = 'Ваш рекорд сохранён!';
    saveForm.classList.add('hidden');
  } else {
    gameOverMessage.textContent = 'Игра окончена!';
    saveForm.classList.remove('hidden');
  }
}
 
function updateUI() {
  scoreElement.textContent = game.score;
  const leaders = getLeaders();
  const best = leaders.length > 0 ? leaders[0].score : 0;
  bestElement.textContent = Math.max(best, game.score);
  undoButton.disabled = !game.canUndo();
  updateGameOver();
}

 
//  Действия игрока

function saveState() {
  saveGame({ game: game.getState(), recordSaved: recordSaved });
}
 
function handleMove(direction) {
  const result = game.move(direction);
  if (!result.moved) return;
  view.animateMove(result.movements, game.getTiles());
  saveState();
  updateUI();
}

function restart() {
  game.start();
  recordSaved = false;
  nameInput.value = '';
  view.render(game.getTiles());
  saveState();
  updateUI();
}

function undo() {
  if (!game.undo()) return;
  view.render(game.getTiles());
  saveState();
  updateUI();
}

function saveRecord(event) {
  event.preventDefault(); 
  addLeader(nameInput.value.trim(), game.score);
  recordSaved = true;
  saveState();
  updateUI();
}

// Запуск 
 
function init() {
  const saved = loadGame();
  if (saved && game.setState(saved.game)) {
    recordSaved = saved.recordSaved;
  } else {
    game.start();
  }
  view.render(game.getTiles());
  saveState();
  updateUI();
}
 
// Обработчики событий 
setupKeyboard(handleMove);
setupButtons(document.getElementById('controls'), handleMove); 
document.getElementById('restart-btn').addEventListener('click', restart);

undoButton.addEventListener('click', undo);

saveForm.addEventListener('submit', saveRecord);
document.getElementById('over-restart-btn').addEventListener('click', restart);

init();