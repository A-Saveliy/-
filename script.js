// Получаем элементы
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('scoreValue');
const highScoreElement = document.getElementById('highScoreValue');
const restartBtn = document.getElementById('restartBtn');
const gameStatus = document.getElementById('gameStatus');

// Настройки игры
const GRID_SIZE = 20;      // 20x20 сетка
const CELL_SIZE = canvas.width / GRID_SIZE; // 20px
const TICK_INTERVAL = 150; // миллисекунд на шаг

// Переменные игры
let snake = [];
let food = {};
let direction = 'RIGHT';
let nextDirection = 'RIGHT';
let score = 0;
let highScore = 0;
let gameLoop = null;
let isGameRunning = false;

// Загрузка рекорда из localStorage
function loadHighScore() {
    const saved = localStorage.getItem('snakeHighScore');
    if (saved !== null) {
        highScore = parseInt(saved);
        highScoreElement.textContent = highScore;
    }
}

// Сохранение рекорда
function saveHighScore() {
    if (score > highScore) {
        highScore = score;
        highScoreElement.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
    }
}

// Инициализация игры
function initGame() {
    // Начальная змейка (3 клетки)
    snake = [
        {x: 10, y: 10},
        {x: 9, y: 10},
        {x: 8, y: 10}
    ];
    direction = 'RIGHT';
    nextDirection = 'RIGHT';
    score = 0;
    scoreElement.textContent = score;
    isGameRunning = true;
    gameStatus.textContent = '🎮 Игра активна';
    gameStatus.style.color = '#aaffaa';
    
    generateRandomFood();
    draw();
    
    // Очищаем старый интервал если есть
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(gameTick, TICK_INTERVAL);
}

// Генерация еды в свободной клетке
function generateRandomFood() {
    const maxAttempts = 2000;
    for (let i = 0; i < maxAttempts; i++) {
        const randomX = Math.floor(Math.random() * GRID_SIZE);
        const randomY = Math.floor(Math.random() * GRID_SIZE);
        
        if (!snake.some(segment => segment.x === randomX && segment.y === randomY)) {
            food = {x: randomX, y: randomY};
            return;
        }
    }
    
    // Если почти нет места — ищем вручную (медленнее)
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (!snake.some(segment => segment.x === x && segment.y === y)) {
                food = {x, y};
                return;
            }
        }
    }
    
    // Победа! Змейка заполнила всё поле
    gameWin();
}

// Проверка на победу (заполнено всё поле)
function gameWin() {
    if (isGameRunning) {
        isGameRunning = false;
        if (gameLoop) clearInterval(gameLoop);
        gameStatus.innerHTML = '🏆 ПОБЕДА! Вы заполнили всё поле! 🏆';
        gameStatus.style.color = '#ffd700';
        saveHighScore();
    }
}

// Движение игры (тик)
function gameTick() {
    if (!isGameRunning) return;
    
    // Применяем накопленное направление
    direction = nextDirection;
    
    // Вычисляем новую голову
    let newHead = {...snake[0]};
    
    switch(direction) {
        case 'RIGHT': newHead.x += 1; break;
        case 'LEFT':  newHead.x -= 1; break;
        case 'UP':    newHead.y -= 1; break;
        case 'DOWN':  newHead.y += 1; break;
    }
    
    // Проверка столкновения с едой
    const willEat = (newHead.x === food.x && newHead.y === food.y);
    
    // Добавляем новую голову
    snake.unshift(newHead);
    if (!willEat) {
        snake.pop();
    } else {
        // Увеличиваем счет
        score++;
        scoreElement.textContent = score;
        generateRandomFood();
        
        // Обновляем рекорд
        if (score > highScore) {
            saveHighScore();
        }
    }
    
    // Проверка столкновений
    const head = snake[0];
    
    // Столкновение со стенами
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        gameOver();
        return;
    }
    
    // Столкновение с собой
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            gameOver();
            return;
        }
    }
    
    draw();
}

// Конец игры
function gameOver() {
    if (!isGameRunning) return;
    
    isGameRunning = false;
    if (gameLoop) clearInterval(gameLoop);
    
    gameStatus.innerHTML = `💀 ИГРА ОКОНЧЕНА! Счёт: ${score} 💀 Нажмите "Новая игра"`;
    gameStatus.style.color = '#ff6666';
    saveHighScore();
    drawGameOver(); // рисуем сообщение на канвасе
}

// Отрисовка Game Over на канвасе
function drawGameOver() {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffaa44';
    ctx.font = 'bold 20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2);
    ctx.font = '14px "Segoe UI"';
    ctx.fillStyle = '#dddddd';
    ctx.fillText('Нажмите "Новая игра"', canvas.width/2, canvas.height/2 + 35);
}

// Отрисовка всего
function draw() {
    if (!isGameRunning) {
        // Если игра не активна и это не только что проигранная — показываем статичное
        if (snake.length > 0) drawGameField();
        return;
    }
    
    drawGameField();
}

