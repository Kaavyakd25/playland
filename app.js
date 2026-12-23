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
    user: safeReadStorage(
      'playland_demo_user',
      null,
      (val) => val !== null && typeof val === 'object' && typeof val.username === 'string' && val.username.trim().length > 0
    ),
    activeGameId: null,
    activeCategory: 'all',
    searchTerm: '',
    authMode: 'login',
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
    startTutorial: document.getElementById('start-tutorial'),
    gameOverTitle: document.getElementById('game-over-title'),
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
    authModalTitle: document.getElementById('auth-modal-title'),
    authModalSubtitle: document.getElementById('auth-modal-subtitle'),
    authFeedback: document.getElementById('auth-feedback'),
    authEmail: document.getElementById('auth-email'),
    authPassword: document.getElementById('auth-password'),
    authConfirmGroup: document.getElementById('auth-confirm-group'),
    authConfirmPassword: document.getElementById('auth-confirm-password'),
    authSubmitBtn: document.getElementById('auth-submit-btn'),
    authSwitchText: document.getElementById('auth-switch-text'),
    authSwitchLink: document.getElementById('auth-switch-link'),
    btnLogin: document.getElementById('btn-login'),
    btnSignup: document.getElementById('btn-signup'),
    btnCloseAuth: document.getElementById('btn-close-auth'),
    authForm: document.getElementById('auth-form'),
    authButtonsBar: document.getElementById('auth-buttons'),
    userProfileBar: document.getElementById('user-profile-bar'),
    navUsername: document.getElementById('nav-username'),
    navZaps: document.getElementById('nav-zaps'),
    btnLogout: document.getElementById('btn-logout'),

    // Navigation & Footer Info Modal
    navLinks: document.querySelectorAll('.nav-link'),
    linkContactModal: document.getElementById('link-contact-modal'),
    linkTerms: document.getElementById('link-terms'),
    infoModal: document.getElementById('info-modal'),
    infoModalTitle: document.getElementById('info-modal-title'),
    infoModalBody: document.getElementById('info-modal-body'),
    btnCloseInfo: document.getElementById('btn-close-info'),

    // Search & Filter
    gameSearch: document.getElementById('game-search'),
    categoryPills: document.querySelectorAll('.pill'),
    gameCards: document.querySelectorAll('.game-card'),
    gamesEmptyState: document.getElementById('games-empty-state'),
    gamesEmptyText: document.getElementById('games-empty-text'),
    btnRandomGame: document.getElementById('btn-random-game'),

    // Mobile Touch Controls
    canvasWrapper: document.getElementById('canvas-wrapper'),
    touchControls: document.getElementById('touch-controls'),
    touchUpBtn: document.getElementById('touch-up-btn'),
    touchDownBtn: document.getElementById('touch-down-btn'),
    touchLeftBtn: document.getElementById('touch-left-btn'),
    touchRightBtn: document.getElementById('touch-right-btn'),
    touchActionBtn: document.getElementById('touch-action-btn'),
    touchDropBtn: document.getElementById('touch-drop-btn'),
    touchButtons: document.querySelectorAll('.touch-btn'),

    // Leaderboards
    lbTabs: document.querySelectorAll('.lb-tab'),
    lbBody: document.getElementById('leaderboard-body')
  };

  // --- Game Engine Base ---
  let canvasCtx = UI.gameCanvas.getContext('2d');
  let animationFrameId = null;
  let gameLoopToken = 0;
  let currentGameInstance = null;
  let lastFocusedElement = null;

  function saveFocusBeforeModal() {
    lastFocusedElement = document.activeElement && typeof document.activeElement.focus === 'function'
      ? document.activeElement
      : null;
  }

  function restoreFocusAfterModal() {
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
    lastFocusedElement = null;
  }

  function updateTouchControlsForGame(gameId) {
    if (!UI.touchControls) return;
    const showUp = gameId !== 'space-invaders';
    const showDown = gameId !== 'space-invaders' && gameId !== 'asteroids';
    const showAction = gameId === 'space-invaders' || gameId === 'asteroids' || gameId === 'tetris';
    const showDrop = gameId === 'tetris';

    if (UI.touchUpBtn) UI.touchUpBtn.style.visibility = showUp ? 'visible' : 'hidden';
    if (UI.touchDownBtn) UI.touchDownBtn.style.visibility = showDown ? 'visible' : 'hidden';

    if (UI.touchActionBtn) {
      UI.touchActionBtn.classList.toggle('hidden', !showAction);
      UI.touchActionBtn.textContent = gameId === 'tetris' ? 'ROT' : 'FIRE';
      UI.touchActionBtn.setAttribute('aria-label', gameId === 'tetris' ? 'Rotate Piece' : 'Fire Laser');
    }
    if (UI.touchDropBtn) {
      UI.touchDropBtn.classList.toggle('hidden', !showDrop);
    }
  }

  function triggerVirtualKeyDown(code) {
    if (!currentGameInstance || !currentGameInstance.isRunning || currentGameInstance.isPaused || currentGameInstance.isGameOver) {
      return;
    }
    currentGameInstance.keys[code] = true;
    currentGameInstance.onKeyDown(code);
  }

  function triggerVirtualKeyUp(code) {
    if (!currentGameInstance) return;
    currentGameInstance.keys[code] = false;
  }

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
      this.isWin = false;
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
      this.isWin = false;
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

      this.pacmanStart = { x: 19, y: 17 };
      this.pacman = {
        x: this.pacmanStart.x,
        y: this.pacmanStart.y,
        dirX: 0,
        dirY: 0,
        nextDirX: 0,
        nextDirY: 0,
        mouth: 0,
        mouthSpeed: 0.15
      };

      this.ghosts = [
        { x: 18, y: 11, homeX: 18, homeY: 11, color: '#ff0000', dirX: 1, dirY: 0, name: 'Blinky', frightened: false },
        { x: 19, y: 11, homeX: 19, homeY: 11, color: '#ffb8ff', dirX: -1, dirY: 0, name: 'Pinky', frightened: false },
        { x: 20, y: 11, homeX: 20, homeY: 11, color: '#00ffff', dirX: 0, dirY: -1, name: 'Inky', frightened: false },
        { x: 21, y: 11, homeX: 21, homeY: 11, color: '#ffb852', dirX: 0, dirY: 1, name: 'Clyde', frightened: false }
      ];

      this.frightenedTimer = 0;
      this.ghostEatCombo = 0;
      this.invulnerableTimer = 0;

      this.grid = Array.from({ length: this.rows }, (_, r) =>
        Array.from({ length: this.cols }, (_, c) => {
          if (r === 0 || r === this.rows - 1 || c === 0 || c === this.cols - 1) return 1;
          if (r % 4 === 0 && c % 4 === 0) return 1;
          if ((r === 11 || r === 12) && c > 15 && c < 24) return 2;
          if (r === this.pacmanStart.y && c === this.pacmanStart.x) return 2;
          return Math.random() > 0.05 ? 0 : 3;
        })
      );
      // Guarantee power pellets in corners
      this.grid[2][2] = 3;
      this.grid[2][this.cols - 3] = 3;
      this.grid[this.rows - 3][2] = 3;
      this.grid[this.rows - 3][this.cols - 3] = 3;

      this.remainingPellets = this.countRemainingPellets();
      this.timer = 0;
    }

    countRemainingPellets() {
      let count = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c] === 0 || this.grid[r][c] === 3) count++;
        }
      }
      return count;
    }

    resetPositionsAfterHit() {
      this.pacman.x = this.pacmanStart.x;
      this.pacman.y = this.pacmanStart.y;
      this.pacman.dirX = 0;
      this.pacman.dirY = 0;
      this.pacman.nextDirX = 0;
      this.pacman.nextDirY = 0;
      this.frightenedTimer = 0;
      this.ghostEatCombo = 0;
      for (let g of this.ghosts) {
        g.x = g.homeX;
        g.y = g.homeY;
        g.frightened = false;
      }
      this.invulnerableTimer = 120;
    }

    onKeyDown(code) {
      if (code === 'ArrowLeft' || code === 'KeyA') { this.pacman.nextDirX = -1; this.pacman.nextDirY = 0; }
      if (code === 'ArrowRight' || code === 'KeyD') { this.pacman.nextDirX = 1; this.pacman.nextDirY = 0; }
      if (code === 'ArrowUp' || code === 'KeyW') { this.pacman.nextDirX = 0; this.pacman.nextDirY = -1; }
      if (code === 'ArrowDown' || code === 'KeyS') { this.pacman.nextDirX = 0; this.pacman.nextDirY = 1; }
    }

    update() {
      this.timer++;

      if (this.invulnerableTimer > 0) this.invulnerableTimer--;

      if (this.frightenedTimer > 0) {
        this.frightenedTimer--;
        if (this.frightenedTimer === 0) {
          this.ghostEatCombo = 0;
          for (let g of this.ghosts) g.frightened = false;
        }
      }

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
            this.remainingPellets--;
            AudioEngine.playDot();
          } else if (tile === 3) {
            this.grid[this.pacman.y][this.pacman.x] = 2;
            this.score += 50;
            this.remainingPellets--;
            this.frightenedTimer = 360;
            this.ghostEatCombo = 0;
            for (let g of this.ghosts) g.frightened = true;
            AudioEngine.playCoin();
          }

          if (this.remainingPellets <= 0) {
            this.score += 500;
            AudioEngine.playCoin();
            this.isWin = true;
            this.isGameOver = true;
            return;
          }
        }
      }

      this.pacman.mouth += this.pacman.mouthSpeed;
      if (this.pacman.mouth > 0.4 || this.pacman.mouth < 0) this.pacman.mouthSpeed *= -1;

      const ghostMoveInterval = this.frightenedTimer > 0 ? 18 : 12;
      if (this.timer % ghostMoveInterval === 0) {
        for (let g of this.ghosts) {
          const dirs = [{x: 1, y: 0}, {x: -1, y: 0}, {x: 0, y: 1}, {x: 0, y: -1}];
          const validDirs = dirs.filter(d => this.grid[g.y + d.y] && this.grid[g.y + d.y][g.x + d.x] !== 1);
          if (validDirs.length > 0) {
            const chosen = validDirs[Math.floor(Math.random() * validDirs.length)];
            g.x += chosen.x;
            g.y += chosen.y;
          }
        }
      }

      // Check ghost collisions every frame for accurate detection
      for (let g of this.ghosts) {
        if (g.x === this.pacman.x && g.y === this.pacman.y) {
          if (g.frightened && this.frightenedTimer > 0) {
            this.ghostEatCombo++;
            this.score += 200 * Math.pow(2, Math.min(this.ghostEatCombo - 1, 3));
            AudioEngine.playCoin();
            g.x = g.homeX;
            g.y = g.homeY;
            g.frightened = false;
          } else if (this.invulnerableTimer <= 0) {
            this.lives--;
            AudioEngine.playExplode();
            if (this.lives <= 0) {
              this.isGameOver = true;
              return;
            }
            this.resetPositionsAfterHit();
            break;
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

      // Blink Pac-Man while temporarily invulnerable
      const showPacman = this.invulnerableTimer <= 0 || Math.floor(this.invulnerableTimer / 6) % 2 === 0;
      if (showPacman) {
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
      }

      for (let g of this.ghosts) {
        const gx = g.x * this.tileSize + this.tileSize / 2;
        const gy = g.y * this.tileSize + this.tileSize / 2;

        let ghostColor = g.color;
        if (g.frightened && this.frightenedTimer > 0) {
          const flashing = this.frightenedTimer < 90 && Math.floor(this.frightenedTimer / 10) % 2 === 0;
          ghostColor = flashing ? '#e2e8f0' : '#2563eb';
        }

        this.ctx.fillStyle = ghostColor;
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
      this.enemyBullets = [];
      this.wave = 1;
      this.shootCooldown = 0;
      this.enemyFireCooldown = 60;
      this.invulnerableTimer = 0;
      this.timer = 0;
      this.spawnWave();
    }

    spawnWave() {
      this.invaders = [];
      this.invaderDir = 1;
      this.invaderMoveInterval = Math.max(5, 20 - (this.wave - 1) * 3);
      this.invaderStep = 12 + Math.min(8, (this.wave - 1) * 2);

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

    firePlayerBullet() {
      if (this.shootCooldown > 0) return;
      this.bullets.push({ x: this.cannon.x + 18, y: this.cannon.y - 6, speed: 10 });
      this.shootCooldown = 10;
      AudioEngine.playLaser();
    }

    onKeyDown(code) {
      if (code === 'Space') {
        this.firePlayerBullet();
      }
    }

    update() {
      this.timer++;
      if (this.shootCooldown > 0) this.shootCooldown--;
      if (this.invulnerableTimer > 0) this.invulnerableTimer--;

      if ((this.keys['ArrowLeft'] || this.keys['KeyA']) && this.cannon.x > 10) this.cannon.x -= this.cannon.speed;
      if ((this.keys['ArrowRight'] || this.keys['KeyD']) && this.cannon.x < this.width - 50) this.cannon.x += this.cannon.speed;

      if (this.keys['Space']) {
        this.firePlayerBullet();
      }

      // Player bullets
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        let b = this.bullets[i];
        b.y -= b.speed;
        let hit = false;

        for (let j = this.invaders.length - 1; j >= 0; j--) {
          let inv = this.invaders[j];
          if (b.x >= inv.x && b.x <= inv.x + inv.w && b.y >= inv.y && b.y <= inv.y + inv.h) {
            this.score += 200;
            AudioEngine.playExplode();
            this.invaders.splice(j, 1);
            this.bullets.splice(i, 1);
            hit = true;
            break;
          }
        }

        if (!hit && b.y < 0) this.bullets.splice(i, 1);
      }

      // Enemy shooting
      this.enemyFireCooldown--;
      if (this.enemyFireCooldown <= 0 && this.invaders.length > 0) {
        const shooter = this.invaders[Math.floor(Math.random() * this.invaders.length)];
        this.enemyBullets.push({
          x: shooter.x + shooter.w / 2 - 2,
          y: shooter.y + shooter.h,
          speed: 4 + Math.min(4, (this.wave - 1) * 0.6)
        });
        this.enemyFireCooldown = Math.max(18, 65 - (this.wave - 1) * 8);
      }

      // Enemy bullets update & collision with player cannon
      for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
        const eb = this.enemyBullets[i];
        eb.y += eb.speed;

        if (
          this.invulnerableTimer <= 0 &&
          eb.x + 4 >= this.cannon.x &&
          eb.x <= this.cannon.x + this.cannon.w &&
          eb.y + 10 >= this.cannon.y &&
          eb.y <= this.cannon.y + this.cannon.h
        ) {
          this.enemyBullets.splice(i, 1);
          this.lives--;
          this.invulnerableTimer = 90;
          AudioEngine.playExplode();
          if (this.lives <= 0) {
            this.isGameOver = true;
            return;
          }
          continue;
        }

        if (eb.y > this.height) this.enemyBullets.splice(i, 1);
      }

      if (this.timer % this.invaderMoveInterval === 0) {
        let hitEdge = false;
        for (let inv of this.invaders) {
          inv.x += this.invaderStep * this.invaderDir;
          if (inv.x > this.width - 60 || inv.x < 20) hitEdge = true;
        }

        if (hitEdge) {
          this.invaderDir *= -1;
          for (let inv of this.invaders) {
            inv.y += 18;
            if (inv.y + inv.h >= this.cannon.y) {
              this.isGameOver = true;
              return;
            }
          }
        }
      }

      if (this.invaders.length === 0) {
        this.wave++;
        this.enemyBullets = [];
        this.bullets = [];
        AudioEngine.playCoin();
        this.spawnWave();
      }
    }

    render() {
      this.ctx.fillStyle = '#05050a';
      this.ctx.fillRect(0, 0, this.width, this.height);

      const showCannon = this.invulnerableTimer <= 0 || Math.floor(this.invulnerableTimer / 6) % 2 === 0;
      if (showCannon) {
        this.ctx.fillStyle = '#22c55e';
        this.ctx.fillRect(this.cannon.x, this.cannon.y, this.cannon.w, this.cannon.h);
        this.ctx.fillRect(this.cannon.x + 15, this.cannon.y - 8, 10, 8);
      }

      this.ctx.fillStyle = '#facc15';
      for (let b of this.bullets) {
        this.ctx.fillRect(b.x, b.y, 4, 10);
      }

      this.ctx.fillStyle = '#f87171';
      for (let eb of this.enemyBullets) {
        this.ctx.fillRect(eb.x, eb.y, 4, 10);
      }

      for (let inv of this.invaders) {
        this.ctx.fillStyle = inv.type === 0 ? '#ef4444' : inv.type === 1 ? '#a855f7' : '#38bdf8';
        this.ctx.font = '22px sans-serif';
        this.ctx.fillText('👾', inv.x, inv.y + 20);
      }

      this.ctx.fillStyle = '#94a3b8';
      this.ctx.font = 'bold 14px "Outfit", sans-serif';
      this.ctx.textAlign = 'left';
      this.ctx.textBaseline = 'bottom';
      this.ctx.fillText(`WAVE ${this.wave}`, 16, this.height - 12);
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
      this.linesCleared = 0;
      this.level = 1;
      this.nextPiece = this.createRandomPiece();
      this.spawnPiece();
    }

    createRandomPiece() {
      const shapes = [
        [[1, 1, 1, 1]],            // I
        [[1, 1], [1, 1]],          // O
        [[0, 1, 0], [1, 1, 1]],    // T
        [[1, 0, 0], [1, 1, 1]],    // J
        [[0, 0, 1], [1, 1, 1]],    // L
        [[0, 1, 1], [1, 1, 0]],    // S
        [[1, 1, 0], [0, 1, 1]]     // Z
      ];
      const colors = ['#38bdf8', '#facc15', '#a855f7', '#3b82f6', '#f97316', '#22c55e', '#ef4444'];
      const idx = Math.floor(Math.random() * shapes.length);
      return {
        shape: shapes[idx].map(row => row.slice()),
        color: colors[idx],
        x: Math.floor((this.cols - shapes[idx][0].length) / 2),
        y: 0
      };
    }

    spawnPiece() {
      this.current = this.nextPiece || this.createRandomPiece();
      this.nextPiece = this.createRandomPiece();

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

    getGhostY() {
      let dropY = 0;
      while (!this.collides(0, dropY + 1)) {
        dropY++;
      }
      return this.current.y + dropY;
    }

    rotateWithWallKick() {
      const rotated = this.current.shape[0].map((_, i) => this.current.shape.map(row => row[i]).reverse());
      const kicks = [
        [0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1]
      ];
      for (const [dx, dy] of kicks) {
        if (!this.collides(dx, dy, rotated)) {
          this.current.shape = rotated;
          this.current.x += dx;
          this.current.y += dy;
          return;
        }
      }
    }

    lockCurrentPiece() {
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
      this.timer = 0;
    }

    hardDrop() {
      let dropped = 0;
      while (!this.collides(0, 1)) {
        this.current.y++;
        dropped++;
      }
      if (dropped > 0) this.score += dropped * 2;
      this.lockCurrentPiece();
    }

    onKeyDown(code) {
      if (code === 'ArrowLeft' || code === 'KeyA') {
        if (!this.collides(-1, 0)) this.current.x--;
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        if (!this.collides(1, 0)) this.current.x++;
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        if (!this.collides(0, 1)) {
          this.current.y++;
          this.score += 1;
        }
      } else if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        this.rotateWithWallKick();
      } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'Enter') {
        this.hardDrop();
      }
    }

    update() {
      this.timer++;
      const dropInterval = Math.max(6, 30 - (this.level - 1) * 3);
      if (this.timer >= dropInterval) {
        this.timer = 0;
        if (!this.collides(0, 1)) {
          this.current.y++;
        } else {
          this.lockCurrentPiece();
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
        const linePoints = [0, 100, 300, 500, 800];
        this.score += (linePoints[lines] || lines * 250) * this.level;
        this.linesCleared += lines;
        this.level = Math.floor(this.linesCleared / 10) + 1;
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
        // Ghost-piece preview
        const ghostY = this.getGhostY();
        this.ctx.save();
        this.ctx.globalAlpha = 0.25;
        this.ctx.fillStyle = this.current.color;
        for (let r = 0; r < this.current.shape.length; r++) {
          for (let c = 0; c < this.current.shape[r].length; c++) {
            if (this.current.shape[r][c]) {
              this.ctx.fillRect(
                startX + (this.current.x + c) * this.tileSize + 1,
                startY + (ghostY + r) * this.tileSize + 1,
                this.tileSize - 2,
                this.tileSize - 2
              );
            }
          }
        }
        this.ctx.restore();

        // Active piece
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

      // Next-piece & level preview panel inside canvas
      const panelX = startX + this.cols * this.tileSize + 24;
      const panelY = startY + 28;
      this.ctx.fillStyle = '#1e293b';
      this.ctx.fillRect(panelX, panelY, 120, 120);
      this.ctx.strokeStyle = '#334155';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(panelX, panelY, 120, 120);

      this.ctx.fillStyle = '#facc15';
      this.ctx.font = 'bold 12px "Outfit", sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'top';
      this.ctx.fillText('NEXT', panelX + 60, panelY + 10);

      if (this.nextPiece) {
        const previewSize = 20;
        const pW = this.nextPiece.shape[0].length * previewSize;
        const pH = this.nextPiece.shape.length * previewSize;
        const pX = panelX + (120 - pW) / 2;
        const pY = panelY + 34 + (72 - pH) / 2;
        this.ctx.fillStyle = this.nextPiece.color;
        for (let r = 0; r < this.nextPiece.shape.length; r++) {
          for (let c = 0; c < this.nextPiece.shape[r].length; c++) {
            if (this.nextPiece.shape[r][c]) {
              this.ctx.fillRect(pX + c * previewSize + 1, pY + r * previewSize + 1, previewSize - 2, previewSize - 2);
            }
          }
        }
      }

      this.ctx.fillStyle = '#e2e8f0';
      this.ctx.font = 'bold 13px "Outfit", sans-serif';
      this.ctx.fillText(`LEVEL ${this.level}`, panelX + 60, panelY + 138);
      this.ctx.fillStyle = '#94a3b8';
      this.ctx.font = '12px "Outfit", sans-serif';
      this.ctx.fillText(`LINES ${this.linesCleared}`, panelX + 60, panelY + 158);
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

    hasReached2048() {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (this.grid[r][c] >= 2048) return true;
        }
      }
      return false;
    }

    hasValidMoves() {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const val = this.grid[r][c];
          if (val === 0) return true;
          if (c < 3 && val === this.grid[r][c + 1]) return true;
          if (r < 3 && val === this.grid[r + 1][c]) return true;
        }
      }
      return false;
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

        if (this.hasReached2048()) {
          AudioEngine.playCoin();
          this.isWin = true;
          this.isGameOver = true;
          return;
        }

        if (!this.hasValidMoves()) {
          this.isGameOver = true;
        }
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
            const fontSize = val >= 1024 ? 20 : val >= 128 ? 22 : 24;
            this.ctx.font = `bold ${fontSize}px "Outfit", "Fredoka", sans-serif`;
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
      this.wave = 1;
      this.invulnerableTimer = 90;
      this.spawnWave();
    }

    spawnWave() {
      const count = 4 + this.wave;
      for (let i = 0; i < count; i++) {
        let ax, ay;
        let attempts = 0;
        do {
          ax = Math.random() * this.width;
          ay = Math.random() * this.height;
          attempts++;
        } while (Math.hypot(ax - this.ship.x, ay - this.ship.y) < 120 && attempts < 30);

        const speedScale = 1 + Math.min(1.5, (this.wave - 1) * 0.2);
        this.asteroids.push({
          x: ax,
          y: ay,
          r: 30,
          vx: (Math.random() - 0.5) * 3 * speedScale,
          vy: (Math.random() - 0.5) * 3 * speedScale
        });
      }
    }

    onKeyDown(code) {
      if (code === 'Space') {
        this.bullets.push({
          x: this.ship.x + Math.cos(this.ship.angle) * 16,
          y: this.ship.y + Math.sin(this.ship.angle) * 16,
          vx: Math.cos(this.ship.angle) * 8,
          vy: Math.sin(this.ship.angle) * 8,
          life: 45
        });
        AudioEngine.playLaser();
      }
    }

    wrapEntity(ent) {
      if (ent.x < 0) ent.x = this.width;
      if (ent.x > this.width) ent.x = 0;
      if (ent.y < 0) ent.y = this.height;
      if (ent.y > this.height) ent.y = 0;
    }

    update() {
      if (this.invulnerableTimer > 0) this.invulnerableTimer--;

      if (this.keys['ArrowLeft'] || this.keys['KeyA']) this.ship.angle -= 0.08;
      if (this.keys['ArrowRight'] || this.keys['KeyD']) this.ship.angle += 0.08;
      if (this.keys['ArrowUp'] || this.keys['KeyW']) {
        this.ship.vx += Math.cos(this.ship.angle) * 0.2;
        this.ship.vy += Math.sin(this.ship.angle) * 0.2;
      }

      // Basic ship friction/drag
      this.ship.vx *= 0.99;
      this.ship.vy *= 0.99;

      this.ship.x += this.ship.vx;
      this.ship.y += this.ship.vy;
      this.wrapEntity(this.ship);

      for (let i = this.bullets.length - 1; i >= 0; i--) {
        let b = this.bullets[i];
        b.x += b.vx;
        b.y += b.vy;
        this.wrapEntity(b);
        b.life--;
        if (b.life <= 0) this.bullets.splice(i, 1);
      }

      for (let i = this.asteroids.length - 1; i >= 0; i--) {
        let a = this.asteroids[i];
        a.x += a.vx;
        a.y += a.vy;
        this.wrapEntity(a);

        let destroyed = false;
        for (let j = this.bullets.length - 1; j >= 0; j--) {
          let b = this.bullets[j];
          if (Math.hypot(a.x - b.x, a.y - b.y) < a.r) {
            this.score += 300;
            AudioEngine.playExplode();
            this.bullets.splice(j, 1);
            this.asteroids.splice(i, 1);
            destroyed = true;
            break;
          }
        }
        if (destroyed) continue;

        // Ship vs asteroid collision
        if (
          this.invulnerableTimer <= 0 &&
          Math.hypot(a.x - this.ship.x, a.y - this.ship.y) < a.r + this.ship.r - 4
        ) {
          this.lives--;
          AudioEngine.playExplode();
          if (this.lives <= 0) {
            this.isGameOver = true;
            return;
          }
          this.ship.x = this.width / 2;
          this.ship.y = this.height / 2;
          this.ship.vx = 0;
          this.ship.vy = 0;
          this.invulnerableTimer = 120;
        }
      }

      if (this.asteroids.length === 0) {
        this.wave++;
        AudioEngine.playCoin();
        this.spawnWave();
      }
    }

    render() {
      this.ctx.fillStyle = '#050508';
      this.ctx.fillRect(0, 0, this.width, this.height);

      const showShip = this.invulnerableTimer <= 0 || Math.floor(this.invulnerableTimer / 6) % 2 === 0;
      if (showShip) {
        this.ctx.strokeStyle = '#22c55e';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(this.ship.x + Math.cos(this.ship.angle) * 18, this.ship.y + Math.sin(this.ship.angle) * 18);
        this.ctx.lineTo(this.ship.x + Math.cos(this.ship.angle + 2.4) * 14, this.ship.y + Math.sin(this.ship.angle + 2.4) * 14);
        this.ctx.lineTo(this.ship.x + Math.cos(this.ship.angle - 2.4) * 14, this.ship.y + Math.sin(this.ship.angle - 2.4) * 14);
        this.ctx.closePath();
        this.ctx.stroke();
      }

      this.ctx.fillStyle = '#facc15';
      for (let b of this.bullets) {
        this.ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
      }

      this.ctx.strokeStyle = '#e2e8f0';
      this.ctx.lineWidth = 2;
      for (let a of this.asteroids) {
        this.ctx.beginPath();
        this.ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        this.ctx.stroke();
      }

      this.ctx.fillStyle = '#94a3b8';
      this.ctx.font = 'bold 14px "Outfit", sans-serif';
      this.ctx.textAlign = 'left';
      this.ctx.textBaseline = 'bottom';
      this.ctx.fillText(`WAVE ${this.wave}`, 16, this.height - 12);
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
      const cols = Math.floor(this.width / this.gridSize);
      const rows = Math.floor(this.height / this.gridSize);
      const occupied = new Set(this.snake.map(s => `${s.x},${s.y}`));
      const empty = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (!occupied.has(`${x},${y}`)) {
            empty.push({ x, y });
          }
        }
      }
      if (empty.length === 0) {
        this.food = null;
        this.isWin = true;
        this.isGameOver = true;
        return false;
      }
      this.food = empty[Math.floor(Math.random() * empty.length)];
      return true;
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

        if (this.food && head.x === this.food.x && head.y === this.food.y) {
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

      if (this.food) {
        this.ctx.fillStyle = '#ef4444';
        this.ctx.fillRect(this.food.x * this.gridSize + 2, this.food.y * this.gridSize + 2, this.gridSize - 4, this.gridSize - 4);
      }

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
      'space-invaders': 'Arrow Keys / A-D to Move, SPACEBAR to Fire Laser Cannon. (P to Pause)',
      'tetris': 'Left/Right to Move, Down to Soft Drop, UP/W/SPACE to Rotate, SHIFT/ENTER to Hard Drop! (P to Pause)',
      '2048': 'Arrow Keys / WASD to Slide and Merge Tiles! (P to Pause)',
      'asteroids': 'Left/Right to Steer, UP/W to Thrust, SPACEBAR to Shoot Rocks. (P to Pause)',
      'snake': 'Arrow Keys / WASD to Steer Snake and eat red apples! (P to Pause)'
    };

    const gameTutorials = {
      'pacman': {
        steps: [
          'Navigate the maze and eat all small dots (+10 pts each).',
          'Collect large white power pellets (+50 pts) to turn ghosts blue and frightened.',
          'Eat frightened ghosts for bonus points (+200 and up) before they flash back.',
          'Avoid normal ghosts — losing all 3 lives ends the game. Clear all pellets to win!'
        ],
        keys: [
          ['↑ ↓ ← → / W A S D', 'Move Pac-Man'],
          ['P', 'Pause / Resume'],
          ['Esc', 'Close Game']
        ]
      },
      'space-invaders': {
        steps: [
          'Slide your cannon left and right to line up shots beneath the alien fleet.',
          'Tap or hold Spacebar to fire lasers and destroy invaders (+200 pts each).',
          'Dodge red enemy laser bolts — getting hit costs 1 life.',
          'Clear all invaders to advance to a faster wave. Game ends if invaders reach you or lives hit 0.'
        ],
        keys: [
          ['← → / A D', 'Move Cannon'],
          ['SPACE', 'Fire Laser'],
          ['P', 'Pause / Resume'],
          ['Esc', 'Close Game']
        ]
      },
      'tetris': {
        steps: [
          'Guide each falling tetromino (I, O, T, J, L, S, Z) onto the board.',
          'Use the translucent ghost outline and NEXT panel to plan placements.',
          'Fill complete horizontal rows to clear them and earn higher points each level.',
          'Falling speed increases every 10 lines cleared. Stacking to the top ends the game.'
        ],
        keys: [
          ['← → / A D', 'Move Piece'],
          ['↓ / S', 'Soft Drop'],
          ['↑ / W / SPACE', 'Rotate (Wall-Kick)'],
          ['SHIFT / ENTER', 'Hard Drop'],
          ['P', 'Pause / Resume']
        ]
      },
      '2048': {
        steps: [
          'Slide the grid in any direction to move all tiles as far as they can go.',
          'Matching adjacent tiles merge into one with double the value and add to your score.',
          'Each valid move spawns a new 2 or 4 tile. Invalid moves spawn nothing.',
          'Reach the 2048 tile to win! The game ends if the board fills with no valid merges.'
        ],
        keys: [
          ['↑ ↓ ← → / W A S D', 'Slide Tiles'],
          ['P', 'Pause / Resume'],
          ['Esc', 'Close Game']
        ]
      },
      'asteroids': {
        steps: [
          'Rotate your ship and thrust through space — momentum slows gradually with drag.',
          'Fire lasers at drifting asteroids (+300 pts each). Both wrap around screen edges.',
          'Clear all asteroids to trigger the next, faster wave.',
          'Avoid collisions — losing all 3 lives ends the game.'
        ],
        keys: [
          ['← → / A D', 'Rotate Ship'],
          ['↑ / W', 'Thrust Forward'],
          ['SPACE', 'Fire Laser'],
          ['P', 'Pause / Resume']
        ]
      },
      'snake': {
        steps: [
          'Steer the snake continuously toward red apples to grow longer (+100 pts each).',
          'Do not crash into the walls or your own body.',
          'Apples always spawn on empty tiles outside the snake.',
          'Fill the entire board to achieve a perfect win!'
        ],
        keys: [
          ['↑ ↓ ← → / W A S D', 'Steer Snake'],
          ['P', 'Pause / Resume'],
          ['Esc', 'Close Game']
        ]
      }
    };

    UI.activeGameTitle.textContent = gameNames[gameId];
    UI.startTitle.textContent = gameNames[gameId].toUpperCase();
    UI.startInstr.textContent = gameControls[gameId];
    UI.gameControlsHint.innerHTML = `<strong>Controls:</strong> ${gameControls[gameId]}`;

    // Render structured tutorial steps & keybindings safely using DOM APIs
    if (UI.startTutorial) {
      UI.startTutorial.innerHTML = '';
      const tutorial = gameTutorials[gameId];
      if (tutorial) {
        const stepsHeading = document.createElement('h4');
        stepsHeading.textContent = 'HOW TO PLAY';
        UI.startTutorial.appendChild(stepsHeading);

        const list = document.createElement('ol');
        tutorial.steps.forEach((step) => {
          const li = document.createElement('li');
          li.textContent = step;
          list.appendChild(li);
        });
        UI.startTutorial.appendChild(list);

        const keysHeading = document.createElement('h4');
        keysHeading.textContent = 'KEYBOARD CONTROLS';
        UI.startTutorial.appendChild(keysHeading);

        const keysWrap = document.createElement('div');
        keysWrap.className = 'start-keys-list';
        tutorial.keys.forEach(([keyLabel, actionLabel]) => {
          const item = document.createElement('span');
          const badge = document.createElement('span');
          badge.className = 'start-key-badge';
          badge.textContent = keyLabel;
          item.appendChild(badge);
          item.appendChild(document.createTextNode(actionLabel));
          keysWrap.appendChild(item);
        });
        UI.startTutorial.appendChild(keysWrap);
      }
    }

    const scores = Array.isArray(PlatformState.scores[gameId]) ? PlatformState.scores[gameId] : [];
    const personalHigh = scores.length ? Math.max(...scores.map(s => Number(s.score) || 0)) : 0;
    UI.hudHighscore.textContent = personalHigh;
    UI.hudScore.textContent = '0';
    UI.hudLives.textContent = '❤️❤️❤️';

    UI.gameModal.classList.remove('hidden');
    UI.startScreen.classList.remove('hidden');
    UI.pauseScreen.classList.add('hidden');
    UI.gameOverScreen.classList.add('hidden');
    updateTouchControlsForGame(gameId);
    updatePauseButtonState();
    saveFocusBeforeModal();
    if (UI.btnStartGame && typeof UI.btnStartGame.focus === 'function') {
      UI.btnStartGame.focus();
    }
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
    const isWin = Boolean(currentGameInstance && currentGameInstance.isWin);
    if (UI.gameOverTitle) {
      UI.gameOverTitle.textContent = isWin ? 'YOU WIN! 🎉' : 'GAME OVER';
    }
    if (isWin) {
      AudioEngine.playCoin();
    } else {
      AudioEngine.playGameOver();
    }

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
    restoreFocusAfterModal();
  }

  function closeAuthModal() {
    UI.authModal.classList.add('hidden');
    clearAuthFeedback();
    restoreFocusAfterModal();
  }

  function closeInfoModal() {
    if (UI.infoModal) UI.infoModal.classList.add('hidden');
    restoreFocusAfterModal();
  }

  function openInfoModal(type) {
    if (!UI.infoModal || !UI.infoModalTitle || !UI.infoModalBody) return;
    UI.infoModalBody.innerHTML = '';

    const paragraphs = type === 'contact'
      ? [
          'Questions, feedback, or game suggestions? Reach out to the Playland team at hello@playland.local.',
          'Playland runs directly in your browser with local score storage and no external backend.'
        ]
      : [
          'Playland is a local browser-based arcade demo. High scores, favorite games, and demo profiles are stored strictly in your browser using localStorage.',
          'Demo Login/Sign Up does not store or transmit passwords. You can clear saved data anytime through your browser storage settings.'
        ];

    UI.infoModalTitle.textContent = type === 'contact' ? 'CONTACT US' : 'TERMS & PRIVACY';
    paragraphs.forEach((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      UI.infoModalBody.appendChild(p);
    });

    UI.infoModal.classList.remove('hidden');
    saveFocusBeforeModal();
    if (UI.btnCloseInfo && typeof UI.btnCloseInfo.focus === 'function') {
      UI.btnCloseInfo.focus();
    }
  }

  // --- Favorites & Filtering ---
  function saveFavorites() {
    try {
      localStorage.setItem('playland_favorites', JSON.stringify(PlatformState.favorites));
    } catch {}
  }

  function syncFavoriteButtons() {
    UI.gameCards.forEach((card) => {
      const gameId = card.getAttribute('data-game-id');
      const favBtn = card.querySelector('.fav-btn');
      if (!favBtn || !gameId) return;
      const isFav = PlatformState.favorites.includes(gameId);
      favBtn.classList.toggle('active', isFav);
      favBtn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
      const title = isFav ? 'Remove from Favorites' : 'Add to Favorites';
      favBtn.title = title;
      favBtn.setAttribute('aria-label', title);
    });
  }

  function toggleFavorite(gameId) {
    if (!gameId) return;
    const idx = PlatformState.favorites.indexOf(gameId);
    if (idx === -1) {
      PlatformState.favorites.push(gameId);
    } else {
      PlatformState.favorites.splice(idx, 1);
    }
    saveFavorites();
    syncFavoriteButtons();
    applyGameFilters();
  }

  function applyGameFilters() {
    const term = PlatformState.searchTerm.trim().toLowerCase();
    const category = PlatformState.activeCategory || 'all';
    let visibleCount = 0;

    UI.gameCards.forEach((card) => {
      const titleEl = card.querySelector('.game-title');
      const title = titleEl ? titleEl.textContent.toLowerCase() : '';
      const cardCategory = card.getAttribute('data-category');
      const gameId = card.getAttribute('data-game-id');

      const matchesSearch = !term || title.includes(term);
      const matchesCategory =
        category === 'all' ||
        (category === 'favorites'
          ? PlatformState.favorites.includes(gameId)
          : cardCategory === category);

      const show = matchesSearch && matchesCategory;
      card.style.display = show ? 'flex' : 'none';
      if (show) visibleCount++;
    });

    if (UI.gamesEmptyState) {
      if (visibleCount === 0) {
        UI.gamesEmptyState.classList.remove('hidden');
        if (UI.gamesEmptyText) {
          if (category === 'favorites' && PlatformState.favorites.length === 0) {
            UI.gamesEmptyText.textContent = 'You have no favorite games yet. Click the heart icon on any game card to save it!';
          } else if (term) {
            UI.gamesEmptyText.textContent = `No games matched "${PlatformState.searchTerm.trim()}" in this category.`;
          } else {
            UI.gamesEmptyText.textContent = 'No games found in this category.';
          }
        }
      } else {
        UI.gamesEmptyState.classList.add('hidden');
      }
    }
  }

  // --- Navigation Helpers ---
  function setActiveNavLink(targetId) {
    if (!UI.navLinks) return;
    UI.navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      link.classList.toggle('active', href === `#${targetId}`);
    });
  }

  function updateNavOnScroll() {
    const sectionIds = ['about', 'games', 'leaderboard', 'contact'];
    const scrollPos = window.scrollY + 160;
    let activeId = 'games';

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollPos) {
        activeId = id;
      }
    }
    setActiveNavLink(activeId);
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

  // --- Authentication System (Local Demo Session — No Passwords Stored) ---
  function clearAuthFeedback() {
    if (!UI.authFeedback) return;
    UI.authFeedback.textContent = '';
    UI.authFeedback.classList.add('hidden');
    UI.authFeedback.classList.remove('error', 'success');
  }

  function showAuthFeedback(message, type) {
    if (!UI.authFeedback) return;
    UI.authFeedback.textContent = message;
    UI.authFeedback.classList.remove('hidden', 'error', 'success');
    UI.authFeedback.classList.add(type);
  }

  function setAuthMode(mode) {
    PlatformState.authMode = mode === 'signup' ? 'signup' : 'login';
    const isSignup = PlatformState.authMode === 'signup';

    if (UI.authModalTitle) {
      UI.authModalTitle.textContent = isSignup ? 'CREATE PLAYLAND ACCOUNT' : 'LOGIN TO PLAYLAND';
    }
    if (UI.authModalSubtitle) {
      UI.authModalSubtitle.textContent = isSignup
        ? 'Create a local demo profile to save your name on leaderboards!'
        : 'Save your high scores and rank on local leaderboards!';
    }
    if (UI.authSubmitBtn) {
      UI.authSubmitBtn.textContent = isSignup ? 'Create Demo Account' : 'Login Now';
    }
    if (UI.authConfirmGroup) {
      UI.authConfirmGroup.classList.toggle('hidden', !isSignup);
    }
    if (UI.authConfirmPassword) {
      UI.authConfirmPassword.required = isSignup;
      if (!isSignup) UI.authConfirmPassword.value = '';
    }
    if (UI.authSwitchText) {
      UI.authSwitchText.textContent = isSignup ? 'Already have an account?' : "Don't have an account?";
    }
    if (UI.authSwitchLink) {
      UI.authSwitchLink.textContent = isSignup ? 'Login' : 'Sign Up';
    }
    clearAuthFeedback();
  }

  function openAuthModal(mode) {
    setAuthMode(mode);
    if (UI.authForm && typeof UI.authForm.reset === 'function') {
      UI.authForm.reset();
    }
    UI.authModal.classList.remove('hidden');
    saveFocusBeforeModal();
    if (UI.authEmail && typeof UI.authEmail.focus === 'function') {
      UI.authEmail.focus();
    }
  }

  function syncUserUI() {
    if (PlatformState.user) {
      UI.navUsername.textContent = PlatformState.user.username;
      if (UI.navZaps) {
        const zapsVal = Number.isFinite(Number(PlatformState.user.zaps)) ? Number(PlatformState.user.zaps) : 0;
        UI.navZaps.textContent = `⚡ ${zapsVal}`;
        UI.navZaps.title = 'View Leaderboard';
      }
      UI.authButtonsBar.classList.add('hidden');
      UI.userProfileBar.classList.remove('hidden');
    } else {
      UI.authButtonsBar.classList.remove('hidden');
      UI.userProfileBar.classList.add('hidden');
    }
  }

  function handleLogin(username) {
    const cleanName = String(username || '').trim() || 'ArcadeHero';
    PlatformState.user = {
      username: cleanName,
      zaps: 250,
      isDemo: true
    };
    try {
      localStorage.setItem('playland_demo_user', JSON.stringify(PlatformState.user));
    } catch {}
    syncUserUI();
  }

  function handleLogout() {
    PlatformState.user = null;
    try {
      localStorage.removeItem('playland_demo_user');
    } catch {}
    syncUserUI();
  }

  // --- Event Listeners Setup ---
  function initEventListeners() {
    UI.gameCards.forEach(card => {
      card.addEventListener('click', (e) => {
        const favBtn = e.target && typeof e.target.closest === 'function' ? e.target.closest('.fav-btn') : null;
        if (favBtn) {
          e.stopPropagation();
          const gameId = card.getAttribute('data-game-id');
          toggleFavorite(gameId);
          return;
        }
        const gameId = card.getAttribute('data-game-id');
        launchGame(gameId);
      });

      card.addEventListener('keydown', (e) => {
        if (e.target !== card) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const gameId = card.getAttribute('data-game-id');
          launchGame(gameId);
        }
      });
    });

    // On-screen touch controls (do not interfere with keyboard input)
    if (UI.touchButtons) {
      UI.touchButtons.forEach((btn) => {
        const code = btn.getAttribute('data-key');
        if (!code) return;

        const press = (e) => {
          e.preventDefault();
          btn.classList.add('pressed');
          triggerVirtualKeyDown(code);
        };
        const release = () => {
          btn.classList.remove('pressed');
          triggerVirtualKeyUp(code);
        };

        btn.addEventListener('pointerdown', press);
        btn.addEventListener('pointerup', release);
        btn.addEventListener('pointercancel', release);
        btn.addEventListener('pointerleave', release);
      });
    }

    // Swipe gestures on canvas for Snake, 2048, and Pac-Man
    if (UI.canvasWrapper) {
      let touchStartX = 0;
      let touchStartY = 0;
      let trackingSwipe = false;

      UI.canvasWrapper.addEventListener('touchstart', (e) => {
        if (!currentGameInstance || !currentGameInstance.isRunning || currentGameInstance.isPaused || currentGameInstance.isGameOver) {
          trackingSwipe = false;
          return;
        }
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
          trackingSwipe = true;
        }
      }, { passive: true });

      UI.canvasWrapper.addEventListener('touchmove', (e) => {
        if (trackingSwipe) {
          e.preventDefault();
        }
      }, { passive: false });

      UI.canvasWrapper.addEventListener('touchend', (e) => {
        if (!trackingSwipe || !e.changedTouches || e.changedTouches.length === 0) return;
        trackingSwipe = false;
        const gameId = PlatformState.activeGameId;
        if (!['snake', '2048', 'pacman'].includes(gameId)) return;

        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        const minSwipe = 24;
        if (Math.abs(dx) < minSwipe && Math.abs(dy) < minSwipe) return;

        let dirCode = null;
        if (Math.abs(dx) > Math.abs(dy)) {
          dirCode = dx > 0 ? 'ArrowRight' : 'ArrowLeft';
        } else {
          dirCode = dy > 0 ? 'ArrowDown' : 'ArrowUp';
        }
        triggerVirtualKeyDown(dirCode);
        triggerVirtualKeyUp(dirCode);
      }, { passive: true });
    }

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

    if (UI.infoModal) {
      UI.infoModal.addEventListener('click', (e) => {
        if (e.target === UI.infoModal) closeInfoModal();
      });
    }

    if (UI.btnCloseInfo) {
      UI.btnCloseInfo.addEventListener('click', closeInfoModal);
    }

    if (UI.linkContactModal) {
      UI.linkContactModal.addEventListener('click', (e) => {
        e.preventDefault();
        openInfoModal('contact');
      });
    }

    if (UI.linkTerms) {
      UI.linkTerms.addEventListener('click', (e) => {
        e.preventDefault();
        openInfoModal('terms');
      });
    }

    if (UI.navLinks) {
      UI.navLinks.forEach((link) => {
        link.addEventListener('click', () => {
          const href = link.getAttribute('href') || '';
          if (href.startsWith('#')) {
            setActiveNavLink(href.slice(1));
          }
        });
      });
    }

    if (UI.navZaps) {
      UI.navZaps.addEventListener('click', () => {
        const lbSection = document.getElementById('leaderboard');
        if (lbSection && typeof lbSection.scrollIntoView === 'function') {
          lbSection.scrollIntoView({ behavior: 'smooth' });
        }
        setActiveNavLink('leaderboard');
      });
    }

    window.addEventListener('scroll', updateNavOnScroll, { passive: true });

    document.addEventListener('fullscreenchange', updateFullscreenButtonState);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (UI.infoModal && !UI.infoModal.classList.contains('hidden')) {
          closeInfoModal();
        } else if (!UI.authModal.classList.contains('hidden')) {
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
      PlatformState.searchTerm = e.target.value || '';
      applyGameFilters();
    });

    UI.categoryPills.forEach(pill => {
      pill.addEventListener('click', () => {
        UI.categoryPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        PlatformState.activeCategory = pill.getAttribute('data-category') || 'all';
        applyGameFilters();
      });
    });

    UI.lbTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const gameId = tab.getAttribute('data-game');
        renderLeaderboard(gameId);
      });
    });

    UI.btnLogin.addEventListener('click', () => {
      openAuthModal('login');
    });

    UI.btnSignup.addEventListener('click', () => {
      openAuthModal('signup');
    });

    if (UI.authSwitchLink) {
      UI.authSwitchLink.addEventListener('click', (e) => {
        e.preventDefault();
        setAuthMode(PlatformState.authMode === 'login' ? 'signup' : 'login');
      });
    }

    UI.btnCloseAuth.addEventListener('click', closeAuthModal);

    UI.authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearAuthFeedback();

      const rawIdentifier = UI.authEmail ? UI.authEmail.value.trim() : '';
      const password = UI.authPassword ? UI.authPassword.value : '';
      const confirmPassword = UI.authConfirmPassword ? UI.authConfirmPassword.value : '';

      if (!rawIdentifier || rawIdentifier.length < 2) {
        showAuthFeedback('Please enter a valid username or email (at least 2 characters).', 'error');
        return;
      }

      if (!password || password.length < 4) {
        showAuthFeedback('Please enter a password (at least 4 characters).', 'error');
        return;
      }

      if (PlatformState.authMode === 'signup' && password !== confirmPassword) {
        showAuthFeedback('Passwords do not match. Please re-enter them.', 'error');
        return;
      }

      const displayName = rawIdentifier.split('@')[0].trim() || 'ArcadeGamer';
      handleLogin(displayName);
      showAuthFeedback(
        PlatformState.authMode === 'signup'
          ? `Demo account created for ${displayName}!`
          : `Welcome back, ${displayName}! (Local demo session)`,
        'success'
      );
      setTimeout(() => {
        if (!UI.authModal.classList.contains('hidden')) {
          closeAuthModal();
        }
      }, 600);
    });

    UI.btnLogout.addEventListener('click', handleLogout);
  }

  // --- App Initialization ---
  function init() {
    initEventListeners();
    syncFavoriteButtons();
    syncUserUI();
    applyGameFilters();
    renderLeaderboard('pacman');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
