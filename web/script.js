const GRID_SIZE = 20;
const CANVAS = document.getElementById('gameCanvas');
const CTX = CANVAS.getContext('2d');

let gameState = null;
let updateInterval = null;
const UPDATE_RATE = 100; // milliseconds

// Color scheme
const COLORS = {
    background: '#1a1a1a',
    snake: '#00ff00',
    snakeHead: '#00cc00',
    food: '#ff0000',
    foodCenter: '#ffff00',
    grid: '#333333'
};

// Initialize game
document.addEventListener('DOMContentLoaded', () => {
    loadGameState();
    startGameLoop();
    setupKeyboardControls();
});

// Fetch current game state from server
async function loadGameState() {
    try {
        const response = await fetch('/api/game/state');
        gameState = await response.json();
        draw();
    } catch (error) {
        console.error('Error loading game state:', error);
    }
}

// Main game loop
function startGameLoop() {
    updateInterval = setInterval(async () => {
        await loadGameState();
        updateStatusDisplay();
    }, UPDATE_RATE);
}

// Draw the game
function draw() {
    if (!gameState) return;

    // Clear canvas
    CTX.fillStyle = COLORS.background;
    CTX.fillRect(0, 0, CANVAS.width, CANVAS.height);

    // Draw grid
    drawGrid();

    // Draw food
    drawFood();

    // Draw snake
    drawSnake();

    // Draw overlay messages
    if (!gameState.gameRunning) {
        drawGameOver();
    } else if (gameState.gamePaused) {
        drawPaused();
    }
}

// Draw grid lines
function drawGrid() {
    CTX.strokeStyle = COLORS.grid;
    CTX.lineWidth = 0.5;

    for (let x = 0; x <= CANVAS.width; x += GRID_SIZE) {
        CTX.beginPath();
        CTX.moveTo(x, 0);
        CTX.lineTo(x, CANVAS.height);
        CTX.stroke();
    }

    for (let y = 0; y <= CANVAS.height; y += GRID_SIZE) {
        CTX.beginPath();
        CTX.moveTo(0, y);
        CTX.lineTo(CANVAS.width, y);
        CTX.stroke();
    }
}

// Draw snake
function drawSnake() {
    if (!gameState.snake || gameState.snake.length === 0) return;

    gameState.snake.forEach((segment, index) => {
        const x = segment[0] * GRID_SIZE;
        const y = segment[1] * GRID_SIZE;

        if (index === 0) {
            // Draw head
            CTX.fillStyle = COLORS.snakeHead;
            CTX.fillRect(x + 2, y + 2, GRID_SIZE - 4, GRID_SIZE - 4);

            // Draw eyes
            CTX.fillStyle = '#ffffff';
            CTX.fillRect(x + 5, y + 5, 3, 3);
            CTX.fillRect(x + GRID_SIZE - 8, y + 5, 3, 3);
        } else {
            // Draw body
            CTX.fillStyle = COLORS.snake;
            CTX.fillRect(x + 1, y + 1, GRID_SIZE - 2, GRID_SIZE - 2);

            // Add gradient effect
            CTX.strokeStyle = COLORS.snakeHead;
            CTX.lineWidth = 1;
            CTX.strokeRect(x + 1, y + 1, GRID_SIZE - 2, GRID_SIZE - 2);
        }
    });
}

// Draw food
function drawFood() {
    if (!gameState.food) return;

    const x = gameState.food[0] * GRID_SIZE;
    const y = gameState.food[1] * GRID_SIZE;

    // Draw red square
    CTX.fillStyle = COLORS.food;
    CTX.fillRect(x + 2, y + 2, GRID_SIZE - 4, GRID_SIZE - 4);

    // Draw center circle
    CTX.fillStyle = COLORS.foodCenter;
    CTX.beginPath();
    CTX.arc(x + GRID_SIZE / 2, y + GRID_SIZE / 2, 4, 0, Math.PI * 2);
    CTX.fill();
}

// Draw Game Over message
function drawGameOver() {
    CTX.fillStyle = 'rgba(0, 0, 0, 0.7)';
    CTX.fillRect(0, 0, CANVAS.width, CANVAS.height);

    CTX.fillStyle = '#ff0000';
    CTX.font = 'bold 48px Arial';
    CTX.textAlign = 'center';
    CTX.fillText('GAME OVER', CANVAS.width / 2, CANVAS.height / 2 - 40);

    CTX.fillStyle = '#ffffff';
    CTX.font = '24px Arial';
    CTX.fillText(`Final Score: ${gameState.score}`, CANVAS.width / 2, CANVAS.height / 2 + 20);
    CTX.font = '18px Arial';
    CTX.fillText('Press R to restart or Q to quit', CANVAS.width / 2, CANVAS.height / 2 + 60);
}

// Draw Paused message
function drawPaused() {
    CTX.fillStyle = 'rgba(0, 0, 0, 0.5)';
    CTX.fillRect(0, 0, CANVAS.width, CANVAS.height);

    CTX.fillStyle = '#ffff00';
    CTX.font = 'bold 48px Arial';
    CTX.textAlign = 'center';
    CTX.fillText('PAUSED', CANVAS.width / 2, CANVAS.height / 2 - 40);

    CTX.fillStyle = '#ffffff';
    CTX.font = '18px Arial';
    CTX.fillText('Press SPACE to resume', CANVAS.width / 2, CANVAS.height / 2 + 20);
}

// Update status display
function updateStatusDisplay() {
    const statusElement = document.getElementById('status');
    const scoreElement = document.getElementById('score');

    if (gameState) {
        scoreElement.textContent = gameState.score;

        if (!gameState.gameRunning) {
            statusElement.textContent = 'Game Over';
            statusElement.style.color = '#ff0000';
        } else if (gameState.gamePaused) {
            statusElement.textContent = 'Paused';
            statusElement.style.color = '#ffff00';
        } else {
            statusElement.textContent = 'Running';
            statusElement.style.color = '#00ff00';
        }
    }
}

// Setup keyboard controls
function setupKeyboardControls() {
    document.addEventListener('keydown', async (e) => {
        const key = e.key.toLowerCase();

        switch (key) {
            case 'arrowup':
            case 'w':
                sendMove('up');
                e.preventDefault();
                break;
            case 'arrowdown':
            case 's':
                sendMove('down');
                e.preventDefault();
                break;
            case 'arrowleft':
            case 'a':
                sendMove('left');
                e.preventDefault();
                break;
            case 'arrowright':
            case 'd':
                sendMove('right');
                e.preventDefault();
                break;
            case ' ':
                e.preventDefault();
                // Pause functionality
                break;
            case 'r':
                location.reload();
                break;
            case 'q':
                if (confirm('Are you sure you want to quit?')) {
                    window.close();
                }
                break;
        }
    });
}

// Send movement to server
async function sendMove(direction) {
    try {
        const response = await fetch('/api/game/move', {
            method: 'POST',
            body: `direction=${direction}`
        });
        gameState = await response.json();
        draw();
        updateStatusDisplay();
    } catch (error) {
        console.error('Error sending move:', error);
    }
}
