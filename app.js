const game = new Game();
const view = new View(document.getElementById('board'));
 
const scoreElement = document.getElementById('score');
const bestElement = document.getElementById('best');
const undoButton = document.getElementById('undo-btn');
let recordSaved = false; 
 
// Обновление интерфейса 
 
function updateUI() {
  scoreElement.textContent = game.score;
  undoButton.disabled = !game.canUndo();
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
init();