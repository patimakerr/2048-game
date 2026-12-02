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
const leadersModal = document.getElementById('leaders-modal');
const leadersBody = document.getElementById('leaders-body');
const leadersEmpty = document.getElementById('leaders-empty');
const controlsElement = document.getElementById('controls');

let recordSaved = false; 
let leadersOpen = false; 
 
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

function renderLeaders() {
  const leaders = getLeaders();
  leadersBody.innerHTML = '';
  leaders.forEach((record, index) => {
    const date = new Date(record.date).toLocaleString('ru-RU');
    const row = document.createElement('tr');
    [index + 1, record.name, record.score, date].forEach((text) => {
      const cell = document.createElement('td');
      cell.textContent = text;
      row.appendChild(cell);
    });
    leadersBody.appendChild(row);
  });
  if (leaders.length > 0) {
    leadersEmpty.classList.add('hidden');
  } else {
    leadersEmpty.classList.remove('hidden');
  }
}

function updateUI() {
  scoreElement.textContent = game.score;
  const leaders = getLeaders();
  const best = leaders.length > 0 ? leaders[0].score : 0;
  bestElement.textContent = Math.max(best, game.score);
  undoButton.disabled = !game.canUndo();
  updateGameOver();
  if (game.over || leadersOpen) {
    controlsElement.classList.add('hidden');
  } else {
    controlsElement.classList.remove('hidden');
  }
}

 
//  Действия игрока

function saveState() {
  saveGame({ game: game.getState(), recordSaved: recordSaved });
}
 
function handleMove(direction) {
  if (leadersOpen) return;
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
  const name = nameInput.value.trim();
  if (name === '') {
    nameInput.classList.add('input--error');
    return;
  }
  nameInput.classList.remove('input--error');
  addLeader(name, game.score);

  recordSaved = true;
  saveState();
  updateUI();
}

function openLeaders() {
  renderLeaders();
  leadersOpen = true;
  leadersModal.classList.remove('hidden');
  updateUI();
}
 
function closeLeaders() {
  leadersOpen = false;
  leadersModal.classList.add('hidden');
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

document.getElementById('leaders-btn').addEventListener('click', openLeaders);
document.getElementById('leaders-close').addEventListener('click', closeLeaders);
leadersModal.addEventListener('click', (event) => {
  if (event.target === leadersModal) closeLeaders(); 
});

setupSwipe(document.getElementById('board'), handleMove);

init();