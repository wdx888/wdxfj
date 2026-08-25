// Canvas 渲染器
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const container = document.getElementById('game-container');
    const maxWidth = Math.min(window.innerWidth - 20, 480);
    const maxHeight = Math.min(window.innerHeight - 20, 800);
    const scale = Math.min(maxWidth / CONFIG.CANVAS_WIDTH, maxHeight / CONFIG.CANVAS_HEIGHT);
    this.canvas.style.width = CONFIG.CANVAS_WIDTH * scale + 'px';
    this.canvas.style.height = CONFIG.CANVAS_HEIGHT * scale + 'px';
  }

  clear() {
    this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  }

  getContext() {
    return this.ctx;
  }
}