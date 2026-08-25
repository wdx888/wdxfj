// 子弹实体
class Bullet extends Entity {
  constructor(x, y, vx, vy, damage, owner, type = 'normal') {
    super(x, y, type === 'laser' ? 4 : 6, type === 'laser' ? 20 : 8);
    this.vx = vx;
    this.vy = vy;
    this.damage = damage;
    this.owner = owner; // 'player' or 'enemy'
    this.type = type; // 'normal', 'homing', 'laser', 'orbital'
    this.homingTarget = null;
    this.homingSpeed = 3;
    this.life = 300; // 最大存活帧数
    this.angle = Math.atan2(vy, vx);
    this.orbitalAngle = 0;
    this.orbitalRadius = 0;
    this.orbitalSpeed = 0;
    this.orbitalCenter = null;
  }

  update() {
    this.life--;
    if (this.life <= 0) {
      this.active = false;
      return;
    }

    if (this.type === 'homing' && this.homingTarget && this.homingTarget.active) {
      const dx = this.homingTarget.x - this.x;
      const dy = this.homingTarget.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0) {
        const targetAngle = Math.atan2(dy, dx);
        const currentAngle = Math.atan2(this.vy, this.vx);
        let diff = targetAngle - currentAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const newAngle = currentAngle + diff * 0.08;
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        this.vx = Math.cos(newAngle) * speed;
        this.vy = Math.sin(newAngle) * speed;
      }
    }

    if (this.type === 'orbital' && this.orbitalCenter) {
      this.orbitalAngle += this.orbitalSpeed;
      this.x = this.orbitalCenter.x + Math.cos(this.orbitalAngle) * this.orbitalRadius;
      this.y = this.orbitalCenter.y + Math.sin(this.orbitalAngle) * this.orbitalRadius;
    } else {
      this.x += this.vx;
      this.y += this.vy;
    }

    // 出界销毁
    if (this.x < -20 || this.x > CONFIG.CANVAS_WIDTH + 20 ||
        this.y < -20 || this.y > CONFIG.CANVAS_HEIGHT + 20) {
      this.active = false;
    }
  }

  render(ctx) {
    if (this.owner === 'player') {
      if (this.type === 'laser') {
        ctx.strokeStyle = '#00ffcc';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#00ffcc';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.vx * 2, this.y + this.vy * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (this.type === 'homing') {
        ctx.fillStyle = '#ffaa00';
        ctx.shadowColor = '#ffaa00';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffdd00';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (this.type === 'orbital') {
        ctx.fillStyle = '#00ffaa';
        ctx.shadowColor = '#00ffaa';
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = '#00ffcc';
        ctx.shadowColor = '#00ffcc';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    } else {
      // 敌人子弹
      if (this.type === 'laser') {
        ctx.strokeStyle = '#ff4444';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ff4444';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.vx * 2, this.y + this.vy * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = '#ff4466';
        ctx.shadowColor = '#ff4466';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffaacc';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
  }
}