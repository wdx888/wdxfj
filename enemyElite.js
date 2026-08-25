// 精英敌机
class EnemyElite extends Enemy {
  constructor(x, y) {
    const cfg = CONFIG.ENEMY_TYPES.elite;
    const skin = cfg.skins[Math.floor(Math.random() * cfg.skins.length)];
    super(x, y, cfg.size, cfg.size, cfg.hp, cfg.speed, cfg.score, skin);
    this.type = 'elite';
    this.pattern = 'hover';
    this.canShoot = true;
    this.fireInterval = 40;
    this.fireTimer = 20;
    this.shootAngle = 0;
  }

  _fire() {
    this.shootAngle += 0.3;
    const angles = [-0.3, 0, 0.3];
    for (const a of angles) {
      const angle = Math.PI / 2 + a + Math.sin(this.shootAngle) * 0.5;
      const speed = 3;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      this.game.enemyBullets.push(new Bullet(this.x, this.y + this.height / 2, vx, vy, 1, 'enemy'));
    }
    audio.enemyShoot();
  }

  onDeath() {
    super.onDeath();
    this.game.spawnPowerUp(this.x, this.y);
  }
}