const game = new Game();
const view = new View(document.getElementById('board'));
 
const scoreElement = document.getElementById('score');
const bestElement = document.getElementById('best');
 
// Обновление интерфейса 
 
function updateUI() {
  scoreElement.textContent = game.score;
}
 
//  Действия игрока
 
// Запуск 
 
function init() {
  game.start();
  view.render(game.getTiles());
  updateUI();
}
 
// Обработчики событий 
 
init();
