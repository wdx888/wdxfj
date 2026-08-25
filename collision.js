// 碰撞检测
class CollisionSystem {
  // 矩形碰撞
  static rectCollide(a, b) {
    const aBounds = a.getBounds();
    const bBounds = b.getBounds();
    return (
      aBounds.x < bBounds.x + bBounds.width &&
      aBounds.x + aBounds.width > bBounds.x &&
      aBounds.y < bBounds.y + bBounds.height &&
      aBounds.y + aBounds.height > bBounds.y
    );
  }

  // 圆形碰撞
  static circleCollide(a, b, radiusA, radiusB) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    return dist < (radiusA + radiusB);
  }

  // 玩家子弹 vs 敌机
  static checkBulletEnemy(bullets, enemies) {
    for (let i = bullets.length - 1; i >= 0; i--) {
      const bullet = bullets[i];
      if (!bullet.active || bullet.owner !== 'player') continue;

      for (let j = enemies.length - 1; j >= 0; j--) {
        const enemy = enemies[j];
        if (!enemy.active) continue;

        if (CollisionSystem.rectCollide(bullet, enemy)) {
          bullet.active = false;
          enemy.hit(bullet.damage);
          break;
        }
      }
    }
  }

  // 敌人子弹 vs 玩家
  static checkBulletPlayer(bullets, player) {
    if (!player.active || player.invincible) return;

    for (let i = bullets.length - 1; i >= 0; i--) {
      const bullet = bullets[i];
      if (!bullet.active || bullet.owner !== 'enemy') continue;

      const dx = bullet.x - player.x;
      const dy = bullet.y - player.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CONFIG.PLAYER_HITBOX_SIZE + bullet.width / 2) {
        bullet.active = false;
        player.hit(1);
      }
    }
  }

  // 玩家 vs 敌机
  static checkPlayerEnemy(player, enemies) {
    if (!player.active || player.invincible) return;

    for (let j = enemies.length - 1; j >= 0; j--) {
      const enemy = enemies[j];
      if (!enemy.active) continue;

      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CONFIG.PLAYER_HITBOX_SIZE + enemy.width / 2) {
        player.hit(1);
        enemy.hp = 0;
        enemy.active = false;
        enemy.onDeath();
      }
    }
  }

  // 玩家 vs 道具
  static checkPlayerPowerUp(player, powerUps) {
    for (let i = powerUps.length - 1; i >= 0; i--) {
      const pu = powerUps[i];
      if (!pu.active) continue;

      const dx = player.x - pu.x;
      const dy = player.y - pu.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 30) {
        pu.active = false;
        pu.apply(player);
      }
    }
  }
}