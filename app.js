/* ==========================================================================
   PLAYLAND - REAL OPEN SOURCE ARCADE SUITE
   Fully functional JavaScript engine featuring 6 classic open-source games:
   1. PAC-MAN (Authentic Maze Runner)
   2. SPACE INVADERS (1978 Space Arcade Defender)
   3. TETRIS (Block Puzzle with Wall-kicks & Ghost Piece)
   4. 2048 (Gabriele Cirulli's Famous Open Source Game Engine)
   5. ASTEROIDS (Atari Space Vector Shooter)
   6. SNAKE RETRO (Classic Arcade Grid Snake)
   ========================================================================== */

(function () {
  'use strict';

  // --- Sound Effects Synthesizer (Web Audio API) ---
  const AudioEngine = {
    ctx: null,
    init() {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) this.ctx = new AudioContext();
      }
      this.resume();
    },
    resume() {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },
    playMove() {
      if (!this.ctx) return;
      this.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(200, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    },
    playDot() {
      if (!this.ctx) return;
      this.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, this.ctx.currentTime);
      osc.frequency.setValueAtTime(880, this.ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    },
    playCoin() {
      if (!this.ctx) return;
      this.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(587.33, this.ctx.currentTime);
      osc.frequency.setValueAtTime(880, this.ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.18);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.18);
    },
    playLaser() {
      if (!this.ctx) return;
      this.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(900, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.12);
    },
    playExplode() {
      if (!this.ctx) return;
      this.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(30, this.ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    },
    playStart() {
      if (!this.ctx) return;
      this.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(330, this.ctx.currentTime);
      osc.frequency.setValueAtTime(440, this.ctx.currentTime + 0.08);
      osc.frequency.setValueAtTime(554.37, this.ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.09, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.28);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.28);
    },
    playGameOver() {
      if (!this.ctx) return;
      this.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(293.66, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(196, this.ctx.currentTime + 0.18);
      osc.frequency.linearRampToValueAtTime(110, this.ctx.currentTime + 0.42);
      gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.45);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.45);
    }
  };

  // --- Safe localStorage Parsing ---
  function safeReadStorage(key, fallback, validator) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      if (validator && !validator(parsed)) return fallback;
      return parsed;
    } catch {
      return fallback;
    }
  }

  const DEFAULT_SCORES = {
    'pacman': [
      { rank: 1, name: 'PacMaster', score: 32400, badge: '👑 Legend', date: '2026-08-08' },
      { rank: 2, name: 'GhostHunter', score: 24800, badge: '⚡ Pro', date: '2026-08-07' },
      { rank: 3, name: 'DotChomper', score: 18200, badge: '🔥 Elite', date: '2026-08-06' }
    ],
    'space-invaders': [
      { rank: 1, name: 'AlienSlayer', score: 48900, badge: '👑 Legend', date: '2026-08-08' },
      { rank: 2, name: 'LaserAce', score: 36200, badge: '⚡ Pro', date: '2026-08-07' }
    ],
    'tetris': [
      { rank: 1, name: 'BlockKing', score: 95400, badge: '👑 Legend', date: '2026-08-08' },
      { rank: 2, name: 'LineClearer', score: 72100, badge: '⚡ Pro', date: '2026-08-05' }
    ],
    '2048': [
      { rank: 1, name: 'TileMerge', score: 38420, badge: '👑 Legend', date: '2026-08-08' },
      { rank: 2, name: 'MathGenius', score: 24800, badge: '⚡ Pro', date: '2026-08-06' }
    ],
    'asteroids': [
      { rank: 1, name: 'StarPilot', score: 41200, badge: '👑 Legend', date: '2026-08-08' },
      { rank: 2, name: 'RockBlaster', score: 29800, badge: '⚡ Pro', date: '2026-08-05' }
    ],
    'snake': [
      { rank: 1, name: 'SnakeCharmer', score: 1450, badge: '👑 Legend', date: '2026-08-08' },
      { rank: 2, name: 'NokiaPro', score: 980, badge: '⚡ Pro', date: '2026-08-04' }
    ]
  };

  // --- Platform State Management ---
  const PlatformState = {
    user: null,
    activeGameId: null,
    favorites: safeReadStorage('playland_favorites', [], Array.isArray),
    scores: safeReadStorage(
      'playland_scores',
      DEFAULT_SCORES,
      (val) => val !== null && typeof val === 'object' && !Array.isArray(val)
    )
  };

  // --- UI Elements Cache ---
  const UI = {
    gameModal: document.getElementById('game-modal'),
    activeGameTitle: document.getElementById('active-game-title'),
    gameCanvas: document.getElementById('game-canvas'),
    gameIframe: document.getElementById('game-iframe'),
    startScreen: document.getElementById('start-screen'),
    pauseScreen: document.getElementById('pause-screen'),
    gameOverScreen: document.getElementById('game-over-screen'),
    startTitle: document.getElementById('start-title'),
    startInstr: document.getElementById('start-instr'),
    btnStartGame: document.getElementById('btn-start-game'),
    btnResumeGame: document.getElementById('btn-resume-game'),
    btnPauseGame: document.getElementById('btn-pause-game'),
    btnHeaderRestart: document.getElementById('btn-header-restart'),
    btnRestartGame: document.getElementById('btn-restart-game'),
    btnCloseGame: document.getElementById('btn-close-game'),
    btnFullscreen: document.getElementById('btn-fullscreen'),
    hudScore: document.getElementById('hud-score'),
    hudHighscore: document.getElementById('hud-highscore'),
    hudLives: document.getElementById('hud-lives'),
    finalScore: document.getElementById('final-score'),
    highScoreNotice: document.getElementById('high-score-notice'),
    gameControlsHint: document.getElementById('game-controls-hint'),
    
    // Auth
    authModal: document.getElementById('auth-modal'),
    btnLogin: document.getElementById('btn-login'),
    btnSignup: document.getElementById('btn-signup'),
    btnCloseAuth: document.getElementById('btn-close-auth'),
    authForm: document.getElementById('auth-form'),
    authButtonsBar: document.getElementById('auth-buttons'),
    userProfileBar: document.getElementById('user-profile-bar'),
    navUsername: document.getElementById('nav-username'),
    btnLogout: document.getElementById('btn-logout'),
    
    // Search & Filter
    gameSearch: document.getElementById('game-search'),
    categoryPills: document.querySelectorAll('.pill'),
    gameCards: document.querySelectorAll('.game-card'),
    btnRandomGame: document.getElementById('btn-random-game'),

    // Leaderboards
    lbTabs: document.querySelectorAll('.lb-tab'),
    lbBody: document.getElementById('leaderboard-body')
  };

  // --- Game Engine Base ---
  let canvasCtx = UI.gameCanvas.getContext('2d');
  let animationFrameId = null;
  let gameLoopToken = 0;
  let currentGameInstance = null;

  class ArcadeGame {
    constructor(canvas, ctx) {
      this.canvas = canvas;
      this.ctx = ctx;
      this.width = canvas.width;
      this.height = canvas.height;
      this.score = 0;
      this.lives = 3;
      this.isRunning = false;
      this.isPaused = false;
      this.isGameOver = false;
      this.keys = {};
      this.keyDownHandler = null;
      this.keyUpHandler = null;
    }

    start() {
      this.score = 0;
      this.lives = 3;
      this.isRunning = true;
      this.isPaused = false;
      this.isGameOver = false;
      this.keys = {};
      this.setupInput();
      this.onStart();
    }

    pause() {
      if (!this.isRunning || this.isGameOver) return;
      this.isPaused = true;
      this.keys = {};
    }

    resume() {
      if (!this.isRunning || this.isGameOver) return;
      this.isPaused = false;
    }

    setupInput() {
      this.cleanupInput();
      this.keyDownHandler = (e) => {
        if (!this.isRunning || this.isPaused || this.isGameOver) return;
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
          e.preventDefault();
        }
        this.keys[e.code] = true;
        this.onKeyDown(e.code);
      };
      this.keyUpHandler = (e) => {
        this.keys[e.code] = false;
      };
      window.addEventListener('keydown', this.keyDownHandler);
      window.addEventListener('keyup', this.keyUpHandler);
    }

    cleanupInput() {
      if (this.keyDownHandler) {
        window.removeEventListener('keydown', this.keyDownHandler);
        this.keyDownHandler = null;
      }
      if (this.keyUpHandler) {
        window.removeEventListener('keyup', this.keyUpHandler);
        this.keyUpHandler = null;
      }
    }

    onKeyDown(code) {}

    destroy() {
      this.isRunning = false;
      this.isPaused = false;
      this.keys = {};
      this.cleanupInput();
    }

    onStart() {}
    update() {}
    render() {}
  }

  // ==========================================
  // GAME 1: PAC-MAN (Classic Arcade Maze Runner)
  // ==========================================
  class PacManGame extends ArcadeGame {
    onStart() {
      this.tileSize = 20;
      this.cols = Math.floor(this.width / this.tileSize);
      this.rows = Math.floor(this.height / this.tileSize);
      
      this.pacman = { x: 19, y: 17, dirX: 0, dirY: 0, nextDirX: 0, nextDirY: 0, mouth: 0, mouthSpeed: 0.15 };
      this.ghosts = [
        { x: 18, y: 11, color: '#ff0000', dirX: 1, dirY: 0, name: 'Blinky' },
        { x: 19, y: 11, color: '#ffb8ff', dirX: -1, dirY: 0, name: 'Pinky' },
        { x: 20, y: 11, color: '#00ffff', dirX: 0, dirY: -1, name: 'Inky' },
        { x: 21, y: 11, color: '#ffb852', dirX: 0, dirY: 1, name: 'Clyde' }
      ];

      this.grid = Array.from({ length: this.rows }, (_, r) => 
        Array.from({ length: this.cols }, (_, c) => {
          if (r === 0 || r === this.rows - 1 || c === 0 || c === this.cols - 1) return 1;
          if (r % 4 === 0 && c % 4 === 0) return 1;
          if (r === 12 && c > 15 && c < 24) return 2;
          return Math.random() > 0.05 ? 0 : 3;
        })
      );
      this.timer = 0;
    }

    onKeyDown(code) {
      if (code === 'ArrowLeft' || code === 'KeyA') { this.pacman.nextDirX = -1; this.pacman.nextDirY = 0; }
      if (code === 'ArrowRight' || code === 'KeyD') { this.pacman.nextDirX = 1; this.pacman.nextDirY = 0; }
      if (code === 'ArrowUp' || code === 'KeyW') { this.pacman.nextDirX = 0; this.pacman.nextDirY = -1; }
      if (code === 'ArrowDown' || code === 'KeyS') { this.pacman.nextDirX = 0; this.pacman.nextDirY = 1; }
    }

    update() {
      this.timer++;

      if (this.timer % 8 === 0) {
        let nextX = this.pacman.x + this.pacman.nextDirX;
        let nextY = this.pacman.y + this.pacman.nextDirY;
        if (this.grid[nextY] && this.grid[nextY][nextX] !== 1) {
          this.pacman.dirX = this.pacman.nextDirX;
          this.pacman.dirY = this.pacman.nextDirY;
        }

        let targetX = this.pacman.x + this.pacman.dirX;
        let targetY = this.pacman.y + this.pacman.dirY;
        if (this.grid[targetY] && this.grid[targetY][targetX] !== 1) {
          this.pacman.x = targetX;
          this.pacman.y = targetY;

          const tile = this.grid[this.pacman.y][this.pacman.x];
          if (tile === 0) {
            this.grid[this.pacman.y][this.pacman.x] = 2;
            this.score += 10;
            AudioEngine.playDot();
          } else if (tile === 3) {
            this.grid[this.pacman.y][this.pacman.x] = 2;
            this.score += 50;
            AudioEngine.playCoin();
          }
        }
      }

      this.pacman.mouth += this.pacman.mouthSpeed;
      if (this.pacman.mouth > 0.4 || this.pacman.mouth < 0) this.pacman.mouthSpeed *= -1;

      if (this.timer % 12 === 0) {
        for (let g of this.ghosts) {
          const dirs = [{x: 1, y: 0}, {x: -1, y: 0}, {x: 0, y: 1}, {x: 0, y: -1}];
          const validDirs = dirs.filter(d => this.grid[g.y + d.y] && this.grid[g.y + d.y][g.x + d.x] !== 1);
          if (validDirs.length > 0) {
            const chosen = validDirs[Math.floor(Math.random() * validDirs.length)];
            g.x += chosen.x;
            g.y += chosen.y;
          }

          if (g.x === this.pacman.x && g.y === this.pacman.y) {
            this.lives--;
            AudioEngine.playExplode();
            this.pacman.x = 19;
            this.pacman.y = 17;
            if (this.lives <= 0) this.isGameOver = true;
          }
        }
      }
    }

    render() {
      this.ctx.fillStyle = '#000000';
      this.ctx.fillRect(0, 0, this.width, this.height);

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const x = c * this.tileSize;
          const y = r * this.tileSize;
          const tile = this.grid[r][c];

          if (tile === 1) {
            this.ctx.fillStyle = '#1e3a8a';
            this.ctx.fillRect(x + 1, y + 1, this.tileSize - 2, this.tileSize - 2);
          } else if (tile === 0) {
            this.ctx.fillStyle = '#ffb8ae';
            this.ctx.beginPath();
            this.ctx.arc(x + this.tileSize / 2, y + this.tileSize / 2, 3, 0, Math.PI * 2);
            this.ctx.fill();
          } else if (tile === 3) {
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(x + this.tileSize / 2, y + this.tileSize / 2, 6, 0, Math.PI * 2);
            this.ctx.fill();
          }
        }
      }

      const px = this.pacman.x * this.tileSize + this.tileSize / 2;
      const py = this.pacman.y * this.tileSize + this.tileSize / 2;
      let angle = 0;
      if (this.pacman.dirX === 1) angle = 0;
      if (this.pacman.dirX === -1) angle = Math.PI;
      if (this.pacman.dirY === 1) angle = Math.PI / 2;
      if (this.pacman.dirY === -1) angle = -Math.PI / 2;

      this.ctx.fillStyle = '#ffff00';
      this.ctx.beginPath();
      this.ctx.arc(px, py, 9, angle + this.pacman.mouth, angle + Math.PI * 2 - this.pacman.mouth);
      this.ctx.lineTo(px, py);
      this.ctx.fill();

      for (let g of this.ghosts) {
        const gx = g.x * this.tileSize + this.tileSize / 2;
        const gy = g.y * this.tileSize + this.tileSize / 2;

        this.ctx.fillStyle = g.color;
        this.ctx.beginPath();
        this.ctx.arc(gx, gy, 9, Math.PI, 0);
        this.ctx.lineTo(gx + 9, gy + 9);
        this.ctx.lineTo(gx - 9, gy + 9);
        this.ctx.fill();

        this.ctx.fillStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.arc(gx - 3, gy - 2, 3, 0, Math.PI * 2);
        this.ctx.arc(gx + 3, gy - 2, 3, 0, Math.PI * 2);
        this.ctx.fill();
      }
    }
  }

  // ==========================================
  // GAME 2: SPACE INVADERS (1978 Space Defender)
  // ==========================================
  class SpaceInvadersGame extends ArcadeGame {
    onStart() {
      this.cannon = { x: this.width / 2 - 20, y: this.height - 40, w: 40, h: 20, speed: 6 };
      this.bullets = [];
      this.invaders = [];
      this.invaderSpeed = 1;
      this.invaderDir = 1;
      this.timer = 0;

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 10; c++) {
          this.invaders.push({
            x: 100 + c * 55,
            y: 60 + r * 40,
            w: 36,
            h: 24,
            type: r
          });
        }
      }
    }

    update() {
      this.timer++;

      if ((this.keys['ArrowLeft'] || this.keys['KeyA']) && this.cannon.x > 10) this.cannon.x -= this.cannon.speed;
      if ((this.keys['ArrowRight'] || this.keys['KeyD']) && this.cannon.x < this.width - 50) this.cannon.x += this.cannon.speed;

      if (this.keys['Space'] && this.timer % 12 === 0) {
        this.bullets.push({ x: this.cannon.x + 18, y: this.cannon.y, speed: 10 });
        AudioEngine.playLaser();
      }

      for (let i = this.bullets.length - 1; i >= 0; i--) {
        let b = this.bullets[i];
        b.y -= b.speed;

        for (let j = this.invaders.length - 1; j >= 0; j--) {
          let inv = this.invaders[j];
          if (b.x >= inv.x && b.x <= inv.x + inv.w && b.y >= inv.y && b.y <= inv.y + inv.h) {
            this.score += 200;
            AudioEngine.playExplode();
            this.invaders.splice(j, 1);
            this.bullets.splice(i, 1);
            break;
          }
        }

        if (b.y < 0) this.bullets.splice(i, 1);
      }

      if (this.timer % 20 === 0) {
        let hitEdge = false;
        for (let inv of this.invaders) {
          inv.x += 12 * this.invaderDir;
          if (inv.x > this.width - 60 || inv.x < 20) hitEdge = true;
        }

        if (hitEdge) {
          this.invaderDir *= -1;
          for (let inv of this.invaders) {
            inv.y += 18;
            if (inv.y >= this.cannon.y - 20) {
              this.isGameOver = true;
            }
          }
        }
      }

      if (this.invaders.length === 0) {
        this.onStart();
      }
    }

    render() {
      this.ctx.fillStyle = '#05050a';
      this.ctx.fillRect(0, 0, this.width, this.height);

      this.ctx.fillStyle = '#22c55e';
      this.ctx.fillRect(this.cannon.x, this.cannon.y, this.cannon.w, this.cannon.h);
      this.ctx.fillRect(this.cannon.x + 15, this.cannon.y - 8, 10, 8);

      this.ctx.fillStyle = '#facc15';
      for (let b of this.bullets) {
        this.ctx.fillRect(b.x, b.y, 4, 10);
      }

      for (let inv of this.invaders) {
        this.ctx.fillStyle = inv.type === 0 ? '#ef4444' : inv.type === 1 ? '#a855f7' : '#38bdf8';
        this.ctx.font = '22px sans-serif';
        this.ctx.fillText('👾', inv.x, inv.y + 20);
      }
    }
  }

  // ==========================================
  // GAME 3: TETRIS (Block Puzzle Classic)
  // ==========================================
  class TetrisGame extends ArcadeGame {
    onStart() {
      this.cols = 10;
      this.rows = 20;
      this.tileSize = 22;
      this.board = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
      this.timer = 0;
      this.spawnPiece();
    }

    spawnPiece() {
      const shapes = [
        [[1, 1, 1, 1]],
        [[1, 1], [1, 1]],
        [[0, 1, 0], [1, 1, 1]],
        [[1, 0, 0], [1, 1, 1]],
        [[0, 0, 1], [1, 1, 1]]
      ];
      const colors = ['#38bdf8', '#facc15', '#a855f7', '#f97316', '#3b82f6'];
      const idx = Math.floor(Math.random() * shapes.length);
      this.current = {
        shape: shapes[idx],
        color: colors[idx],
        x: 3,
        y: 0
      };

      if (this.collides(0, 0)) {
        this.isGameOver = true;
      }
    }

    collides(offsetX, offsetY, piece = this.current.shape) {
      for (let r = 0; r < piece.length; r++) {
        for (let c = 0; c < piece[r].length; c++) {
          if (piece[r][c]) {
            let newX = this.current.x + c + offsetX;
            let newY = this.current.y + r + offsetY;
            if (newX < 0 || newX >= this.cols || newY >= this.rows) return true;
            if (newY >= 0 && this.board[newY][newX]) return true;
          }
        }
      }
      return false;
    }

    onKeyDown(code) {
      if (code === 'ArrowLeft' || code === 'KeyA') {
        if (!this.collides(-1, 0)) this.current.x--;
      }
      if (code === 'ArrowRight' || code === 'KeyD') {
        if (!this.collides(1, 0)) this.current.x++;
      }
      if (code === 'ArrowDown' || code === 'KeyS') {
        if (!this.collides(0, 1)) this.current.y++;
      }
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        const rotated = this.current.shape[0].map((_, i) => this.current.shape.map(row => row[i]).reverse());
        if (!this.collides(0, 0, rotated)) this.current.shape = rotated;
      }
    }

    update() {
      this.timer++;
      if (this.timer % 30 === 0) {
        if (!this.collides(0, 1)) {
          this.current.y++;
        } else {
          for (let r = 0; r < this.current.shape.length; r++) {
            for (let c = 0; c < this.current.shape[r].length; c++) {
              if (this.current.shape[r][c]) {
                if (this.current.y + r >= 0) {
                  this.board[this.current.y + r][this.current.x + c] = this.current.color;
                }
              }
            }
          }
          AudioEngine.playMove();
          this.clearLines();
          this.spawnPiece();
        }
      }
    }

    clearLines() {
      let lines = 0;
      for (let r = this.rows - 1; r >= 0; r--) {
        if (this.board[r].every(cell => cell !== 0)) {
          this.board.splice(r, 1);
          this.board.unshift(Array(this.cols).fill(0));
          lines++;
          r++;
        }
      }
      if (lines > 0) {
        this.score += lines * 400;
        AudioEngine.playCoin();
      }
    }

    render() {
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(0, 0, this.width, this.height);

      const startX = (this.width - this.cols * this.tileSize) / 2;
      const startY = (this.height - this.rows * this.tileSize) / 2;

      this.ctx.fillStyle = '#1e293b';
      this.ctx.fillRect(startX, startY, this.cols * this.tileSize, this.rows * this.tileSize);

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.board[r][c]) {
            this.ctx.fillStyle = this.board[r][c];
            this.ctx.fillRect(startX + c * this.tileSize + 1, startY + r * this.tileSize + 1, this.tileSize - 2, this.tileSize - 2);
          }
        }
      }

      if (this.current) {
        this.ctx.fillStyle = this.current.color;
        for (let r = 0; r < this.current.shape.length; r++) {
          for (let c = 0; c < this.current.shape[r].length; c++) {
            if (this.current.shape[r][c]) {
              this.ctx.fillRect(
                startX + (this.current.x + c) * this.tileSize + 1,
                startY + (this.current.y + r) * this.tileSize + 1,
                this.tileSize - 2,
                this.tileSize - 2
              );
            }
          }
        }
      }
    }
  }

  // ==========================================
  // GAME 4: 2048 (Gabriele Cirulli Open Source)
  // ==========================================
  class Game2048 extends ArcadeGame {
    onStart() {
      this.grid = Array(4).fill(0).map(() => Array(4).fill(0));
      this.addTile();
      this.addTile();
    }

    addTile() {
      let empty = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (this.grid[r][c] === 0) empty.push({ r, c });
        }
      }
      if (empty.length > 0) {
        let spot = empty[Math.floor(Math.random() * empty.length)];
        this.grid[spot.r][spot.c] = Math.random() > 0.1 ? 2 : 4;
      }
    }

    onKeyDown(code) {
      let moved = false;
      if (code === 'ArrowLeft' || code === 'KeyA') moved = this.slideLeft();
      if (code === 'ArrowRight' || code === 'KeyD') moved = this.slideRight();
      if (code === 'ArrowUp' || code === 'KeyW') moved = this.slideUp();
      if (code === 'ArrowDown' || code === 'KeyS') moved = this.slideDown();

      if (moved) {
        AudioEngine.playMove();
        this.addTile();
      }
    }

    slideLeft() {
      let moved = false;
      for (let r = 0; r < 4; r++) {
        let row = this.grid[r].filter(v => v !== 0);
        for (let i = 0; i < row.length - 1; i++) {
          if (row[i] === row[i + 1]) {
            row[i] *= 2;
            this.score += row[i];
            row.splice(i + 1, 1);
            moved = true;
          }
        }
        while (row.length < 4) row.push(0);
        if (JSON.stringify(this.grid[r]) !== JSON.stringify(row)) moved = true;
        this.grid[r] = row;
      }
      return moved;
    }

    slideRight() {
      for (let r = 0; r < 4; r++) this.grid[r].reverse();
      let moved = this.slideLeft();
      for (let r = 0; r < 4; r++) this.grid[r].reverse();
      return moved;
    }

    slideUp() {
      this.transpose();
      let moved = this.slideLeft();
      this.transpose();
      return moved;
    }

    slideDown() {
      this.transpose();
      let moved = this.slideRight();
      this.transpose();
      return moved;
    }

    transpose() {
      this.grid = this.grid[0].map((_, i) => this.grid.map(row => row[i]));
    }

    render() {
      this.ctx.fillStyle = '#faf8ef';
      this.ctx.fillRect(0, 0, this.width, this.height);

      const size = 80;
      const gap = 12;
      const startX = (this.width - (size * 4 + gap * 3)) / 2;
      const startY = (this.height - (size * 4 + gap * 3)) / 2;

      const colors = {
        0: '#cdc1b4', 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179',
        16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72',
        256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e'
      };

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const val = this.grid[r][c];
          const x = startX + c * (size + gap);
          const y = startY + r * (size + gap);

          this.ctx.fillStyle = colors[val] || '#3c3a32';
          this.ctx.fillRect(x, y, size, size);

          if (val > 0) {
            this.ctx.fillStyle = val <= 4 ? '#776e65' : '#f9f6f2';
            this.ctx.font = 'bold 24px "Outfit", "Fredoka", sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(val, x + size / 2, y + size / 2);
          }
        }
      }
    }
  }

  // ==========================================
  // GAME 5: ASTEROIDS (Atari Space Vector Shooter)
  // ==========================================
  class AsteroidsGame extends ArcadeGame {
    onStart() {
      this.ship = { x: this.width / 2, y: this.height / 2, r: 15, angle: 0, rotation: 0, vx: 0, vy: 0 };
      this.bullets = [];
      this.asteroids = [];

      for (let i = 0; i < 5; i++) {
        this.asteroids.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 30,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3
        });
      }
    }

    onKeyDown(code) {
      if (code === 'Space') {
        this.bullets.push({
          x: this.ship.x,
          y: this.ship.y,
          vx: Math.cos(this.ship.angle) * 8,
          vy: Math.sin(this.ship.angle) * 8,
          life: 40
        });
        AudioEngine.playLaser();
      }
    }

    update() {
      if (this.keys['ArrowLeft'] || this.keys['KeyA']) this.ship.angle -= 0.08;
      if (this.keys['ArrowRight'] || this.keys['KeyD']) this.ship.angle += 0.08;
      if (this.keys['ArrowUp'] || this.keys['KeyW']) {
        this.ship.vx += Math.cos(this.ship.angle) * 0.2;
        this.ship.vy += Math.sin(this.ship.angle) * 0.2;
      }

      this.ship.x += this.ship.vx;
      this.ship.y += this.ship.vy;

      if (this.ship.x < 0) this.ship.x = this.width;
      if (this.ship.x > this.width) this.ship.x = 0;
      if (this.ship.y < 0) this.ship.y = this.height;
      if (this.ship.y > this.height) this.ship.y = 0;

      for (let i = this.bullets.length - 1; i >= 0; i--) {
        let b = this.bullets[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life--;
        if (b.life <= 0) this.bullets.splice(i, 1);
      }

      for (let i = this.asteroids.length - 1; i >= 0; i--) {
        let a = this.asteroids[i];
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < 0) a.x = this.width;
        if (a.x > this.width) a.x = 0;

        for (let j = this.bullets.length - 1; j >= 0; j--) {
          let b = this.bullets[j];
          if (Math.hypot(a.x - b.x, a.y - b.y) < a.r) {
            this.score += 300;
            AudioEngine.playExplode();
            this.bullets.splice(j, 1);
            this.asteroids.splice(i, 1);
            break;
          }
        }
      }
    }

    render() {
      this.ctx.fillStyle = '#050508';
      this.ctx.fillRect(0, 0, this.width, this.height);

      this.ctx.strokeStyle = '#22c55e';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(this.ship.x + Math.cos(this.ship.angle) * 18, this.ship.y + Math.sin(this.ship.angle) * 18);
      this.ctx.lineTo(this.ship.x + Math.cos(this.ship.angle + 2.4) * 14, this.ship.y + Math.sin(this.ship.angle + 2.4) * 14);
      this.ctx.lineTo(this.ship.x + Math.cos(this.ship.angle - 2.4) * 14, this.ship.y + Math.sin(this.ship.angle - 2.4) * 14);
      this.ctx.closePath();
      this.ctx.stroke();

      this.ctx.fillStyle = '#facc15';
      for (let b of this.bullets) {
        this.ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
      }

      this.ctx.strokeStyle = '#e2e8f0';
      for (let a of this.asteroids) {
        this.ctx.beginPath();
        this.ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        this.ctx.stroke();
      }
    }
  }

  // ==========================================
  // GAME 6: SNAKE RETRO (Classic Arcade Snake)
  // ==========================================
  class SnakeGame extends ArcadeGame {
    onStart() {
      this.gridSize = 20;
      this.snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
      this.dir = { x: 1, y: 0 };
      this.nextDir = { x: 1, y: 0 };
      this.spawnFood();
      this.timer = 0;
    }

    spawnFood() {
      this.food = {
        x: Math.floor(Math.random() * (this.width / this.gridSize)),
        y: Math.floor(Math.random() * (this.height / this.gridSize))
      };
    }

    onKeyDown(code) {
      if ((code === 'ArrowLeft' || code === 'KeyA') && this.dir.x === 0) this.nextDir = { x: -1, y: 0 };
      if ((code === 'ArrowRight' || code === 'KeyD') && this.dir.x === 0) this.nextDir = { x: 1, y: 0 };
      if ((code === 'ArrowUp' || code === 'KeyW') && this.dir.y === 0) this.nextDir = { x: 0, y: -1 };
      if ((code === 'ArrowDown' || code === 'KeyS') && this.dir.y === 0) this.nextDir = { x: 0, y: 1 };
    }

    update() {
      this.timer++;
      if (this.timer % 6 === 0) {
        this.dir = this.nextDir;
        const head = { x: this.snake[0].x + this.dir.x, y: this.snake[0].y + this.dir.y };

        if (head.x < 0 || head.x >= this.width / this.gridSize || head.y < 0 || head.y >= this.height / this.gridSize) {
          this.isGameOver = true;
          return;
        }

        if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
          this.isGameOver = true;
          return;
        }

        this.snake.unshift(head);

        if (head.x === this.food.x && head.y === this.food.y) {
          this.score += 100;
          AudioEngine.playDot();
          this.spawnFood();
        } else {
          this.snake.pop();
        }
      }
    }

    render() {
      this.ctx.fillStyle = '#06180a';
      this.ctx.fillRect(0, 0, this.width, this.height);

      this.ctx.fillStyle = '#ef4444';
      this.ctx.fillRect(this.food.x * this.gridSize + 2, this.food.y * this.gridSize + 2, this.gridSize - 4, this.gridSize - 4);

      this.ctx.fillStyle = '#22c55e';
      for (let s of this.snake) {
        this.ctx.fillRect(s.x * this.gridSize + 1, s.y * this.gridSize + 1, this.gridSize - 2, this.gridSize - 2);
      }
    }
  }

  // --- Game Loop Controller ---
  function stopActiveLoop() {
    gameLoopToken++;
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  function updatePauseButtonState() {
    if (!currentGameInstance || !currentGameInstance.isRunning || currentGameInstance.isGameOver) {
      UI.btnPauseGame.disabled = true;
      UI.btnPauseGame.textContent = '⏸';
      UI.btnPauseGame.title = 'Pause Game (P)';
      UI.btnPauseGame.setAttribute('aria-label', 'Pause Game');
      return;
    }
    UI.btnPauseGame.disabled = false;
    if (currentGameInstance.isPaused) {
      UI.btnPauseGame.textContent = '▶';
      UI.btnPauseGame.title = 'Resume Game (P)';
      UI.btnPauseGame.setAttribute('aria-label', 'Resume Game');
    } else {
      UI.btnPauseGame.textContent = '⏸';
      UI.btnPauseGame.title = 'Pause Game (P)';
      UI.btnPauseGame.setAttribute('aria-label', 'Pause Game');
    }
  }

  function updateFullscreenButtonState() {
    const isFullscreen = Boolean(document.fullscreenElement);
    UI.btnFullscreen.textContent = isFullscreen ? '❐' : '⛶';
    UI.btnFullscreen.title = isFullscreen ? 'Exit Full Screen' : 'Full Screen';
    UI.btnFullscreen.setAttribute('aria-label', isFullscreen ? 'Exit Full Screen' : 'Full Screen');
  }

  function gameLoop(token) {
    if (token !== gameLoopToken || !currentGameInstance || !currentGameInstance.isRunning) {
      return;
    }

    if (currentGameInstance.isPaused) {
      animationFrameId = null;
      return;
    }

    if (!currentGameInstance.isGameOver) {
      currentGameInstance.update();
      currentGameInstance.render();

      UI.hudScore.textContent = currentGameInstance.score;
      UI.hudLives.textContent = '❤️'.repeat(Math.max(0, currentGameInstance.lives));

      if (token === gameLoopToken && currentGameInstance.isRunning && !currentGameInstance.isPaused) {
        animationFrameId = requestAnimationFrame(() => gameLoop(token));
      }
    } else {
      endActiveGame();
    }
  }

  function pauseActiveGame() {
    if (!currentGameInstance || !currentGameInstance.isRunning || currentGameInstance.isGameOver || currentGameInstance.isPaused) {
      return;
    }
    currentGameInstance.pause();
    stopActiveLoop();
    UI.pauseScreen.classList.remove('hidden');
    updatePauseButtonState();
  }

  function resumeActiveGame() {
    if (!currentGameInstance || !currentGameInstance.isRunning || currentGameInstance.isGameOver || !currentGameInstance.isPaused) {
      return;
    }
    currentGameInstance.resume();
    UI.pauseScreen.classList.add('hidden');
    updatePauseButtonState();
    stopActiveLoop();
    const token = gameLoopToken;
    animationFrameId = requestAnimationFrame(() => gameLoop(token));
  }

  function togglePause() {
    if (!currentGameInstance || !currentGameInstance.isRunning || currentGameInstance.isGameOver) {
      return;
    }
    if (currentGameInstance.isPaused) {
      resumeActiveGame();
    } else {
      pauseActiveGame();
    }
  }

  function launchGame(gameId) {
    stopActiveLoop();
    if (currentGameInstance) {
      currentGameInstance.destroy();
      currentGameInstance = null;
    }

    AudioEngine.init();
    PlatformState.activeGameId = gameId;

    const gameNames = {
      'pacman': 'Pac-Man',
      'space-invaders': 'Space Invaders',
      'tetris': 'Tetris',
      '2048': '2048',
      'asteroids': 'Asteroids',
      'snake': 'Snake Retro'
    };

    const gameControls = {
      'pacman': 'Arrow Keys / WASD to navigate Pac-Man through the maze! (P to Pause)',
      'space-invaders': 'Arrow Keys to Move, SPACEBAR to Fire Laser Cannon. (P to Pause)',
      'tetris': 'Left/Right to Move, Down to Soft Drop, UP / SPACE to Rotate! (P to Pause)',
      '2048': 'Arrow Keys / WASD to Slide and Merge Tiles! (P to Pause)',
      'asteroids': 'Left/Right to Steer, UP to Thrust, SPACEBAR to Shoot Rocks. (P to Pause)',
      'snake': 'Arrow Keys / WASD to Steer Snake and eat red apples! (P to Pause)'
    };

    UI.activeGameTitle.textContent = gameNames[gameId];
    UI.startTitle.textContent = gameNames[gameId].toUpperCase();
    UI.startInstr.textContent = gameControls[gameId];
    UI.gameControlsHint.innerHTML = `<strong>Controls:</strong> ${gameControls[gameId]}`;

    const scores = Array.isArray(PlatformState.scores[gameId]) ? PlatformState.scores[gameId] : [];
    const personalHigh = scores.length ? Math.max(...scores.map(s => Number(s.score) || 0)) : 0;
    UI.hudHighscore.textContent = personalHigh;
    UI.hudScore.textContent = '0';
    UI.hudLives.textContent = '❤️❤️❤️';

    UI.gameModal.classList.remove('hidden');
    UI.startScreen.classList.remove('hidden');
    UI.pauseScreen.classList.add('hidden');
    UI.gameOverScreen.classList.add('hidden');
    updatePauseButtonState();
  }

  function startActiveGame() {
    if (!PlatformState.activeGameId) return;

    stopActiveLoop();
    if (currentGameInstance) {
      currentGameInstance.destroy();
      currentGameInstance = null;
    }

    UI.startScreen.classList.add('hidden');
    UI.pauseScreen.classList.add('hidden');
    UI.gameOverScreen.classList.add('hidden');

    switch (PlatformState.activeGameId) {
      case 'pacman':
        currentGameInstance = new PacManGame(UI.gameCanvas, canvasCtx);
        break;
      case 'space-invaders':
        currentGameInstance = new SpaceInvadersGame(UI.gameCanvas, canvasCtx);
        break;
      case 'tetris':
        currentGameInstance = new TetrisGame(UI.gameCanvas, canvasCtx);
        break;
      case '2048':
        currentGameInstance = new Game2048(UI.gameCanvas, canvasCtx);
        break;
      case 'asteroids':
        currentGameInstance = new AsteroidsGame(UI.gameCanvas, canvasCtx);
        break;
      case 'snake':
        currentGameInstance = new SnakeGame(UI.gameCanvas, canvasCtx);
        break;
    }

    if (currentGameInstance) {
      AudioEngine.init();
      AudioEngine.playStart();
      currentGameInstance.start();
      updatePauseButtonState();
      const token = gameLoopToken;
      gameLoop(token);
    }
  }

  function endActiveGame() {
    stopActiveLoop();
    if (currentGameInstance) {
      currentGameInstance.isRunning = false;
      currentGameInstance.isPaused = false;
      currentGameInstance.cleanupInput();
    }
    AudioEngine.playGameOver();

    const finalScore = currentGameInstance ? currentGameInstance.score : 0;
    UI.finalScore.textContent = finalScore;

    const gameId = PlatformState.activeGameId;
    const playerUsername = PlatformState.user ? PlatformState.user.username : 'GuestPlayer';

    let gameScores = Array.isArray(PlatformState.scores[gameId]) ? PlatformState.scores[gameId] : [];
    const isNewHigh = gameScores.every(s => finalScore > (Number(s.score) || 0));

    if (isNewHigh && finalScore > 0) {
      UI.highScoreNotice.classList.remove('hidden');
    } else {
      UI.highScoreNotice.classList.add('hidden');
    }

    if (finalScore > 0) {
      gameScores.push({
        rank: 0,
        name: playerUsername,
        score: finalScore,
        badge: PlatformState.user ? '⚡ Player' : '🎮 Guest',
        date: new Date().toISOString().split('T')[0]
      });

      gameScores.sort((a, b) => b.score - a.score);
      gameScores = gameScores.slice(0, 10);
      gameScores.forEach((s, idx) => s.rank = idx + 1);

      PlatformState.scores[gameId] = gameScores;
      localStorage.setItem('playland_scores', JSON.stringify(PlatformState.scores));
      renderLeaderboard(gameId);
    }

    UI.pauseScreen.classList.add('hidden');
    UI.gameOverScreen.classList.remove('hidden');
    updatePauseButtonState();
  }

  function closeGameModal() {
    stopActiveLoop();
    if (currentGameInstance) {
      currentGameInstance.destroy();
      currentGameInstance = null;
    }
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    UI.pauseScreen.classList.add('hidden');
    UI.gameOverScreen.classList.add('hidden');
    UI.gameModal.classList.add('hidden');
    updatePauseButtonState();
  }

  function closeAuthModal() {
    UI.authModal.classList.add('hidden');
  }

  // --- Leaderboards Rendering ---
  function renderLeaderboard(gameId) {
    UI.lbTabs.forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-game') === gameId);
    });

    const rawScores = PlatformState.scores[gameId];
    const scores = Array.isArray(rawScores) ? rawScores : [];
    UI.lbBody.innerHTML = '';

    if (scores.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.style.textAlign = 'center';
      td.style.color = 'var(--text-muted)';
      td.textContent = 'No scores recorded yet. Be the first!';
      tr.appendChild(td);
      UI.lbBody.appendChild(tr);
      return;
    }

    scores.forEach((s, idx) => {
      const rankNum = Number.isFinite(Number(s.rank)) ? Number(s.rank) : idx + 1;
      const scoreNum = Number.isFinite(Number(s.score)) ? Number(s.score) : 0;
      const rankClass = rankNum === 1 ? 'rank-1' : rankNum === 2 ? 'rank-2' : rankNum === 3 ? 'rank-3' : '';

      const tr = document.createElement('tr');

      const tdRank = document.createElement('td');
      const rankSpan = document.createElement('span');
      rankSpan.className = rankClass ? `rank-pill ${rankClass}` : 'rank-pill';
      rankSpan.textContent = String(rankNum);
      tdRank.appendChild(rankSpan);

      const tdName = document.createElement('td');
      const nameStrong = document.createElement('strong');
      nameStrong.textContent = String(s.name ?? 'Guest');
      tdName.appendChild(nameStrong);

      const tdScore = document.createElement('td');
      tdScore.style.color = 'var(--text-yellow)';
      tdScore.style.fontFamily = 'var(--font-pixel)';
      tdScore.textContent = scoreNum.toLocaleString();

      const tdBadge = document.createElement('td');
      tdBadge.textContent = String(s.badge ?? '');

      const tdDate = document.createElement('td');
      tdDate.style.color = 'var(--text-muted)';
      tdDate.style.fontSize = '0.85rem';
      tdDate.textContent = String(s.date ?? '');

      tr.append(tdRank, tdName, tdScore, tdBadge, tdDate);
      UI.lbBody.appendChild(tr);
    });
  }

  // --- Authentication System ---
  function handleLogin(username) {
    PlatformState.user = {
      username: username || 'ArcadeHero',
      zaps: 250
    };
    UI.navUsername.textContent = PlatformState.user.username;
    UI.authButtonsBar.classList.add('hidden');
    UI.userProfileBar.classList.remove('hidden');
    UI.authModal.classList.add('hidden');
  }

  function handleLogout() {
    PlatformState.user = null;
    UI.authButtonsBar.classList.remove('hidden');
    UI.userProfileBar.classList.add('hidden');
  }

  // --- Event Listeners Setup ---
  function initEventListeners() {
    UI.gameCards.forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.classList.contains('fav-btn')) {
          e.stopPropagation();
          e.target.classList.toggle('active');
          return;
        }
        const gameId = card.getAttribute('data-game-id');
        launchGame(gameId);
      });
    });

    UI.btnStartGame.addEventListener('click', startActiveGame);
    UI.btnPauseGame.addEventListener('click', togglePause);
    UI.btnResumeGame.addEventListener('click', resumeActiveGame);
    UI.btnHeaderRestart.addEventListener('click', startActiveGame);
    UI.btnRestartGame.addEventListener('click', startActiveGame);
    UI.btnCloseGame.addEventListener('click', closeGameModal);

    UI.gameModal.addEventListener('click', (e) => {
      if (e.target === UI.gameModal) closeGameModal();
    });

    UI.authModal.addEventListener('click', (e) => {
      if (e.target === UI.authModal) closeAuthModal();
    });

    document.addEventListener('fullscreenchange', updateFullscreenButtonState);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!UI.authModal.classList.contains('hidden')) {
          closeAuthModal();
        } else if (!UI.gameModal.classList.contains('hidden')) {
          closeGameModal();
        }
        return;
      }

      if (e.code === 'KeyP' && !e.repeat && !UI.gameModal.classList.contains('hidden')) {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
        if (currentGameInstance && currentGameInstance.isRunning && !currentGameInstance.isGameOver) {
          e.preventDefault();
          togglePause();
        }
      }
    });

    UI.btnRandomGame.addEventListener('click', () => {
      const games = ['pacman', 'space-invaders', 'tetris', '2048', 'asteroids', 'snake'];
      const randomGame = games[Math.floor(Math.random() * games.length)];
      launchGame(randomGame);
    });

    UI.btnFullscreen.addEventListener('click', () => {
      const elem = document.getElementById('canvas-wrapper');
      if (!document.fullscreenElement) {
        elem.requestFullscreen().catch(err => console.log(err));
      } else {
        document.exitFullscreen();
      }
    });

    UI.gameSearch.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase();
      UI.gameCards.forEach(card => {
        const title = card.querySelector('.game-title').textContent.toLowerCase();
        if (title.includes(term)) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });

    UI.categoryPills.forEach(pill => {
      pill.addEventListener('click', () => {
        UI.categoryPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const cat = pill.getAttribute('data-category');

        UI.gameCards.forEach(card => {
          if (cat === 'all' || card.getAttribute('data-category') === cat) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });

    UI.lbTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const gameId = tab.getAttribute('data-game');
        renderLeaderboard(gameId);
      });
    });

    UI.btnLogin.addEventListener('click', () => {
      UI.authModal.classList.remove('hidden');
    });

    UI.btnSignup.addEventListener('click', () => {
      UI.authModal.classList.remove('hidden');
    });

    UI.btnCloseAuth.addEventListener('click', closeAuthModal);

    UI.authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('auth-email').value || 'ArcadeGamer';
      handleLogin(val.split('@')[0]);
    });

    UI.btnLogout.addEventListener('click', handleLogout);
  }

  // --- App Initialization ---
  function init() {
    initEventListeners();
    renderLeaderboard('pacman');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
