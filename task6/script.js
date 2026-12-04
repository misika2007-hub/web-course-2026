const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const scoreElement = document.getElementById('score');
const bestElement = document.getElementById('best');
const statusElement = document.getElementById('status');
const overlay = document.getElementById('overlay');
const overlayKicker = document.getElementById('overlay-kicker');
const overlayTitle = document.getElementById('overlay-title');
const overlayMessage = document.getElementById('overlay-message');
const startButton = document.getElementById('start-button');

const CELL_SIZE = 20;
const CELL_COUNT = canvas.width / CELL_SIZE;
const MOVE_INTERVAL = 150;

const state = {
    snake: [],
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    apple: null,
    score: 0,
    best: Number(localStorage.getItem('retroSnakeBest')) || 0,
    gameOver: true,
    animationId: null,
    lastMoveTime: 0,
    accumulator: 0
};

// Начальная настройка

function resetState() {
    state.snake = [
        { x: 5, y: 10 },
        { x: 4, y: 10 },
        { x: 3, y: 10 }
    ];
    state.direction = { x: 1, y: 0 };
    state.nextDirection = { x: 1, y: 0 };
    state.score = 0;
    state.gameOver = false;
    state.lastMoveTime = 0;
    state.accumulator = 0;
    spawnApple();
    updateScore();
}

// Работа с яблоком

function spawnApple() {
    const freeCells = [];

    for (let y = 0; y < CELL_COUNT; y++) {
        for (let x = 0; x < CELL_COUNT; x++) {
            const occupied = state.snake.some(segment => segment.x === x && segment.y === y);

            if (!occupied) {
                freeCells.push({ x, y });
            }
        }
    }

    if (freeCells.length === 0) {
        finishGame(true);
        return;
    }

    const randomIndex = Math.floor(Math.random() * freeCells.length);
    state.apple = freeCells[randomIndex];
}

// Обновление состояния

function moveSnake() {
    state.direction = { ...state.nextDirection };

    const head = state.snake[0];
    const newHead = {
        x: head.x + state.direction.x,
        y: head.y + state.direction.y
    };

    const eatingApple = newHead.x === state.apple.x && newHead.y === state.apple.y;

    if (checkCollision(newHead, eatingApple)) {
        finishGame();
        return;
    }

    state.snake.unshift(newHead);

    if (eatingApple) {
        state.score += 10;
        updateScore();
        spawnApple();
    } else {
        state.snake.pop();
    }
}

function checkCollision(head, eatingApple) {
    const hitWall =
        head.x < 0 ||
        head.x >= CELL_COUNT ||
        head.y < 0 ||
        head.y >= CELL_COUNT;

    const body = eatingApple ? state.snake : state.snake.slice(0, -1);
    const hitBody = body.some(segment => segment.x === head.x && segment.y === head.y);

    return hitWall || hitBody;
}

function update() {
    if (!state.gameOver) {
        moveSnake();
    }
}

// Отрисовка

function drawGrid() {
    ctx.strokeStyle = 'rgba(130, 150, 180, 0.10)';
    ctx.lineWidth = 1;

    for (let i = 0; i <= CELL_COUNT; i++) {
        const position = i * CELL_SIZE;

        ctx.beginPath();
        ctx.moveTo(position, 0);
        ctx.lineTo(position, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, position);
        ctx.lineTo(canvas.width, position);
        ctx.stroke();
    }
}

function drawSnake() {
    state.snake.forEach((segment, index) => {
        const padding = 2;
        ctx.fillStyle = index === 0 ? '#b5ffa5' : '#70d957';

        ctx.fillRect(
            segment.x * CELL_SIZE + padding,
            segment.y * CELL_SIZE + padding,
            CELL_SIZE - padding * 2,
            CELL_SIZE - padding * 2
        );

        if (index === 0) {
            ctx.fillStyle = '#17351c';
            ctx.fillRect(segment.x * CELL_SIZE + 5, segment.y * CELL_SIZE + 5, 3, 3);
            ctx.fillRect(segment.x * CELL_SIZE + 12, segment.y * CELL_SIZE + 5, 3, 3);
        }
    });
}

function drawApple() {
    if (!state.apple) return;

    const centerX = state.apple.x * CELL_SIZE + CELL_SIZE / 2;
    const centerY = state.apple.y * CELL_SIZE + CELL_SIZE / 2;

    ctx.fillStyle = '#ff668f';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#aaff78';
    ctx.fillRect(centerX + 2, centerY - 10, 3, 5);
}

function draw() {
    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid();
    drawApple();
    drawSnake();
}

function updateScore() {
    scoreElement.textContent = String(state.score).padStart(3, '0');
    bestElement.textContent = String(state.best).padStart(3, '0');
}

// Игровой цикл

function gameLoop(currentTime) {
    if (state.gameOver) return;

    if (state.lastMoveTime === 0) {
        state.lastMoveTime = currentTime;
    }

    const deltaTime = currentTime - state.lastMoveTime;
    state.lastMoveTime = currentTime;
    state.accumulator += deltaTime;

    while (state.accumulator >= MOVE_INTERVAL && !state.gameOver) {
        update();
        state.accumulator -= MOVE_INTERVAL;
    }

    draw();

    if (!state.gameOver) {
        state.animationId = requestAnimationFrame(gameLoop);
    }
}

// Управление и завершение игры

function changeDirection(newDirection) {
    const current = state.nextDirection;
    const isReverse = newDirection.x === -current.x && newDirection.y === -current.y;

    if (!isReverse) {
        state.nextDirection = newDirection;
    }
}

function finishGame(won = false) {
    state.gameOver = true;

    if (state.animationId !== null) {
        cancelAnimationFrame(state.animationId);
        state.animationId = null;
    }

    if (state.score > state.best) {
        state.best = state.score;
        localStorage.setItem('retroSnakeBest', state.best);
    }

    updateScore();
    statusElement.textContent = won ? 'YOU WIN' : 'GAME OVER';
    overlay.classList.remove('hidden');
    overlayKicker.textContent = won ? 'PERFECT RUN!' : 'GAME OVER';
    overlayTitle.innerHTML = won ? 'YOU<br>WIN!' : 'TRY<br>AGAIN';
    overlayMessage.textContent = `Твой результат: ${state.score} очков`;
    startButton.textContent = '↻ ЕЩЁ РАЗ';
}

function startGame() {
    if (state.animationId !== null) {
        cancelAnimationFrame(state.animationId);
        state.animationId = null;
    }

    resetState();
    statusElement.textContent = 'PLAYING';
    overlay.classList.add('hidden');
    draw();
    state.animationId = requestAnimationFrame(gameLoop);
}

document.addEventListener('keydown', event => {
    const directions = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 }
    };

    if (directions[event.key]) {
        event.preventDefault();

        if (!state.gameOver) {
            changeDirection(directions[event.key]);
        }
    }
});

startButton.addEventListener('click', startGame);

// Первый экран

bestElement.textContent = String(state.best).padStart(3, '0');
draw();
