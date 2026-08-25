// 敌机基类
class Enemy extends Entity {
  constructor(x, y, width, height, hp, speed, score, color) {
    super(x, y, width, height);
    this.hp = hp;
    this.maxHp = hp;
    this.speed = speed;
    this.score = score;
    this.color = color;
    this.pattern = 'straight'; // 'straight', 'sine', 'zigzag', 'hover'
    this.patternTimer = 0;
    this.patternOffset = Math.random() * Math.PI * 2;
    this.fireTimer = 0;
    this.fireInterval = 120 + Math.random() * 60; // 射击间隔
    this.canShoot = false;
  }

  update() {
    this.patternTimer++;

    switch (this.pattern) {
      case 'straight':
        this.y += this.speed;
        break;
      case 'sine':
        this.x += Math.sin(this.patternTimer * 0.05 + this.patternOffset) * 2;
        this.y += this.speed;
        break;
      case 'zigzag':
        this.y += this.speed;
        this.x += Math.sin(this.patternTimer * 0.1) * 3;
        break;
      case 'hover':
        this.y += this.speed * 0.5;
        this.x += Math.sin(this.patternTimer * 0.03) * 1.5;
        break;
    }

    // 出界销毁
    if (this.y > CONFIG.CANVAS_HEIGHT + 50 ||
        this.x < -50 || this.x > CONFIG.CANVAS_WIDTH + 50) {
      this.active = false;
    }

    // 射击
    if (this.canShoot) {
      this.fireTimer--;
      if (this.fireTimer <= 0) {
        this.fireTimer = this.fireInterval;
        this._fire();
      }
    }
  }

  _fire() {
    if (this.game && this.game.player && this.game.player.active) {
      const dx = this.game.player.x - this.x;
      const dy = this.game.player.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const speed = 3 + this.game.wave * 0.1;
      const vx = (dx / dist) * speed;
      const vy = (dy / dist) * speed;
      this.game.enemyBullets.push(new Bullet(this.x, this.y + this.height / 2, vx, vy, 1, 'enemy'));
      audio.enemyShoot();
    }
  }

  onDeath() {
    this.game.score += this.score;
    this.game.kills++;
    this.game.combo++;
    this.game.comboTimer = CONFIG.COMBO_TIMEOUT / 16.67;
    this.game.particles.emit(this.x, this.y, 10, this.color, 3, 20, 2);
    this.game.shake.shake(2, 6);
    audio.explosion();
  }

  render(ctx) {
    const s = this.width / 2;
    ctx.save();
    ctx.translate(this.x, this.y);

    switch (this.type) {
      case 'scout': this._renderScout(ctx, s); break;
      case 'tank': this._renderTank(ctx, s); break;
      case 'missile': this._renderMissile(ctx, s); break;
      case 'meteor': this._renderMeteor(ctx, s); break;
      case 'medium': this._renderMedium(ctx, s); break;
      case 'elite': this._renderElite(ctx, s); break;
      default: this._renderSmall(ctx, s); break;
    }

    ctx.restore();

    // 生命条
    if (this.maxHp > 3) {
      const barWidth = this.width;
      const barHeight = 3;
      const barY = this.y - this.height / 2 - 8;
      ctx.fillStyle = '#333';
      ctx.fillRect(this.x - barWidth / 2, barY, barWidth, barHeight);
      ctx.fillStyle = this.color;
      ctx.fillRect(this.x - barWidth / 2, barY, barWidth * (this.hp / this.maxHp), barHeight);
    }
  }

