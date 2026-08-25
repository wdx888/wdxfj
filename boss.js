// Boss 敌机
class Boss extends Enemy {
  constructor(x, y, bossIndex) {
    const cfg = CONFIG.BOSSES[bossIndex];
    super(x, y, cfg.size * 2, cfg.size * 2, cfg.hpPerPhase[0], 1, 5000, cfg.color);
    this.bossIndex = bossIndex;
    this.cfg = cfg;
    this.phase = 0;
    this.phaseHPs = cfg.hpPerPhase;
    this.maxPhaseHp = cfg.hpPerPhase[0];
    this.hp = cfg.hpPerPhase[0];
    this.maxHp = cfg.hpPerPhase.reduce((a, b) => a + b, 0);
    this.totalHp = this.maxHp;
    this.phaseTransitioning = false;
    this.phaseTransitionTimer = 0;
    this.entering = true;
    this.enterTimer = 60;
    this.patternTimer = 0;
    this.patternIndex = 0;
    this.rotationOffset = 0;
    this.laserAngle = 0;
    this.canShoot = true;
  }

  update() {
    // 入场动画
    if (this.entering) {
      this.enterTimer--;
      this.y += (80 - this.y) * 0.05;
      if (this.enterTimer <= 0) {
        this.entering = false;
      }
      return;
    }

    // 阶段切换
    if (this.phaseTransitioning) {
      this.phaseTransitionTimer--;
      if (this.phaseTransitionTimer <= 0) {
        this.phaseTransitioning = false;
      }
      return;
    }

    this.patternTimer++;

    // 轻微左右移动
    this.x += Math.sin(this.patternTimer * 0.02) * 1.5;

    // 执行弹幕模式
    this._executePatterns();
  }

  hit(damage) {
    if (this.entering || this.phaseTransitioning) return;

    this.hp -= damage;
    this.totalHp -= damage;

    this.game.shake.shake(3, 8);
    this.game.particles.emit(this.x + (Math.random() - 0.5) * 40, this.y + (Math.random() - 0.5) * 40, 3, this.color, 2, 15, 2);

    if (this.hp <= 0) {
      this.hp = 0;
      this.phase++;
      if (this.phase >= this.phaseHPs.length) {
        // Boss 死亡
        this.active = false;
        this.onDeath();
      } else {
        // 切换阶段
        this._switchPhase();
      }
    }
  }

  _switchPhase() {
    this.phaseTransitioning = true;
    this.phaseTransitionTimer = CONFIG.BOSS_PHASE_TRANSITION / 16.67;
    this.hp = this.phaseHPs[this.phase];
    this.maxPhaseHp = this.phaseHPs[this.phase];

    // 演出效果
    this.game.particles.emit(this.x, this.y, 50, '#ffffff', 6, 30, 3);
    this.game.particles.emit(this.x, this.y, 30, this.color, 5, 25, 2);
    this.game.shake.shake(8, 20);
    audio.bossWarning();
  }

  _executePatterns() {
    const patterns = this.cfg.patterns;
    const availablePatterns = this.phase + 1 <= patterns.length
      ? patterns.slice(0, this.phase + 1)
      : patterns;

    // 每 60 帧切换一次攻击模式
    if (this.patternTimer % 60 === 0) {
      this.patternIndex = (this.patternIndex + 1) % availablePatterns.length;
    }

    const pattern = availablePatterns[this.patternIndex];
    const interval = Math.max(10, 30 - this.phase * 5);

    if (this.patternTimer % interval === 0) {
      switch (pattern) {
        case 'circle':
          this._circlePattern();
          break;
        case 'spread':
          this._spreadPattern();
          break;
        case 'spiral':
          this._spiralPattern();
          break;
        case 'homing':
          this._homingPattern();
          break;
        case 'laser':
          this._laserPattern();
          break;
        case 'wall':
          this._wallPattern();
          break;
        case 'summon':
          this._summonPattern();
          break;
      }
    }
  }

