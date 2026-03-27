const canvas = document.getElementById("pongCanvas");
const ctx = canvas.getContext("2d");

// ================================================================
// CONSTANTS
// ================================================================
const PADDLE_WIDTH_DEFAULT = 140;
const PADDLE_HEIGHT = 14;
const PADDLE_SPEED = 10;
const PADDLE_RADIUS = 7;

const BALL_SPEED = 10.5;   // Decreased by 25% from 14 to remain manageable
const BALL_RADIUS = 12;

const BRICK_COLS = 10;
const BRICK_PADDING = 7;
const BRICK_TOP_OFFSET = 65;
const BRICK_H = 28;
const BRICK_W = (canvas.width - BRICK_PADDING * (BRICK_COLS + 1)) / BRICK_COLS;

const POWERUP_CHANCE = 0.14;
const POWERUP_TYPES = ["bigPaddle", "multiBall", "resetSpeed", "boom"];

// Jungle brick colours by hitPoints
// HP1 = leaf green, HP2 = amber/gold, HP3 = red-berry
const HP_COLORS = ["", "#4ade80", "#fbbf24", "#ef4444"];
const HP_GLOW = ["", "rgba(74,222,128,0.55)", "rgba(251,191,36,0.55)", "rgba(239,68,68,0.55)"];
const LEVEL_MASCOTS = ["🐸", "🐍", "🦜", "🦥", "🐒", "🐊", "🐅", "🐘", "🦍", "🦖"];

