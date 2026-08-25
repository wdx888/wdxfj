// 实体基类
class Entity {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.active = true;
    this.hp = 1;
    this.maxHp = 1;
  }

  update(dt) {
    // 子类实现
  }

  render(ctx) {
    // 子类实现
  }

  hit(damage) {
    this.hp -= damage;
    if (this.hp <= 0) {
      this.hp = 0;
      this.active = false;
      this.onDeath();
    }
  }

  onDeath() {
    // 子类实现
  }

  getBounds() {
    return {
      x: this.x - this.width / 2,
      y: this.y - this.height / 2,
      width: this.width,
      height: this.height,
    };
  }
}