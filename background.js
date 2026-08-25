// 星空滚动背景
class Background {
  constructor() {
    this.layers = [];
    for (let l = 0; l < CONFIG.STAR_LAYERS; l++) {
      const stars = [];
      for (let i = 0; i < CONFIG.STAR_COUNTS[l]; i++) {
        stars.push({
          x: Math.random() * CONFIG.CANVAS_WIDTH,
          y: Math.random() * CONFIG.CANVAS_HEIGHT,
          size: Math.random() * (l + 1) * 0.8 + 0.5,
          brightness: Math.random() * 0.5 + 0.5,
          twinkle: Math.random() * Math.PI * 2,
        });
      }
      this.layers.push({ stars, speed: CONFIG.STAR_SPEEDS[l] });
    }

    // 网格线
    this.gridOffset = 0;
    this.gridSize = 60;

    // 离线 Canvas 预渲染网格
    this.gridCanvas = document.createElement('canvas');
    this.gridCanvas.width = CONFIG.CANVAS_WIDTH;
    this.gridCanvas.height = CONFIG.CANVAS_HEIGHT + this.gridSize;
    this._renderGrid();
  }

  _renderGrid() {
    const ctx = this.gridCanvas.getContext('2d');
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= CONFIG.CANVAS_WIDTH; x += this.gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.gridCanvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= this.gridCanvas.height; y += this.gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CONFIG.CANVAS_WIDTH, y);
      ctx.stroke();
    }
  }

  update(bossActive = false) {
    for (const layer of this.layers) {
      for (const star of layer.stars) {
        star.y += layer.speed;
        if (star.y > CONFIG.CANVAS_HEIGHT) {
          star.y = 0;
          star.x = Math.random() * CONFIG.CANVAS_WIDTH;
        }
        star.twinkle += 0.02;
      }
    }

    this.gridOffset += 1;
    if (this.gridOffset >= this.gridSize) {
      this.gridOffset = 0;
    }

    // Boss 战时色调变化
    this.bossActive = bossActive;
    this.bossTint = bossActive ? Math.min(1, (this.bossTint || 0) + 0.01) : Math.max(0, (this.bossTint || 0) - 0.02);
  }

  render(ctx) {
    // 底色
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    // Boss 战红色调
    if (this.bossTint > 0) {
      ctx.fillStyle = `rgba(80, 0, 10, ${this.bossTint * 0.3})`;
      ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    }

    // 网格
    const gridY = -this.gridSize + this.gridOffset;
    ctx.drawImage(this.gridCanvas, 0, gridY);

    // 星层
    for (const layer of this.layers) {
      for (const star of layer.stars) {
        const alpha = star.brightness * (0.5 + 0.5 * Math.sin(star.twinkle));
        ctx.fillStyle = `rgba(200, 220, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  reset() {
    this.bossTint = 0;
  }
}