// ================================================================
// 10-LEVEL LAYOUTS  (0=empty, 1=weak, 2=medium, 3=strong)
// ================================================================
const LEVELS = [
    // 1 – Simple full 1-hit grid
    [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]],

    // 2 – Alternating gaps
    [[1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    [0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    [1, 1, 0, 1, 0, 0, 1, 0, 1, 1],
    [0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    [1, 1, 1, 0, 0, 0, 0, 1, 1, 1],
    [0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0]],

    // 3 – Checkerboard 1s and 2s
    [[1, 2, 1, 2, 1, 2, 1, 2, 1, 2],
    [2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
    [1, 2, 1, 2, 1, 2, 1, 2, 1, 2],
    [2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
    [1, 2, 1, 2, 1, 2, 1, 2, 1, 2],
    [2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
    [1, 2, 1, 2, 1, 2, 1, 2, 1, 2],
    [2, 1, 2, 1, 2, 1, 2, 1, 2, 1]],

    // 4 – Border box (3-walls, 1-inner ring, empty centre)
    [[3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    [3, 1, 1, 1, 1, 1, 1, 1, 1, 3],
    [3, 1, 0, 0, 0, 0, 0, 0, 1, 3],
    [3, 1, 0, 0, 0, 0, 0, 0, 1, 3],
    [3, 1, 0, 0, 0, 0, 0, 0, 1, 3],
    [3, 1, 1, 1, 1, 1, 1, 1, 1, 3],
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 3]],

    // 5 – Pyramid
    [[0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
    [0, 0, 0, 1, 1, 1, 1, 0, 0, 0],
    [0, 0, 1, 2, 1, 1, 2, 1, 0, 0],
    [0, 1, 2, 2, 1, 1, 2, 2, 1, 0],
    [1, 2, 2, 2, 3, 3, 2, 2, 2, 1],
    [1, 3, 3, 3, 3, 3, 3, 3, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]],

    // 6 – Zig-zag with gaps
    [[1, 1, 2, 0, 0, 0, 0, 2, 1, 1],
    [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    [0, 0, 0, 1, 2, 2, 1, 0, 0, 0],
    [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    [0, 1, 1, 0, 0, 0, 0, 1, 1, 0],
    [1, 1, 0, 0, 2, 2, 0, 0, 1, 1],
    [2, 0, 0, 1, 1, 1, 1, 0, 0, 2],
    [2, 2, 0, 0, 1, 1, 0, 0, 2, 2]],

    // 7 – Hollow box (3-walls, empty interior, inner detail)
    [[3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    [3, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [3, 0, 2, 2, 0, 0, 2, 2, 0, 3],
    [3, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [3, 0, 2, 0, 0, 0, 0, 2, 0, 3],
    [3, 0, 0, 2, 2, 2, 2, 0, 0, 3],
    [3, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 3]],

    // 8 – Dense mixed 1/2/3 rotation
    [[1, 2, 3, 1, 2, 3, 1, 2, 3, 1],
    [3, 1, 2, 3, 1, 2, 3, 1, 2, 3],
    [2, 3, 1, 2, 3, 1, 2, 3, 1, 2],
    [1, 2, 3, 1, 2, 3, 1, 2, 3, 1],
    [3, 1, 2, 3, 1, 2, 3, 1, 2, 3],
    [2, 3, 1, 2, 3, 1, 2, 3, 1, 2],
    [1, 2, 3, 1, 2, 3, 1, 2, 3, 1],
    [3, 1, 2, 3, 1, 2, 3, 1, 2, 3],
    [2, 3, 1, 2, 3, 1, 2, 3, 1, 2]],

    // 9 – Tight corridors (precision required)
    [[2, 2, 2, 0, 2, 2, 0, 2, 2, 2],
    [2, 0, 2, 0, 2, 0, 0, 2, 0, 2],
    [2, 0, 2, 2, 2, 0, 2, 2, 0, 2],
    [2, 0, 0, 0, 0, 0, 2, 0, 0, 2],
    [2, 3, 0, 2, 2, 0, 2, 0, 3, 2],
    [0, 2, 0, 2, 0, 0, 2, 0, 2, 0],
    [0, 2, 0, 2, 0, 0, 2, 0, 2, 0],
    [3, 3, 3, 3, 0, 0, 3, 3, 3, 3],
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 3]],

    // 10 – Maximum density, mostly 3-hit
    [[3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    [3, 2, 3, 2, 3, 3, 2, 3, 2, 3],
    [3, 3, 2, 3, 3, 2, 3, 3, 2, 3],
    [3, 2, 3, 3, 2, 3, 3, 2, 3, 3],
    [3, 3, 2, 3, 3, 3, 2, 3, 3, 3],
    [3, 2, 3, 3, 2, 3, 3, 2, 3, 3],
    [3, 3, 3, 2, 3, 2, 3, 3, 2, 3],
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    [2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]],
];

// ================================================================
// STATE
// ================================================================
let gameState = "menu"; // "menu"|"playing"|"paused"|"gameOver"|"win"|"levelSelect"|"levelComplete"
let level = 1;
let score = 0;
let levelClearing = false;
let levelSelectIndex = 0;
let settingsOpen = false; // overlays on top of any state
let infoOpen = false;
let profileOpen = false;

// Profile State
let username = localStorage.getItem("bbUsername") || "Player 1";
let age = localStorage.getItem("bbAge") || "Not Set";
let dob = localStorage.getItem("bbDOB") || "Not Set";
let gender = localStorage.getItem("bbGender") || "Not Set";
let country = localStorage.getItem("bbCountry") || "Not Set";
let highScore = parseInt(localStorage.getItem("bbHighScore") || "0");

const paddle = {
    x: (canvas.width - PADDLE_WIDTH_DEFAULT) / 2,
    y: canvas.height - PADDLE_HEIGHT - 10,
    width: PADDLE_WIDTH_DEFAULT,
    height: PADDLE_HEIGHT,
};

let aimAngle = 90; // Default straight up (degrees)

function makeBall(fromBall, attached = false) {
    const baseSpd = BALL_SPEED * 1.25; // 25% faster initial launch
    const base = fromBall || { x: paddle.x + paddle.width / 2, y: paddle.y - BALL_RADIUS - 1, dx: baseSpd, dy: -baseSpd };
    const mag = Math.sqrt(base.dx * base.dx + base.dy * base.dy);
    const norm = mag > 0 ? baseSpd / mag : 1;
    return {
        x: base.x, y: base.y,
        radius: BALL_RADIUS,
        dx: attached ? 0 : base.dx * norm * (fromBall ? 1 : (Math.random() < 0.5 ? 1 : -1)),
        dy: attached ? 0 : -Math.abs(base.dy * norm),
        boomCharge: fromBall ? (fromBall.boomCharge || 0) : 0,
        attachedToPaddle: attached,
    };
}

const balls = [makeBall(null, true)];

// Power-up timers
let bigPaddleTimer = 0;
let bigPaddleActive = false;
let fastBallTimer = 0;
let fastActive = false;
const PU_DURATION = { bigPaddle: 8000, fastBall: 12000 };

// Confetti particles (used on level complete + win)
const confetti = [];

const explosions = [];
const fallingPowerUps = [];
const bricks = [];

// ================================================================
// BRICK BUILDER
// ================================================================
function buildLevelBricks(lvl) {
    bricks.length = 0;
    const layout = LEVELS[Math.min(lvl - 1, LEVELS.length - 1)];
    for (let r = 0; r < layout.length; r++) {
        for (let c = 0; c < layout[r].length; c++) {
            const hp = layout[r][c];
            if (hp === 0) continue;
            const x = BRICK_PADDING + c * (BRICK_W + BRICK_PADDING);
            const y = BRICK_TOP_OFFSET + r * (BRICK_H + BRICK_PADDING);
            let powerUp = null;
            if (Math.random() < POWERUP_CHANCE) {
                powerUp = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
            }
            bricks.push({ x, y, width: BRICK_W, height: BRICK_H, hitPoints: hp, maxHitPoints: hp, active: true, powerUp, row: r, col: c });
        }
    }
}

buildLevelBricks(level);

// ================================================================
// INPUT
// ================================================================
const keys = { ArrowLeft: false, ArrowRight: false };

// Button navigation state: which button is focused on overlay screens
let selectedBtn = 0; // index into the current screen's button list

// Call this anywhere we launch
function launchAttachedBalls() {
    let launched = false;
    balls.forEach(b => {
        if (b.attachedToPaddle) {
            b.attachedToPaddle = false;
            const spd = BALL_SPEED * 1.2; // Launch 20% faster
            const rad = aimAngle * Math.PI / 180;
            b.dx = Math.cos(rad) * spd;
            b.dy = -Math.sin(rad) * spd;
            launched = true;
        }
    });
    if (launched) audio.play("paddleHit");
}

document.addEventListener("keydown", (e) => {
    // Paddle movement / Angle aiming
    if (gameState === "playing") {
        if (balls.some(b => b.attachedToPaddle)) {
            if (e.key === "ArrowLeft") { keys.ArrowLeft = true; e.preventDefault(); return; }
            if (e.key === "ArrowRight") { keys.ArrowRight = true; e.preventDefault(); return; }
            if (e.key === "Enter") {
                launchAttachedBalls();
                e.preventDefault();
                return;
            }
        } else {
            if (e.key === "ArrowLeft") { keys.ArrowLeft = true; e.preventDefault(); return; }
            if (e.key === "ArrowRight") { keys.ArrowRight = true; e.preventDefault(); return; }
        }
    }

    // Spacebar — pause / resume
    if (e.key === " ") {
        e.preventDefault();
        tryInitAudio();
        if (settingsOpen || infoOpen || profileOpen) { settingsOpen = false; infoOpen = false; profileOpen = false; return; }
        if (gameState === "playing") { gameState = "paused"; selectedBtn = 0; }
        else if (gameState === "paused") { gameState = "playing"; }
        return;
    }
    // Up / Down / Left / Right — navigate overlay screen buttons
    const overlays = ["paused", "gameOver", "win", "menu", "levelSelect", "levelComplete"];
    if (overlays.includes(gameState)) {
        const btnCounts = { menu: 3, paused: 2, gameOver: 2, win: 2, levelComplete: 2 };

        if (gameState === "levelSelect") {
            const cols = 5, total = LEVELS.length + 1;
            if (e.key === "ArrowRight") { levelSelectIndex = (levelSelectIndex + 1) % total; e.preventDefault(); }
            if (e.key === "ArrowLeft") { levelSelectIndex = (levelSelectIndex - 1 + total) % total; e.preventDefault(); }
            if (e.key === "ArrowDown") { levelSelectIndex = Math.min(levelSelectIndex + cols, total - 1); e.preventDefault(); }
            if (e.key === "ArrowUp") { levelSelectIndex = Math.max(levelSelectIndex - cols, 0); e.preventDefault(); }
            if (e.key === "Escape") { gameState = "menu"; e.preventDefault(); }
            if (e.key === "Enter") {
                e.preventDefault();
                if (levelSelectIndex === LEVELS.length) { gameState = "menu"; }
                else { level = levelSelectIndex + 1; resetGame(); }
            }
            return;
        }

        const count = btnCounts[gameState] || 1;
        if (e.key === "ArrowUp") { selectedBtn = (selectedBtn - 1 + count) % count; e.preventDefault(); }
        if (e.key === "ArrowDown") { selectedBtn = (selectedBtn + 1) % count; e.preventDefault(); }

        if (e.key === "Enter") {
            e.preventDefault();
            audio.play("click");
            if (gameState === "menu") { 
                if (selectedBtn === 0) { level = 1; resetGame(); } 
                else if (selectedBtn === 1) { gameState = "levelSelect"; levelSelectIndex = 0; } 
                else { profileOpen = true; } // Profile button
                selectedBtn = 0; 
            }
            else if (gameState === "levelComplete") { if (selectedBtn === 0) { advanceLevel(); } else { gameState = "menu"; selectedBtn = 0; } }
            else if (gameState === "paused") { if (selectedBtn === 0) { gameState = "playing"; } else { gameState = "menu"; selectedBtn = 0; } }
            else if (gameState === "gameOver") { if (selectedBtn === 0) { resetGame(); } else { gameState = "menu"; selectedBtn = 0; } }
            else if (gameState === "win") { if (selectedBtn === 0) { level = 1; resetGame(); } else { gameState = "menu"; selectedBtn = 0; } }
        }
        if (e.key === "Escape") { settingsOpen = false; infoOpen = false; profileOpen = false; if (gameState !== "playing") { gameState = "menu"; selectedBtn = 0; } e.preventDefault(); }
    }
});


document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") keys.ArrowLeft = false;
    if (e.key === "ArrowRight") keys.ArrowRight = false;
});

let mouseX = 0, mouseY = 0;
let draggingSlider = null; // 'bgm' or 'sfx'
let mouseHoldAiming = false;

// Aggressive Auto-play BGM hook
function tryInitAudio() {
    if (!audio.bgmPlaying && audio.bgmEnabled) {
        audio.init();
        audio.playBGM();
    }
}
window.addEventListener("pointermove", tryInitAudio, { once: true });
window.addEventListener("keydown", tryInitAudio, { once: true });
window.addEventListener("click", tryInitAudio, { once: true });

canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;

    if (settingsOpen && draggingSlider) {
        const cx = canvas.width / 2;
        const sliderX = cx - 160, sliderW = 320;
        let v = (mouseX - sliderX) / sliderW;
        v = Math.max(0, Math.min(1, v));
        if (draggingSlider === 'bgm') audio.bgmVolume = v;
        if (draggingSlider === 'sfx') audio.sfxVolume = v;
        return;
    }

    if (gameState === "playing") {
        if (balls.some(b => b.attachedToPaddle)) {
            if (mouseHoldAiming) {
                // Aim based on direct mouse position relative to paddle center
                const px = paddle.x + paddle.width / 2;
                const py = paddle.y - BALL_RADIUS;
                const dx = mouseX - px;
                const dy = mouseY - py;
                if (dy < 0) { // Only aim upwards
                    aimAngle = -Math.atan2(dy, dx) * 180 / Math.PI;
                    aimAngle = Math.max(10, Math.min(170, aimAngle));
                }
            }
        } else {
            paddle.x = mouseX - paddle.width / 2;
            paddle.x = Math.max(0, Math.min(canvas.width - paddle.width, paddle.x));
        }
    }
});

canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    // Only pause if no ball is attached to paddle
    if (gameState === "playing" && !balls.some(b => b.attachedToPaddle)) { 
        gameState = "paused"; selectedBtn = 0; 
    }
    else if (gameState === "paused") { gameState = "playing"; }
});

canvas.addEventListener("mousedown", (e) => {
    if (gameState === "playing" && balls.some(b => b.attachedToPaddle)) {
        mouseHoldAiming = true;
    }
    
    if (settingsOpen) {
        const cx = canvas.width / 2;
        const sliderX = cx - 160, sliderW = 320;
        const byBgm = canvas.height / 2 + 30, bySfx = canvas.height / 2 + 90;
        
        // BGM Slider hit (y-range ~ -10 to +30 from label)
        if (mouseX >= sliderX - 20 && mouseX <= sliderX + sliderW + 20) {
            if (mouseY >= byBgm && mouseY <= byBgm + 30) draggingSlider = 'bgm';
            if (mouseY >= bySfx && mouseY <= bySfx + 30) draggingSlider = 'sfx';
        }
        
        if (draggingSlider) {
            let v = (mouseX - sliderX) / sliderW;
            v = Math.max(0, Math.min(1, v));
            if (draggingSlider === 'bgm') audio.bgmVolume = v;
            if (draggingSlider === 'sfx') audio.sfxVolume = v;
        }
    }
});

canvas.addEventListener("mouseup", (e) => {
    if (mouseHoldAiming && gameState === "playing") {
        launchAttachedBalls();
    }
    mouseHoldAiming = false;
    draggingSlider = null;
});

// ================================================================
// POWER-UPS
// ================================================================
const PU_COLOR = { bigPaddle: "#3498db", multiBall: "#9b59b6", resetSpeed: "#f1c40f", boom: "#e74c3c" };
const PU_LABEL = { bigPaddle: "🏓", multiBall: "🎱", resetSpeed: "⚡", boom: "💣" };

function activatePowerUp(type, triggerBall) {
    audio.play(type === "boom" ? "boom" : "powerUp");
    switch (type) {
        case "bigPaddle":
            if (!bigPaddleActive) { paddle.width *= 1.6; bigPaddleActive = true; }
            bigPaddleTimer += PU_DURATION.bigPaddle; break;
        case "multiBall":
            const currentBalls = [...balls];
            currentBalls.forEach(b => {
                // Spawn 2 new clones for every existing ball to TRIPLE the count
                for(let i = 0; i < 2; i++) {
                    const newBall = makeBall(b);
                    // Perturb trajectory slightly so they split apart visibly
                    const ang = Math.atan2(newBall.dy, newBall.dx) + (Math.random() - 0.5) * 0.8;
                    const spd = Math.sqrt(newBall.dx * newBall.dx + newBall.dy * newBall.dy) || BALL_SPEED;
                    newBall.dx = Math.cos(ang) * spd;
                    newBall.dy = Math.sin(ang) * spd;
                    balls.push(newBall);
                }
            });
            break;
        case "resetSpeed":
            if (!fastActive) {
                balls.forEach(b => { const s = Math.sqrt(b.dx * b.dx + b.dy * b.dy); if (s > 0) { b.dx = (b.dx/s) * (BALL_SPEED * 1.25); b.dy = (b.dy/s) * (BALL_SPEED * 1.25); } });
                fastActive = true;
            }
            fastBallTimer += PU_DURATION.fastBall; break;
        case "boom":
            balls.forEach(b => {
                b.boomCharge = (b.boomCharge || 0) + 1;
            });
            break;
    }
}

function spawnFallingPowerUp(brick) {
    fallingPowerUps.push({
        x: brick.x + brick.width / 2 - 16, y: brick.y + brick.height / 2 - 10,
        width: 32, height: 20, type: brick.powerUp, dy: 2.5, // 25% faster
    });
}

function updatePowerUpTimers(dt) {
    if (bigPaddleActive) {
        bigPaddleTimer -= dt;
        if (bigPaddleTimer <= 0) {
            bigPaddleTimer = 0; bigPaddleActive = false;
            paddle.width = PADDLE_WIDTH_DEFAULT;
            paddle.x = Math.max(0, Math.min(canvas.width - paddle.width, paddle.x));
        }
    }
    if (fastActive) {
        fastBallTimer -= dt;
        if (fastBallTimer <= 0) {
            fastBallTimer = 0;
            // Restore speed: normalize all balls back to standard BALL_SPEED
            balls.forEach(b => {
                const s = Math.sqrt(b.dx * b.dx + b.dy * b.dy);
                if (s > 0) { b.dx = (b.dx / s) * BALL_SPEED; b.dy = (b.dy / s) * BALL_SPEED; }
            });
            fastActive = false;
        }
    }
}

function updateFallingPowerUps() {
    for (let i = fallingPowerUps.length - 1; i >= 0; i--) {
        const p = fallingPowerUps[i];
        p.y += p.dy;
        if (p.x + p.width > paddle.x && p.x < paddle.x + paddle.width &&
            p.y + p.height > paddle.y && p.y < paddle.y + paddle.height) {
            activatePowerUp(p.type, balls[0] || makeBall());
            fallingPowerUps.splice(i, 1);
            continue;
        }
        if (p.y > canvas.height) fallingPowerUps.splice(i, 1);
    }
}

// ================================================================
// EXPLOSIONS
// ================================================================
function spawnExplosion(x, y) {
    for (let i = 0; i < 18; i++) {
        const angle = (i / 18) * Math.PI * 2;
        explosions.push({ x, y, vx: Math.cos(angle) * (2 + Math.random() * 3), vy: Math.sin(angle) * (2 + Math.random() * 3), life: 1.0, size: 3 + Math.random() * 4 });
    }
}

function updateExplosions(dt) {
    for (let i = explosions.length - 1; i >= 0; i--) {
        const p = explosions[i];
        p.x += p.vx; p.y += p.vy; p.life -= dt / 500;
        if (p.life <= 0) explosions.splice(i, 1);
    }
}

// ================================================================
// BOOM
// ================================================================
function destroyBrick(brick) {
    brick.active = false;
    score++;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem("bbHighScore", highScore);
    }
    spawnExplosion(brick.x + brick.width / 2, brick.y + brick.height / 2);
    if (brick.powerUp) spawnFallingPowerUp(brick);
}

function boomBreakAround(hitBrick, triggerBall) {
    destroyBrick(hitBrick);
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of dirs) {
        const nb = bricks.find(b => b.row === hitBrick.row + dr && b.col === hitBrick.col + dc && b.active);
        if (nb) destroyBrick(nb);
    }
    if (triggerBall.boomCharge > 0) {
        triggerBall.boomCharge--;
    }
}

// ================================================================
// DRAW HELPERS
// ================================================================
function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y, r); ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function drawPaddle() {
    ctx.save();
    // Glow
    ctx.shadowColor = "#fcd34d";
    ctx.shadowBlur = 12;
    
    // Wood gradient
    const grad = ctx.createLinearGradient(0, paddle.y, 0, paddle.y + paddle.height);
    grad.addColorStop(0, "#92400e");
    grad.addColorStop(1, "#451a03");
    
    ctx.beginPath();
    ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, PADDLE_RADIUS);
    ctx.fillStyle = grad; ctx.fill();
    
    // Inner wood grain
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = 1;
    for(let i=3; i<paddle.height; i+=4) {
        ctx.beginPath(); ctx.moveTo(paddle.x, paddle.y+i);
        ctx.bezierCurveTo(paddle.x+paddle.width/3, paddle.y+i-1, paddle.x+2*paddle.width/3, paddle.y+i+2, paddle.x+paddle.width, paddle.y+i);
        ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
}

function drawBall(b) {
    ctx.save();
    
    // Draw trajectory line if attached
    if (b.attachedToPaddle) {
        ctx.beginPath();
        const startX = b.x, startY = b.y;
        
        // Use aimAngle (0 is right, 90 is up, 180 is left)
        const rad = aimAngle * Math.PI / 180;
        const dirX = Math.cos(rad);
        const dirY = -Math.sin(rad); // Negative because Y goes down on canvas
        
        ctx.setLineDash([8, 8]);
        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgba(74, 222, 128, 0.45)"; // Soft glowing green
        ctx.moveTo(startX, startY);
        // Draw dashed line extending 250px outward
        ctx.lineTo(startX + dirX * 250, startY + dirY * 250);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    if (b.boomCharge > 0) {
        ctx.shadowColor = "#f97316"; ctx.shadowBlur = 24 + (b.boomCharge * 4); // Glow increases slightly per charge
        ctx.beginPath();
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2 - Math.PI / 2;
            const r = i % 2 === 0 ? b.radius + 7 : b.radius + 1;
            i === 0 ? ctx.moveTo(b.x + Math.cos(angle) * r, b.y + Math.sin(angle) * r)
                : ctx.lineTo(b.x + Math.cos(angle) * r, b.y + Math.sin(angle) * r);
        }
        ctx.closePath();
        const og = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, b.radius + 7);
        og.addColorStop(0, "#fbbf24"); og.addColorStop(1, "#ef4444");
        ctx.fillStyle = og; ctx.fill();
        
        // Draw boom charge stack count inside the ball
        ctx.fillStyle = "#ffffff"; ctx.font = "bold 12px Inter, Arial";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.shadowBlur = 0;
        ctx.fillText(b.boomCharge > 1 ? `x${b.boomCharge}` : "!", b.x, b.y);
    } else {
        ctx.shadowColor = "#4ade80"; ctx.shadowBlur = 20;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        const bg = ctx.createRadialGradient(b.x - 3, b.y - 3, 1, b.x, b.y, b.radius);
        bg.addColorStop(0, "#fefce8"); bg.addColorStop(0.3, "#a3e635"); bg.addColorStop(1, "#15803d");
        ctx.fillStyle = bg; ctx.fill();
    }
    ctx.restore();
}

function drawBricks() {
    for (const b of bricks) {
        if (!b.active) continue;
        ctx.save();
        ctx.shadowColor = HP_GLOW[b.hitPoints] || "transparent";
        ctx.shadowBlur = 12;
        roundRect(b.x, b.y, b.width, b.height, 5);
        const col = HP_COLORS[b.hitPoints] || "#888";
        // Subtle gradient fill
        const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.height);
        g.addColorStop(0, col); g.addColorStop(1, col + "99");
        ctx.fillStyle = g; ctx.fill();
        // Neon border
        roundRect(b.x, b.y, b.width, b.height, 5);
        ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.stroke();
        ctx.shadowBlur = 0;
        // Shine
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(b.x + 4, b.y + 2, b.width - 8, 4);
        // Crack for damaged multi-HP
        if (b.hitPoints < b.maxHitPoints) {
            ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 1.5;
            const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
            ctx.beginPath(); ctx.moveTo(cx - 8, cy - 4); ctx.lineTo(cx, cy + 4); ctx.lineTo(cx + 6, cy - 2);
            ctx.stroke();
        }
        // (HP indicator dots removed — use colors and cracks for visual feedback)
        ctx.restore();
    }
}

