// 主菜单
class MenuUI {
  constructor(game) {
    this.game = game;
    this.titlePulse = 0;
    this.page = 'main'; // 'main', 'select', 'leaderboard', 'howToPlay'
    this.selectedFighter = 'default';
  }

  handleClick(mx, my) {
    if (this.page === 'leaderboard' || this.page === 'howToPlay') {
      this.page = 'main';
      return;
    }

    if (this.page === 'select') {
      this._handleSelectClick(mx, my);
      return;
    }

    // Main menu
    const buttons = [
      { label: '开始游戏', action: 'start', y: 380 },
      { label: '排行榜', action: 'leaderboard', y: 440 },
      { label: '操作说明', action: 'howToPlay', y: 500 },
    ];

    for (const btn of buttons) {
      const bw = 200, bh = 45;
      const bx = CONFIG.CANVAS_WIDTH / 2 - bw / 2;
      if (mx >= bx && mx <= bx + bw && my >= btn.y && my <= btn.y + bh) {
        switch (btn.action) {
          case 'start':
            this.page = 'select';
            break;
          case 'leaderboard':
            this.page = 'leaderboard';
            break;
          case 'howToPlay':
            this.page = 'howToPlay';
            break;
        }
      }
    }
  }

  _handleSelectClick(mx, my) {
    const types = ['default', 'blast', 'speed', 'defense'];
    const cardW = 100, cardH = 160;
    const startX = (CONFIG.CANVAS_WIDTH - (cardW * 4 + 30)) / 2;
    const cardY = 200;

    // 检查是否点击了某张战机卡片
    for (let i = 0; i < types.length; i++) {
      const cx = startX + i * (cardW + 10);
      if (mx >= cx && mx <= cx + cardW && my >= cardY && my <= cardY + cardH) {
        this.selectedFighter = types[i];
        this.game.startGame(types[i]);
        return;
      }
    }

    // 返回按钮
    const backX = CONFIG.CANVAS_WIDTH / 2 - 50;
    const backY = 420;
    if (mx >= backX && mx <= backX + 100 && my >= backY && my <= backY + 35) {
      this.page = 'main';
    }
  }

  render(ctx) {
    this.titlePulse += 0.03;

    if (this.page === 'leaderboard') {
      this._renderMainBg(ctx);
      this._renderLeaderboard(ctx);
    } else if (this.page === 'howToPlay') {
      this._renderMainBg(ctx);
      this._renderHowToPlay(ctx);
    } else if (this.page === 'select') {
      this._renderMainBg(ctx);
      this._renderFighterSelect(ctx);
    } else {
      this._renderMainMenu(ctx);
    }
  }

