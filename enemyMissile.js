// 导弹型 - 追踪自爆
class EnemyMissile extends Enemy {
  constructor(x, y) {
    const cfg = CONFIG.ENEMY_TYPES.missile;
    const skin = cfg.skins[Math.floor(Math.random() * cfg.skins.length)];
    super(x, y, cfg.size, cfg.size, cfg.hp, cfg.speed, cfg.score, skin);
    this.type = 'missile';
    this.pattern = 'straight';
    this.canShoot = false;
    this.tracking = false;
  }

  update() {
    super.update();
    // 追踪玩家
    if (this.game && this.game.player && this.game.player.active) {
      const dx = this.game.player.x - this.x;
      const dy = this.game.player.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 300) {
        this.tracking = true;
      }
      if (this.tracking && dist > 0) {
        this.x += (dx / dist) * 3;
        this.y += (dy / dist) * 3;
      }
    }
    if (this.y > CONFIG.CANVAS_HEIGHT + 50) this.active = false;
  }

  onDeath() {
    super.onDeath();
    // 爆炸伤害周围
    this.game.particles.emit(this.x, this.y, 15, this.color, 4, 25, 3);
    this.game.shake.shake(3, 10);
    // 伤害周围敌机
    for (const e of this.game.enemies) {
      if (e === this || !e.active) continue;
      if (Math.hypot(e.x - this.x, e.y - this.y) < 60) {
        e.hit(2);
      }
    }
  }
}