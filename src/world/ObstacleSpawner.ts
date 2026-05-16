import type { Obstacle, ObstacleType } from '../entities/Obstacle';
import { SPAWN } from '../utils/constants';

const OBSTACLE_TYPES: ObstacleType[] = [
  'cactus-small',
  'cactus-large',
  'cactus-double',
  'ptero',
];

export class ObstacleSpawner {
  private pool: Obstacle[] = [];
  private active: Obstacle[] = [];
  private spawnTimer = 0;
  private nextInterval = 1.5;
  private lastSpawnX = 0;
  private enabled = false;

  constructor(
    poolSize: number,
    private createObstacle: () => Obstacle,
  ) {
    for (let i = 0; i < poolSize; i++) {
      this.pool.push(createObstacle());
    }
    this.resetTimer();
  }

  private resetTimer(): void {
    this.nextInterval =
      SPAWN.minInterval +
      Math.random() * (SPAWN.maxInterval - SPAWN.minInterval);
    this.spawnTimer = 0;
  }

  start(): void {
    this.enabled = true;
    this.lastSpawnX = 18;
    this.resetTimer();
  }

  stop(): void {
    this.enabled = false;
  }

  reset(): void {
    for (const o of this.active) {
      o.despawn();
    }
    this.active = [];
    this.lastSpawnX = 18;
    this.resetTimer();
    this.enabled = false;
  }

  update(
    dt: number,
    scrollSpeed: number,
    spawnX: number,
    cactusColor: number,
    pteroColor: number,
  ): Obstacle[] {
    for (const o of this.active) {
      o.update(dt, scrollSpeed);
      if (o.isOffScreen()) {
        o.despawn();
      }
    }
    this.active = this.active.filter((o) => o.active);

    if (!this.enabled) return this.active;

    this.spawnTimer += dt;
    if (this.spawnTimer >= this.nextInterval) {
      const gap =
        SPAWN.minGap + Math.random() * (SPAWN.maxGap - SPAWN.minGap);
      const x = Math.max(spawnX, this.lastSpawnX + gap);
      const obstacle = this.pool.find((o) => !o.active);
      if (obstacle) {
        const type =
          OBSTACLE_TYPES[Math.floor(Math.random() * OBSTACLE_TYPES.length)];
        let pteroKey: 'low' | 'mid' | 'high' | undefined;
        if (type === 'ptero') {
          const keys = ['low', 'mid', 'high'] as const;
          pteroKey = keys[Math.floor(Math.random() * keys.length)];
        }
        obstacle.spawn(type, x, cactusColor, pteroColor, pteroKey);
        this.active.push(obstacle);
        this.lastSpawnX = x;
      }
      this.resetTimer();
    }

    return this.active;
  }

  getActive(): Obstacle[] {
    return this.active;
  }
}