  _renderMainBg(ctx) {
    // 背景装饰线
    for (let i = 0; i < 5; i++) {
      const y = 100 + i * 120;
      ctx.strokeStyle = `rgba(0, 255, 255, ${0.05 - i * 0.008})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CONFIG.CANVAS_WIDTH, y);
      ctx.stroke();
    }
  }

  _renderMainMenu(ctx) {
    this._renderMainBg(ctx);

    // 标题
    const glow = 0.5 + 0.3 * Math.sin(this.titlePulse);
    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 20 * glow;
    ctx.fillText('星 际 战 机', CONFIG.CANVAS_WIDTH / 2, 180);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#00aaff';
    ctx.font = '14px monospace';
    ctx.fillText('STAR FIGHTER', CONFIG.CANVAS_WIDTH / 2, 210);

    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CONFIG.CANVAS_WIDTH / 2 - 100, 230);
    ctx.lineTo(CONFIG.CANVAS_WIDTH / 2 + 100, 230);
    ctx.stroke();

    // 飞机图标
    this._drawShipIcon(ctx, CONFIG.CANVAS_WIDTH / 2, 300);

    // 按钮
    const buttons = [
      { label: '开始游戏', y: 380 },
      { label: '排行榜', y: 440 },
      { label: '操作说明', y: 500 },
    ];
    for (const btn of buttons) {
      this._drawButton(ctx, btn.label, CONFIG.CANVAS_WIDTH / 2 - 100, btn.y, 200, 45);
    }

    ctx.fillStyle = '#888';
    ctx.font = '13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`最高分: ${this.game.scoreManager.highScore}`, CONFIG.CANVAS_WIDTH / 2, 580);
  }

  _renderFighterSelect(ctx) {
    // 标题
    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 10;
    ctx.fillText('选择战机', CONFIG.CANVAS_WIDTH / 2, 60);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#888';
    ctx.font = '12px monospace';
    ctx.fillText('点击战机卡片开始游戏', CONFIG.CANVAS_WIDTH / 2, 85);

    // 4 张战机卡片
    const types = ['default', 'blast', 'speed', 'defense'];
    const cardW = 100, cardH = 160;
    const startX = (CONFIG.CANVAS_WIDTH - (cardW * 4 + 30)) / 2;
    const cardY = 200;

    for (let i = 0; i < types.length; i++) {
      const key = types[i];
      const cfg = CONFIG.FIGHTER_TYPES[key];
      const cx = startX + i * (cardW + 10);
      const isSelected = key === this.selectedFighter;

      // 卡片背景
      ctx.fillStyle = isSelected ? 'rgba(0, 255, 204, 0.1)' : 'rgba(0, 20, 40, 0.8)';
      ctx.strokeStyle = isSelected ? '#00ffcc' : 'rgba(0, 255, 204, 0.3)';
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.shadowColor = isSelected ? '#00ffcc' : 'transparent';
      ctx.shadowBlur = isSelected ? 8 : 0;
      ctx.beginPath();
      ctx.roundRect(cx, cardY, cardW, cardH, 6);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 战机预览（Canvas 绘制）
      ctx.save();
      ctx.translate(cx + cardW / 2, cardY + 50);
      ctx.scale(0.55, 0.55);
      this._drawMiniFighter(ctx, key);
      ctx.restore();

      // 战机名称
      ctx.fillStyle = cfg.color;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(cfg.name, cx + cardW / 2, cardY + 100);

      // 属性条
      const statY = cardY + 112;
      const stats = [
        { label: '速', value: cfg.speed / 8, color: '#ffdd00' },
        { label: '攻', value: cfg.damageMultiplier / 1.3, color: '#ff4444' },
        { label: '血', value: cfg.hp / 7, color: '#00ff88' },
      ];
      const statW = (cardW - 20) / 3;
      for (let s = 0; s < stats.length; s++) {
        const sx = cx + 10 + s * statW;
        ctx.fillStyle = '#555';
        ctx.fillRect(sx, statY, statW - 3, 6);
        ctx.fillStyle = stats[s].color;
        ctx.fillRect(sx, statY, (statW - 3) * stats[s].value, 6);
        ctx.fillStyle = '#aaa';
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(stats[s].label, sx + (statW - 3) / 2, statY + 16);
      }

      // 描述
      ctx.fillStyle = '#888';
      ctx.font = '9px monospace';
      ctx.fillText(cfg.desc, cx + cardW / 2, cardY + 150);
    }

    // 返回按钮
    this._drawButton(ctx, '返回', CONFIG.CANVAS_WIDTH / 2 - 50, 420, 100, 35);

    // 当前选择提示
    const selectedCfg = CONFIG.FIGHTER_TYPES[this.selectedFighter];
    ctx.fillStyle = '#aaa';
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`当前选择: ${selectedCfg.name}`, CONFIG.CANVAS_WIDTH / 2, 480);
  }

  _drawButton(ctx, label, x, y, w, h) {
    ctx.fillStyle = 'rgba(0, 20, 40, 0.8)';
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2);
  }

  _drawShipIcon(ctx, x, y) {
    ctx.fillStyle = '#00aaff';
    ctx.shadowColor = '#00aaff';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.moveTo(x, y - 30);
    ctx.lineTo(x + 16, y + 5);
    ctx.lineTo(x + 10, y + 18);
    ctx.lineTo(x - 10, y + 18);
    ctx.lineTo(x - 16, y + 5);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    const gradient = ctx.createLinearGradient(x, y + 18, x, y + 35);
    gradient.addColorStop(0, '#00ffcc');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 18);
    ctx.lineTo(x + 10, y + 18);
    ctx.lineTo(x + 5, y + 35);
    ctx.lineTo(x - 5, y + 35);
    ctx.closePath();
    ctx.fill();
  }

  // ===== 迷你战机绘制（菜单预览用） =====

  _drawMiniFighter(ctx, type) {
    switch (type) {
      case 'blast': this._miniBlast(ctx); break;
      case 'speed': this._miniSpeed(ctx); break;
      case 'defense': this._miniDefense(ctx); break;
      default: this._miniDefault(ctx); break;
    }
  }

  _miniDefault(ctx) {
    const c1 = '#00aaff', c3 = '#00ddff';
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.moveTo(2,-28); ctx.lineTo(16,8); ctx.lineTo(12,20); ctx.lineTo(-8,20); ctx.lineTo(-12,8); ctx.closePath(); ctx.fill();
    const bg = ctx.createLinearGradient(0,-30,0,24);
    bg.addColorStop(0,'#00aaff'); bg.addColorStop(0.5,'#00ddff'); bg.addColorStop(1,'#003366');
    ctx.fillStyle = bg; ctx.shadowColor=c1; ctx.shadowBlur=8;
    ctx.beginPath(); ctx.moveTo(0,-30); ctx.lineTo(14,4); ctx.lineTo(18,10); ctx.lineTo(12,20); ctx.lineTo(8,22); ctx.lineTo(6,18); ctx.lineTo(0,22); ctx.lineTo(-6,18); ctx.lineTo(-8,22); ctx.lineTo(-12,20); ctx.lineTo(-18,10); ctx.lineTo(-14,4); ctx.closePath(); ctx.fill(); ctx.shadowBlur=0;
    const ag = ctx.createLinearGradient(0,-28,0,18);
    ag.addColorStop(0,'#00ddff'); ag.addColorStop(0.5,'#00aaff'); ag.addColorStop(1,'#0066cc');
    ctx.fillStyle=ag; ctx.beginPath(); ctx.moveTo(0,-28); ctx.lineTo(4,5); ctx.lineTo(0,18); ctx.lineTo(-4,5); ctx.closePath(); ctx.fill();
    const cg=ctx.createLinearGradient(0,-22,0,-2);
    cg.addColorStop(0,'#fff'); cg.addColorStop(0.5,'#aaddff'); cg.addColorStop(1,'#0066aa');
    ctx.fillStyle=cg; ctx.beginPath(); ctx.ellipse(0,-12,6,12,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle=c3; ctx.lineWidth=1.5; ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-2,-15,2.5,5,-0.3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#333'; ctx.beginPath(); ctx.arc(-5,-26,2.5,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(5,-26,2.5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=c3; ctx.beginPath(); ctx.arc(-5,-26,1.5,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(5,-26,1.5,0,Math.PI*2); ctx.fill();
  }

  _miniBlast(ctx) {
    const c1='#ff4444',c3='#ff8866';
    ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(3,-28); ctx.lineTo(18,8); ctx.lineTo(14,22); ctx.lineTo(-10,22); ctx.lineTo(-14,8); ctx.closePath(); ctx.fill();
    const bg=ctx.createLinearGradient(0,-32,0,24); bg.addColorStop(0,'#ff4444'); bg.addColorStop(0.5,'#ff8866'); bg.addColorStop(1,'#440000');
    ctx.fillStyle=bg; ctx.shadowColor=c1; ctx.shadowBlur=10;
    ctx.beginPath(); ctx.moveTo(0,-32); ctx.lineTo(16,0); ctx.lineTo(22,8); ctx.lineTo(18,16); ctx.lineTo(14,22); ctx.lineTo(8,24); ctx.lineTo(5,18); ctx.lineTo(0,22); ctx.lineTo(-5,18); ctx.lineTo(-8,24); ctx.lineTo(-14,22); ctx.lineTo(-18,16); ctx.lineTo(-22,8); ctx.lineTo(-16,0); ctx.closePath(); ctx.fill(); ctx.shadowBlur=0;
    const ag=ctx.createLinearGradient(0,-30,0,18); ag.addColorStop(0,'#ff8866'); ag.addColorStop(0.5,'#ff4444'); ag.addColorStop(1,'#aa0000');
    ctx.fillStyle=ag; ctx.beginPath(); ctx.moveTo(0,-30); ctx.lineTo(5,3); ctx.lineTo(0,18); ctx.lineTo(-5,3); ctx.closePath(); ctx.fill();
    const cg=ctx.createLinearGradient(0,-24,0,0); cg.addColorStop(0,'#fff'); cg.addColorStop(0.5,'#ffccaa'); cg.addColorStop(1,'#cc3300');
    ctx.fillStyle=cg; ctx.beginPath(); ctx.ellipse(0,-12,7,12,0,0,Math.PI*2); ctx.fill(); ctx.strokeStyle=c3; ctx.lineWidth=1.5; ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-2.5,-15,3,5,-0.3,0,Math.PI*2); ctx.fill();
    for(const gx of[-8,-3,3,8]){ctx.fillStyle='#222';ctx.beginPath();ctx.arc(gx,-28,3,0,Math.PI*2);ctx.fill();ctx.fillStyle=c3;ctx.beginPath();ctx.arc(gx,-28,1.8,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle='#444'; ctx.fillRect(-20,5,5,10); ctx.fillRect(15,5,5,10);
    ctx.fillStyle=c1; ctx.fillRect(-21,3,7,4); ctx.fillRect(14,3,7,4);
  }

  _miniSpeed(ctx) {
    const c1='#ffdd00',c3='#ffee66';
    ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(2,-30); ctx.lineTo(12,6); ctx.lineTo(8,18); ctx.lineTo(-6,18); ctx.lineTo(-10,6); ctx.closePath(); ctx.fill();
    const bg=ctx.createLinearGradient(0,-34,0,22); bg.addColorStop(0,'#ffdd00'); bg.addColorStop(0.5,'#ffee66'); bg.addColorStop(1,'#332200');
    ctx.fillStyle=bg; ctx.shadowColor=c1; ctx.shadowBlur=10;
    ctx.beginPath(); ctx.moveTo(0,-34); ctx.lineTo(8,-10); ctx.lineTo(14,0); ctx.lineTo(10,12); ctx.lineTo(7,18); ctx.lineTo(4,22); ctx.lineTo(0,20); ctx.lineTo(-4,22); ctx.lineTo(-7,18); ctx.lineTo(-10,12); ctx.lineTo(-14,0); ctx.lineTo(-8,-10); ctx.closePath(); ctx.fill(); ctx.shadowBlur=0;
    const ag=ctx.createLinearGradient(0,-32,0,16); ag.addColorStop(0,'#ffee66'); ag.addColorStop(0.5,'#ffdd00'); ag.addColorStop(1,'#cc8800');
    ctx.fillStyle=ag; ctx.beginPath(); ctx.moveTo(0,-32); ctx.lineTo(3,4); ctx.lineTo(0,16); ctx.lineTo(-3,4); ctx.closePath(); ctx.fill();
    const cg=ctx.createLinearGradient(0,-24,0,-2); cg.addColorStop(0,'#fff'); cg.addColorStop(0.5,'#ffffcc'); cg.addColorStop(1,'#cc9900');
    ctx.fillStyle=cg; ctx.beginPath(); ctx.ellipse(0,-13,5,13,0,0,Math.PI*2); ctx.fill(); ctx.strokeStyle=c3; ctx.lineWidth=1.5; ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-2,-16,2,6,-0.3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#333'; ctx.beginPath(); ctx.arc(-3,-30,2,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(3,-30,2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=c3; ctx.beginPath(); ctx.arc(-3,-30,1.2,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(3,-30,1.2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=c3; ctx.shadowColor=c3; ctx.shadowBlur=6;
    ctx.beginPath(); ctx.moveTo(-4,20); ctx.lineTo(-10,26); ctx.lineTo(-6,24); ctx.lineTo(-4,22); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(4,20); ctx.lineTo(10,26); ctx.lineTo(6,24); ctx.lineTo(4,22); ctx.closePath(); ctx.fill(); ctx.shadowBlur=0;
  }

  _miniDefense(ctx) {
    const c1='#00ff88',c3='#66ffaa';
    ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(2,-26); ctx.lineTo(20,10); ctx.lineTo(16,24); ctx.lineTo(-12,24); ctx.lineTo(-16,10); ctx.closePath(); ctx.fill();
    const bg=ctx.createLinearGradient(0,-28,0,26); bg.addColorStop(0,'#00ff88'); bg.addColorStop(0.5,'#66ffaa'); bg.addColorStop(1,'#003311');
    ctx.fillStyle=bg; ctx.shadowColor=c1; ctx.shadowBlur=10;
    ctx.beginPath(); ctx.moveTo(0,-28); ctx.lineTo(16,6); ctx.lineTo(22,12); ctx.lineTo(18,20); ctx.lineTo(14,24); ctx.lineTo(8,26); ctx.lineTo(5,20); ctx.lineTo(0,24); ctx.lineTo(-5,20); ctx.lineTo(-8,26); ctx.lineTo(-14,24); ctx.lineTo(-18,20); ctx.lineTo(-22,12); ctx.lineTo(-16,6); ctx.closePath(); ctx.fill(); ctx.shadowBlur=0;
    const ag=ctx.createLinearGradient(0,-26,0,20); ag.addColorStop(0,'#66ffaa'); ag.addColorStop(0.5,'#00ff88'); ag.addColorStop(1,'#008844');
    ctx.fillStyle=ag; ctx.beginPath(); ctx.moveTo(0,-26); ctx.lineTo(6,4); ctx.lineTo(0,20); ctx.lineTo(-6,4); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#008844'; ctx.globalAlpha=0.4; ctx.beginPath(); ctx.moveTo(0,-22); ctx.lineTo(8,2); ctx.lineTo(0,16); ctx.lineTo(-8,2); ctx.closePath(); ctx.fill(); ctx.globalAlpha=1;
    const cg=ctx.createLinearGradient(0,-22,0,2); cg.addColorStop(0,'#fff'); cg.addColorStop(0.5,'#ccffee'); cg.addColorStop(1,'#008844');
    ctx.fillStyle=cg; ctx.beginPath(); ctx.ellipse(0,-10,7,11,0,0,Math.PI*2); ctx.fill(); ctx.strokeStyle=c3; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-2.5,-13,3,5,-0.3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#333'; ctx.beginPath(); ctx.arc(-6,-24,3,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(6,-24,3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=c3; ctx.beginPath(); ctx.arc(-6,-24,1.8,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(6,-24,1.8,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=c3; ctx.shadowColor=c3; ctx.shadowBlur=6;
    ctx.beginPath(); ctx.arc(-20,10,5,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(20,10,5,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(-20,10,2.5,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(20,10,2.5,0,Math.PI*2); ctx.fill();
  }

  _renderLeaderboard(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(60, 350, 360, 220);
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(60, 350, 360, 220);

    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('排行榜', CONFIG.CANVAS_WIDTH / 2, 380);

    ctx.fillStyle = '#fff';
    ctx.font = '14px monospace';
    const sm = this.game.scoreManager;
    ctx.fillText(`最高分: ${sm.highScore}`, CONFIG.CANVAS_WIDTH / 2, 420);
    ctx.fillText(`累计击杀: ${sm.totalKills}`, CONFIG.CANVAS_WIDTH / 2, 450);
    ctx.fillText(`总局数: ${sm.gamesPlayed}`, CONFIG.CANVAS_WIDTH / 2, 480);

    ctx.fillStyle = '#888';
    ctx.font = '12px monospace';
    ctx.fillText('点击返回', CONFIG.CANVAS_WIDTH / 2, 530);
  }

  _renderHowToPlay(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(40, 320, 400, 280);
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(40, 320, 400, 280);

    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('操作说明', CONFIG.CANVAS_WIDTH / 2, 350);

    ctx.fillStyle = '#ccc';
    ctx.font = '13px monospace';
    ctx.textAlign = 'left';
    const lines = [
      '鼠标/触摸：拖拽控制飞机',
      '键盘：方向键/WASD 移动',
      'Space/B键：释放炸弹',
      'ESC/P键：暂停游戏',
      '',
      '道具：',
      '  P - 武器升级  B - 炸弹',
      '  S - 护盾      H - 生命',
      '  2x - 双倍分数  G - 金币',
      '',
      '连续击杀获得连击分数加成！',
    ];
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 60, 375 + i * 20);
    }

    ctx.fillStyle = '#888';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('点击返回', CONFIG.CANVAS_WIDTH / 2, 580);
  }
}