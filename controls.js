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

// Свайпы пальцем по игровому полю
function setupSwipe(element, onMove) {
  let startX = 0;
  let startY = 0;
 
  element.addEventListener('touchstart', (event) => {
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
  });
 
  element.addEventListener('touchend', (event) => {
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return; 
    if (Math.abs(dx) > Math.abs(dy)) {
      onMove(dx > 0 ? 'right' : 'left');
    } else {
      onMove(dy > 0 ? 'down' : 'up');
    }
  });
}
