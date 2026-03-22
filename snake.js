const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const currentSpeedEl = document.getElementById('currentSpeed');
const restartBtn = document.getElementById('restartBtn');
const difficultySelect = document.getElementById('difficulty');

// Board dimensions and tile size settings
const gridSize = 20; // Pixel size of each square tile
const tileCount = 24; // Number of tiles per row/column
const gameWidth = gridSize * tileCount; // Total canvas width in px
const gameHeight = gridSize * tileCount; // Total canvas height in px

// Snake and game state variables
let snake = [{ x: 10, y: 12 }]; // Snake starts as one segment
let direction = { x: 1, y: 0 }; // Start moving right
let food = { x: 16, y: 12 }; // Starting food position
let score = 0;
let speed = 4; // How fast the snake moves (higher is faster)
let tick = 0; // Frame counter used for update timing
let gameOver = false;
let highScore = Number(localStorage.getItem('snakeHighScore') || 0); // Save high score

highScoreEl.textContent = highScore;

function getChosenSpeed() {
  // Use selected difficulty speed, fallback to normal speed
  return Number(difficultySelect?.value || 8);
}

function applyDifficulty() {
  speed = getChosenSpeed();
  currentSpeedEl.textContent = speed.toFixed(0);
}

// Return a random coordinate inside the grid
function randPos() {
  return {
    x: Math.floor(Math.random() * tileCount),
    y: Math.floor(Math.random() * tileCount),
  };
}

// Place food on a position that is not occupied by the snake
function placeFood() {
  let next = randPos();
  while (snake.some((part) => part.x === next.x && part.y === next.y)) {
    next = randPos();
  }
  food = next;
}

// Check if the head collides with walls or its body
function isCollision(head) {
  // Wall collision
  if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
    return true;
  }

  // Self collision
  for (let i = 1; i < snake.length; i++) {
    if (snake[i].x === head.x && snake[i].y === head.y) {
      return true;
    }
  }

  return false;
}

// Draw the board, snake, food, and game-over screen
function draw() {
  // Clear and draw background
  ctx.fillStyle = '#0c1740';
  ctx.fillRect(0, 0, gameWidth, gameHeight);

  // Draw snake segments
  ctx.fillStyle = '#14f2a7';
  for (const segment of snake) {
    ctx.fillRect(segment.x * gridSize + 1, segment.y * gridSize + 1, gridSize - 2, gridSize - 2);
  }

  // Draw food
  ctx.fillStyle = '#f8cc07';
  ctx.fillRect(food.x * gridSize + 1, food.y * gridSize + 1, gridSize - 2, gridSize - 2);

  // If game is over, show overlay text
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, gameWidth, gameHeight);
    ctx.fillStyle = '#fff';
    ctx.font = '26px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', gameWidth / 2, gameHeight / 2 - 12);
    ctx.font = '18px Inter, sans-serif';
    ctx.fillText('Press Restart to play again', gameWidth / 2, gameHeight / 2 + 18);
  }
}

// Advance game state for each logic update
function update() {
  if (gameOver) return;

  // Create new head based on current direction
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  // Check for collisions first
  if (isCollision(head)) {
    gameOver = true;
    return;
  }

  // Add the new head segment to the snake
  snake.unshift(head);

  // If snake eats food, grow and score
  if (head.x === food.x && head.y === food.y) {
    score += 10;

    // Update high score if needed
    if (score > highScore) {
      highScore = score;
      localStorage.setItem('snakeHighScore', highScore);
      highScoreEl.textContent = highScore;
    }

    // Place new food and slowly increase speed
    placeFood();
    if (speed < 18) speed += 0.2;
  } else {
    // Otherwise remove tail segment (snake moves)
    snake.pop();
  }

  scoreEl.textContent = score;
}

// Main animation/game loop
function gameLoop() {
  tick += 1;
  // Run update logic at roughly (speed) times per second
  if (tick >= 60 / speed) {
    tick = 0;
    update();
  }

  draw();
  requestAnimationFrame(gameLoop);
}

// Listen to keyboard events for arrow keys and WASD
// Prevent direct 180-degree reverse direction
document.addEventListener('keydown', (e) => {
  const k = e.key;
  const nextDir = { x: direction.x, y: direction.y };

  if (k === 'ArrowUp' || k === 'w') { nextDir.x = 0; nextDir.y = -1; }
  if (k === 'ArrowDown' || k === 's') { nextDir.x = 0; nextDir.y = 1; }
  if (k === 'ArrowLeft' || k === 'a') { nextDir.x = -1; nextDir.y = 0; }
  if (k === 'ArrowRight' || k === 'd') { nextDir.x = 1; nextDir.y = 0; }

  if ((nextDir.x !== 0 || nextDir.y !== 0) && (nextDir.x !== -direction.x || nextDir.y !== -direction.y)) {
    direction = nextDir;
  }
});

// Restart game state when restart button is clicked
restartBtn.addEventListener('click', () => {
  snake = [{ x: 10, y: 12 }];
  direction = { x: 1, y: 0 };
  score = 0;
  gameOver = false;
  applyDifficulty();
  placeFood();
  scoreEl.textContent = score;
});

// Update speed when difficulty changes; this affects next moves
difficultySelect.addEventListener('change', () => {
  applyDifficulty();
});

// Set canvas size and initialize game
canvas.width = gameWidth;
canvas.height = gameHeight;
applyDifficulty();
placeFood();
gameLoop();
