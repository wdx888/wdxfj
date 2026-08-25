// 玩家战机
class Player extends Entity {
  constructor(fighterType = 'default') {
    super(CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT - 120, 48, 56);
    this.fighterType = fighterType;
    this.fighterCfg = CONFIG.FIGHTER_TYPES[fighterType];

    this.speed = this.fighterCfg.speed;
    this.maxHp = this.fighterCfg.hp;
    this.hp = this.fighterCfg.hp;
    this.damageMultiplier = this.fighterCfg.damageMultiplier;
    this.weaponLevel = this.fighterCfg.initialWeapon;
    this.color = this.fighterCfg.color;

    this.bombCount = CONFIG.BOMB_INITIAL;
    this.shieldActive = false;
    this.shieldHp = 0;
    this.invincible = false;
    this.invincibleTimer = 0;
    this.fireTimer = 0;
    this.homingTimer = 0;
    this.orbitalBullets = [];
    this.engineFlame = 0;
    this.doubleScoreTimer = 0;
    this.speedBoostTimer = 0;
    this.magnetTimer = 0;
  }

  update() {
    const pos = this.game.input.getPosition();
    this.x = pos.x;
    this.y = pos.y;

    if (this.invincible) {
      this.invincibleTimer--;
      if (this.invincibleTimer <= 0) this.invincible = false;
    }
    if (this.doubleScoreTimer > 0) this.doubleScoreTimer--;
    if (this.speedBoostTimer > 0) this.speedBoostTimer--;
    if (this.magnetTimer > 0) this.magnetTimer--;
    this.engineFlame += 0.3;
    return this;
  }

