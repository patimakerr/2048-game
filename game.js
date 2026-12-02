const SIZE = 4;
const DIRECTIONS = ['left', 'right', 'up', 'down'];
 
let lastTileId = 0;
 
function createTile(value) {
  lastTileId += 1;
  return { id: lastTileId, value: value, merged: false, isNew: false };
}
 
function slideLine(cells) {
  const original = cells.filter((tile) => tile !== null);
  const mergedInto = new Map(); // старая плитка -> плитка, в которую она слилась
  let line = original.slice();
  let gained = 0;
  let hasMerge = true;
 
  while (hasMerge) {
    hasMerge = false;
    const next = [];
    for (let i = 0; i < line.length; i++) {
      const current = line[i];
      const following = line[i + 1];
      if (following && current.value === following.value) {
        const merged = createTile(current.value * 2);
        merged.merged = true;
        mergedInto.set(current, merged);
        mergedInto.set(following, merged);
        gained += merged.value;
        next.push(merged);
        hasMerge = true;
        i++; 
      } else {
        next.push(current);
      }
    }
    line = next;
  }
 
  const destinations = original.map((tile) => {
    let target = tile;
    while (mergedInto.has(target)) {
      target = mergedInto.get(target);
    }
    return { tile: tile, index: line.indexOf(target) };
  });
 
  const result = line.slice();
  while (result.length < cells.length) {
    result.push(null);
  }
  return { cells: result, gained: gained, destinations: destinations };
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

  getCellCoords(direction, line, k) {
    const last = this.size - 1;
    if (direction === 'left') return { x: k, y: line };
    if (direction === 'right') return { x: last - k, y: line };
    if (direction === 'up') return { x: line, y: k };
    return { x: line, y: last - k }; // down
  }
 
  move(direction) {
    if (this.over || DIRECTIONS.indexOf(direction) === -1) {
      return { moved: false };
    }
 
    const before = { grid: this.toValues(), score: this.score };
    const newGrid = this.createEmptyGrid();
    const movements = [];
    let gained = 0;
    let moved = false;
 
    // сбрасываем отметки прошлого хода
    this.getTiles().forEach((item) => {
      item.tile.merged = false;
      item.tile.isNew = false;
    });
 
    for (let line = 0; line < this.size; line++) {
      const cells = [];
      for (let k = 0; k < this.size; k++) {
        const pos = this.getCellCoords(direction, line, k);
        cells.push(this.grid[pos.y][pos.x]);
      }
 
      const result = slideLine(cells);
      gained += result.gained;
 
      for (let k = 0; k < this.size; k++) {
        const pos = this.getCellCoords(direction, line, k);
        newGrid[pos.y][pos.x] = result.cells[k];
        if (result.cells[k] !== cells[k]) {
          moved = true;
        }
      }
 
      result.destinations.forEach((dest) => {
        const pos = this.getCellCoords(direction, line, dest.index);
        movements.push({ tile: dest.tile, x: pos.x, y: pos.y });
      });
    }
 
    // если ничего не сдвинулось то ход не засчитывается
    if (!moved) {
      return { moved: false };
    }
 
    this.previous = before;
    this.grid = newGrid;
    this.score += gained;
    // новые плитки — только в клетки, свободные после хода
    const spawned = this.addRandomTiles(this.randomInt(1, 2));
    this.over = !this.canMove();
    return { moved: true, gained: gained, movements: movements, spawned: spawned, over: this.over };
  }

  canMove() {
    if (this.getEmptyCells().length > 0) {
      return true;
    }
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        const value = this.grid[y][x].value;
        if (x + 1 < this.size && this.grid[y][x + 1].value === value) return true;
        if (y + 1 < this.size && this.grid[y + 1][x].value === value) return true;
      }
    }
    return false;
  }
 
  canUndo() {
    return this.previous !== null && !this.over;
  }
 
  undo() {
    if (!this.canUndo()) {
      return false;
    }
    this.loadValues(this.previous.grid);
    this.score = this.previous.score;
    this.previous = null;
    return true;
  }
 
  // Состояние для сохранения в localStorage
  getState() {
    return { grid: this.toValues(), score: this.score, over: this.over, previous: this.previous };
  }
 
  // Восстановление из сохранения. Возвращает false, если данные испорчены
  setState(state) {
    if (!state || !this.isValidGrid(state.grid)) {
      return false;
    }
    this.loadValues(state.grid);
    this.score = Number(state.score) || 0;
    this.over = Boolean(state.over);
    this.previous = null;
    if (state.previous && this.isValidGrid(state.previous.grid)) {
      this.previous = { grid: state.previous.grid, score: Number(state.previous.score) || 0 };
    }
    return this.getTiles().length > 0;
  }
 
  isValidGrid(grid) {
    return Array.isArray(grid) && grid.length === this.size && grid.every((row) =>
      Array.isArray(row) && row.length === this.size && row.every((v) => typeof v === 'number' && v >= 0)
    );
  }
}