<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
    <title>Классическая Змейка</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="game-container">
        <div class="header">
            <h1>🐍 ЗМЕЙКА</h1>
            <div class="stats">
                <div class="score-box">
                    <span>🍎 Счёт:</span>
                    <span id="scoreValue">0</span>
                </div>
                <div class="score-box">
                    <span>🏆 Рекорд:</span>
                    <span id="highScoreValue">0</span>
                </div>
            </div>
        </div>

        <canvas id="gameCanvas" width="400" height="400"></canvas>

        <div class="controls">
            <button id="restartBtn">🔄 Новая игра</button>
            <div class="direction-buttons">
                <button class="dir-btn" data-dir="UP">⬆️</button>
                <div>
                    <button class="dir-btn" data-dir="LEFT">⬅️</button>
                    <button class="dir-btn" data-dir="DOWN">⬇️</button>
                    <button class="dir-btn" data-dir="RIGHT">➡️</button>
                </div>
            </div>
        </div>

        <div id="gameStatus" class="game-status"></div>
    </div>

    <script src="script.js"></script>
</body>
</html>