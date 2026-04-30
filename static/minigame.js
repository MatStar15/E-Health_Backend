// --- Get DOM Elements ---
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score-display');
const gameOverMessage = document.getElementById('game-over-message');
const replayButton = document.getElementById('replay-button');
const startAdventureButton = document.getElementById('start-adventure-button');

ctx.imageSmoothingEnabled = false;

const GROUND_HEIGHT = 30;
const PLAYER_WIDTH = 30;
const PLAYER_HEIGHT = 40;
const PLAYER_X_POS = 50;
const JUMP_POWER = 16;
const GRAVITY = 0.9;
const INITIAL_GAME_SPEED = 5;
const GAME_SPEED_INCREASE = 0.003;

let player, groundY, gameSpeed, score, isGameOver, gameActive, animationFrameId;
let obstacles = [];
let obstacleTimer = 0;
let obstacleSpawnInterval = 100;

const playerColors = {
    robe: '#8A2BE2',
    hat: '#6A1B9A',
    staff: '#8B4513',
    gem: '#FFD700'
};

const obstacleColors = {
    potion: '#00FF00',
    cork: '#D2B48C',
    potionShine: 'rgba(255, 255, 255, 0.5)',
    book: '#5D4037',
    bookPages: '#FFFDE7',
    bookMark: '#E53935'
};

function drawPlayer() {
    ctx.fillStyle = playerColors.staff;
    ctx.fillRect(player.x + player.width - 8, player.y - 10, 6, player.height + 10);
    ctx.fillStyle = playerColors.gem;
    ctx.fillRect(player.x + player.width - 9, player.y - 15, 8, 5);
    ctx.fillStyle = playerColors.robe;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.fillStyle = playerColors.hat;
    ctx.beginPath();
    ctx.moveTo(player.x - 5, player.y + 5);
    ctx.lineTo(player.x + player.width / 2, player.y - 20);
    ctx.lineTo(player.x + player.width + 5, player.y + 5);
    ctx.closePath();
    ctx.fill();
}

function drawGround() {
    ctx.fillStyle = '#4a4a6a';
    ctx.fillRect(0, groundY, canvas.width, GROUND_HEIGHT);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    for(let i = 0; i < canvas.width; i += 10) {
        ctx.fillRect(i + Math.random() * 5, groundY + Math.random() * GROUND_HEIGHT, 5, 5);
    }
}

function drawObstacles() {
    obstacles.forEach(obs => {
        if (obs.type === 'potion') {
            ctx.fillStyle = obstacleColors.potion;
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            ctx.fillStyle = obstacleColors.cork;
            ctx.fillRect(obs.x + (obs.width / 4), obs.y - 5, obs.width / 2, 5);
            ctx.fillStyle = obstacleColors.potionShine;
            ctx.fillRect(obs.x + 5, obs.y + 5, 5, obs.height - 10);
        } else if (obs.type === 'book') {
            ctx.fillStyle = obstacleColors.book;
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            ctx.fillStyle = obstacleColors.bookPages;
            ctx.fillRect(obs.x + 5, obs.y + 3, obs.width - 10, obs.height - 6);
            ctx.fillStyle = obstacleColors.bookMark;
            ctx.fillRect(obs.x + 10, obs.y, 5, obs.height + 5);
        }
    });
}

function updatePlayer() {
    player.dy += GRAVITY;
    player.y += player.dy;
    if (player.y + player.height > groundY) {
        player.y = groundY - player.height;
        player.dy = 0;
        player.isJumping = false;
    }
}

function spawnObstacle() {
    obstacleTimer++;
    if (obstacleTimer > obstacleSpawnInterval) {
        obstacleTimer = 0;
        let newObstacle = {};
        if (Math.random() > 0.4) {
            newObstacle.type = 'potion';
            newObstacle.width = 20;
            newObstacle.height = 25 + Math.random() * 15;
        } else {
            newObstacle.type = 'book';
            newObstacle.width = 30;
            newObstacle.height = 15;
        }
        newObstacle.x = canvas.width;
        newObstacle.y = groundY - newObstacle.height;
        obstacles.push(newObstacle);
        obstacleSpawnInterval = Math.max(50, 150 - (gameSpeed * 8)) + Math.random() * 50;
    }
}

