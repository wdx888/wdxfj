// 道具掉落
class PowerUp extends Entity {
  constructor(x, y, type) {
    super(x, y, 20, 20);
    this.type = type;
    this.cfg = CONFIG.POWERUP_TYPES[type];
    this.vy = CONFIG.POWERUP_FALL_SPEED;
    this.rotation = 0;
    this.glowTimer = 0;
  }

  update() {
    this.y += this.vy;
    this.rotation += 0.03;
    this.glowTimer += 0.05;

    if (this.y > CONFIG.CANVAS_HEIGHT + 30) {
      this.active = false;
    }
  }

  apply(player) {
    switch (this.type) {
      case 'weapon':
        player.addWeaponLevel();
        break;
      case 'bomb':
        player.addBomb();
        break;
      case 'shield':
        player.addShield();
        break;
      case 'health':
        player.addHealth();
        break;
      case 'doubleScore':
        player.activateDoubleScore();
        break;
      case 'coin':
        player.game.score += 100;
        break;
      case 'speed':
        player.activateSpeedBoost();
        break;
      case 'magnet':
        player.activateMagnet();
        break;
      case 'freeze':
        player.game.freezeEnemies();
        break;
      case 'nuke':
        player.game.nukeAll();
        break;
    }
    player.game.particles.emit(this.x, this.y, 8, this.cfg.color, 2, 15, 2);
    audio.powerUp();
  }

  render(ctx) {
    const glow = 0.5 + 0.3 * Math.sin(this.glowTimer);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    // 光晕
    ctx.fillStyle = this.cfg.color;
    ctx.globalAlpha = glow * 0.3;
    ctx.shadowColor = this.cfg.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    // 主体
    ctx.fillStyle = this.cfg.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();

    if (this.type === 'weapon' || this.type === 'shield') {
      // 菱形
      ctx.moveTo(0, -10); ctx.lineTo(10, 0); ctx.lineTo(0, 10); ctx.lineTo(-10, 0);
    } else if (this.type === 'bomb' || this.type === 'coin' || this.type === 'nuke') {
      // 圆形
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
    } else if (this.type === 'speed' || this.type === 'freeze') {
      // 星形
      for (let i = 0; i < 5; i++) {
        const a = (Math.PI * 2 / 5) * i - Math.PI / 2;
        const r = i === 0 ? 10 : 5;
        if (i === 0) ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
        else ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
        const ma = a + Math.PI / 5;
        ctx.lineTo(Math.cos(ma) * 4, Math.sin(ma) * 4);
      }
    } else if (this.type === 'magnet') {
      // 六边形
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 / 6) * i;
        const px = Math.cos(a) * 10, py = Math.sin(a) * 10;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
    } else {
      // 方形
      ctx.rect(-8, -8, 16, 16);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 标签
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.cfg.label, 0, 0);

    ctx.restore();
  }
}