const SIZE = 4;
const DIRECTIONS = ['left', 'right', 'up', 'down'];
 
let lastTileId = 0;
 
function createTile(value) {
  lastTileId += 1;
  return { id: lastTileId, value: value, merged: false, isNew: false };
}
 
 
class Game {
  constructor(random) {
    this.random = random || Math.random;
    this.size = SIZE;
    this.grid = this.createEmptyGrid();
    this.score = 0;
    this.over = false;
    this.previous = null; // состояние до последнего хода (для отмены)
  }
 
  createEmptyGrid() {
    const grid = [];
    for (let y = 0; y < this.size; y++) {
      const row = [];
      for (let x = 0; x < this.size; x++) {
        row.push(null);
      }
      grid.push(row);
    }
    return grid;
  }
 
  // Новая игра: пустое поле и 1–3 случайные плитки
  start() {
    this.grid = this.createEmptyGrid();
    this.score = 0;
    this.over = false;
    this.previous = null;
    this.addRandomTiles(this.randomInt(1, 3));
  }
 
  randomInt(min, max) {
    return min + Math.floor(this.random() * (max - min + 1));
  }
 
  getEmptyCells() {
    const cells = [];
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        if (!this.grid[y][x]) {
          cells.push({ x: x, y: y });
        }
      }
    }
    return cells;
  }
 
  // Ставит count плиток (2 или 4) в случайные свободные клетки
  addRandomTiles(count) {
    const added = [];
    for (let i = 0; i < count; i++) {
      const empty = this.getEmptyCells();
      if (empty.length === 0) {
        break;
      }
      const cell = empty[Math.floor(this.random() * empty.length)];
      const tile = createTile(this.random() < 0.9 ? 2 : 4);
      tile.isNew = true;
      this.grid[cell.y][cell.x] = tile;
      added.push(tile);
    }
    return added;
  }
 
  // Список плиток с координатами — для отрисовки
  getTiles() {
    const tiles = [];
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        const tile = this.grid[y][x];
        if (tile) {
          tiles.push({ tile: tile, x: x, y: y });
        }
      }
    }
    return tiles;
  }
 
  toValues() {
    return this.grid.map((row) => row.map((tile) => (tile ? tile.value : 0)));
  }
 
  loadValues(values) {
    this.grid = values.map((row) => row.map((value) => (value ? createTile(value) : null)));
  }
