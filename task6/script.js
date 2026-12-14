//MODEL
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

class GameModel {
    constructor(storage) {
        this.storage = storage;
        this.state = {
            snake: [],
            direction: { x: 1, y: 0 },
            nextDirection: { x: 1, y: 0 },
            apple: null,
            score: 0,
            best: Number(storage.getItem('retroSnakeBest')) || 0,
            gameOver: true
        };
        this.listeners = {
            scoreChange: [],
            gameOver: [],
            win: []
        };
    }

    on(event, handler) {
        this.listeners[event].push(handler);
    }

    emit(event, payload) {
        this.listeners[event].forEach(handler => handler(payload));
    }

    // Начальная настройка

    reset() {
        this.state.snake = [
            { x: 5, y: 10 },
            { x: 4, y: 10 },
            { x: 3, y: 10 }
        ];
        this.state.direction = { x: 1, y: 0 };
        this.state.nextDirection = { x: 1, y: 0 };
        this.state.score = 0;
        this.state.gameOver = false;
        this.spawnApple();
        this.emit('scoreChange', { score: this.state.score, best: this.state.best });
    }

    // Работа с яблоком

    spawnApple() {
        const freeCells = [];

        for (let y = 0; y < CELL_COUNT; y++) {
            for (let x = 0; x < CELL_COUNT; x++) {
                const occupied = this.state.snake.some(segment => segment.x === x && segment.y === y);

                if (!occupied) {
                    freeCells.push({ x, y });
                }
            }
        }

        if (freeCells.length === 0) {
            this.finish(true);
            return;
        }

        const randomIndex = Math.floor(Math.random() * freeCells.length);
        this.state.apple = freeCells[randomIndex];
    }

    // Обновление состояния

    moveSnake() {
        this.state.direction = { ...this.state.nextDirection };

        const head = this.state.snake[0];
        const newHead = {
            x: head.x + this.state.direction.x,
            y: head.y + this.state.direction.y
        };

        const eatingApple = newHead.x === this.state.apple.x && newHead.y === this.state.apple.y;

        if (this.checkCollision(newHead, eatingApple)) {
            this.finish();
            return;
        }

        this.state.snake.unshift(newHead);

        if (eatingApple) {
            this.state.score += 10;
            this.emit('scoreChange', { score: this.state.score, best: this.state.best });
            this.spawnApple();
        } else {
            this.state.snake.pop();
        }
    }

    checkCollision(head, eatingApple) {
        const hitWall =
            head.x < 0 ||
            head.x >= CELL_COUNT ||
            head.y < 0 ||
            head.y >= CELL_COUNT;

        const body = eatingApple ? this.state.snake : this.state.snake.slice(0, -1);
        const hitBody = body.some(segment => segment.x === head.x && segment.y === head.y);

        return hitWall || hitBody;
    }

    update() {
        if (!this.state.gameOver) {
            this.moveSnake();
        }
    }

    changeDirection(newDirection) {
        const current = this.state.nextDirection;
        const isReverse = newDirection.x === -current.x && newDirection.y === -current.y;

        if (!isReverse) {
            this.state.nextDirection = newDirection;
        }
    }

    finish(won = false) {
        this.state.gameOver = true;

        if (this.state.score > this.state.best) {
            this.state.best = this.state.score;
            this.storage.setItem('retroSnakeBest', this.state.best);
        }

        this.emit('scoreChange', { score: this.state.score, best: this.state.best });
        this.emit('gameOver', { won, score: this.state.score });
    }
}

//VIEW 

