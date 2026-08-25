// 分数管理
class ScoreManager {
  constructor() {
    this.highScore = parseInt(localStorage.getItem('planeWar_highScore') || '0');
    this.totalKills = parseInt(localStorage.getItem('planeWar_totalKills') || '0');
    this.gamesPlayed = parseInt(localStorage.getItem('planeWar_gamesPlayed') || '0');
  }

  saveScore(score) {
    if (score > this.highScore) {
      this.highScore = score;
      localStorage.setItem('planeWar_highScore', score.toString());
    }
  }

  addKills(kills) {
    this.totalKills += kills;
    localStorage.setItem('planeWar_totalKills', this.totalKills.toString());
  }

  addGame() {
    this.gamesPlayed++;
    localStorage.setItem('planeWar_gamesPlayed', this.gamesPlayed.toString());
  }

  getComboMultiplier(combo) {
    if (combo < CONFIG.COMBO_STEP) return 1;
    const multiplier = 1 + Math.floor(combo / CONFIG.COMBO_STEP) * 0.1;
    return Math.min(multiplier, CONFIG.COMBO_MAX_MULTIPLIER);
  }
}