  _circlePattern() {
    const count = 12 + this.phase * 4;
    const speed = 2 + this.phase * 0.5;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + this.rotationOffset;
      this.game.enemyBullets.push(new Bullet(this.x, this.y, Math.cos(angle) * speed, Math.sin(angle) * speed, 1, 'enemy'));
    }
    this.rotationOffset += 0.1;
  }

  _spreadPattern() {
    if (!this.game.player || !this.game.player.active) return;
    const dx = this.game.player.x - this.x;
    const dy = this.game.player.y - this.y;
    const baseAngle = Math.atan2(dy, dx);
    const count = 5 + this.phase * 3;
    const spread = 0.8 + this.phase * 0.2;
    const speed = 3 + this.phase * 0.5;
    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (i - (count - 1) / 2) * (spread / count);
      this.game.enemyBullets.push(new Bullet(this.x, this.y, Math.cos(angle) * speed, Math.sin(angle) * speed, 1, 'enemy'));
    }
  }

  _spiralPattern() {
    const count = 6 + this.phase * 2;
    const speed = 2.5 + this.phase * 0.3;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + this.rotationOffset;
      this.game.enemyBullets.push(new Bullet(this.x, this.y, Math.cos(angle) * speed, Math.sin(angle) * speed, 1, 'enemy'));
    }
    this.rotationOffset += 0.15;
  }

  _homingPattern() {
    if (!this.game.player || !this.game.player.active) return;
    const count = 2 + this.phase;
    const speed = 2;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const bullet = new Bullet(this.x, this.y, Math.cos(angle) * speed, Math.sin(angle) * speed, 1, 'enemy', 'homing');
      bullet.homingTarget = this.game.player;
      bullet.homingSpeed = 2;
      this.game.enemyBullets.push(bullet);
    }
  }

  _laserPattern() {
    this.laserAngle += 0.03;
    const laserX = this.x + Math.sin(this.laserAngle) * 150;
    // 激光束：从 Boss 向下发射粗激光
    const bullet = new Bullet(this.x, this.y, 0, 5, 1, 'enemy', 'laser');
    bullet.life = 60;
    this.game.enemyBullets.push(bullet);
  }

  _wallPattern() {
    const columns = 8;
    const rows = 3;
    const speed = 2.5;
    for (let col = 0; col < columns; col++) {
      for (let row = 0; row < rows; row++) {
        const x = 50 + col * (CONFIG.CANVAS_WIDTH - 100) / (columns - 1);
        const delay = row * 20;
        setTimeout(() => {
          this.game.enemyBullets.push(new Bullet(x, this.y + 30, 0, speed, 1, 'enemy'));
        }, delay);
      }
    }
  }

  _summonPattern() {
    // 召唤小型敌机
    if (this.game.enemies.length < CONFIG.ENEMY_MAX_ON_SCREEN - 2) {
      const small = new EnemySmall(this.x - 30, this.y + 30);
      small.game = this.game;
      this.game.enemies.push(small);
      const small2 = new EnemySmall(this.x + 30, this.y + 30);
      small2.game = this.game;
      this.game.enemies.push(small2);
    }
  }

  onDeath() {
    this.game.score += this.score;
    this.game.kills++;
    this.game.bossDefeated = true;
    this.game.particles.emit(this.x, this.y, 80, this.color, 8, 60, 4);
    this.game.particles.emit(this.x, this.y, 60, '#ffffff', 6, 50, 3);
    this.game.particles.emit(this.x, this.y, 40, '#ffcc00', 10, 40, 5);
    this.game.shake.shake(15, 50);

    // Boss 掉落多个道具
    for (let i = 0; i < 5; i++) {
      this.game.spawnPowerUp(this.x + (Math.random() - 0.5) * 60, this.y + (Math.random() - 0.5) * 40);
    }

    audio.bossExplosion();
  }

  render(ctx) {
    if (this.entering) {
      const alpha = (60 - this.enterTimer) / 60;
      ctx.globalAlpha = alpha;
    }

    if (this.phaseTransitioning) {
      const flash = Math.floor(this.phaseTransitionTimer / 4) % 2 === 0;
      ctx.globalAlpha = flash ? 0.3 : 0.8;
    }

    const s = this.width / 2;
    ctx.save();
    ctx.translate(this.x, this.y);

    switch (this.bossIndex) {
      case 0: this._renderBossIron(ctx, s); break;
      case 1: this._renderBossAbyss(ctx, s); break;
      case 2: this._renderBossVoid(ctx, s); break;
      default: this._renderBossIron(ctx, s); break;
    }

    ctx.restore();

    // 阶段标识
    ctx.fillStyle = this.color;
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 6;
    ctx.fillText(`Phase ${this.phase + 1}/${this.phaseHPs.length}`, this.x, this.y + this.height / 2 + 22);
    ctx.shadowBlur = 0;

    ctx.globalAlpha = 1;
  }

  // ===== 铁幕 Boss（橙色重型战机） =====
  _renderBossIron(ctx, s) {
    const c = this.color, c2 = '#883300', c3 = '#ffaa44';
    const bg = ctx.createLinearGradient(0, -s, 0, s);
    bg.addColorStop(0, c2); bg.addColorStop(0.3, c); bg.addColorStop(0.6, c3); bg.addColorStop(1, c2);
    ctx.fillStyle = bg;
    ctx.shadowColor = c; ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.95);
    ctx.lineTo(s * 0.55, s * 0.4);
    ctx.lineTo(s * 0.9, -s * 0.1);
    ctx.lineTo(s * 0.65, -s * 0.45);
    ctx.lineTo(s * 0.4, -s * 0.3);
    ctx.lineTo(0, -s * 0.9);
    ctx.lineTo(-s * 0.4, -s * 0.3);
    ctx.lineTo(-s * 0.65, -s * 0.45);
    ctx.lineTo(-s * 0.9, -s * 0.1);
    ctx.lineTo(-s * 0.55, s * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 装甲板
    ctx.strokeStyle = c3; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.7); ctx.lineTo(s * 0.5, 0.05);
    ctx.moveTo(0, -s * 0.7); ctx.lineTo(-s * 0.5, 0.05);
    ctx.moveTo(0, -s * 0.3); ctx.lineTo(s * 0.7, -s * 0.25);
    ctx.moveTo(0, -s * 0.3); ctx.lineTo(-s * 0.7, -s * 0.25);
    ctx.moveTo(s * 0.2, s * 0.2); ctx.lineTo(-s * 0.2, s * 0.2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 中央重甲
    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.65); ctx.lineTo(s * 0.3, -s * 0.1); ctx.lineTo(0, -s * 0.7); ctx.lineTo(-s * 0.3, -s * 0.1);
    ctx.closePath(); ctx.fill();

    // 座舱
    const cg = ctx.createLinearGradient(0, -s * 0.05, 0, s * 0.5);
    cg.addColorStop(0, '#fff'); cg.addColorStop(0.3, c3); cg.addColorStop(1, c2);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.2, s * 0.3, s * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.07, s * 0.1, s * 0.12, s * 0.2, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // 6 引擎
    for (const ex of [-s * 0.6, -s * 0.3, 0, s * 0.3, s * 0.6]) {
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(ex, -s * 0.5, s * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(ex, -s * 0.5, s * 0.07, 0, Math.PI * 2); ctx.fill();
    }

    // 重型机炮
    for (const gx of [-s * 0.25, s * 0.25]) {
      ctx.fillStyle = '#333';
      ctx.beginPath(); ctx.arc(gx, s * 0.75, s * 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c3;
      ctx.beginPath(); ctx.arc(gx, s * 0.75, s * 0.06, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ===== 深渊 Boss（红色恶魔战机） =====
  _renderBossAbyss(ctx, s) {
    const c = this.color, c2 = '#550000', c3 = '#ff6666';
    const bg = ctx.createLinearGradient(0, -s, 0, s);
    bg.addColorStop(0, c2); bg.addColorStop(0.3, c); bg.addColorStop(0.6, c3); bg.addColorStop(1, c2);
    ctx.fillStyle = bg;
    ctx.shadowColor = c; ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(s * 0.45, s * 0.45);
    ctx.lineTo(s * 0.85, s * 0.05);
    ctx.lineTo(s * 0.7, -s * 0.3);
    ctx.lineTo(s * 0.55, -s * 0.2);
    ctx.lineTo(s * 0.3, -s * 0.6);
    ctx.lineTo(0, -s * 0.95);
    ctx.lineTo(-s * 0.3, -s * 0.6);
    ctx.lineTo(-s * 0.55, -s * 0.2);
    ctx.lineTo(-s * 0.7, -s * 0.3);
    ctx.lineTo(-s * 0.85, s * 0.05);
    ctx.lineTo(-s * 0.45, s * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 恶魔角
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.55); ctx.lineTo(s * 0.8, -s * 0.9); ctx.lineTo(s * 0.5, -s * 0.5); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.55); ctx.lineTo(-s * 0.8, -s * 0.9); ctx.lineTo(-s * 0.5, -s * 0.5); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.55); ctx.lineTo(s * 0.65, -s * 0.8); ctx.lineTo(s * 0.45, -s * 0.52); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.55); ctx.lineTo(-s * 0.65, -s * 0.8); ctx.lineTo(-s * 0.45, -s * 0.52); ctx.closePath();
    ctx.fill();

    // 面板线
    ctx.strokeStyle = c3; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.7); ctx.lineTo(s * 0.45, 0.05);
    ctx.moveTo(0, -s * 0.7); ctx.lineTo(-s * 0.45, 0.05);
    ctx.moveTo(0, -s * 0.25); ctx.lineTo(s * 0.65, -s * 0.2);
    ctx.moveTo(0, -s * 0.25); ctx.lineTo(-s * 0.65, -s * 0.2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.6); ctx.lineTo(s * 0.35, -s * 0.1); ctx.lineTo(0, -s * 0.7); ctx.lineTo(-s * 0.35, -s * 0.1);
    ctx.closePath(); ctx.fill();

    // 座舱
    const cg = ctx.createLinearGradient(0, -s * 0.05, 0, s * 0.55);
    cg.addColorStop(0, '#fff'); cg.addColorStop(0.3, c3); cg.addColorStop(1, c2);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.22, s * 0.32, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.08, s * 0.12, s * 0.13, s * 0.22, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // 大型引擎 x4
    for (const ex of [-s * 0.55, -s * 0.18, s * 0.18, s * 0.55]) {
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(ex, -s * 0.5, s * 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(ex, -s * 0.5, s * 0.08, 0, Math.PI * 2); ctx.fill();
    }

    // 机炮
    for (const gx of [-s * 0.2, s * 0.2]) {
      ctx.fillStyle = '#333';
      ctx.beginPath(); ctx.arc(gx, s * 0.8, s * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c3;
      ctx.beginPath(); ctx.arc(gx, s * 0.8, s * 0.07, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ===== 湮灭 Boss（紫色异形战机） =====
  _renderBossVoid(ctx, s) {
    const c = this.color, c2 = '#330022', c3 = '#ff88ff';
    const bg = ctx.createLinearGradient(0, -s, 0, s);
    bg.addColorStop(0, c2); bg.addColorStop(0.3, c); bg.addColorStop(0.6, c3); bg.addColorStop(1, c2);
    ctx.fillStyle = bg;
    ctx.shadowColor = c; ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(s * 0.5, s * 0.4);
    ctx.lineTo(s * 0.85, 0);
    ctx.lineTo(s * 0.75, -s * 0.25);
    ctx.lineTo(s * 0.5, -s * 0.45);
    ctx.lineTo(s * 0.35, -s * 0.35);
    ctx.lineTo(0, -s * 0.95);
    ctx.lineTo(-s * 0.35, -s * 0.35);
    ctx.lineTo(-s * 0.5, -s * 0.45);
    ctx.lineTo(-s * 0.75, -s * 0.25);
    ctx.lineTo(-s * 0.85, 0);
    ctx.lineTo(-s * 0.5, s * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 异形翼尖
    ctx.fillStyle = c3;
    ctx.shadowColor = c3; ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(s * 0.75, -s * 0.25); ctx.lineTo(s * 0.95, -s * 0.5); ctx.lineTo(s * 0.65, -s * 0.35); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.75, -s * 0.25); ctx.lineTo(-s * 0.95, -s * 0.5); ctx.lineTo(-s * 0.65, -s * 0.35); ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 能量纹路线
    ctx.strokeStyle = c3; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.7); ctx.lineTo(s * 0.5, 0);
    ctx.moveTo(0, -s * 0.7); ctx.lineTo(-s * 0.5, 0);
    ctx.moveTo(0, -s * 0.3); ctx.lineTo(s * 0.7, -s * 0.2);
    ctx.moveTo(0, -s * 0.3); ctx.lineTo(-s * 0.7, -s * 0.2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.55); ctx.lineTo(s * 0.35, -s * 0.1); ctx.lineTo(0, -s * 0.75); ctx.lineTo(-s * 0.35, -s * 0.1);
    ctx.closePath(); ctx.fill();

    // 座舱
    const cg = ctx.createLinearGradient(0, -s * 0.05, 0, s * 0.5);
    cg.addColorStop(0, '#fff'); cg.addColorStop(0.3, c3); cg.addColorStop(1, c2);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.2, s * 0.33, s * 0.43, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.08, s * 0.1, s * 0.14, s * 0.22, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // 6 引擎
    for (const ex of [-s * 0.55, -s * 0.22, 0, s * 0.22, s * 0.55]) {
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(ex, -s * 0.5, s * 0.13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(ex, -s * 0.5, s * 0.08, 0, Math.PI * 2); ctx.fill();
    }

    // 机炮
    for (const gx of [-s * 0.22, s * 0.22]) {
      ctx.fillStyle = '#333';
      ctx.beginPath(); ctx.arc(gx, s * 0.78, s * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c3;
      ctx.beginPath(); ctx.arc(gx, s * 0.78, s * 0.07, 0, Math.PI * 2); ctx.fill();
    }
  }
}