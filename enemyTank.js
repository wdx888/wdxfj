// 坦克型 - 重型装甲
class EnemyTank extends Enemy {
  constructor(x, y) {
    const cfg = CONFIG.ENEMY_TYPES.tank;
    const skin = cfg.skins[Math.floor(Math.random() * cfg.skins.length)];
    super(x, y, cfg.size, cfg.size, cfg.hp, cfg.speed, cfg.score, skin);
    this.type = 'tank';
    this.pattern = 'straight';
    this.canShoot = true;
    this.fireInterval = 60 + Math.random() * 30;
    this.fireTimer = 20 + Math.random() * 20;
  }
}