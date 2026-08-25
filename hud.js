// 游戏内 HUD
class HUD {
  constructor(game) {
    this.game = game;
  }

  render(ctx) {
    const g = this.game;
    const p = g.player;

    // 顶部栏背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, 40);
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.lineTo(CONFIG.CANVAS_WIDTH, 40);
    ctx.stroke();

    // 分数
    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`分数:${g.score}`, 10, 28);

    // 连击
    const comboMult = g.scoreManager.getComboMultiplier(g.combo);
    if (g.combo >= CONFIG.COMBO_STEP) {
      ctx.fillStyle = '#ffdd00';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(`x${g.combo} (${comboMult.toFixed(1)}x)`, 10, 48);
    }

    // 波次
    const waveInfo = g.waveManager.getWaveInfo();
    ctx.fillStyle = '#00aaff';
    ctx.textAlign = 'center';
    ctx.fillText(`波次 ${waveInfo.wave}/${waveInfo.totalWaves}`, CONFIG.CANVAS_WIDTH / 2, 28);

    // 波间冷却倒计时
    if (waveInfo.cooldown > 0) {
      ctx.fillStyle = '#ffaa00';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`下一波: ${waveInfo.cooldown}s`, CONFIG.CANVAS_WIDTH / 2, 48);
    }

    // 生命值
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff4444';
    ctx.font = 'bold 14px monospace';
    let hearts = '';
    for (let i = 0; i < p.maxHp; i++) {
      hearts += i < p.hp ? '♥' : '♡';
    }
    ctx.fillText(hearts, CONFIG.CANVAS_WIDTH - 10, 28);

    // 底部栏
    const bottomY = CONFIG.CANVAS_HEIGHT - 35;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, bottomY, CONFIG.CANVAS_WIDTH, 35);
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.moveTo(0, bottomY);
    ctx.lineTo(CONFIG.CANVAS_WIDTH, bottomY);
    ctx.stroke();

    // 炸弹
    ctx.fillStyle = '#ff8800';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`炸弹:${'●'.repeat(p.bombCount)}${'○'.repeat(CONFIG.BOMB_MAX - p.bombCount)}`, 10, bottomY + 22);

    // 武器等级 + 战机名称
    ctx.fillStyle = p.color;
    ctx.textAlign = 'center';
    ctx.fillText(`${p.fighterCfg.name} Lv.${p.weaponLevel}`, CONFIG.CANVAS_WIDTH / 2, bottomY + 22);

    // 双倍分数计时
    if (p.doubleScoreTimer > 0) {
      const sec = Math.ceil(p.doubleScoreTimer / 60);
      ctx.fillStyle = '#ffdd00';
      ctx.fillText(`2x ${sec}s`, CONFIG.CANVAS_WIDTH / 2 + 60, bottomY + 22);
    }
    // 加速计时
    if (p.speedBoostTimer > 0) {
      const sec = Math.ceil(p.speedBoostTimer / 60);
      ctx.fillStyle = '#44ddff';
      ctx.fillText(`Z ${sec}s`, CONFIG.CANVAS_WIDTH / 2 + 60, bottomY + 10);
    }
    // 磁铁计时
    if (p.magnetTimer > 0) {
      const sec = Math.ceil(p.magnetTimer / 60);
      ctx.fillStyle = '#ff44ff';
      ctx.fillText(`M ${sec}s`, CONFIG.CANVAS_WIDTH / 2 + 105, bottomY + 22);
    }

    // 暂停按钮
    ctx.fillStyle = '#888';
    ctx.textAlign = 'right';
    ctx.fillText('ESC 暂停', CONFIG.CANVAS_WIDTH - 10, bottomY + 22);

    // Boss 血条
    if (g.bossActive) {
      const boss = g.enemies.find(e => e instanceof Boss && e.active);
      if (boss && !boss.entering) {
        this._renderBossHP(ctx, boss);
      }
    }

    // Boss 警告
    if (g.bossWarning && g.bossWarningTimer > 0) {
      this._renderBossWarning(ctx, g);
    }
  }

  _renderBossHP(ctx, boss) {
    const barWidth = CONFIG.CANVAS_WIDTH - 80;
    const barHeight = 12;
    const barX = 40;
    const barY = 55;

    // Boss 名称
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(boss.cfg.name, CONFIG.CANVAS_WIDTH / 2, barY - 2);

    // 总血条背景
    ctx.fillStyle = '#222';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    // 已完成阶段
    let completedWidth = 0;
    for (let i = 0; i < boss.phase; i++) {
      completedWidth += (boss.phaseHPs[i] / boss.totalHp) * barWidth;
    }
    if (completedWidth > 0) {
      ctx.fillStyle = '#444';
      ctx.fillRect(barX, barY, completedWidth, barHeight);
    }

    // 当前阶段血量
    const currentWidth = (boss.hp / boss.totalHp) * barWidth;
    ctx.fillStyle = boss.color;
    ctx.fillRect(barX + completedWidth, barY, currentWidth, barHeight);

    // 边框
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    // 阶段分隔线
    let phaseX = barX;
    for (let i = 0; i < boss.phaseHPs.length - 1; i++) {
      phaseX += (boss.phaseHPs[i] / boss.totalHp) * barWidth;
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.moveTo(phaseX, barY);
      ctx.lineTo(phaseX, barY + barHeight);
      ctx.stroke();
    }

    // 阶段文字
    ctx.fillStyle = '#aaa';
    ctx.font = '9px monospace';
    ctx.fillText(`Phase ${boss.phase + 1}/${boss.phaseHPs.length}`, CONFIG.CANVAS_WIDTH / 2, barY + barHeight + 14);
  }

  _renderBossWarning(ctx, g) {
    const alpha = Math.min(1, (90 - g.bossWarningTimer) / 30);
    const scale = 1 + (90 - g.bossWarningTimer) * 0.002;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 - 50);
    ctx.scale(scale, scale);

    // 警告背景
    ctx.fillStyle = 'rgba(255, 0, 0, 0.15)';
    ctx.fillRect(-200, -60, 400, 120);

    ctx.strokeStyle = 'rgba(255, 0, 0, 0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-200, -60, 400, 120);

    // 警告文字
    ctx.fillStyle = '#ff0000';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 10;
    ctx.fillText('⚠ WARNING ⚠', 0, -20);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(this.game.bossName, 0, 15);

    ctx.fillStyle = '#ff8888';
    ctx.font = '12px monospace';
    ctx.fillText('即将来袭！', 0, 40);

    ctx.restore();
  }
}