class GameView {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
    }

    // Отрисовка

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(130, 150, 180, 0.10)';
        this.ctx.lineWidth = 1;

        for (let i = 0; i <= CELL_COUNT; i++) {
            const position = i * CELL_SIZE;

            this.ctx.beginPath();
            this.ctx.moveTo(position, 0);
            this.ctx.lineTo(position, this.canvas.height);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(0, position);
            this.ctx.lineTo(this.canvas.width, position);
            this.ctx.stroke();
        }
    }

    drawSnake(snake) {
        snake.forEach((segment, index) => {
            const padding = 2;
            this.ctx.fillStyle = index === 0 ? '#b5ffa5' : '#70d957';

            this.ctx.fillRect(
                segment.x * CELL_SIZE + padding,
                segment.y * CELL_SIZE + padding,
                CELL_SIZE - padding * 2,
                CELL_SIZE - padding * 2
            );

            if (index === 0) {
                this.ctx.fillStyle = '#17351c';
                this.ctx.fillRect(segment.x * CELL_SIZE + 5, segment.y * CELL_SIZE + 5, 3, 3);
                this.ctx.fillRect(segment.x * CELL_SIZE + 12, segment.y * CELL_SIZE + 5, 3, 3);
            }
        });
    }

    drawApple(apple) {
        if (!apple) return;

        const centerX = apple.x * CELL_SIZE + CELL_SIZE / 2;
        const centerY = apple.y * CELL_SIZE + CELL_SIZE / 2;

        this.ctx.fillStyle = '#ff668f';
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#aaff78';
        this.ctx.fillRect(centerX + 2, centerY - 10, 3, 5);
    }

    draw(snake, apple) {
        this.ctx.fillStyle = '#0b1020';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawGrid();
        this.drawApple(apple);
        this.drawSnake(snake);
    }

    updateScore(score, best) {
        scoreElement.textContent = String(score).padStart(3, '0');
        bestElement.textContent = String(best).padStart(3, '0');
    }

    showStatus(text) {
        statusElement.textContent = text;
    }

    showOverlay({ won, score }) {
        overlay.classList.remove('hidden');
        overlayKicker.textContent = won ? 'PERFECT RUN!' : 'GAME OVER';
        overlayTitle.innerHTML = won ? 'YOU<br>WIN!' : 'TRY<br>AGAIN';
        overlayMessage.textContent = `Твой результат: ${score} очков`;
        startButton.textContent = '↻ ЕЩЁ РАЗ';
    }

    hideOverlay() {
        overlay.classList.add('hidden');
    }
}

//CONTROLLER 

class GameController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.animationId = null;
        this.lastMoveTime = 0;
        this.accumulator = 0;

        this.model.on('scoreChange', ({ score, best }) => {
            this.view.updateScore(score, best);
        });

        this.model.on('gameOver', payload => {
            if (this.animationId !== null) {
                cancelAnimationFrame(this.animationId);
                this.animationId = null;
            }
            this.view.showStatus(payload.won ? 'YOU WIN' : 'GAME OVER');
            this.view.showOverlay(payload);
        });
    }

    // Игровой цикл

    gameLoop(currentTime) {
        if (this.model.state.gameOver) return;

        if (this.lastMoveTime === 0) {
            this.lastMoveTime = currentTime;
        }

        const deltaTime = currentTime - this.lastMoveTime;
        this.lastMoveTime = currentTime;
        this.accumulator += deltaTime;

        while (this.accumulator >= MOVE_INTERVAL && !this.model.state.gameOver) {
            this.model.update();
            this.accumulator -= MOVE_INTERVAL;
        }

        this.view.draw(this.model.state.snake, this.model.state.apple);

        if (!this.model.state.gameOver) {
            this.animationId = requestAnimationFrame(time => this.gameLoop(time));
        }
    }

    startGame() {
        if (this.animationId !== null) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }

        this.lastMoveTime = 0;
        this.accumulator = 0;
        this.model.reset();
        this.view.showStatus('PLAYING');
        this.view.hideOverlay();
        this.view.draw(this.model.state.snake, this.model.state.apple);
        this.animationId = requestAnimationFrame(time => this.gameLoop(time));
    }

    bindEvents() {
        document.addEventListener('keydown', event => {
            const directions = {
                ArrowUp: { x: 0, y: -1 },
                ArrowDown: { x: 0, y: 1 },
                ArrowLeft: { x: -1, y: 0 },
                ArrowRight: { x: 1, y: 0 }
            };

            if (directions[event.key]) {
                event.preventDefault();

                if (!this.model.state.gameOver) {
                    this.model.changeDirection(directions[event.key]);
                }
            }
        });

        startButton.addEventListener('click', () => this.startGame());
    }
}

const model = new GameModel(localStorage);
const view = new GameView(canvas);
const controller = new GameController(model, view);

controller.bindEvents();

view.updateScore(model.state.score, model.state.best);
view.draw(model.state.snake, model.state.apple);