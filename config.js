// 全局配置
const CONFIG = {
  CANVAS_WIDTH: 480,
  CANVAS_HEIGHT: 800,

  PLAYER_SPEED: 6,
  PLAYER_MAX_HP: 5,
  PLAYER_INVINCIBLE_TIME: 2000,
  PLAYER_HITBOX_SIZE: 6,

  MAX_WEAPON_LEVEL: 7,
  BULLET_SPEED: 10,
  BOMB_MAX: 5,
  BOMB_INITIAL: 3,

  ENEMY_MAX_ON_SCREEN: 20,
  SPAWN_INTERVAL: 800,
  SPAWN_INTERVAL_MIN: 300,

  BOSS_WAVE_INTERVAL: 10,
  BOSS_PHASE_TRANSITION: 1500,

  POWERUP_FALL_SPEED: 2,
  POWERUP_DROP_CHANCE: 0.05,

  COMBO_TIMEOUT: 1500,
  COMBO_MAX_MULTIPLIER: 5.0,
  COMBO_STEP: 10,

  PARTICLE_MAX: 300,
  PARTICLE_GRAVITY: 0.1,

  STAR_LAYERS: 3,
  STAR_SPEEDS: [0.5, 1.0, 2.0],
  STAR_COUNTS: [80, 50, 20],

  DIFFICULTY_SCALING: {
    enemySpeedMultiplier: 0.02,
    enemyHPMultiplier: 0.03,
    spawnRateDecrease: 0.02,
    bulletSpeedMultiplier: 0.015,
  },

  // 武器等级配置 [弹数, 扇形角度, 射速(ms), 伤害倍率, 追踪导弹间隔(ms), 追踪导弹数]
  WEAPON_CONFIG: [
    null,
    { bullets: 1, spread: 0, fireRate: 200, damage: 1, homingInterval: 0, homingCount: 0 },
    { bullets: 2, spread: 10, fireRate: 180, damage: 1, homingInterval: 0, homingCount: 0 },
    { bullets: 3, spread: 30, fireRate: 220, damage: 1.2, homingInterval: 0, homingCount: 0 },
    { bullets: 4, spread: 40, fireRate: 150, damage: 1.2, homingInterval: 0, homingCount: 0 },
    { bullets: 5, spread: 50, fireRate: 150, damage: 1.5, homingInterval: 1500, homingCount: 2 },
    { bullets: 7, spread: 60, fireRate: 120, damage: 1.8, homingInterval: 1000, homingCount: 4 },
    { bullets: 9, spread: 70, fireRate: 100, damage: 2.5, homingInterval: 800, homingCount: 6 },
  ],

  // 敌机类型
  ENEMY_TYPES: {
    small: { hp: 1, speed: 3, score: 100, size: 18,
      skins: ['#ff4444','#ff6644','#ff8844','#ffaa44','#ff4466','#ff4488'] },
    medium: { hp: 2, speed: 2, score: 200, size: 24,
      skins: ['#ff8844','#ff6600','#ff4444','#44aaff','#44ff88','#ff44aa'] },
    elite: { hp: 8, speed: 2, score: 1000, size: 30,
      skins: ['#ff44ff','#aa44ff','#44aaff','#ffaa00','#ff4488','#44ffcc'] },
    scout: { hp: 1, speed: 5, score: 150, size: 16,
      skins: ['#44ff44','#44ff88','#88ff44','#44ffcc','#88ff88','#aaff44'] },
    tank: { hp: 6, speed: 1.5, score: 500, size: 34,
      skins: ['#ff8844','#cc6600','#aa4400','#ffaa66','#ff6644','#886644'] },
    missile: { hp: 1, speed: 6, score: 300, size: 14,
      skins: ['#ff2222','#ff4444','#ff0000','#cc0000','#ff5555','#ff3300'] },
    meteor: { hp: 3, speed: 4, score: 50, size: 22,
      skins: ['#888888','#777777','#999999','#666666','#aaaaaa','#8a8a8a'] },
  },

  // Boss 配置
  BOSSES: [
    {
      name: '护卫舰「铁幕」',
      phases: 2,
      hpPerPhase: [50, 80],
      color: '#ff6600',
      size: 60,
      patterns: ['circle', 'spread', 'laser'],
    },
    {
      name: '巡洋舰「深渊」',
      phases: 3,
      hpPerPhase: [80, 100, 120],
      color: '#cc00ff',
      size: 70,
      patterns: ['circle', 'spread', 'spiral', 'homing'],
    },
    {
      name: '母舰「湮灭」',
      phases: 4,
      hpPerPhase: [100, 120, 150, 200],
      color: '#ff0044',
      size: 80,
      patterns: ['circle', 'spread', 'spiral', 'homing', 'laser', 'wall', 'summon'],
    },
  ],

  // 道具类型
  POWERUP_TYPES: {
    weapon: { color: '#00aaff', label: 'P', effect: 'weapon' },
    bomb: { color: '#ff8800', label: 'B', effect: 'bomb' },
    shield: { color: '#00ff88', label: 'S', effect: 'shield' },
    health: { color: '#ff4444', label: 'H', effect: 'health' },
    doubleScore: { color: '#ffdd00', label: '2x', effect: 'doubleScore' },
    coin: { color: '#ffdd00', label: 'G', effect: 'coin' },
    speed: { color: '#44ddff', label: 'Z', effect: 'speed' },
    magnet: { color: '#ff44ff', label: 'M', effect: 'magnet' },
    freeze: { color: '#88ccff', label: 'F', effect: 'freeze' },
    nuke: { color: '#ff2222', label: 'N', effect: 'nuke' },
  },

  POWERUP_DROP_WEIGHTS: {
    weapon: 12, bomb: 8, shield: 6, health: 4, doubleScore: 8, coin: 18,
    speed: 6, magnet: 6, freeze: 5, nuke: 3,
  },

  // 战机类型
  FIGHTER_TYPES: {
    default: {
      name: '默认战机',
      desc: '平衡型，各项属性均衡',
      image: 'assets/images/fighter_default.png',
      speed: 6,
      hp: 5,
      damageMultiplier: 1.0,
      color: '#00aaff',
      initialWeapon: 1,
    },
    blast: {
      name: '爆破战机',
      desc: '攻击型，火力强大',
      image: 'assets/images/fighter_blast.png',
      speed: 5,
      hp: 4,
      damageMultiplier: 1.3,
      color: '#ff4444',
      initialWeapon: 2,
    },
    speed: {
      name: '闪电战机',
      desc: '速度型，移动速度快',
      image: 'assets/images/fighter_speed.png',
      speed: 8,
      hp: 3,
      damageMultiplier: 0.8,
      color: '#ffdd00',
      initialWeapon: 1,
    },
    defense: {
      name: '守护战机',
      desc: '防御型，生命值高',
      image: 'assets/images/fighter_defense.png',
      speed: 4,
      hp: 7,
      damageMultiplier: 0.9,
      color: '#00ff88',
      initialWeapon: 1,
    },
  },

  // 音效
  SOUND_ENABLED: true,
  MUSIC_ENABLED: true,
};