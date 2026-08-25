// 波次管理
class WaveManager {
  constructor(game) {
    this.game = game;
    this.wave = 0;
    this.enemiesInWave = 0;
    this.enemiesSpawned = 0;
    this.waveActive = false;
    this.waveCooldown = 0;
    this.bossActive = false;
    this.totalWaves = 30;
    this.waveSize = 10; // 初始每波 10 个敌人
  }

  startNextWave() {
    this.wave++;
    this.waveSize = 8 + Math.floor(this.wave * 1.5);
    this.enemiesSpawned = 0;
    this.enemiesInWave = this.waveSize;
    this.waveActive = true;
    this.waveCooldown = 0;
    this.game.spawner.reset();

    // 检查是否为 Boss 波
    if (this.wave % CONFIG.BOSS_WAVE_INTERVAL === 0) {
      this.bossActive = true;
      this._spawnBoss();
    }
  }

  _spawnBoss() {
    const bossIndex = Math.floor(this.wave / CONFIG.BOSS_WAVE_INTERVAL) - 1;
    if (bossIndex >= CONFIG.BOSSES.length) return;

    const boss = new Boss(CONFIG.CANVAS_WIDTH / 2, -60, bossIndex);
    boss.game = this.game;
    this.game.enemies.push(boss);
    this.game.bossActive = true;
    this.game.bossWarning = true;
    this.game.bossWarningTimer = 90; // 1.5秒警告
    this.game.bossName = CONFIG.BOSSES[bossIndex].name;
  }

  update() {
    if (!this.waveActive) return;

    // 检查 Boss 是否被击败
    if (this.bossActive && this.game.bossDefeated) {
      this.bossActive = false;
      this.game.bossActive = false;
      this.game.bossDefeated = false;
      this.waveActive = false;
      this.waveCooldown = 180; // 3秒冷却
      return;
    }

    // 非 Boss 波：检查敌人是否全部生成并消灭
    if (!this.bossActive && this.enemiesSpawned >= this.enemiesInWave) {
      const aliveEnemies = this.game.enemies.filter(e => e.active && !(e instanceof Boss));
      if (aliveEnemies.length === 0) {
        this.waveActive = false;
        this.waveCooldown = 180; // 3秒冷却
      }
    }
  }

  onEnemySpawned() {
    this.enemiesSpawned++;
  }

  updateCooldown() {
    if (this.waveActive) return;

    this.waveCooldown--;
    if (this.waveCooldown <= 0) {
      if (this.wave >= this.totalWaves) {
        // 通关！
        this.game.victory = true;
        this.game.state = 'gameOver';
        return;
      }
      this.startNextWave();
    }
  }

  getWaveInfo() {
    return {
      wave: this.wave,
      totalWaves: this.totalWaves,
      cooldown: Math.ceil(this.waveCooldown / 60),
      nextWave: this.wave + 1,
    };
  }

  reset() {
    this.wave = 0;
    this.enemiesInWave = 0;
    this.enemiesSpawned = 0;
    this.waveActive = false;
    this.waveCooldown = 0;
    this.bossActive = false;
  }
}