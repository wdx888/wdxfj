// 敌机生成器
class Spawner {
  constructor(game) {
    this.game = game;
    this.timer = 0;
    this.interval = CONFIG.SPAWN_INTERVAL;
  }

  update() {
    this.timer--;
    if (this.timer > 0) return;

    const wave = this.game.wave;
    const difficultyScale = 1 + wave * CONFIG.DIFFICULTY_SCALING.spawnRateDecrease;
    this.interval = Math.max(CONFIG.SPAWN_INTERVAL_MIN, CONFIG.SPAWN_INTERVAL / difficultyScale);
    this.timer = this.interval / 16.67;

    // 场上敌机数量限制
    if (this.game.enemies.length >= CONFIG.ENEMY_MAX_ON_SCREEN) return;

    this._spawnEnemy();
  }

  _spawnEnemy() {
    const wave = this.game.wave;
    const x = 30 + Math.random() * (CONFIG.CANVAS_WIDTH - 60);
    const y = -30;

    let enemy;
    const roll = Math.random();

    if (roll < 0.08 && wave >= 7) {
      enemy = new EnemyTank(x, y);
    } else if (roll < 0.18 && wave >= 5) {
      enemy = new EnemyElite(x, y);
    } else if (roll < 0.30 && wave >= 4) {
      enemy = new EnemyScout(x, y);
    } else if (roll < 0.42 && wave >= 3) {
      enemy = new EnemyMissile(x, y);
    } else if (roll < 0.62 && wave >= 2) {
      enemy = new EnemyMedium(x, y);
    } else if (roll < 0.88) {
      enemy = new EnemySmall(x, y);
    } else {
      const cfg = CONFIG.ENEMY_TYPES.meteor;
      const skin = cfg.skins[Math.floor(Math.random() * cfg.skins.length)];
      enemy = new Enemy(x, y, cfg.size, cfg.size, cfg.hp, cfg.speed, cfg.score, skin);
      enemy.type = 'meteor';
      enemy.pattern = 'straight';
      enemy.canShoot = false;
    }

    // 难度加成
    const hpScale = 1 + wave * CONFIG.DIFFICULTY_SCALING.enemyHPMultiplier;
    const speedScale = 1 + wave * CONFIG.DIFFICULTY_SCALING.enemySpeedMultiplier;
    enemy.hp = Math.ceil(enemy.hp * hpScale);
    enemy.maxHp = enemy.hp;
    enemy.speed *= speedScale;
    enemy.game = this.game;

    this.game.enemies.push(enemy);
  }

  reset() {
    this.timer = 0;
    this.interval = CONFIG.SPAWN_INTERVAL;
  }
}