  fire(bullets) {
    this.fireTimer--;
    this.homingTimer--;
    if (this.fireTimer > 0) return;
    if (this.game.state !== 'playing') return;

    const cfg = CONFIG.WEAPON_CONFIG[this.weaponLevel];
    if (!cfg) return;

    this.fireTimer = cfg.fireRate / 16.67;
    const damage = cfg.damage * this.damageMultiplier;
    const count = cfg.bullets;
    const spreadRad = (cfg.spread * Math.PI) / 180;
    const startAngle = -spreadRad / 2;

    for (let i = 0; i < count; i++) {
      let angle = -Math.PI / 2;
      if (count > 1) angle += startAngle + (spreadRad / (count - 1)) * i;
      const vx = Math.cos(angle) * CONFIG.BULLET_SPEED;
      const vy = Math.sin(angle) * CONFIG.BULLET_SPEED;
      bullets.push(new Bullet(this.x, this.y - 30, vx, vy, damage, 'player'));
    }

    if (cfg.homingCount > 0 && this.homingTimer <= 0) {
      this.homingTimer = cfg.homingInterval / 16.67;
      const enemies = this.game.enemies.filter(e => e.active && e.y > 0 && e.y < CONFIG.CANVAS_HEIGHT);
      const targets = enemies.sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y)).slice(0, cfg.homingCount);
      for (let i = 0; i < cfg.homingCount; i++) {
        const b = new Bullet(this.x, this.y - 30, 0, -4, damage * 1.5, 'player', 'homing');
        if (targets[i]) b.homingTarget = targets[i];
        bullets.push(b);
      }
    }

    if (this.weaponLevel >= 7) this._updateOrbitalBullets(bullets);
    audio.shoot();
  }

  _updateOrbitalBullets(bullets) {
    const existing = bullets.filter(b => b.type === 'orbital' && b.owner === 'player');
    const desired = 6;
    while (existing.length < desired) {
      const b = new Bullet(this.x, this.y, 0, 0, 1, 'player', 'orbital');
      b.orbitalCenter = this; b.orbitalRadius = 50;
      b.orbitalAngle = (existing.length / desired) * Math.PI * 2;
      b.orbitalSpeed = 0.04; b.life = 9999;
      existing.push(b); bullets.push(b);
    }
    for (const b of existing) b.orbitalCenter = this;
  }

  useBomb() {
    if (this.bombCount <= 0) return false;
    this.bombCount--; audio.bomb(); return true;
  }

  hit(damage) {
    if (this.invincible) return false;
    if (this.shieldActive) {
      this.shieldHp--;
      if (this.shieldHp <= 0) this.shieldActive = false;
      audio.hurt(); return false;
    }
    this.hp -= damage;
    this.invincible = true;
    this.invincibleTimer = CONFIG.PLAYER_INVINCIBLE_TIME / 16.67;
    audio.hurt();
    if (this.hp <= 0) { this.hp = 0; this.active = false; this.onDeath(); }
    return true;
  }

  onDeath() {
    this.game.particles.emit(this.x, this.y, 40, this.color, 5, 40, 3);
    this.game.particles.emit(this.x, this.y, 20, '#ffffff', 3, 30, 2);
    this.game.shake.shake(10, 30);
    audio.explosion();
  }

  addWeaponLevel() {
    if (this.weaponLevel < CONFIG.MAX_WEAPON_LEVEL) {
      this.weaponLevel++;
      audio.weaponUp();
      this.game.particles.emit(this.x, this.y, 20, this.color, 4, 25, 3);
    }
  }
  addBomb() { if (this.bombCount < CONFIG.BOMB_MAX) this.bombCount++; }
  addShield() { this.shieldActive = true; this.shieldHp = 3; }
  addHealth() { if (this.hp < this.maxHp) this.hp++; }
  activateDoubleScore() { this.doubleScoreTimer = 600; }
  activateSpeedBoost() { this.speedBoostTimer = 300; }
  activateMagnet() { this.magnetTimer = 480; }

  // ==================== 渲染 ====================

  render(ctx) {
    if (this.invincible && Math.floor(this.invincibleTimer / 4) % 2 === 0) {
      ctx.globalAlpha = 0.3;
    }
    ctx.save();
    ctx.translate(this.x, this.y);

    // 引擎火焰
    this._drawEngineFlame(ctx);

    // 根据类型绘制不同战机
    switch (this.fighterType) {
      case 'blast': this._drawBlastFighter(ctx); break;
      case 'speed': this._drawSpeedFighter(ctx); break;
      case 'defense': this._drawDefenseFighter(ctx); break;
      default: this._drawDefaultFighter(ctx); break;
    }

    // 护盾
    if (this.shieldActive) {
      ctx.strokeStyle = `rgba(0, 255, 136, ${0.5 + 0.3 * Math.sin(Date.now() * 0.005)})`;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // ==================== 引擎火焰 ====================

  _drawEngineFlame(ctx) {
    const flameLen = 10 + Math.sin(this.engineFlame) * 5;
    const grad = ctx.createLinearGradient(0, 22, 0, 22 + flameLen);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.15, this.color);
    grad.addColorStop(0.5, '#0088ff');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-10, 22);
    ctx.lineTo(10, 22);
    ctx.lineTo(5, 22 + flameLen);
    ctx.lineTo(-5, 22 + flameLen);
    ctx.closePath();
    ctx.fill();

    // 外侧小火
    const fl2 = 6 + Math.cos(this.engineFlame + 1) * 3;
    ctx.beginPath();
    ctx.moveTo(-14, 20); ctx.lineTo(-8, 20);
    ctx.lineTo(-10, 20 + fl2); ctx.lineTo(-12, 20 + fl2);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, 20); ctx.lineTo(14, 20);
    ctx.lineTo(12, 20 + fl2); ctx.lineTo(10, 20 + fl2);
    ctx.closePath(); ctx.fill();
  }

  // ==================== 默认战机（平衡型·蓝色） ====================

  _drawDefaultFighter(ctx) {
    const c1 = '#00aaff', c2 = '#0066cc', c3 = '#00ddff', c4 = '#003366';
    const g = this._metalGrad(ctx, c1, c2, c3, c4);

    // 机体阴影
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(2, -28); ctx.lineTo(16, 8); ctx.lineTo(12, 20);
    ctx.lineTo(-8, 20); ctx.lineTo(-12, 8);
    ctx.closePath(); ctx.fill();

    // 主体
    ctx.fillStyle = g.body;
    ctx.shadowColor = c1; ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, -30);           // 机头
    ctx.lineTo(14, 4);            // 右翼尖
    ctx.lineTo(18, 10);           // 右翼前缘
    ctx.lineTo(12, 20);           // 右翼根
    ctx.lineTo(8, 22);            // 右尾
    ctx.lineTo(6, 18);            // 尾内
    ctx.lineTo(0, 22);            // 尾中
    ctx.lineTo(-6, 18);           // 尾内
    ctx.lineTo(-8, 22);           // 左尾
    ctx.lineTo(-12, 20);          // 左翼根
    ctx.lineTo(-18, 10);          // 左翼前缘
    ctx.lineTo(-14, 4);           // 左翼尖
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 机翼面板线
    ctx.strokeStyle = c3;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(11, 5);
    ctx.moveTo(0, -20); ctx.lineTo(-11, 5);
    ctx.moveTo(0, -10); ctx.lineTo(16, 10);
    ctx.moveTo(0, -10); ctx.lineTo(-16, 10);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 中央龙骨
    ctx.fillStyle = g.accent;
    ctx.beginPath();
    ctx.moveTo(0, -28); ctx.lineTo(4, 5); ctx.lineTo(0, 18); ctx.lineTo(-4, 5);
    ctx.closePath(); ctx.fill();

    // 座舱（玻璃质感）
    const cockpitGrad = ctx.createLinearGradient(0, -22, 0, -2);
    cockpitGrad.addColorStop(0, '#ffffff');
    cockpitGrad.addColorStop(0.3, '#aaddff');
    cockpitGrad.addColorStop(0.7, '#0066aa');
    cockpitGrad.addColorStop(1, '#003366');
    ctx.fillStyle = cockpitGrad;
    ctx.beginPath();
    ctx.ellipse(0, -12, 6, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 座舱高光
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.ellipse(-2, -15, 2.5, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // 机炮口
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(-5, -26, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(5, -26, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.arc(-5, -26, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(5, -26, 1.5, 0, Math.PI * 2); ctx.fill();
  }

  // ==================== 爆破战机（攻击型·红色） ====================

  _drawBlastFighter(ctx) {
    const c1 = '#ff4444', c2 = '#aa0000', c3 = '#ff8866', c4 = '#440000';
    const g = this._metalGrad(ctx, c1, c2, c3, c4);

    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(3, -28); ctx.lineTo(18, 8); ctx.lineTo(14, 22);
    ctx.lineTo(-10, 22); ctx.lineTo(-14, 8);
    ctx.closePath(); ctx.fill();

    // 主体 - 宽体攻击机
    ctx.fillStyle = g.body;
    ctx.shadowColor = c1; ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(16, 0);       // 宽右翼
    ctx.lineTo(22, 8);
    ctx.lineTo(18, 16);
    ctx.lineTo(14, 22);
    ctx.lineTo(8, 24);
    ctx.lineTo(5, 18);
    ctx.lineTo(0, 22);
    ctx.lineTo(-5, 18);
    ctx.lineTo(-8, 24);
    ctx.lineTo(-14, 22);
    ctx.lineTo(-18, 16);
    ctx.lineTo(-22, 8);
    ctx.lineTo(-16, 0);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 装甲板线条
    ctx.strokeStyle = c3;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -22); ctx.lineTo(14, 2);
    ctx.moveTo(0, -22); ctx.lineTo(-14, 2);
    ctx.moveTo(0, -8); ctx.lineTo(19, 9);
    ctx.moveTo(0, -8); ctx.lineTo(-19, 9);
    ctx.moveTo(8, 14); ctx.lineTo(-8, 14);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 中央装甲
    ctx.fillStyle = g.accent;
    ctx.beginPath();
    ctx.moveTo(0, -30); ctx.lineTo(5, 3); ctx.lineTo(0, 18); ctx.lineTo(-5, 3);
    ctx.closePath(); ctx.fill();

    // 座舱（红色调）
    const cg = ctx.createLinearGradient(0, -24, 0, 0);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.3, '#ffccaa');
    cg.addColorStop(0.7, '#cc3300');
    cg.addColorStop(1, '#440000');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, -12, 7, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-2.5, -15, 3, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // 重型机炮 x4
    const guns = [-8, -3, 3, 8];
    for (const gx of guns) {
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(gx, -28, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c3;
      ctx.beginPath();
      ctx.arc(gx, -28, 1.8, 0, Math.PI * 2); ctx.fill();
    }

    // 导弹挂架
    ctx.fillStyle = '#444';
    ctx.fillRect(-20, 5, 5, 10);
    ctx.fillRect(15, 5, 5, 10);
    ctx.fillStyle = c1;
    ctx.fillRect(-21, 3, 7, 4);
    ctx.fillRect(14, 3, 7, 4);
  }

  // ==================== 闪电战机（速度型·金色） ====================

  _drawSpeedFighter(ctx) {
    const c1 = '#ffdd00', c2 = '#cc8800', c3 = '#ffee66', c4 = '#332200';
    const g = this._metalGrad(ctx, c1, c2, c3, c4);

    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.moveTo(2, -30); ctx.lineTo(12, 6); ctx.lineTo(8, 18);
    ctx.lineTo(-6, 18); ctx.lineTo(-10, 6);
    ctx.closePath(); ctx.fill();

    // 主体 - 流线型
    ctx.fillStyle = g.body;
    ctx.shadowColor = c1; ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, -34);           // 尖锐机头
    ctx.lineTo(8, -10);
    ctx.lineTo(14, 0);            // 后掠翼
    ctx.lineTo(10, 12);
    ctx.lineTo(7, 18);
    ctx.lineTo(4, 22);
    ctx.lineTo(0, 20);
    ctx.lineTo(-4, 22);
    ctx.lineTo(-7, 18);
    ctx.lineTo(-10, 12);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-8, -10);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 流线纹
    ctx.strokeStyle = c3;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -28); ctx.lineTo(8, -2);
    ctx.moveTo(0, -28); ctx.lineTo(-8, -2);
    ctx.moveTo(0, -14); ctx.lineTo(12, 4);
    ctx.moveTo(0, -14); ctx.lineTo(-12, 4);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 中央脊
    ctx.fillStyle = g.accent;
    ctx.beginPath();
    ctx.moveTo(0, -32); ctx.lineTo(3, 4); ctx.lineTo(0, 16); ctx.lineTo(-3, 4);
    ctx.closePath(); ctx.fill();

    // 座舱（金色调）
    const cg = ctx.createLinearGradient(0, -24, 0, -2);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.3, '#ffffcc');
    cg.addColorStop(0.7, '#cc9900');
    cg.addColorStop(1, '#332200');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, -13, 5, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.ellipse(-2, -16, 2, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // 小型机炮
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(-3, -30, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(3, -30, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.arc(-3, -30, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(3, -30, 1.2, 0, Math.PI * 2); ctx.fill();

    // 尾翼加速器
    ctx.fillStyle = c3;
    ctx.shadowColor = c3; ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(-4, 20); ctx.lineTo(-10, 26); ctx.lineTo(-6, 24); ctx.lineTo(-4, 22);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, 20); ctx.lineTo(10, 26); ctx.lineTo(6, 24); ctx.lineTo(4, 22);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
  }

  // ==================== 守护战机（防御型·绿色） ====================

  _drawDefenseFighter(ctx) {
    const c1 = '#00ff88', c2 = '#008844', c3 = '#66ffaa', c4 = '#003311';
    const g = this._metalGrad(ctx, c1, c2, c3, c4);

    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(2, -26); ctx.lineTo(20, 10); ctx.lineTo(16, 24);
    ctx.lineTo(-12, 24); ctx.lineTo(-16, 10);
    ctx.closePath(); ctx.fill();

    // 主体 - 重型装甲
    ctx.fillStyle = g.body;
    ctx.shadowColor = c1; ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(16, 6);       // 宽翼
    ctx.lineTo(22, 12);
    ctx.lineTo(18, 20);
    ctx.lineTo(14, 24);
    ctx.lineTo(8, 26);
    ctx.lineTo(5, 20);
    ctx.lineTo(0, 24);
    ctx.lineTo(-5, 20);
    ctx.lineTo(-8, 26);
    ctx.lineTo(-14, 24);
    ctx.lineTo(-18, 20);
    ctx.lineTo(-22, 12);
    ctx.lineTo(-16, 6);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 装甲板线
    ctx.strokeStyle = c3;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(14, 4);
    ctx.moveTo(0, -20); ctx.lineTo(-14, 4);
    ctx.moveTo(0, -6); ctx.lineTo(20, 12);
    ctx.moveTo(0, -6); ctx.lineTo(-20, 12);
    ctx.moveTo(10, 18); ctx.lineTo(-10, 18);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 中央重甲
    ctx.fillStyle = g.accent;
    ctx.beginPath();
    ctx.moveTo(0, -26); ctx.lineTo(6, 4); ctx.lineTo(0, 20); ctx.lineTo(-6, 4);
    ctx.closePath(); ctx.fill();

    // 附加装甲层
    ctx.fillStyle = c2;
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(0, -22); ctx.lineTo(8, 2); ctx.lineTo(0, 16); ctx.lineTo(-8, 2);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;

    // 座舱（绿色调，厚重）
    const cg = ctx.createLinearGradient(0, -22, 0, 2);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.3, '#ccffee');
    cg.addColorStop(0.7, '#008844');
    cg.addColorStop(1, '#003311');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, -10, 7, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3; ctx.lineWidth = 2; ctx.stroke();

    // 装甲座舱框
    ctx.strokeStyle = c4;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, -10, 9, 13, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-2.5, -13, 3, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // 防御炮塔
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(-6, -24, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(6, -24, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.arc(-6, -24, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(6, -24, 1.8, 0, Math.PI * 2); ctx.fill();

    // 侧翼护盾发生器
    ctx.fillStyle = c3;
    ctx.shadowColor = c3; ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(-20, 10, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(20, 10, 5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-20, 10, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(20, 10, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  // ==================== 金属渐变工具 ====================
  _metalGrad(ctx, c1, c2, c3, c4) {
    const body = ctx.createLinearGradient(0, -30, 0, 24);
    body.addColorStop(0, c1);
    body.addColorStop(0.25, c3);
    body.addColorStop(0.5, c1);
    body.addColorStop(0.75, c2);
    body.addColorStop(1, c4);

    const accent = ctx.createLinearGradient(0, -28, 0, 18);
    accent.addColorStop(0, c3);
    accent.addColorStop(0.5, c1);
    accent.addColorStop(1, c2);

    return { body, accent };
  }
}