function drawExplosions() {
    for (const p of explosions) {
        ctx.save(); ctx.globalAlpha = Math.max(0, p.life);
        ctx.shadowColor = `hsl(${30 + p.life * 30},100%,60%)`;
        ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${30 + p.life * 30},100%,62%)`; ctx.fill();
        ctx.restore();
    }
}

function drawFallingPowerUps() {
    for (const p of fallingPowerUps) {
        ctx.save();
        ctx.shadowColor = PU_COLOR[p.type] || "#fff";
        ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.roundRect(p.x, p.y, p.width, p.height, 8);
        ctx.fillStyle = "rgba(15,15,30,0.85)"; ctx.fill();
        ctx.strokeStyle = PU_COLOR[p.type] || "#fff"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#fff"; ctx.font = "bold 12px Inter, Arial";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(PU_LABEL[p.type] || "?", p.x + p.width / 2, p.y + p.height / 2);
        ctx.restore();
    }
}

function drawScore() {
    ctx.save();
    // Background pills
    ctx.fillStyle = "rgba(5,20,10,0.7)";
    ctx.strokeStyle = "rgba(74,222,128,0.4)";
    ctx.lineWidth = 1.5;
    
    // User Profile Pill (Left)
    ctx.beginPath(); ctx.roundRect(10, 8, 180, 28, 8); 
    ctx.fill(); ctx.stroke();
    
    // Score Pill (Right)
    ctx.beginPath(); ctx.roundRect(canvas.width - 150, 8, 144, 28, 8); 
    ctx.fill(); ctx.stroke();
    
    // Level Pill (Center)
    ctx.beginPath(); ctx.roundRect(canvas.width / 2 - 90, 8, 180, 28, 8); 
    ctx.fill(); ctx.stroke();
    
    // Text
    ctx.fillStyle = "#fefce8"; ctx.font = "bold 15px Inter, Arial"; ctx.textBaseline = "middle";
    ctx.shadowColor = "#4ade80"; ctx.shadowBlur = 4;
    
    // User Name Text
    ctx.textAlign = "left";
    ctx.fillText(`👤 ${username}`, 20, 22);

    ctx.textAlign = "right";
    ctx.fillText(`✦ ${score}`, canvas.width - 14, 22);
    ctx.textAlign = "center";
    ctx.fillText(`${LEVEL_MASCOTS[level-1] || "🌴"} LEVEL  ${level} / ${LEVELS.length}`, canvas.width / 2, 22);
    ctx.restore();
}

function drawActivePowerUps() {
    const active = [];
    if (bigPaddleActive) active.push({ label: "🏓", timer: bigPaddleTimer, max: PU_DURATION.bigPaddle, col: "#3b82f6" });
    if (fastActive) active.push({ label: "⚡", timer: fastBallTimer, max: PU_DURATION.fastBall, col: "#f1c40f" });
    if (!active.length) return;
    ctx.save();
    active.forEach((p, i) => {
        const bw = 110, bh = 8;
        // Align to the right corner, beneath the score pill
        const x = canvas.width - bw - 48;
        const y = 48 + i * 32;
        const fill = Math.max(0, p.timer / p.max);
        
        ctx.fillStyle = "rgba(5,20,10,0.8)";
        ctx.strokeStyle = "rgba(74,222,128,0.3)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(x, y, bw + 38, 26, 8); 
        ctx.fill(); ctx.stroke();
        
        ctx.font = "14px Inter, Arial"; ctx.textBaseline = "middle";
        ctx.fillText(p.label, x + 6, y + 13);
        
        ctx.fillStyle = "rgba(255,255,255,0.1)";
        ctx.beginPath(); ctx.roundRect(x + 24, y + 9, bw, bh, 4); ctx.fill();
        ctx.shadowColor = p.col; ctx.shadowBlur = 8;
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.roundRect(x + 24, y + 9, bw * fill, bh, 4); ctx.fill();
        ctx.shadowBlur = 0;
        
        ctx.fillStyle = "#fcd34d"; ctx.font = "bold 10px Inter, Arial";
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.fillText(`${Math.max(0, p.timer / 1000).toFixed(1)}s`, x + 24 + bw + 12, y + 13);
    });
    ctx.restore();
}

// ================================================================
// MENU
// ================================================================
const startBtn = {
    width: 200, height: 50,
    get x() { return canvas.width / 2 - 210; },
    get y() { return canvas.height / 2 - 10; },
};
const levelsBtn = {
    width: 200, height: 50,
    get x() { return canvas.width / 2 + 10; },
    get y() { return canvas.height / 2 - 10; },
};
const profileBtn = {
    width: 200, height: 50,
    get x() { return canvas.width / 2 - 100; },
    get y() { return canvas.height / 2 + 54; },
};

function glassPanel(x, y, w, h, r = 16) {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = "rgba(255,255,255,0.04)"; ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
}

function drawGame() {
    // 1) Background
    ctx.fillStyle = "#05140a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 2) Mascot Silhouette
    ctx.save();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(255,255,255,0.02)";
    ctx.font = "380px Arial";
    ctx.fillText(LEVEL_MASCOTS[level-1] || "🌴", canvas.width / 2, canvas.height / 2 + 30);
    ctx.restore();

    // 3) Vines overlay
    ctx.save();
    ctx.strokeStyle = "rgba(16, 185, 129, 0.08)"; ctx.lineWidth = 14;
    for (let x = 0; x < canvas.width; x += 80) {
        ctx.beginPath(); ctx.moveTo(x, 0); 
        ctx.bezierCurveTo(x+20, canvas.height/3, x-20, 2*canvas.height/3, x, canvas.height); 
        ctx.stroke(); 
    }
    for (let y = 0; y < canvas.height; y += 80) { 
        ctx.beginPath(); ctx.moveTo(0, y); 
        ctx.bezierCurveTo(canvas.width/3, y+20, 2*canvas.width/3, y-20, canvas.width, y); 
        ctx.stroke(); 
    }
    ctx.restore();

    // 4) Game elements
    drawPaddle();
    drawBalls();
    drawBricks();
    drawExplosions();
    drawFallingPowerUps();
    drawScore();
    drawActivePowerUps();
}

function drawMenu() {
    // Dark jungle background
    ctx.fillStyle = "#05140a"; ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle jungle vine net background
    ctx.save();
    ctx.strokeStyle = "rgba(34,197,94,0.06)"; ctx.lineWidth = 2;
    for (let x = 0; x < canvas.width; x += 80) {
        ctx.beginPath(); ctx.moveTo(x, 0); 
        ctx.bezierCurveTo(x+20, canvas.height/3, x-20, 2*canvas.height/3, x, canvas.height); 
        ctx.stroke(); 
    }
    for (let y = 0; y < canvas.height; y += 80) { 
        ctx.beginPath(); ctx.moveTo(0, y); 
        ctx.bezierCurveTo(canvas.width/3, y+20, 2*canvas.width/3, y-20, canvas.width, y); 
        ctx.stroke(); 
    }
    ctx.restore();

    // Glass panel
    glassPanel(canvas.width / 2 - 340, 40, 680, canvas.height - 80);

    ctx.save();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";

    // Gradient title (Jungle Gold/Green)
    const tg = ctx.createLinearGradient(canvas.width / 2 - 240, 0, canvas.width / 2 + 240, 0);
    tg.addColorStop(0, "#fcd34d"); tg.addColorStop(0.5, "#4ade80"); tg.addColorStop(1, "#0ea5e9");
    ctx.fillStyle = tg;
    ctx.font = "bold 72px Inter, Arial";
    ctx.shadowColor = "rgba(74,222,128,0.5)"; ctx.shadowBlur = 30;
    ctx.fillText("BRICK BREAKER", canvas.width / 2, canvas.height / 2 - 70);
    ctx.shadowBlur = 0;

    // Tagline
    ctx.font = "18px Inter, Arial"; ctx.fillStyle = "rgba(224,231,255,0.55)";
    ctx.fillText("10 LEVELS  ·  PATTERN BRICKS  ·  POWER-UPS", canvas.width / 2, canvas.height / 2 - 20);

    ctx.restore();

    // Start button
    drawOverlayBtn("▶  START GAME", startBtn.x, startBtn.y, startBtn.width, startBtn.height,
        "#7c3aed", "#a855f7", selectedBtn === 0);

    // Levels button
    drawOverlayBtn("☰  LEVELS", levelsBtn.x, levelsBtn.y, levelsBtn.width, levelsBtn.height,
        "#0e7490", "#06b6d4", selectedBtn === 1);

    // Profile button
    drawOverlayBtn("👤  PROFILE", profileBtn.x, profileBtn.y, profileBtn.width, profileBtn.height,
        "#b45309", "#d97706", selectedBtn === 2);

    // Settings / Info bottom buttons
    drawOverlayBtn("⚙  SETTINGS", canvas.width / 2 - 210, canvas.height / 2 + 130, 200, 50,
        "#1e293b", "#475569", false);
    drawOverlayBtn("ℹ  GUIDE & INFO", canvas.width / 2 + 10, canvas.height / 2 + 130, 200, 50,
        "#1e293b", "#475569", false);

    // Controls hint
    ctx.save();
    ctx.fillStyle = "rgba(224,231,255,0.28)"; ctx.font = "13px Inter, Arial";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("MOUSE to move  ·  SPACE to pause  ·  ↑↓ navigate  ·  ENTER select", canvas.width / 2, canvas.height - 28);
    ctx.restore();
}

function drawProfile() {
    ctx.save();
    ctx.fillStyle = "rgba(5,5,18,0.85)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const w = 540, h = 420, cx = canvas.width / 2, cy = canvas.height / 2;
    glassPanel(cx - w/2, cy - h/2, w, h, 20);

    ctx.fillStyle = "#fcd34d"; ctx.font = "bold 32px Inter, Arial";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("👤 PLAYER PROFILE", cx, cy - 140);

    ctx.fillStyle = "#e0e7ff"; ctx.font = "20px Inter, Arial";
    // Stats column 1
    ctx.textAlign = "right";
    ctx.fillText(`Username:`, cx - 10, cy - 60);
    ctx.fillText(`Age:`, cx - 10, cy - 20);
    ctx.fillText(`DOB:`, cx - 10, cy + 20);
    ctx.fillText(`Gender:`, cx - 10, cy + 60);
    ctx.fillText(`Country:`, cx - 10, cy + 100);

    // Stats column 2
    ctx.textAlign = "left";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(username, cx + 20, cy - 60);
    ctx.fillText(age, cx + 20, cy - 20);
    ctx.fillText(dob, cx + 20, cy + 20);
    ctx.fillText(gender, cx + 20, cy + 60);
    ctx.fillText(country, cx + 20, cy + 100);

    ctx.textAlign = "center";
    ctx.fillStyle = "#4ade80"; ctx.font = "bold 22px Inter, Arial";
    ctx.fillText(`High Score: ${highScore}`, cx, cy + 150);

    drawOverlayBtn("✏  EDIT", cx - 180, cy + 180, 160, 46, "#0e7490", "#06b6d4", false);
    drawOverlayBtn("✖ CLOSE", cx + 20, cy + 180, 160, 46, "#b91c1c", "#ef4444", false);
    ctx.restore();
}

// ================================================================
// SETTINGS & INFO PANELS
// ================================================================
function drawToggle(x, y, w, h, isOn, label) {
    ctx.save();
    ctx.fillStyle = isOn ? "#22c55e" : "#475569";
    ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(x + (isOn ? w - h/2 : h/2), y + h/2, h/2 - 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(224,231,255,0.8)"; ctx.font = "20px Inter, Arial";
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(label, x + w + 16, y + h / 2);
    ctx.restore();
}

function drawSlider(x, y, w, h, val, label) {
    ctx.save();
    // Label
    ctx.fillStyle = "rgba(224,231,255,0.8)"; ctx.font = "16px Inter, Arial";
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(label, x, y - 18);
    // Value text
    ctx.textAlign = "right";
    ctx.fillText(Math.round(val * 100) + "%", x + w, y - 18);

    // Track
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.beginPath(); ctx.roundRect(x, y, w, h, h/2); ctx.fill();
    // Fill
    ctx.fillStyle = "#4ade80";
    ctx.shadowColor = "#4ade80"; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * val), h, h/2); ctx.fill();
    ctx.shadowBlur = 0;
    
    // Thumb
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(x + w * val, y + h/2, h, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}

function drawSettings() {
    ctx.save();
    ctx.fillStyle = "rgba(5,10,5,0.85)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const w = 500, h = 420, cx = canvas.width / 2, cy = canvas.height / 2;
    glassPanel(cx - w/2, cy - h/2, w, h, 20);

    const tg = ctx.createLinearGradient(cx - 100, 0, cx + 100, 0);
    tg.addColorStop(0, "#fcd34d"); tg.addColorStop(1, "#4ade80");
    ctx.fillStyle = tg; ctx.font = "bold 36px Inter, Arial";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("⚙ SETTINGS", cx, cy - 150);

    drawToggle(cx - 160, cy - 80, 60, 32, audio.bgmEnabled, "Background Music On/Off");
    drawToggle(cx - 160, cy - 30, 60, 32, audio.sfxEnabled, "Sound Effects On/Off");

    drawSlider(cx - 160, cy + 40, 320, 8, audio.bgmVolume, "BGM Volume");
    drawSlider(cx - 160, cy + 100, 320, 8, audio.sfxVolume, "SFX Volume");

    drawOverlayBtn("✖ CLOSE", cx - 80, cy + 150, 160, 46, "#b91c1c", "#ef4444", false);
    ctx.restore();
}

function drawInfoPanel() {
    ctx.save();
    ctx.fillStyle = "rgba(5,5,18,0.85)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const w = 700, h = 480, cx = canvas.width / 2, cy = canvas.height / 2;
    glassPanel(cx - w/2, cy - h/2, w, h, 20);

    ctx.fillStyle = "#06b6d4"; ctx.font = "bold 32px Inter, Arial";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("ℹ GAME GUIDE", cx, cy - 190);

    // Brick types
    const bx = cx - 280, by = cy - 120;
    ctx.font = "20px Inter, Arial"; ctx.textAlign = "left"; ctx.fillStyle = "#fff";
    ctx.fillText("Brick Strengths:", bx, by);
    const cols = ["", "#4ade80", "#fbbf24", "#ef4444"];
    const tags = ["", "1 Hit (Green)", "2 Hits (Amber)", "3 Hits (Red)"];
    for (let i = 1; i <= 3; i++) {
        ctx.fillStyle = cols[i];
        ctx.beginPath(); ctx.roundRect(bx, by + i * 40, 50, 24, 4); ctx.fill();
        ctx.fillStyle = "rgba(224,231,255,0.7)";
        ctx.fillText(tags[i], bx + 70, by + i * 40 + 12);
    }

    // Powerups
    const px = cx + 40, py = cy - 120;
    ctx.fillStyle = "#fff"; ctx.fillText("Power-Ups:", px, py);
    const puTypes = [
        { l: "🏓", c: "#3498db", d: "Wider Paddle" },
        { l: "🎱", c: "#9b59b6", d: "Multi-Ball" },
        { l: "🐢", c: "#1abc9c", d: "Slow Motion" },
        { l: "💣", c: "#e74c3c", d: "Boom! Area DMG" }
    ];
    puTypes.forEach((p, i) => {
        ctx.fillStyle = "rgba(255,255,255,0.1)";
        ctx.beginPath(); ctx.roundRect(px, py + (i+1) * 40 - 10, 32, 32, 6); ctx.fill();
        ctx.fillStyle = p.c; ctx.fillText(p.l, px + 5, py + (i+1) * 40 + 8);
        ctx.fillStyle = "rgba(224,231,255,0.7)"; ctx.fillText(p.d, px + 50, py + (i+1) * 40 + 8);
    });

    drawOverlayBtn("✖ CLOSE", cx - 80, cy + 170, 160, 46, "#b91c1c", "#ef4444", false);
    ctx.restore();
}

// ================================================================
// LEVEL SELECT SCREEN
// ================================================================
let levelSelectScroll = 0; // reserved for future expansion

function drawLevelSelect() {
    ctx.fillStyle = "#05140a"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Dark green glass panel
    ctx.save();
    ctx.beginPath(); ctx.roundRect(30, 20, canvas.width - 60, canvas.height - 40, 16);
    ctx.fillStyle = "rgba(13, 43, 24, 0.4)"; ctx.fill();
    ctx.strokeStyle = "rgba(74, 222, 128, 0.15)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const tg = ctx.createLinearGradient(0, 0, canvas.width, 0);
    tg.addColorStop(0, "#fcd34d"); tg.addColorStop(1, "#4ade80");
    ctx.fillStyle = tg; ctx.font = "bold 32px Inter, Arial";
    ctx.fillText("SELECT LEVEL", canvas.width / 2, 58);
    ctx.restore();

    // Level names
    const levelNames = [
        "Full Grid", "Gaps", "Checkerboard", "Border Box", "Pyramid",
        "Zig-Zag", "Hollow Box", "Mixed", "Corridors", "Max Density"
    ];
    const cols = 5, rows2 = 2;
    const cardW = 180, cardH = 74, gapX = 20, gapY = 16;
    const totalW = cols * cardW + (cols - 1) * gapX;
    const startX = (canvas.width - totalW) / 2;
    const startY = 100;

    // Draw vine path underneath
    ctx.save();
    ctx.strokeStyle = "#166534"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i < LEVELS.length; i++) {
        const col = i % cols, row = Math.floor(i / cols);
        // Snake path
        const actualCol = row % 2 !== 0 ? cols - 1 - col : col;
        const cx = startX + actualCol * (cardW + gapX) + cardW/2;
        const cy = startY + row * (cardH + gapY) + cardH/2;
        if (i===0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
    }
    ctx.stroke();
    // Inner vine bright green
    ctx.strokeStyle = "#4ade80"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();

    for (let i = 0; i < LEVELS.length; i++) {
        const col = i % cols, row = Math.floor(i / cols);
        const actualCol = row % 2 !== 0 ? cols - 1 - col : col; // keep cards ordered visually or logic? The hit test uses standard grid. Let's just draw standard grid but vine snakes.
        const cx = startX + col * (cardW + gapX);
        const cy = startY + row * (cardH + gapY);
        const focused = i === levelSelectIndex;

        ctx.save();
        if (focused) { ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 20; }
        
        // Wood gradient for cards
        const grad = ctx.createLinearGradient(cx, cy, cx, cy + cardH);
        grad.addColorStop(0, "#78350f"); grad.addColorStop(1, "#451a03");
        ctx.beginPath(); ctx.roundRect(cx, cy, cardW, cardH, 12);
        ctx.fillStyle = grad; ctx.fill();
        ctx.strokeStyle = focused ? "#fcd34d" : "#92400e";
        ctx.lineWidth = focused ? 3 : 2; ctx.stroke();
        
        // Inner wood grain
        ctx.clip();
        ctx.strokeStyle = "rgba(0,0,0,0.18)"; ctx.lineWidth = 2;
        for(let j=8; j<cardH; j+=10) {
            ctx.beginPath(); ctx.moveTo(cx, cy+j);
            ctx.bezierCurveTo(cx+cardW/3, cy+j-2, cx+2*cardW/3, cy+j+4, cx+cardW, cy+j);
            ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = focused ? "#fff" : "#fefce8";
        ctx.font = "bold 22px Inter, Arial";
        ctx.fillText(`Lvl `+`0${i + 1}`.slice(-2), cx + cardW / 2, cy + 22);
        ctx.font = "13px Inter, Arial";
        ctx.fillStyle = focused ? "#fcd34d" : "rgba(254,252,232,0.6)";
        ctx.fillText(levelNames[i], cx + cardW / 2, cy + 48);
        ctx.restore();
    }

    // Back button
    drawOverlayBtn("← BACK", canvas.width / 2 - 90, canvas.height - 66, 180, 44,
        "#1e1b4b", "#6366f1", levelSelectIndex === LEVELS.length);

    ctx.save();
    ctx.fillStyle = "rgba(224,231,255,0.25)"; ctx.font = "13px Inter, Arial";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("↑ ↓ ← → navigate  ·  ENTER to play  ·  ESC to go back", canvas.width / 2, canvas.height - 18);
    ctx.restore();
}

// ================================================================
// SHARED BUTTON DRAW HELPER (WOODEN PLANKS)
// ================================================================
function drawOverlayBtn(label, x, y, w, h, _c, _s, focused) {
    ctx.save();
    if (focused) { ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 18; }
    
    // Wooden gradient
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, "#78350f"); // dark brown
    grad.addColorStop(0.3, "#92400e");
    grad.addColorStop(0.7, "#92400e");
    grad.addColorStop(1, "#451a03"); // very dark brown
    
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 8);
    ctx.fillStyle = grad; ctx.fill();
    
    // Wood grain lines
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 2;
    for(let i=8; i<h; i+=10) {
        ctx.beginPath(); ctx.moveTo(x, y+i);
        ctx.bezierCurveTo(x+w/3, y+i-2, x+2*w/3, y+i+4, x+w, y+i);
        ctx.stroke();
    }
    ctx.restore();

    // Border
    ctx.strokeStyle = focused ? "#fcd34d" : "#d97706"; // Golden border
    ctx.lineWidth = focused ? 3 : 2; 
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Text
    ctx.fillStyle = focused ? "#fff" : "#fef3c7"; 
    ctx.font = "bold 16px Inter, Arial";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label, x + w / 2, y + h / 2);
    ctx.restore();
}

function lighten(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, ((n >> 16) & 0xff) + 40);
    const g = Math.min(255, ((n >> 8) & 0xff) + 40);
    const b = Math.min(255, (n & 0xff) + 40);
    return `rgb(${r},${g},${b})`;
}

// ================================================================
// PAUSE SCREEN
// ================================================================
function drawPause() {
    drawGame(); // keep game visible in background
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.60)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff"; ctx.font = "bold 54px Inter, Arial";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("⏸  PAUSED", canvas.width / 2, canvas.height / 2 - 70);
    ctx.font = "18px Inter, Arial"; ctx.fillStyle = "#ccc";
    ctx.fillText("Press Space or click Resume to continue", canvas.width / 2, canvas.height / 2 - 20);
    ctx.restore();

    const bw = 200, bh = 50, cx = canvas.width / 2;
    drawOverlayBtn("▶  RESUME", cx - bw/2, canvas.height / 2 + 30, bw, bh, "#22c55e", "#4ade80", selectedBtn === 0);
    drawOverlayBtn("⚙  SETTINGS", cx - bw/2, canvas.height / 2 + 94, bw, bh, "#475569", "#64748b", false);
    drawOverlayBtn("🏠  HOME",  cx - bw/2, canvas.height / 2 + 158, bw, bh, "#0ea5e9", "#38bdf8", selectedBtn === 1);
}

// ================================================================
// CONFETTI
// ================================================================
const CONFETTI_COLORS = ["#a78bfa", "#e879f9", "#06b6d4", "#fbbf24", "#34d399", "#f87171"];

function spawnConfetti(count = 80) {
    for (let i = 0; i < count; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height * 0.4,
            vx: (Math.random() - 0.5) * 4,
            vy: 1.5 + Math.random() * 3,
            rot: Math.random() * Math.PI * 2,
            rotV: (Math.random() - 0.5) * 0.2,
            w: 8 + Math.random() * 8,
            h: 4 + Math.random() * 4,
            col: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            life: 1.0,
        });
    }
}

function updateConfetti(dt) {
    for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.x += c.vx; c.y += c.vy; c.rot += c.rotV;
        c.life -= dt / 4000;
        if (c.y > canvas.height + 20 || c.life <= 0) confetti.splice(i, 1);
    }
}

function drawConfetti() {
    for (const c of confetti) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.life);
        ctx.translate(c.x, c.y); ctx.rotate(c.rot);
        ctx.fillStyle = c.col;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
    }
}

// ================================================================
// LEVEL COMPLETE OVERLAY
// ================================================================
const nextLevelBtn = {
    width: 190, height: 50,
    get x() { return canvas.width / 2 - 100; },
    get y() { return canvas.height / 2 + 54; },
};

function drawLevelComplete() {
    // Semi-transparent dark overlay
    ctx.save();
    ctx.fillStyle = "rgba(5,15,5,0.85)"; ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Gradient title
    const tg = ctx.createLinearGradient(canvas.width / 2 - 240, 0, canvas.width / 2 + 240, 0);
    tg.addColorStop(0, "#fcd34d"); tg.addColorStop(0.5, "#4ade80"); tg.addColorStop(1, "#38bdf8");
    ctx.fillStyle = tg; ctx.font = "bold 58px Inter, Arial";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(74,222,128,0.9)"; ctx.shadowBlur = 36;
    ctx.fillText(`LEVEL ${level} CLEAR! 🎉`, canvas.width / 2, canvas.height / 2 - 36);
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#fefce8"; ctx.font = "22px Inter, Arial";
    ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 10);
    ctx.restore();

    drawOverlayBtn(
        level >= LEVELS.length ? "🏆  FINISH" : "▶  NEXT LEVEL",
        nextLevelBtn.x, nextLevelBtn.y, nextLevelBtn.width, nextLevelBtn.height,
        "#7c3aed", "#a855f7", selectedBtn === 0
    );
    drawOverlayBtn("🏠  HOME",
        canvas.width / 2 - 95, canvas.height / 2 + 116, 190, 50,
        "#0e7490", "#06b6d4", selectedBtn === 1
    );
}

// ================================================================
// GAME OVER / WIN
// ================================================================
const retryBtn = {
    width: 200, height: 50,
    get x() { return canvas.width / 2 - this.width / 2; },
    get y() { return canvas.height / 2 + 60; },
};
const homeBtn = {
    width: 200, height: 50,
    get x() { return canvas.width / 2 - this.width / 2; },
    get y() { return canvas.height / 2 + 124; },
};

function drawGameOver() {
    ctx.save();
    ctx.fillStyle = "rgba(10,5,5,0.75)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f87171"; ctx.font = "bold 58px Inter, Arial";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.shadowColor = "#dc2626"; ctx.shadowBlur = 20;
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 30);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#fefce8"; ctx.font = "26px Inter, Arial";
    ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 14);
    ctx.restore();

    drawOverlayBtn("▶  RETRY", retryBtn.x, retryBtn.y, retryBtn.width, retryBtn.height, "#27ae60", "#2ecc71", selectedBtn === 0);
    drawOverlayBtn("🏠  HOME", homeBtn.x, homeBtn.y, homeBtn.width, homeBtn.height, "#2c3e50", "#3498db", selectedBtn === 1);
}

function drawWin() {
    ctx.save();
    ctx.fillStyle = "rgba(5,15,5,0.85)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Big gold trophy text
    const tg = ctx.createLinearGradient(0, 0, canvas.width, 0);
    tg.addColorStop(0, "#fbbf24"); tg.addColorStop(0.5, "#4ade80"); tg.addColorStop(1, "#fcd34d");
    ctx.fillStyle = tg; ctx.font = "bold 68px Inter, Arial";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(251,191,36,0.8)"; ctx.shadowBlur = 40;
    ctx.fillText("🏆  YOU WIN!", canvas.width / 2, canvas.height / 2 - 44);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#fefce8"; ctx.font = "24px Inter, Arial";
    ctx.fillText(`All ${LEVELS.length} Levels Complete  ·  Score: ${score}`, canvas.width / 2, canvas.height / 2 + 14);
    ctx.restore();

    drawOverlayBtn("▶  PLAY AGAIN", retryBtn.x, retryBtn.y, retryBtn.width, retryBtn.height, "#7c3aed", "#a855f7", selectedBtn === 0);
    drawOverlayBtn("🏠  HOME", homeBtn.x, homeBtn.y, homeBtn.width, homeBtn.height, "#0e7490", "#06b6d4", selectedBtn === 1);
}

// ================================================================
// GAME DRAWING WRAPPER
// ================================================================
function drawGame() {
    // Jungle dark green canvas background
    ctx.fillStyle = "#05140a"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Subtle jungle vine net background
    ctx.save();
    ctx.strokeStyle = "rgba(34,197,94,0.06)"; ctx.lineWidth = 2;
    for (let x = 0; x < canvas.width; x += 80) {
        ctx.beginPath(); ctx.moveTo(x, 0); 
        ctx.bezierCurveTo(x+20, canvas.height/3, x-20, 2*canvas.height/3, x, canvas.height); 
        ctx.stroke(); 
    }
    for (let y = 0; y < canvas.height; y += 80) { 
        ctx.beginPath(); ctx.moveTo(0, y); 
        ctx.bezierCurveTo(canvas.width/3, y+20, 2*canvas.width/3, y-20, canvas.width, y); 
        ctx.stroke(); 
    }
    ctx.restore();

    drawBricks();
    drawPaddle();
    balls.forEach(drawBall);
    drawExplosions();
    drawFallingPowerUps();
    drawScore();
    drawActivePowerUps();
    if (levelClearing) {
        ctx.save();
        ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
        const tg = ctx.createLinearGradient(canvas.width / 2 - 200, 0, canvas.width / 2 + 200, 0);
        tg.addColorStop(0, "#fcd34d"); tg.addColorStop(1, "#4ade80");
        ctx.fillStyle = tg; ctx.font = "bold 54px Inter, Arial";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(74,222,128,0.8)"; ctx.shadowBlur = 30;
        ctx.fillText(`LEVEL ${level - 1} CLEAR! 🎉`, canvas.width / 2, canvas.height / 2);
        ctx.restore();
    }
}

// ================================================================
// RESET
// ================================================================
function resetGame() {
    score = 0; gameState = "playing"; levelClearing = false;
    bigPaddleTimer = 0; bigPaddleActive = false;
    fastBallTimer = 0; fastActive = false;
    explosions.length = 0; fallingPowerUps.length = 0; confetti.length = 0;
    paddle.width = PADDLE_WIDTH_DEFAULT;
    paddle.x = (canvas.width - PADDLE_WIDTH_DEFAULT) / 2;
    balls.length = 0; balls.push(makeBall(null, true));
    buildLevelBricks(level);
}

function advanceLevel() {
    level++;
    if (level > LEVELS.length) {
        gameState = "win";
        spawnConfetti(120);
        return;
    }
    gameState = "playing";
    balls.length = 0; balls.push(makeBall(null, true));
    fallingPowerUps.length = 0; confetti.length = 0;
    bigPaddleActive = false; bigPaddleTimer = 0;
    fastBallTimer = 0; fastActive = false;
    paddle.width = PADDLE_WIDTH_DEFAULT;
    paddle.x = (canvas.width - PADDLE_WIDTH_DEFAULT) / 2;
    buildLevelBricks(level);
}

// ================================================================
// CLICK HANDLER
// ================================================================
canvas.addEventListener("click", (e) => {
    audio.init(); // ensure audio context is hot
    if (audio.bgmEnabled && audio.playBGM && !audio.bgmPlaying) audio.playBGM(); // auto-start BGM on first interaction
    
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const hit = (btn) => mx >= btn.x && mx <= btn.x + btn.width && my >= btn.y && my <= btn.y + btn.height;
    
    // Close button for Settings / Info / Profile
    const btnCx = canvas.width / 2 - 80, btnCy = canvas.height / 2 + (settingsOpen ? 150 : (infoOpen ? 170 : 180));
    const hitClose = () => mx >= btnCx && mx <= btnCx + 160 && my >= btnCy && my <= btnCy + 46;

    if (profileOpen) {
        // Edit Name Btn
        const editX = canvas.width / 2 - 180, editY = canvas.height / 2 + 180;
        if (mx >= editX && mx <= editX + 160 && my >= editY && my <= editY + 46) {
            audio.play("click");
            // Open HTML DOM Overlay
            const overlay = document.getElementById("profileEditor");
            document.getElementById("profUsername").value = username === "Player 1" ? "" : username;
            document.getElementById("profAge").value = age === "Not Set" ? "" : age;
            document.getElementById("profDOB").value = dob === "Not Set" ? "" : dob;
            document.getElementById("profGender").value = (gender === "Not Set" ? "Male" : gender);
            document.getElementById("profCountry").value = country === "Not Set" ? "" : country;
            overlay.classList.remove("hidden");
        }
        // Specific Profile Close Btn
        const pCloseX = canvas.width / 2 + 20, pCloseY = canvas.height / 2 + 180;
        if (mx >= pCloseX && mx <= pCloseX + 160 && my >= pCloseY && my <= pCloseY + 46) {
            profileOpen = false; audio.play("click");
        }
        return;
    }

    if (settingsOpen) {
        if (draggingSlider) return; // Prevent click firing while dragging
        // Toggles
        const cx = canvas.width / 2;
        if (mx >= cx - 160 && mx <= cx - 100) {
            if (my >= canvas.height/2 - 80 && my <= canvas.height/2 - 48) { audio.bgmEnabled = !audio.bgmEnabled; audio.play("click"); }
            if (my >= canvas.height/2 - 30 && my <= canvas.height/2 + 2) { audio.sfxEnabled = !audio.sfxEnabled; audio.play("click"); }
        }
        if (hitClose()) { settingsOpen = false; audio.play("click"); }
        return;
    }
    if (infoOpen) {
        if (hitClose()) { infoOpen = false; audio.play("click"); }
        return;
    }

    if (gameState === "playing") {
        // Left-click to launch is handled by mouseup, so we do nothing here for launch.
        return;
    }

    if (gameState === "menu") {
        if (hit(startBtn)) { gameState = "levelSelect"; levelSelectIndex = 0; audio.play("click"); return; }
        if (hit(levelsBtn)) { gameState = "levelSelect"; levelSelectIndex = 0; audio.play("click"); return; }
        if (hit(profileBtn)) { profileOpen = true; audio.play("click"); return; }
        // Setting / Info check
        if (my >= canvas.height/2 + 130 && my <= canvas.height/2 + 180) {
            if (mx >= canvas.width/2 - 210 && mx <= canvas.width/2 - 10) { settingsOpen = true; audio.play("click"); return; }
            if (mx >= canvas.width/2 + 10 && mx <= canvas.width/2 + 210) { infoOpen = true; audio.play("click"); return; }
        }
    }
    if (gameState === "levelSelect") {
        const cols = 5, cardW = 180, cardH = 74, gapX = 20, gapY = 16;
        const totalW = cols * cardW + (cols - 1) * gapX;
        const sx = (canvas.width - totalW) / 2, sy = 100;
        for (let i = 0; i < LEVELS.length; i++) {
            const col = i % cols, row = Math.floor(i / cols);
            const cx = sx + col * (cardW + gapX), cy = sy + row * (cardH + gapY);
            if (mx >= cx && mx <= cx + cardW && my >= cy && my <= cy + cardH) {
                level = i + 1; resetGame(); return;
            }
        }
        const bx = canvas.width / 2 - 90, by = canvas.height - 66;
        if (mx >= bx && mx <= bx + 180 && my >= by && my <= by + 44) { gameState = "menu"; }
        return;
    }
    if (gameState === "levelComplete") {
        if (hit(nextLevelBtn)) { advanceLevel(); audio.play("click"); return; }
        const hx = canvas.width / 2 - 95, hy = canvas.height / 2 + 116;
        if (mx >= hx && mx <= hx + 190 && my >= hy && my <= hy + 50) { gameState = "menu"; selectedBtn = 0; audio.play("click"); }
        return;
    }
    if (gameState === "paused") {
        const bw = 200, bh = 50, bx = canvas.width / 2 - 100;
        if (my >= canvas.height / 2 + 30 && my <= canvas.height / 2 + 80 && mx >= bx && mx <= bx + bw) { gameState = "playing"; audio.play("click"); }
        if (my >= canvas.height / 2 + 94 && my <= canvas.height / 2 + 144 && mx >= bx && mx <= bx + bw) { settingsOpen = true; audio.play("click"); }
        if (my >= canvas.height / 2 + 158 && my <= canvas.height / 2 + 208 && mx >= bx && mx <= bx + bw) { gameState = "menu"; selectedBtn = 0; audio.play("click"); }
        return;
    }
    if (gameState === "gameOver" || gameState === "win") {
        if (hit(retryBtn)) { level = 1; resetGame(); audio.play("click"); return; }
        if (hit(homeBtn)) { gameState = "menu"; selectedBtn = 0; audio.play("click"); }
    }
});

// ================================================================
// UPDATE
// ================================================================
function updatePaddle() {
    if (balls.some(b => b.attachedToPaddle)) {
        // Only arrow keys tweak aim angle (-3/+3 degrees)
        if (keys.ArrowLeft) aimAngle = Math.min(170, aimAngle + 1);
        if (keys.ArrowRight) aimAngle = Math.max(10, aimAngle - 1);
    } else {
        // Normal paddle movement
        if (keys.ArrowLeft) paddle.x -= PADDLE_SPEED;
        if (keys.ArrowRight) paddle.x += PADDLE_SPEED;
        paddle.x = Math.max(0, Math.min(canvas.width - paddle.width, paddle.x));
    }
}

function updateBall(b) {
    if (b.attachedToPaddle) {
        b.x = paddle.x + paddle.width / 2;
        b.y = paddle.y - b.radius - 1;
        return;
    }

    b.x += b.dx; b.y += b.dy;
    let hitWall = false;
    if (b.x - b.radius <= 0) { b.x = b.radius; b.dx = Math.abs(b.dx); hitWall = true; }
    if (b.x + b.radius >= canvas.width) { b.x = canvas.width - b.radius; b.dx = -Math.abs(b.dx); hitWall = true; }
    if (b.y - b.radius <= 0) { b.y = b.radius; b.dy = Math.abs(b.dy); hitWall = true; }
    if (hitWall) audio.play("wallHit");

    const bl = b.x - b.radius, br = b.x + b.radius, bt = b.y - b.radius, bb = b.y + b.radius;
    const pl = paddle.x, pr = paddle.x + paddle.width, pt = paddle.y, pb = paddle.y + paddle.height;

    if (br > pl && bl < pr && bb >= pt && b.y < pb && b.dy > 0) {
        audio.play("paddleHit");
        const offset = Math.max(-0.8, Math.min(0.8, (b.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2)));
        
        let spd = BALL_SPEED; // Decay back to normal automatically
        if (fastActive) {
            spd = BALL_SPEED * 1.25; // Lock to high speed if powerup is active
        }
        
        b.dx = offset * spd;
        b.dy = -Math.sqrt(Math.max(0, spd * spd - b.dx * b.dx));
        if (Math.abs(b.dy) < 1.5) { b.dy = -1.5; b.dx = Math.sign(b.dx) * Math.sqrt(Math.max(0, spd * spd - 2.25)); }
        b.y = pt - b.radius;
    }

    for (const brick of bricks) {
        if (!brick.active) continue;
        const bkr = brick.x + brick.width, bkb = brick.y + brick.height;
        if (br < brick.x || bl > bkr || bb < brick.y || bt > bkb) continue;

        if (b.boomCharge > 0) {
            boomBreakAround(brick, b);
        } else {
            brick.hitPoints--;
            if (brick.hitPoints <= 0) {
                audio.play("brickBreak");
                brick.active = false; score++;
                spawnExplosion(brick.x + brick.width / 2, brick.y + brick.height / 2);
                if (brick.powerUp) spawnFallingPowerUp(brick);
            } else {
                audio.play("wallHit");
            }
            const ol = br - brick.x, or2 = bkr - bl, ot = bb - brick.y, ob = bkb - bt;
            const min = Math.min(ol, or2, ot, ob);
            if (min === ol || min === or2) b.dx *= -1; else b.dy *= -1;
        }
        break;
    }
}

// ================================================================
// GAME LOOP
// ================================================================
let lastTime = null;

function gameLoop(timestamp) {
    const dt = lastTime ? timestamp - lastTime : 16;
    lastTime = timestamp;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState === "menu") {
        drawMenu();
        if (settingsOpen) drawSettings();
        if (infoOpen) drawInfoPanel();
        if (profileOpen) drawProfile();
        requestAnimationFrame(gameLoop);
        return;
    }

    if (gameState === "levelSelect") {
        drawLevelSelect();
        requestAnimationFrame(gameLoop);
        return;
    }

    if (gameState === "levelComplete") {
        drawGame();
        drawConfetti();
        drawLevelComplete();
        updateConfetti(dt);
        // Keep spawning confetti trickle
        if (confetti.length < 40 && Math.random() < 0.3) spawnConfetti(6);
        requestAnimationFrame(gameLoop);
        return;
    }

    if (gameState === "paused") {
        drawPause();
        if (settingsOpen) drawSettings();
        requestAnimationFrame(gameLoop);
        return;
    }

    if (gameState === "gameOver") {
        drawGame(); drawGameOver();
        requestAnimationFrame(gameLoop);
        return;
    }

    if (gameState === "win") {
        drawGame(); drawConfetti(); drawWin();
        updateConfetti(dt);
        if (confetti.length < 60 && Math.random() < 0.4) spawnConfetti(8);
        requestAnimationFrame(gameLoop);
        return;
    }

    // --- PLAYING ---
    updatePowerUpTimers(dt);
    updatePaddle();
    for (let i = balls.length - 1; i >= 0; i--) {
        updateBall(balls[i]);
        if (balls[i].y - balls[i].radius > canvas.height) balls.splice(i, 1);
    }
    updateExplosions(dt);
    updateFallingPowerUps();

    // Level clear — switch to levelComplete state
    if (!levelClearing && bricks.every(b => !b.active)) {
        levelClearing = true;
        gameState = "levelComplete";
        selectedBtn = 0;
        spawnConfetti(80);
        levelClearing = false;
    }

    drawGame();

    if (balls.length === 0 && !levelClearing) gameState = "gameOver";

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

// ================================================================
// HTML PROFILE EDITOR LOGIC
// ================================================================
document.getElementById("profCancelBtn")?.addEventListener("click", () => {
    audio.play("click");
    document.getElementById("profileEditor").classList.add("hidden");
});

document.getElementById("profSaveBtn")?.addEventListener("click", () => {
    audio.play("click");
    
    const nu = document.getElementById("profUsername").value.trim();
    if (nu) { username = nu; localStorage.setItem("bbUsername", username); }
    
    const na = document.getElementById("profAge").value.trim();
    if (na) { age = na; localStorage.setItem("bbAge", age); }
    
    const nd = document.getElementById("profDOB").value.trim();
    if (nd) { dob = nd; localStorage.setItem("bbDOB", dob); }

    const ng = document.getElementById("profGender").value;
    if (ng) { gender = ng; localStorage.setItem("bbGender", gender); }
    
    const nc = document.getElementById("profCountry").value.trim();
    if (nc) { country = nc; localStorage.setItem("bbCountry", country); }

    document.getElementById("profileEditor").classList.add("hidden");
});

document.getElementById("profDOB")?.addEventListener("blur", (e) => {
    let val = e.target.value.trim();
    const parts = val.split(/[\s/-]+/);
    if (parts.length >= 3) {
        const d = parseInt(parts[0]);
        const m = parseInt(parts[1]);
        const y = parseInt(parts[2]);
        if (!isNaN(d) && !isNaN(m) && !isNaN(y)) {
            const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            const monthName = months[Math.max(0, Math.min(11, m - 1))];
            e.target.value = `${d} ${monthName} ${y}`;
        }
    }
});
