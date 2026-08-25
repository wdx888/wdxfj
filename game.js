// 游戏主循环与状态管理
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.ctx = this.renderer.getContext();

    // 状态
    this.state = 'menu'; // 'menu', 'playing', 'paused', 'gameOver'

    // 子系统
    this.input = new InputManager(canvas);
    this.particles = new ParticleSystem();
    this.shake = new ScreenShake();
    this.background = new Background();
    this.scoreManager = new ScoreManager();
    this.spawner = new Spawner(this);
    this.waveManager = new WaveManager(this);
    this.selectedFighter = 'default'; // 默认战机

    // UI
    this.menuUI = new MenuUI(this);
    this.hud = new HUD(this);
    this.pauseUI = new PauseUI();
    this.gameOverUI = new GameOverUI(this);

    // 游戏数据
    this.player = null;
    this.bullets = [];
    this.enemyBullets = [];
    this.enemies = [];
    this.powerUps = [];

    // 统计
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.kills = 0;
    this.wave = 0;

    // Boss 状态
    this.bossActive = false;
    this.bossDefeated = false;
    this.bossWarning = false;
    this.bossWarningTimer = 0;
    this.bossName = '';

    // 通关
    this.victory = false;

    // 炸弹效果
    this.bombEffect = false;
    this.bombEffectTimer = 0;

    // 点击处理
    this.canvas.addEventListener('click', (e) => this._handleClick(e));
    this.canvas.addEventListener('touchend', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = CONFIG.CANVAS_WIDTH / rect.width;
      const scaleY = CONFIG.CANVAS_HEIGHT / rect.height;
      const x = (e.changedTouches[0].clientX - rect.left) * scaleX;
      const y = (e.changedTouches[0].clientY - rect.top) * scaleY;
      this._handleClickAt(x, y);
    });

    // 主循环
    this.lastTime = 0;
    this.running = false;
  }

  start() {
    this.running = true;
    this.lastTime = performance.now();
    this._loop(this.lastTime);
  }

  _loop(timestamp) {
    if (!this.running) return;

    const dt = timestamp - this.lastTime;
    this.lastTime = timestamp;

    this._update();
    this._render();

    requestAnimationFrame((t) => this._loop(t));
  }

  _handleClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = CONFIG.CANVAS_WIDTH / rect.width;
    const scaleY = CONFIG.CANVAS_HEIGHT / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    this._handleClickAt(x, y);
  }

  _handleClickAt(x, y) {
    audio.resume();
    switch (this.state) {
      case 'menu':
        this.menuUI.handleClick(x, y);
        break;
      case 'paused':
        const action = this.pauseUI.handleClick(x, y);
        if (action === 'resume') {
          this.state = 'playing';
        }
        break;
      case 'gameOver':
        const ga = this.gameOverUI.handleClick(x, y);
        if (ga === 'restart') {
          this.startGame();
        } else if (ga === 'menu') {
          this.state = 'menu';
          this._resetGame();
          this.background.reset();
        }
        break;
    }
  }

  startGame(fighterType) {
    if (fighterType) this.selectedFighter = fighterType;
    this._resetGame();
    this.state = 'playing';
    this.player = new Player(this.selectedFighter);
    this.player.game = this;
    this.waveManager.startNextWave();
    audio.startMusic();
    this.scoreManager.addGame();
  }

  _resetGame() {
    this.player = null;
    this.bullets = [];
    this.enemyBullets = [];
    this.enemies = [];
    this.powerUps = [];
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.kills = 0;
    this.wave = 0;
    this.bossActive = false;
    this.bossDefeated = false;
    this.bossWarning = false;
    this.bossWarningTimer = 0;
    this.bossName = '';
    this.victory = false;
    this.bombEffect = false;
    this.bombEffectTimer = 0;
    this.particles.clear();
    this.shake.reset();
    this.background.reset();
    this.spawner.reset();
    this.waveManager.reset();
    this.input.reset();
  }

  _update() {
    if (this.state !== 'playing') return;

    this.wave = this.waveManager.wave;

    // 输入
    const speed = this.player
      ? this.player.speed * (this.player.speedBoostTimer > 0 ? 1.8 : 1)
      : CONFIG.PLAYER_SPEED;
    const inputResult = this.input.update(speed);
    if (inputResult.pause) {
      this.state = 'paused';
      return;
    }

    // 炸弹
    if (inputResult.bomb) {
      this._useBomb();
    }

    // 更新背景
    this.background.update(this.bossActive);

    // 更新玩家
    if (this.player && this.player.active) {
      this.player.update();
      this.player.fire(this.bullets);
    }

    // 更新子弹
    for (const bullet of this.bullets) bullet.update();
    for (const bullet of this.enemyBullets) bullet.update();

    // 更新敌机
    for (const enemy of this.enemies) {
      if (enemy._freezeTimer > 0) {
        enemy._freezeTimer--;
        if (enemy._freezeTimer <= 0 && enemy._savedSpeed !== undefined) {
          enemy.speed = enemy._savedSpeed;
          delete enemy._savedSpeed;
          delete enemy._freezeTimer;
        }
      }
      enemy.update();
    }

    // 更新道具
    for (const pu of this.powerUps) pu.update();

    // 磁铁效果：吸引金币
    if (this.player && this.player.magnetTimer > 0) {
      for (const pu of this.powerUps) {
        if (pu.type === 'coin' && pu.active) {
          const dx = this.player.x - pu.x;
          const dy = this.player.y - pu.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 200 && dist > 0) {
            pu.x += (dx / dist) * 4;
            pu.y += (dy / dist) * 4;
          }
        }
      }
    }

    // 敌机生成
    if (this.waveManager.waveActive && !this.bossActive) {
      this.spawner.update();
    }

    // 波次管理
    this.waveManager.update();
    this.waveManager.updateCooldown();

    // Boss 警告计时
    if (this.bossWarning) {
      this.bossWarningTimer--;
      if (this.bossWarningTimer <= 0) {
        this.bossWarning = false;
      }
    }

    // 炸弹效果计时
    if (this.bombEffect) {
      this.bombEffectTimer--;
      if (this.bombEffectTimer <= 0) {
        this.bombEffect = false;
      }
    }

    // 碰撞检测
    if (this.player && this.player.active) {
      CollisionSystem.checkBulletEnemy(this.bullets, this.enemies);
      CollisionSystem.checkBulletPlayer(this.enemyBullets, this.player);
      CollisionSystem.checkPlayerEnemy(this.player, this.enemies);
      CollisionSystem.checkPlayerPowerUp(this.player, this.powerUps);
    }

    // 清理不活跃实体
    this._cleanup(this.bullets);
    this._cleanup(this.enemyBullets);
    this._cleanup(this.enemies);
    this._cleanup(this.powerUps);

    // 连击计时
    if (this.comboTimer > 0) {
      this.comboTimer--;
      if (this.comboTimer <= 0) {
        this.combo = 0;
      }
    }
    if (this.combo > this.maxCombo) {
      this.maxCombo = this.combo;
    }

    // 更新粒子
    this.particles.update();

    // 更新震动
    this.shake.update();

    // 检查玩家死亡
    if (this.player && !this.player.active) {
      this._gameOver();
    }
  }

  _useBomb() {
    if (!this.player || !this.player.active) return;
    if (!this.player.useBomb()) return;

    this.bombEffect = true;
    this.bombEffectTimer = 20;

    // 清除所有敌人子弹
    this.enemyBullets.forEach(b => b.active = false);

    // 清除所有小型敌机并对 Boss 造成伤害
    for (const enemy of this.enemies) {
      if (enemy instanceof Boss) {
        enemy.hit(15);
      } else {
        enemy.hp = 0;
        enemy.active = false;
        enemy.onDeath();
      }
    }

    this.particles.emit(CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2, 60, '#ffffff', 10, 30, 4);
    this.shake.shake(8, 15);
  }

  _cleanup(arr) {
    for (let i = arr.length - 1; i >= 0; i--) {
      if (!arr[i].active) {
        arr.splice(i, 1);
      }
    }
  }

  spawnPowerUp(x, y) {
    const types = Object.keys(CONFIG.POWERUP_TYPES);
    const weights = CONFIG.POWERUP_DROP_WEIGHTS;
    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
    let roll = Math.random() * totalWeight;
    let type = types[0];
    for (const t of types) {
      roll -= weights[t];
      if (roll <= 0) {
        type = t;
        break;
      }
    }
    const pu = new PowerUp(x, y, type);
    pu.game = this;
    this.powerUps.push(pu);
  }

  freezeEnemies() {
    for (const e of this.enemies) {
      if (!e.active) continue;
      e._savedSpeed = e.speed;
      e.speed = 0;
      e._freezeTimer = 180;
    }
    this.particles.emit(this.player.x, this.player.y, 30, '#88ccff', 4, 30, 3);
    this.shake.shake(3, 10);
    audio.bomb();
  }

  nukeAll() {
    this.particles.emit(this.player.x, this.player.y, 20, '#ff2222', 5, 40, 4);
    this.shake.shake(8, 20);
    audio.bomb();

    for (const e of this.enemies) {
      if (!e.active) continue;
      if (e instanceof Boss) {
        e.hp = Math.max(0, e.hp - 30);
      } else {
        e.hp = 0;
        e.active = false;
        e.onDeath();
      }
    }
    for (const b of this.enemyBullets) b.active = false;
  }

  _gameOver() {
    this.state = 'gameOver';
    this.scoreManager.saveScore(this.score);
    this.scoreManager.addKills(this.kills);
    audio.stopMusic();
    audio.gameOver();
  }

  _render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    // 背景
    this.background.render(ctx);

    // 震动变换
    const shaking = this.shake.apply(ctx);

    if (this.state === 'menu') {
      this.menuUI.render(ctx);
    } else {
      // 渲染道具
      for (const pu of this.powerUps) pu.render(ctx);

      // 渲染敌机
      for (const enemy of this.enemies) enemy.render(ctx);

      // 渲染敌人子弹
      for (const bullet of this.enemyBullets) bullet.render(ctx);

      // 渲染玩家子弹
      for (const bullet of this.bullets) bullet.render(ctx);

      // 渲染玩家
      if (this.player && this.player.active) {
        this.player.render(ctx);
      }

      // 渲染粒子
      this.particles.render(ctx);

      // 炸弹闪光效果
      if (this.bombEffect) {
        ctx.fillStyle = `rgba(255, 255, 255, ${this.bombEffectTimer / 20 * 0.4})`;
        ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
      }
    }

    if (shaking) {
      this.shake.restore(ctx);
    }

    // UI 层（不受震动影响）
    if (this.state === 'playing') {
      this.hud.render(ctx);
    } else if (this.state === 'paused') {
      this.hud.render(ctx);
      this.pauseUI.render(ctx);
    } else if (this.state === 'gameOver') {
      this.gameOverUI.render(ctx);
    }
  }
}