  // ===== 小型敌机 =====
  _renderSmall(ctx, s) {
    const c = this.color;
    const c2 = this._darken(c, 0.5);
    const c3 = this._lighten(c, 0.4);

    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(2, s - 2); ctx.lineTo(s - 2, -s + 4); ctx.lineTo(-s + 2, -s + 4); ctx.closePath();
    ctx.fill();

    // 主体
    const bg = ctx.createLinearGradient(0, -s, 0, s);
    bg.addColorStop(0, c2); bg.addColorStop(0.4, c); bg.addColorStop(0.7, c3); bg.addColorStop(1, c2);
    ctx.fillStyle = bg;
    ctx.shadowColor = c; ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(0, s);           // 机头（朝下）
    ctx.lineTo(s * 0.8, s * 0.2);
    ctx.lineTo(s * 1.0, -s * 0.2);
    ctx.lineTo(s * 0.5, -s * 0.6);
    ctx.lineTo(s * 0.25, -s * 0.3);
    ctx.lineTo(0, -s * 0.8);
    ctx.lineTo(-s * 0.25, -s * 0.3);
    ctx.lineTo(-s * 0.5, -s * 0.6);
    ctx.lineTo(-s * 1.0, -s * 0.2);
    ctx.lineTo(-s * 0.8, s * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 中央龙骨
    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.8); ctx.lineTo(s * 0.2, -s * 0.1); ctx.lineTo(0, -s * 0.6); ctx.lineTo(-s * 0.2, -s * 0.1);
    ctx.closePath(); ctx.fill();

    // 座舱
    const cg = ctx.createLinearGradient(0, -s * 0.1, 0, s * 0.5);
    cg.addColorStop(0, '#fff'); cg.addColorStop(0.3, c3); cg.addColorStop(1, c2);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.2, s * 0.25, s * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3; ctx.lineWidth = 0.8; ctx.stroke();

    // 引擎
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(-s * 0.3, -s * 0.5, s * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.5, s * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(-s * 0.3, -s * 0.5, s * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.5, s * 0.07, 0, Math.PI * 2); ctx.fill();
  }

  // ===== 中型敌机 =====
  _renderMedium(ctx, s) {
    const c = this.color;
    const c2 = this._darken(c, 0.5);
    const c3 = this._lighten(c, 0.4);

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(2, s - 2); ctx.lineTo(s - 1, -s + 4); ctx.lineTo(-s + 1, -s + 4); ctx.closePath();
    ctx.fill();

    const bg = ctx.createLinearGradient(0, -s, 0, s);
    bg.addColorStop(0, c2); bg.addColorStop(0.35, c); bg.addColorStop(0.65, c3); bg.addColorStop(1, c2);
    ctx.fillStyle = bg;
    ctx.shadowColor = c; ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(s * 0.7, s * 0.3);
    ctx.lineTo(s * 1.0, -s * 0.2);
    ctx.lineTo(s * 0.6, -s * 0.6);
    ctx.lineTo(s * 0.3, -s * 0.4);
    ctx.lineTo(0, -s * 0.9);
    ctx.lineTo(-s * 0.3, -s * 0.4);
    ctx.lineTo(-s * 0.6, -s * 0.6);
    ctx.lineTo(-s * 1.0, -s * 0.2);
    ctx.lineTo(-s * 0.7, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 面板线
    ctx.strokeStyle = c3;
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.6); ctx.lineTo(s * 0.5, 0);
    ctx.moveTo(0, -s * 0.6); ctx.lineTo(-s * 0.5, 0);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.7); ctx.lineTo(s * 0.25, -s * 0.1); ctx.lineTo(0, -s * 0.7); ctx.lineTo(-s * 0.25, -s * 0.1);
    ctx.closePath(); ctx.fill();

    const cg = ctx.createLinearGradient(0, -s * 0.1, 0, s * 0.5);
    cg.addColorStop(0, '#fff'); cg.addColorStop(0.3, c3); cg.addColorStop(1, c2);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.2, s * 0.3, s * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.06, s * 0.12, s * 0.1, s * 0.18, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // 双引擎
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(-s * 0.35, -s * 0.55, s * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.35, -s * 0.55, s * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(-s * 0.35, -s * 0.55, s * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.35, -s * 0.55, s * 0.09, 0, Math.PI * 2); ctx.fill();
  }

  // ===== 精英敌机 =====
  _renderElite(ctx, s) {
    const c = this.color;
    const c2 = this._darken(c, 0.5);
    const c3 = this._lighten(c, 0.4);

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(2, s - 2); ctx.lineTo(s - 1, -s + 6); ctx.lineTo(-s + 1, -s + 6); ctx.closePath();
    ctx.fill();

    const bg = ctx.createLinearGradient(0, -s, 0, s);
    bg.addColorStop(0, c2); bg.addColorStop(0.3, c); bg.addColorStop(0.6, c3); bg.addColorStop(1, c2);
    ctx.fillStyle = bg;
    ctx.shadowColor = c; ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(s * 0.6, s * 0.35);
    ctx.lineTo(s * 0.95, -s * 0.15);
    ctx.lineTo(s * 0.65, -s * 0.5);
    ctx.lineTo(s * 0.35, -s * 0.35);
    ctx.lineTo(0, -s * 0.95);
    ctx.lineTo(-s * 0.35, -s * 0.35);
    ctx.lineTo(-s * 0.65, -s * 0.5);
    ctx.lineTo(-s * 0.95, -s * 0.15);
    ctx.lineTo(-s * 0.6, s * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 装甲板线
    ctx.strokeStyle = c3;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.7); ctx.lineTo(s * 0.5, 0.05);
    ctx.moveTo(0, -s * 0.7); ctx.lineTo(-s * 0.5, 0.05);
    ctx.moveTo(0, -s * 0.3); ctx.lineTo(s * 0.7, -s * 0.3);
    ctx.moveTo(0, -s * 0.3); ctx.lineTo(-s * 0.7, -s * 0.3);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.6); ctx.lineTo(s * 0.3, -s * 0.15); ctx.lineTo(0, -s * 0.75); ctx.lineTo(-s * 0.3, -s * 0.15);
    ctx.closePath(); ctx.fill();

    const cg = ctx.createLinearGradient(0, -s * 0.05, 0, s * 0.55);
    cg.addColorStop(0, '#fff'); cg.addColorStop(0.3, c3); cg.addColorStop(1, c2);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.22, s * 0.32, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.07, s * 0.12, s * 0.12, s * 0.2, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // 4 引擎
    const engines = [-s * 0.55, -s * 0.2, s * 0.2, s * 0.55];
    for (const ex of engines) {
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(ex, -s * 0.55, s * 0.13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(ex, -s * 0.55, s * 0.08, 0, Math.PI * 2); ctx.fill();
    }

    // 机炮
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(-s * 0.2, s * 0.8, s * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.2, s * 0.8, s * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c3;
    ctx.beginPath(); ctx.arc(-s * 0.2, s * 0.8, s * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.2, s * 0.8, s * 0.06, 0, Math.PI * 2); ctx.fill();
  }

  // ===== 陨石 =====
  _renderMeteor(ctx, s) {
    const c = this.color;
    const c2 = '#555';
    const c3 = '#aaa';

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.arc(2, 2, s * 0.9, 0, Math.PI * 2); ctx.fill();

    const bg = ctx.createRadialGradient(-s * 0.2, -s * 0.2, 0, 0, 0, s);
    bg.addColorStop(0, c3); bg.addColorStop(0.4, c); bg.addColorStop(0.8, c2); bg.addColorStop(1, '#333');
    ctx.fillStyle = bg;
    ctx.shadowColor = c3; ctx.shadowBlur = 5;
    ctx.beginPath();
    // 不规则陨石形状
    const segs = 8;
    const rng = [1, 0.85, 0.7, 0.9, 0.75, 0.95, 0.8, 0.88];
    for (let i = 0; i < segs; i++) {
      const a = (Math.PI * 2 / segs) * i;
      const r = s * rng[i];
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 坑洞
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(-s * 0.2, -s * 0.1, s * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.25, s * 0.1, s * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.05, -s * 0.35, s * 0.12, 0, Math.PI * 2); ctx.fill();
  }

  // ===== 侦察机（快速小型） =====
  _renderScout(ctx, s) {
    const c = this.color;
    const c2 = this._darken(c, 0.5);
    const c3 = this._lighten(c, 0.4);

    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.moveTo(2, s - 2); ctx.lineTo(s - 3, -s + 3); ctx.lineTo(-s + 3, -s + 3); ctx.closePath();
    ctx.fill();

    const bg = ctx.createLinearGradient(0, -s, 0, s);
    bg.addColorStop(0, c2); bg.addColorStop(0.4, c); bg.addColorStop(0.7, c3); bg.addColorStop(1, c2);
    ctx.fillStyle = bg;
    ctx.shadowColor = c; ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(s * 0.6, s * 0.15);
    ctx.lineTo(s * 0.9, -s * 0.1);
    ctx.lineTo(s * 0.4, -s * 0.7);
    ctx.lineTo(0, -s * 0.9);
    ctx.lineTo(-s * 0.4, -s * 0.7);
    ctx.lineTo(-s * 0.9, -s * 0.1);
    ctx.lineTo(-s * 0.6, s * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.7); ctx.lineTo(s * 0.15, -s * 0.1); ctx.lineTo(0, -s * 0.6); ctx.lineTo(-s * 0.15, -s * 0.1);
    ctx.closePath(); ctx.fill();

    const cg = ctx.createLinearGradient(0, -s * 0.1, 0, s * 0.5);
    cg.addColorStop(0, '#fff'); cg.addColorStop(0.3, c3); cg.addColorStop(1, c2);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.15, s * 0.2, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3; ctx.lineWidth = 0.8; ctx.stroke();

    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(0, -s * 0.5, s * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(0, -s * 0.5, s * 0.06, 0, Math.PI * 2); ctx.fill();
  }

  // ===== 坦克型（重型装甲） =====
  _renderTank(ctx, s) {
    const c = this.color;
    const c2 = this._darken(c, 0.5);
    const c3 = this._lighten(c, 0.4);

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.moveTo(3, s - 2); ctx.lineTo(s - 1, -s + 6); ctx.lineTo(-s + 1, -s + 6); ctx.closePath();
    ctx.fill();

    const bg = ctx.createLinearGradient(0, -s, 0, s);
    bg.addColorStop(0, c2); bg.addColorStop(0.3, c); bg.addColorStop(0.6, c3); bg.addColorStop(1, c2);
    ctx.fillStyle = bg;
    ctx.shadowColor = c; ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(s * 0.55, s * 0.35);
    ctx.lineTo(s * 0.95, -s * 0.1);
    ctx.lineTo(s * 0.7, -s * 0.4);
    ctx.lineTo(s * 0.4, -s * 0.25);
    ctx.lineTo(0, -s * 0.85);
    ctx.lineTo(-s * 0.4, -s * 0.25);
    ctx.lineTo(-s * 0.7, -s * 0.4);
    ctx.lineTo(-s * 0.95, -s * 0.1);
    ctx.lineTo(-s * 0.55, s * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = c3; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.6); ctx.lineTo(s * 0.5, 0.05);
    ctx.moveTo(0, -s * 0.6); ctx.lineTo(-s * 0.5, 0.05);
    ctx.moveTo(s * 0.2, s * 0.1); ctx.lineTo(-s * 0.2, s * 0.1);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.6); ctx.lineTo(s * 0.3, -s * 0.1); ctx.lineTo(0, -s * 0.65); ctx.lineTo(-s * 0.3, -s * 0.1);
    ctx.closePath(); ctx.fill();

    const cg = ctx.createLinearGradient(0, -s * 0.05, 0, s * 0.5);
    cg.addColorStop(0, '#fff'); cg.addColorStop(0.3, c3); cg.addColorStop(1, c2);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.2, s * 0.32, s * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c3; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.07, s * 0.1, s * 0.12, s * 0.2, -0.2, 0, Math.PI * 2);
    ctx.fill();

    for (const ex of [-s * 0.4, 0, s * 0.4]) {
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(ex, -s * 0.45, s * 0.13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(ex, -s * 0.45, s * 0.08, 0, Math.PI * 2); ctx.fill();
    }

    for (const gx of [-s * 0.2, s * 0.2]) {
      ctx.fillStyle = '#333';
      ctx.beginPath(); ctx.arc(gx, s * 0.78, s * 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c3;
      ctx.beginPath(); ctx.arc(gx, s * 0.78, s * 0.06, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ===== 导弹型（自爆/追踪） =====
  _renderMissile(ctx, s) {
    const c = this.color;
    const c2 = this._darken(c, 0.5);
    const c3 = this._lighten(c, 0.4);

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(1, s); ctx.lineTo(s * 0.5, -s * 0.5); ctx.lineTo(-s * 0.5, -s * 0.5); ctx.closePath();
    ctx.fill();

    const bg = ctx.createLinearGradient(0, -s, 0, s);
    bg.addColorStop(0, c2); bg.addColorStop(0.3, c); bg.addColorStop(0.7, c3); bg.addColorStop(1, '#fff');
    ctx.fillStyle = bg;
    ctx.shadowColor = c; ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(s * 0.6, s * 0.1);
    ctx.lineTo(s * 0.5, -s * 0.3);
    ctx.lineTo(s * 0.25, -s * 0.6);
    ctx.lineTo(0, -s * 0.95);
    ctx.lineTo(-s * 0.25, -s * 0.6);
    ctx.lineTo(-s * 0.5, -s * 0.3);
    ctx.lineTo(-s * 0.6, s * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 尾翼小翅
    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(s * 0.25, -s * 0.55); ctx.lineTo(s * 0.7, -s * 0.4); ctx.lineTo(s * 0.35, -s * 0.35); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.25, -s * 0.55); ctx.lineTo(-s * 0.7, -s * 0.4); ctx.lineTo(-s * 0.35, -s * 0.35); ctx.closePath();
    ctx.fill();

    // 弹头
    ctx.fillStyle = c3;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.7); ctx.lineTo(s * 0.15, s * 0.2); ctx.lineTo(0, -s * 0.1); ctx.lineTo(-s * 0.15, s * 0.2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, s * 0.5, s * 0.12, 0, Math.PI * 2); ctx.fill();

    // 引擎火焰
    const fl = s * 0.3;
    const fg = ctx.createLinearGradient(0, -s * 0.8, 0, -s * 0.8 - fl);
    fg.addColorStop(0, '#fff'); fg.addColorStop(0.3, c); fg.addColorStop(1, 'transparent');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-s * 0.15, -s * 0.7); ctx.lineTo(s * 0.15, -s * 0.7);
    ctx.lineTo(0, -s * 0.7 - fl); ctx.closePath();
    ctx.fill();
  }

  // ===== 颜色工具 =====
  _darken(hex, factor) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const f = (c) => Math.floor(c * factor).toString(16).padStart(2, '0');
    return `#${f(r)}${f(g)}${f(b)}`;
  }

  _lighten(hex, factor) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const f = (c) => Math.floor(Math.min(255, c + (255 - c) * factor)).toString(16).padStart(2, '0');
    return `#${f(r)}${f(g)}${f(b)}`;
  }
}