function updateObstacles() {
    for (let i = obstacles.length - 1; i >= 0; i--) {
        let obs = obstacles[i];
        obs.x -= gameSpeed;
        if (obs.x + obs.width < 0) {
            obstacles.splice(i, 1);
            if (!isGameOver) {
                score++;
                scoreDisplay.textContent = `Score: ${score}`;
            }
        }
    }
}

function checkCollision() {
    for (const obs of obstacles) {
        if (
            player.x < obs.x + obs.width &&
            player.x + player.width > obs.x &&
            player.y < obs.y + obs.height &&
            player.y + player.height > obs.y
        ) {
            handleGameOver();
            break;
        }
    }
}

function init() {
    groundY = canvas.height - GROUND_HEIGHT;
    player = {
        x: PLAYER_X_POS,
        y: groundY - PLAYER_HEIGHT,
        width: PLAYER_WIDTH,
        height: PLAYER_HEIGHT,
        dy: 0,
        isJumping: false
    };
    obstacles = [];
    gameSpeed = INITIAL_GAME_SPEED;
    score = 0;
    obstacleTimer = 0;
    obstacleSpawnInterval = 100;
    isGameOver = false;
    gameActive = false;
    scoreDisplay.textContent = 'Score: 0';
    gameOverMessage.style.display = 'none';
    replayButton.style.display = 'none';
    startAdventureButton.style.display = 'none';
}

function drawInitialScene() {
    init();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGround();
    drawPlayer();
    ctx.fillStyle = obstacleColors.potion;
    ctx.fillRect(250, groundY - 30, 20, 30);
    ctx.fillStyle = obstacleColors.cork;
    ctx.fillRect(250 + 5, groundY - 30 - 5, 10, 5);
    ctx.fillStyle = obstacleColors.potionShine;
    ctx.fillRect(255, groundY - 30 + 5, 5, 20);
    ctx.fillStyle = obstacleColors.book;
    ctx.fillRect(400, groundY - 15, 30, 15);
    ctx.fillStyle = obstacleColors.bookPages;
    ctx.fillRect(405, groundY - 15 + 3, 20, 9);
    ctx.fillStyle = obstacleColors.bookMark;
    ctx.fillRect(410, groundY - 15, 5, 20);
    gameOverMessage.innerHTML = 'Press Space or Tap<br>to Start!';
    gameOverMessage.style.display = 'block';
    startAdventureButton.style.display = 'none';
    replayButton.style.display = 'none';
}

function startGame() {
    if (gameActive && !isGameOver) return;
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }
    init();
    gameActive = true;
    isGameOver = false;
    gameOverMessage.style.display = 'none';
    replayButton.style.display = 'none';
    startAdventureButton.style.display = 'none';
    gameLoop();
}

function gameLoop() {
    if (isGameOver) {
        return;
    }
    animationFrameId = requestAnimationFrame(gameLoop);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGround();
    updatePlayer();
    drawPlayer();
    spawnObstacle();
    updateObstacles();
    drawObstacles();
    checkCollision();
    // Increase difficulty: speed and spawn rate scale with score
    // Speed increases faster as score increases
    gameSpeed += GAME_SPEED_INCREASE + (score * 0.001);
    // Spawn interval decreases as score increases (min 20 frames)
    obstacleSpawnInterval = Math.max(20, 100 - score * 2);
}

function handleGameOver() {
    isGameOver = true;
    gameActive = false;
    cancelAnimationFrame(animationFrameId);
    gameOverMessage.innerHTML = 'Game Over!';
    gameOverMessage.style.display = 'block';
    replayButton.style.display = 'block';
    startAdventureButton.style.display = 'block';
}

function handleInput(e) {
    if (e.type === 'touchstart' || e.code === 'Space') {
        e.preventDefault();
    }
    if (!gameActive || isGameOver) {
        startGame();
    } else if (gameActive && !player.isJumping) {
        player.dy = -JUMP_POWER;
        player.isJumping = true;
    }
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        handleInput(e);
    }
});
canvas.addEventListener('touchstart', handleInput);
canvas.addEventListener('mousedown', handleInput);
replayButton.addEventListener('click', startGame);
startAdventureButton.addEventListener('click', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session');
    const version = getOrAssignVersion(); // resolves URL → cookie → random
    window.location.href = `/v/${version}/?session=${encodeURIComponent(sessionId)}`;
});
drawInitialScene();
