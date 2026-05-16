import * as THREE from 'three';
import type { AABB } from '../systems/Collision';
import { createDinoModel } from '../models/DinoModel';
import { PHYSICS, PLAYER } from '../utils/constants';

export class Player {
  readonly group: THREE.Group;
  private model: ReturnType<typeof createDinoModel>;
  private y = PHYSICS.groundY;
  private vy = 0;
  private grounded = true;
  private ducking = false;
  private dead = false;

  constructor(parent: THREE.Scene, color: number) {
    this.model = createDinoModel(color);
    this.group = this.model.group;
    this.group.position.set(PLAYER.x, PHYSICS.groundY, 0);
    parent.add(this.group);
  }

  get positionY(): number {
    return this.y;
  }

  isGrounded(): boolean {
    return this.grounded;
  }

  isDead(): boolean {
    return this.dead;
  }

  jump(): void {
    if (!this.grounded || this.dead) return;
    this.vy = PHYSICS.jumpVelocity;
    this.grounded = false;
    this.model.setPose('jump');
  }

  setDucking(duck: boolean): void {
    if (this.dead || !this.grounded) {
      this.ducking = false;
      return;
    }
    this.ducking = duck;
    this.model.setPose(duck ? 'duck' : 'run');
  }

  die(): void {
    this.dead = true;
    this.model.setPose('dead');
  }

  reset(): void {
    this.y = PHYSICS.groundY;
    this.vy = 0;
    this.grounded = true;
    this.ducking = false;
    this.dead = false;
    this.group.position.y = this.y;
    this.model.setPose('run');
  }

  update(dt: number, speed: number): void {
    if (this.dead) return;

    if (!this.grounded) {
      this.vy += PHYSICS.gravity * dt;
      this.y += this.vy * dt;

      if (this.y <= PHYSICS.groundY) {
        this.y = PHYSICS.groundY;
        this.vy = 0;
        this.grounded = true;
        this.model.setPose(this.ducking ? 'duck' : 'run');
      }
    }

    this.group.position.y = this.y;
    this.model.update(dt, speed);
  }

  getHitbox(): AABB {
    const h = this.ducking ? PLAYER.duckHeight : PLAYER.runHeight;
    const halfW = PLAYER.width / 2;
    const cx = PLAYER.x;

    return {
      minX: cx - halfW + 0.1,
      maxX: cx + halfW - 0.1,
      minY: this.y,
      maxY: this.y + h,
    };
  }

  setColor(color: number): void {
    this.group.traverse((obj: THREE.Object3D) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshLambertMaterial) {
        if (obj.material.color.getHex() !== 0xffffff) {
          obj.material.color.setHex(color);
        }
      }
    });
  }
}