function drawGameField() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Рисуем сетку (слабый фон)
    ctx.strokeStyle = '#2a4020';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
    }
    
    // Рисуем еду
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.arc(food.x * CELL_SIZE + CELL_SIZE/2, food.y * CELL_SIZE + CELL_SIZE/2, CELL_SIZE/2 - 2, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#ff8888';
    ctx.beginPath();
    ctx.arc(food.x * CELL_SIZE + CELL_SIZE/2 - 2, food.y * CELL_SIZE + CELL_SIZE/2 - 2, 3, 0, Math.PI*2);
    ctx.fill();
    
    // Рисуем змейку
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        const x = segment.x * CELL_SIZE;
        const y = segment.y * CELL_SIZE;
        
        // Градиент для змейки
        const gradient = ctx.createLinearGradient(x, y, x + CELL_SIZE, y + CELL_SIZE);
        if (i === 0) {
            gradient.addColorStop(0, '#6fbf4c');
            gradient.addColorStop(1, '#4a9e2f');
        } else {
            gradient.addColorStop(0, '#5aa83a');
            gradient.addColorStop(1, '#3d8525');
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        
        // Глаза для головы
        if (i === 0) {
            ctx.fillStyle = 'white';
            const eyeSize = 3;
            const eyeOffset = 5;
            if (direction === 'RIGHT') {
                ctx.fillRect(x + CELL_SIZE - eyeOffset, y + 5, eyeSize, eyeSize);
                ctx.fillRect(x + CELL_SIZE - eyeOffset, y + CELL_SIZE - 8, eyeSize, eyeSize);
            } else if (direction === 'LEFT') {
                ctx.fillRect(x + eyeOffset - 3, y + 5, eyeSize, eyeSize);
                ctx.fillRect(x + eyeOffset - 3, y + CELL_SIZE - 8, eyeSize, eyeSize);
            } else if (direction === 'UP') {
                ctx.fillRect(x + 5, y + eyeOffset - 2, eyeSize, eyeSize);
                ctx.fillRect(x + CELL_SIZE - 8, y + eyeOffset - 2, eyeSize, eyeSize);
            } else {
                ctx.fillRect(x + 5, y + CELL_SIZE - eyeOffset, eyeSize, eyeSize);
                ctx.fillRect(x + CELL_SIZE - 8, y + CELL_SIZE - eyeOffset, eyeSize, eyeSize);
            }
            ctx.fillStyle = '#000';
            if (direction === 'RIGHT') {
                ctx.fillRect(x + CELL_SIZE - eyeOffset + 1, y + 6, 2, 2);
                ctx.fillRect(x + CELL_SIZE - eyeOffset + 1, y + CELL_SIZE - 7, 2, 2);
            } else if (direction === 'LEFT') {
                ctx.fillRect(x + eyeOffset - 2, y + 6, 2, 2);
                ctx.fillRect(x + eyeOffset - 2, y + CELL_SIZE - 7, 2, 2);
            } else if (direction === 'UP') {
                ctx.fillRect(x + 6, y + eyeOffset - 1, 2, 2);
                ctx.fillRect(x + CELL_SIZE - 7, y + eyeOffset - 1, 2, 2);
            } else {
                ctx.fillRect(x + 6, y + CELL_SIZE - eyeOffset + 1, 2, 2);
                ctx.fillRect(x + CELL_SIZE - 7, y + CELL_SIZE - eyeOffset + 1, 2, 2);
            }
        }
    }
}

// Управление с клавиатуры
function handleKeydown(e) {
    if (!isGameRunning) return;
    
    const key = e.key;
    let newDir = null;
    
    if (key === 'ArrowUp') newDir = 'UP';
    else if (key === 'ArrowDown') newDir = 'DOWN';
    else if (key === 'ArrowLeft') newDir = 'LEFT';
    else if (key === 'ArrowRight') newDir = 'RIGHT';
    else return;
    
    e.preventDefault();
    
    // Запрещаем движение в противоположном направлении
    if ((newDir === 'UP' && direction === 'DOWN') ||
        (newDir === 'DOWN' && direction === 'UP') ||
        (newDir === 'LEFT' && direction === 'RIGHT') ||
        (newDir === 'RIGHT' && direction === 'LEFT')) {
        return;
    }
    
    nextDirection = newDir;
}

// Управление с кнопок
function setupButtons() {
    const btns = document.querySelectorAll('.dir-btn');
    btns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (!isGameRunning) return;
            const dir = btn.getAttribute('data-dir');
            if ((dir === 'UP' && direction === 'DOWN') ||
                (dir === 'DOWN' && direction === 'UP') ||
                (dir === 'LEFT' && direction === 'RIGHT') ||
                (dir === 'RIGHT' && direction === 'LEFT')) {
                return;
            }
            nextDirection = dir;
        });
    });
}

// Рестарт
function restartGame() {
    if (gameLoop) clearInterval(gameLoop);
    initGame();
}

// События
window.addEventListener('load', () => {
    loadHighScore();
    initGame();
    setupButtons();
    window.addEventListener('keydown', handleKeydown);
    restartBtn.addEventListener('click', restartGame);
    
    // Для мобильных — отключаем скролл при тапах на кнопки
    document.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            btn.click();
        });
    });
});