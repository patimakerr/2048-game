const game = new Game();
const view = new View(document.getElementById('board'));
 
const scoreElement = document.getElementById('score');
const bestElement = document.getElementById('best');
 
// Обновление интерфейса 
 
function updateUI() {
  scoreElement.textContent = game.score;
}
 
//  Действия игрока

function handleMove(direction) {
  const result = game.move(direction);
  if (!result.moved) return;
  view.animateMove(result.movements, game.getTiles());
  updateUI();
}

function restart() {
  game.start();
  view.render(game.getTiles());
  updateUI();
}

// Запуск 
 
function init() {
  game.start();
  view.render(game.getTiles());
  updateUI();
}
 
// Обработчики событий 
setupKeyboard(handleMove);
setupButtons(document.getElementById('controls'), handleMove); 
document.getElementById('restart-btn').addEventListener('click', restart);
init();