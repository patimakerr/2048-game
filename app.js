const game = new Game();
const view = new View(document.getElementById('board'));
 
const scoreElement = document.getElementById('score');
const bestElement = document.getElementById('best');
let recordSaved = false; 
 
// Обновление интерфейса 
 
function updateUI() {
  scoreElement.textContent = game.score;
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
init();