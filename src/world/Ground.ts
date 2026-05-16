import * as THREE from 'three';
import { COLORS, GROUND } from '../utils/constants';

export class Ground {
  private segments: THREE.Mesh[] = [];
  private line: THREE.Line;
  private material: THREE.MeshLambertMaterial;
  private lineMaterial: THREE.LineBasicMaterial;
  private scrollOffset = 0;

  constructor(private scene: THREE.Scene) {
    this.material = new THREE.MeshLambertMaterial({
      color: COLORS.day.ground,
    });
    this.lineMaterial = new THREE.LineBasicMaterial({
      color: COLORS.day.groundLine,
    });

    for (let i = 0; i < GROUND.segmentCount; i++) {
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(GROUND.segmentLength, 0.15, GROUND.width),
        this.material,
      );
      seg.receiveShadow = true;
      seg.position.set(
        i * GROUND.segmentLength - GROUND.segmentLength,
        -0.075,
        0,
      );
      this.segments.push(seg);
      scene.add(seg);
    }

    const points = [
      new THREE.Vector3(-20, 0, 0),
      new THREE.Vector3(40, 0, 0),
    ];
    this.line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      this.lineMaterial,
    );
    scene.add(this.line);
  }

  update(dt: number, speed: number): void {
    this.scrollOffset += speed * dt;

    while (this.scrollOffset >= GROUND.segmentLength) {
      this.scrollOffset -= GROUND.segmentLength;
      const first = this.segments.shift()!;
      const lastX = this.segments[this.segments.length - 1].position.x;
      first.position.x = lastX + GROUND.segmentLength;
      this.segments.push(first);
    }

    for (let i = 0; i < this.segments.length; i++) {
      const baseX = (i - 1) * GROUND.segmentLength;
      this.segments[i].position.x = baseX - this.scrollOffset;
    }
  }

  setNightMode(night: boolean): void {
    const palette = night ? COLORS.night : COLORS.day;
    this.material.color.setHex(palette.ground);
    this.lineMaterial.color.setHex(palette.groundLine);
  }

  dispose(): void {
    for (const seg of this.segments) {
      this.scene.remove(seg);
      seg.geometry.dispose();
    }
    this.material.dispose();
    this.line.geometry.dispose();
    this.lineMaterial.dispose();
    this.scene.remove(this.line);
  }
}
