// 侦察机 - 快速小型
class EnemyScout extends Enemy {
  constructor(x, y) {
    const cfg = CONFIG.ENEMY_TYPES.scout;
    const skin = cfg.skins[Math.floor(Math.random() * cfg.skins.length)];
    super(x, y, cfg.size, cfg.size, cfg.hp, cfg.speed, cfg.score, skin);
    this.type = 'scout';
    this.pattern = 'zigzag';
    this.canShoot = false;
  }
}