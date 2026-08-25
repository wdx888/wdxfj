// 小型敌机 - 侦察机
class EnemySmall extends Enemy {
  constructor(x, y) {
    const cfg = CONFIG.ENEMY_TYPES.small;
    const skin = cfg.skins[Math.floor(Math.random() * cfg.skins.length)];
    super(x, y, cfg.size, cfg.size, cfg.hp, cfg.speed, cfg.score, skin);
    this.type = 'small';
    this.pattern = Math.random() > 0.5 ? 'straight' : 'sine';
    this.canShoot = false;
  }
}