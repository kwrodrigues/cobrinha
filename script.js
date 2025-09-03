// Seleciona elementos do DOM
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resumeBtn = document.getElementById('resumeBtn');

const menu = document.getElementById('menu');
const gameArea = document.getElementById('gameArea');
const pauseScreen = document.getElementById('pauseScreen');
const gameOverScreen = document.getElementById('gameOverScreen');

const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('highScore');
const finalScoreText = document.getElementById('finalScore');
const recorde = document.getElementById('recorde');

const mobileControls = document.getElementById('mobileControls');

const gridSize = 20;
const canvasSize = 400;

let snake = [];
let direction = { x: gridSize, y: 0 };
let nextDirection = { x: gridSize, y: 0 };
let food = {};
let score = 0;
let highScore = parseInt(localStorage.getItem('highScore')) || 0;
let speed = 7; // frames por segundo
let lastRenderTime = 0;

let gameRunning = false;
let gamePaused = false;

// Atualiza placar e recorde
function updateScore() {
  scoreDisplay.textContent = score;
  highScoreDisplay.textContent = highScore;
  recorde.textContent = `Recorde: ${highScore}`;
}

// Posiciona comida evitando colisão com a cobra
function placeFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * (canvasSize / gridSize)) * gridSize,
      y: Math.floor(Math.random() * (canvasSize / gridSize)) * gridSize,
    };
  } while (snake.some(seg => seg.x === newFood.x && seg.y === newFood.y));
  food = newFood;
}

// Desenha tudo no canvas
function draw() {
  // Fundo
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  // Comida com glow
  ctx.fillStyle = 'red';
  ctx.shadowColor = 'rgba(255,0,0,0.7)';
  ctx.shadowBlur = 15;
  ctx.fillRect(food.x, food.y, gridSize, gridSize);
  ctx.shadowBlur = 0;

  // Cobra com efeito gradiente de opacidade (rastro)
  snake.forEach((segment, i) => {
    const alpha = 1 - i / snake.length;
    ctx.fillStyle = `rgba(46,204,113,${alpha.toFixed(2)})`;
    ctx.fillRect(segment.x, segment.y, gridSize, gridSize);
    if(i === 0) {
      ctx.fillStyle = '#2ecc71'; // cabeça mais brilhante
      ctx.fillRect(segment.x, segment.y, gridSize, gridSize);
    }
  });
}

// Atualiza a lógica do jogo
function update() {
  direction = nextDirection;

  const newHead = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  // Checa colisão com paredes
  if (newHead.x < 0 || newHead.x >= canvasSize || newHead.y < 0 || newHead.y >= canvasSize) {
    return endGame();
  }

  // Checa colisão com o corpo
  if (snake.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
    return endGame();
  }

  snake.unshift(newHead);

  // Comida
  if (newHead.x === food.x && newHead.y === food.y) {
    score += 10;
    if(score % 50 === 0 && speed < 15) {
      speed++; // aumenta velocidade progressivamente
    }
    updateScore();
    placeFood();
    playEatSound();
  } else {
    snake.pop();
  }
}

// Loop principal com controle de FPS usando requestAnimationFrame
function main(currentTime = 0) {
  if (!gameRunning) return;

  if (gamePaused) {
    window.requestAnimationFrame(main);
    return;
  }

  const secondsSinceLastRender = (currentTime - lastRenderTime) / 1000;
  const secondsPerFrame = 1 / speed;

  if (secondsSinceLastRender < secondsPerFrame) {
    window.requestAnimationFrame(main);
    return;
  }

  lastRenderTime = currentTime;

  update();
  draw();

  window.requestAnimationFrame(main);
}

// Muda direção ao pressionar tecla, evitando voltar para trás
function changeDirection(e) {
  if (!gameRunning) return;

  const key = e.key;

  if (key === 'ArrowUp' && direction.y === 0) {
    nextDirection = { x: 0, y: -gridSize };
  } else if (key === 'ArrowDown' && direction.y === 0) {
    nextDirection = { x: 0, y: gridSize };
  } else if (key === 'ArrowLeft' && direction.x === 0) {
    nextDirection = { x: -gridSize, y: 0 };
  } else if (key === 'ArrowRight' && direction.x === 0) {
    nextDirection = { x: gridSize, y: 0 };
  } else if (key === ' ') { // Espaço para pausar/retomar
    togglePause();
  }
}

// Define direção a partir dos botões mobile
function setDirection(dir) {
  if (!gameRunning) return;

  if (dir === 'up' && direction.y === 0) nextDirection = { x: 0, y: -gridSize };
  else if (dir === 'down' && direction.y === 0) nextDirection = { x: 0, y: gridSize };
  else if (dir === 'left' && direction.x === 0) nextDirection = { x: -gridSize, y: 0 };
  else if (dir === 'right' && direction.x === 0) nextDirection = { x: gridSize, y: 0 };
}

// Inicia o jogo
function startGame() {
  menu.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  gameArea.classList.remove('hidden');
  mobileControls.classList.remove('hidden');

  snake = [
    { x: 200, y: 200 },
    { x: 180, y: 200 },
    { x: 160, y: 200 },
  ];

  direction = { x: gridSize, y: 0 };
  nextDirection = { x: gridSize, y: 0 };
  score = 0;
  speed = 7;
  updateScore();
  placeFood();

  gameRunning = true;
  gamePaused = false;

  gameArea.focus(); // para acessibilidade

  window.requestAnimationFrame(main);
}

// Pausa ou retoma o jogo
function togglePause() {
  if (!gameRunning) return;

  gamePaused = !gamePaused;

  pauseBtn.setAttribute('aria-pressed', gamePaused);

  if (gamePaused) {
    pauseScreen.classList.remove('hidden');
    pauseScreen.focus();
  } else {
    pauseScreen.classList.add('hidden');
    gameArea.focus();
    window.requestAnimationFrame(main);
  }
}

// Finaliza o jogo
function endGame() {
  gameRunning = false;
  gamePaused = false;

  if(score > highScore) {
    highScore = score;
    localStorage.setItem('highScore', highScore);
  }

  finalScoreText.textContent = `Pontuação: ${score} | Recorde: ${highScore}`;
  updateScore();

  gameArea.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  gameOverScreen.classList.remove('hidden');
  restartBtn.focus();

  playGameOverSound();
}

// Sons simples com Web Audio API
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(freq, duration = 150) {
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  osc.type = 'square';
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);

  osc.start();

  setTimeout(() => {
    osc.stop();
  }, duration);
}

function playEatSound() {
  playSound(600, 100);
}

function playGameOverSound() {
  playSound(200, 300);
  setTimeout(() => playSound(150, 200), 300);
}

// Eventos dos botões e teclado
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
resumeBtn.addEventListener('click', togglePause);
document.addEventListener('keydown', changeDirection);

// Eventos dos controles mobile
mobileControls.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', e => {
    const dir = e.target.getAttribute('data-dir');
    setDirection(dir);
  });
});

// Mostrar controles mobile só em dispositivos móveis
if (/Mobi|Android/i.test(navigator.userAgent)) {
  mobileControls.classList.remove('hidden');
} else {
  mobileControls.classList.add('hidden');
}
