const KEYS = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down'
};
 
function setupKeyboard(onMove) {
  document.addEventListener('keydown', (event) => {
    const direction = KEYS[event.key];
    if (!direction) return;
    if (event.target.tagName === 'INPUT') return;
    onMove(direction);
  });
}
 
function setupButtons(container, onMove) {
  container.addEventListener('click', (event) => {
    const button = event.target.closest('[data-dir]');
    if (button) {
    event.preventDefault(); 
      onMove(button.dataset.dir);
    }
  });
}