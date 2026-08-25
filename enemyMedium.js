// 中型敌机 - 战斗机
class EnemyMedium extends Enemy {
  constructor(x, y) {
    const cfg = CONFIG.ENEMY_TYPES.medium;
    const skin = cfg.skins[Math.floor(Math.random() * cfg.skins.length)];
    super(x, y, cfg.size, cfg.size, cfg.hp, cfg.speed, cfg.score, skin);
    this.type = 'medium';
    this.pattern = 'zigzag';
    this.canShoot = true;
    this.fireInterval = 80 + Math.random() * 40;
    this.fireTimer = 30 + Math.random() * 30;
  }
}