// 暂停界面
class PauseUI {
  render(ctx) {
    // 半透明遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    // 暂停面板
    const pw = 260, ph = 180;
    const px = CONFIG.CANVAS_WIDTH / 2 - pw / 2;
    const py = CONFIG.CANVAS_HEIGHT / 2 - ph / 2;

    ctx.fillStyle = 'rgba(0, 20, 40, 0.9)';
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 6);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('暂停', CONFIG.CANVAS_WIDTH / 2, py + 50);

    ctx.fillStyle = '#aaa';
    ctx.font = '14px monospace';
    ctx.fillText('按 ESC 或 点击继续', CONFIG.CANVAS_WIDTH / 2, py + 100);

    // 继续按钮
    ctx.fillStyle = 'rgba(0, 255, 204, 0.1)';
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(CONFIG.CANVAS_WIDTH / 2 - 60, py + 120, 120, 35, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('继续游戏', CONFIG.CANVAS_WIDTH / 2, py + 143);
  }

  handleClick(mx, my) {
    const pw = 260, ph = 180;
    const px = CONFIG.CANVAS_WIDTH / 2 - pw / 2;
    const py = CONFIG.CANVAS_HEIGHT / 2 - ph / 2;
    const bx = CONFIG.CANVAS_WIDTH / 2 - 60;
    const by = py + 120;
    if (mx >= bx && mx <= bx + 120 && my >= by && my <= by + 35) {
      return 'resume';
    }
    return null;
  }
}