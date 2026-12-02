// Отрисовка поля и плиток
const ANIMATION_MS = 120; 
 
class View {
  constructor(board) {
    this.board = board;
    this.tiles = {}; 
    this.timer = null;
    this.createCells();
  }
 
 
  createCells() {
    this.board.innerHTML = '';
    for (let i = 0; i < SIZE * SIZE; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      this.board.appendChild(cell);
    }
  }
 
  placeTile(div, tile, x, y) {
    let className = 'tile tile--' + (tile.value > 2048 ? 'super' : tile.value);
    if (tile.isNew) className += ' tile--new';
    if (tile.merged) className += ' tile--merged';
    div.className = className;
    div.style.setProperty('--x', x);
    div.style.setProperty('--y', y);
  }
 
  // Рисует поле заново 
  render(items) {
    clearTimeout(this.timer);
    const alive = {};
 
    items.forEach((item) => {
      alive[item.tile.id] = true;
      let div = this.tiles[item.tile.id];
      if (!div) {
        div = document.createElement('div');
        div.innerHTML = '<div class="tile__inner">' + item.tile.value + '</div>';
        this.board.appendChild(div);
        this.tiles[item.tile.id] = div;
      }
      this.placeTile(div, item.tile, item.x, item.y);
    });
 
    // удаляем плитки, которых больше нет (они слились)
    for (const id in this.tiles) {
      if (!alive[id]) {
        this.tiles[id].remove();
        delete this.tiles[id];
      }
    }
  }
 
  // Анимация хода
  animateMove(movements, items) {
    if (this.lastItems) {
      this.render(this.lastItems); 
    }
    this.lastItems = items;
    movements.forEach((move) => {

      const div = this.tiles[move.tile.id];
      if (div) {
        div.style.setProperty('--x', move.x);
        div.style.setProperty('--y', move.y);
      }
    });
    this.timer = setTimeout(() => {
      this.lastItems = null;
      this.render(items);
    }, ANIMATION_MS);
  }
}