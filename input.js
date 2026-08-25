// 输入管理
class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.isDown = false;
    this.startX = 0;
    this.startY = 0;
    this.dx = 0;
    this.dy = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.playerX = CONFIG.CANVAS_WIDTH / 2;
    this.playerY = CONFIG.CANVAS_HEIGHT - 120;
    this.keys = {};
    this._init();
  }

  _init() {
    // 触摸事件
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      audio.resume();
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = CONFIG.CANVAS_WIDTH / rect.width;
      const scaleY = CONFIG.CANVAS_HEIGHT / rect.height;
      this.isDown = true;
      this.targetX = (e.touches[0].clientX - rect.left) * scaleX;
      this.targetY = (e.touches[0].clientY - rect.top) * scaleY;
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = CONFIG.CANVAS_WIDTH / rect.width;
      const scaleY = CONFIG.CANVAS_HEIGHT / rect.height;
      this.targetX = (e.touches[0].clientX - rect.left) * scaleX;
      this.targetY = (e.touches[0].clientY - rect.top) * scaleY;
    }, { passive: false });

    this.canvas.addEventListener('touchend', (e) => {
      e.preventDefault();
      this.isDown = false;
    });

    this.canvas.addEventListener('touchcancel', () => {
      this.isDown = false;
    });

    // 鼠标事件
    this.canvas.addEventListener('mousedown', (e) => {
      audio.resume();
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = CONFIG.CANVAS_WIDTH / rect.width;
      const scaleY = CONFIG.CANVAS_HEIGHT / rect.height;
      this.isDown = true;
      this.targetX = (e.clientX - rect.left) * scaleX;
      this.targetY = (e.clientY - rect.top) * scaleY;
    });

    this.canvas.addEventListener('mousemove', (e) => {
      if (!this.isDown) return;
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = CONFIG.CANVAS_WIDTH / rect.width;
      const scaleY = CONFIG.CANVAS_HEIGHT / rect.height;
      this.targetX = (e.clientX - rect.left) * scaleX;
      this.targetY = (e.clientY - rect.top) * scaleY;
    });

    this.canvas.addEventListener('mouseup', () => {
      this.isDown = false;
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.isDown = false;
    });

    // 键盘事件
    window.addEventListener('keydown', (e) => {
      this.keys[e.key] = true;
      if (e.key === ' ' || e.key === 'b' || e.key === 'B') {
        this.bombPressed = true;
      }
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        this.pausePressed = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key] = false;
    });
  }

  update(playerSpeed) {
    const speed = playerSpeed || CONFIG.PLAYER_SPEED;

    if (this.isDown) {
      // 平滑跟随触摸/鼠标位置
      const lerpFactor = 0.3;
      this.playerX += (this.targetX - this.playerX) * lerpFactor;
      this.playerY += (this.targetY - this.playerY) * lerpFactor;
    } else if (Object.values(this.keys).some(v => v)) {
      // 键盘控制
      if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) this.playerX -= speed;
      if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) this.playerX += speed;
      if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W']) this.playerY -= speed;
      if (this.keys['ArrowDown'] || this.keys['s'] || this.keys['S']) this.playerY += speed;
    }

    // 边界限制
    this.playerX = Math.max(20, Math.min(CONFIG.CANVAS_WIDTH - 20, this.playerX));
    this.playerY = Math.max(30, Math.min(CONFIG.CANVAS_HEIGHT - 30, this.playerY));

    // 炸弹按键
    const bomb = this.bombPressed || false;
    this.bombPressed = false;

    // 暂停按键
    const pause = this.pausePressed || false;
    this.pausePressed = false;

    return { bomb, pause };
  }

  getPosition() {
    return { x: this.playerX, y: this.playerY };
  }

  reset() {
    this.playerX = CONFIG.CANVAS_WIDTH / 2;
    this.playerY = CONFIG.CANVAS_HEIGHT - 120;
    this.isDown = false;
    this.keys = {};
  }
}