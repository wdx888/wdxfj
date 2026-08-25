// 结算界面
class GameOverUI {
  constructor(game) {
    this.game = game;
  }

  render(ctx) {
    const g = this.game;

    // 遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    // 面板
    const pw = 320, ph = g.victory ? 380 : 340;
    const px = CONFIG.CANVAS_WIDTH / 2 - pw / 2;
    const py = CONFIG.CANVAS_HEIGHT / 2 - ph / 2;

    ctx.fillStyle = 'rgba(0, 20, 40, 0.95)';
    ctx.strokeStyle = g.victory ? '#ffdd00' : '#ff4444';
    ctx.lineWidth = 2;
    ctx.shadowColor = g.victory ? '#ffdd00' : '#ff4444';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 6);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 标题
    if (g.victory) {
      ctx.fillStyle = '#ffdd00';
      ctx.font = 'bold 28px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('🎉 通关！', CONFIG.CANVAS_WIDTH / 2, py + 50);
    } else {
      ctx.fillStyle = '#ff4444';
      ctx.font = 'bold 28px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', CONFIG.CANVAS_WIDTH / 2, py + 50);
    }

    // 统计数据
    const stats = [
      ['最终得分', g.score],
      ['最高连击', `x${g.maxCombo}`],
      ['击败波次', `${g.wave}/${g.totalWaves}`],
      ['击毁敌机', g.kills],
    ];

    ctx.fillStyle = '#ccc';
    ctx.font = '14px monospace';
    const startY = py + 90;
    for (let i = 0; i < stats.length; i++) {
      ctx.textAlign = 'left';
      ctx.fillText(stats[i][0], px + 40, startY + i * 30);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#00ffcc';
      ctx.fillText(stats[i][1].toString(), px + pw - 40, startY + i * 30);
      ctx.fillStyle = '#ccc';
    }

    // 新高分
    if (g.score >= g.scoreManager.highScore && g.score > 0) {
      ctx.fillStyle = '#ffdd00';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('★ 新最高分！★', CONFIG.CANVAS_WIDTH / 2, startY + 130);
    }

    // 按钮
    const btnY = g.victory ? py + 270 : py + 250;
    this._drawButton(ctx, '再来一局', CONFIG.CANVAS_WIDTH / 2 - 100, btnY, 200, 40, 'restart');
    this._drawButton(ctx, '返回主菜单', CONFIG.CANVAS_WIDTH / 2 - 100, btnY + 50, 200, 40, 'menu');
  }

  _drawButton(ctx, label, x, y, w, h, action) {
    ctx.fillStyle = 'rgba(0, 255, 204, 0.1)';
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2);
  }

  handleClick(mx, my) {
    const g = this.game;
    const pw = 320, ph = g.victory ? 380 : 340;
    const px = CONFIG.CANVAS_WIDTH / 2 - pw / 2;
    const py = CONFIG.CANVAS_HEIGHT / 2 - ph / 2;
    const btnY = g.victory ? py + 270 : py + 250;

    const bx = CONFIG.CANVAS_WIDTH / 2 - 100;
    // 再来一局
    if (mx >= bx && mx <= bx + 200 && my >= btnY && my <= btnY + 40) {
      return 'restart';
    }
    // 返回主菜单
    if (mx >= bx && mx <= bx + 200 && my >= btnY + 50 && my <= btnY + 90) {
      return 'menu';
    }
    return null;
  }
}