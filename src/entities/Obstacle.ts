import * as THREE from 'three';
import type { AABB } from '../systems/Collision';
import {
  createCactusModel,
  getCactusHitbox,
  type CactusVariant,
} from '../models/CactusModel';
import { createPterodactylModel } from '../models/PterodactylModel';
import { PTERO_HEIGHTS } from '../utils/constants';

export type ObstacleType = 'cactus-small' | 'cactus-large' | 'cactus-double' | 'ptero';

export class Obstacle {
  active = false;
  readonly group = new THREE.Group();
  type: ObstacleType = 'cactus-small';
  x = 0;
  private pteroUpdate: ((dt: number) => void) | null = null;
  private scaleJitter = 1;
  private pteroHeight: number = PTERO_HEIGHTS.mid;

  constructor(private scene: THREE.Scene) {
    this.group.visible = false;
    scene.add(this.group);
  }

  spawn(
    type: ObstacleType,
    x: number,
    cactusColor: number,
    pteroColor: number,
    pteroHeightKey?: 'low' | 'mid' | 'high',
  ): void {
    this.clearMeshes();
    this.type = type;
    this.x = x;
    this.active = true;
    this.group.visible = true;
    this.group.position.set(x, 0, 0);
    this.scaleJitter = 0.9 + Math.random() * 0.2;

    if (type.startsWith('cactus')) {
      const variant: CactusVariant =
        type === 'cactus-small'
          ? 'small'
          : type === 'cactus-large'
            ? 'large'
            : 'double';
      const cactus = createCactusModel(variant, cactusColor, this.scaleJitter);
      this.group.add(cactus);
      this.pteroUpdate = null;
    } else {
      const ptero = createPterodactylModel(pteroColor);
      this.pteroHeight =
        pteroHeightKey === 'low'
          ? PTERO_HEIGHTS.low
          : pteroHeightKey === 'high'
            ? PTERO_HEIGHTS.high
            : PTERO_HEIGHTS.mid;
      this.group.position.y = this.pteroHeight;
      this.group.add(ptero.group);
      this.pteroUpdate = ptero.update;
    }
  }

  private clearMeshes(): void {
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      child.traverse((obj: THREE.Object3D) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m: THREE.Material) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    }
  }

  despawn(): void {
    this.active = false;
    this.group.visible = false;
    this.clearMeshes();
    this.pteroUpdate = null;
  }

  update(dt: number, scrollSpeed: number): void {
    if (!this.active) return;
    this.x -= scrollSpeed * dt;
    this.group.position.x = this.x;
    this.pteroUpdate?.(dt);
  }

  isOffScreen(): boolean {
    return this.x < -8;
  }

  getHitbox(): AABB {
    if (this.type.startsWith('cactus')) {
      const variant: CactusVariant =
        this.type === 'cactus-small'
          ? 'small'
          : this.type === 'cactus-large'
            ? 'large'
            : 'double';
      const box = getCactusHitbox(variant, this.x, this.scaleJitter);
      return {
        minX: box.minX + 0.05,
        maxX: box.maxX - 0.05,
        minY: box.minY,
        maxY: box.maxY - 0.05,
      };
    }

    const halfW = 0.45;
    const halfH = 0.2;
    const cy = this.pteroHeight;
    return {
      minX: this.x - halfW,
      maxX: this.x + halfW,
      minY: cy - halfH,
      maxY: cy + halfH,
    };
  }
}
