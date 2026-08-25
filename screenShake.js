// 屏幕震动
class ScreenShake {
  constructor() {
    this.intensity = 0;
    this.duration = 0;
    this.timer = 0;
    this.offsetX = 0;
    this.offsetY = 0;
  }

  shake(intensity, duration) {
    this.intensity = Math.max(this.intensity, intensity);
    this.duration = Math.max(this.duration, duration);
    this.timer = duration;
  }

  update() {
    if (this.timer > 0) {
      this.timer--;
      const decay = this.timer / this.duration;
      const currentIntensity = this.intensity * decay;
      this.offsetX = (Math.random() - 0.5) * currentIntensity * 2;
      this.offsetY = (Math.random() - 0.5) * currentIntensity * 2;
    } else {
      this.offsetX = 0;
      this.offsetY = 0;
      this.intensity = 0;
    }
  }

  apply(ctx) {
    if (this.offsetX !== 0 || this.offsetY !== 0) {
      ctx.save();
      ctx.translate(this.offsetX, this.offsetY);
      return true;
    }
    return false;
  }

  restore(ctx) {
    ctx.restore();
  }

  reset() {
    this.intensity = 0;
    this.duration = 0;
    this.timer = 0;
    this.offsetX = 0;
    this.offsetY = 0;
  }
}