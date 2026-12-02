function saveGame(state) {
  localStorage.setItem('game2048-state', JSON.stringify(state));
}
 
function loadGame() {
  const text = localStorage.getItem('game2048-state');
  return text ? JSON.parse(text) : null;
}
 
function getLeaders() {
  const text = localStorage.getItem('game2048-leaders');
  return text ? JSON.parse(text) : [];
}
 
function addLeader(name, score) {
  const leaders = getLeaders();
  leaders.push({ name: name, score: score, date: new Date().toISOString() });
  leaders.sort((a, b) => b.score - a.score);
  localStorage.setItem('game2048-leaders', JSON.stringify(leaders.slice(0, 10)));
}