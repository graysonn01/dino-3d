import * as THREE from 'three';
import { COLORS } from '../utils/constants';

interface Cloud {
  mesh: THREE.Mesh;
  speed: number;
}

export class Background {
  private hills: THREE.Mesh[] = [];
  private clouds: Cloud[] = [];
  private hillMaterial: THREE.MeshLambertMaterial;
  private cloudMaterial: THREE.MeshLambertMaterial;

  constructor(private scene: THREE.Scene) {
    this.hillMaterial = new THREE.MeshLambertMaterial({
      color: COLORS.day.hill,
    });
    this.cloudMaterial = new THREE.MeshLambertMaterial({
      color: COLORS.day.cloud,
    });

    for (let i = 0; i < 4; i++) {
      const hill = new THREE.Mesh(
        new THREE.BoxGeometry(2.5 + Math.random(), 0.4 + Math.random() * 0.3, 0.3),
        this.hillMaterial,
      );
      hill.position.set(5 + i * 6 + Math.random() * 3, 0.25, -1.5);
      this.hills.push(hill);
      scene.add(hill);
    }

    for (let i = 0; i < 3; i++) {
      const cloud = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.25, 0.5),
        this.cloudMaterial,
      );
      cloud.position.set(3 + i * 8, 3.5 + Math.random(), -2);
      this.clouds.push({ mesh: cloud, speed: 0.3 + Math.random() * 0.2 });
      scene.add(cloud);
    }
  }

  update(dt: number, gameSpeed: number): void {
    const hillSpeed = gameSpeed * 0.15;
    for (const hill of this.hills) {
      hill.position.x -= hillSpeed * dt;
      if (hill.position.x < -6) {
        hill.position.x = 22 + Math.random() * 8;
      }
    }

    for (const c of this.clouds) {
      c.mesh.position.x -= c.speed * gameSpeed * 0.08 * dt;
      if (c.mesh.position.x < -6) {
        c.mesh.position.x = 24 + Math.random() * 6;
        c.mesh.position.y = 3 + Math.random() * 1.5;
      }
    }
  }

  setNightMode(night: boolean): void {
    const palette = night ? COLORS.night : COLORS.day;
    this.hillMaterial.color.setHex(palette.hill);
    this.cloudMaterial.color.setHex(palette.cloud);
  }

  dispose(): void {
    for (const hill of this.hills) {
      this.scene.remove(hill);
      hill.geometry.dispose();
    }
    for (const c of this.clouds) {
      this.scene.remove(c.mesh);
      c.mesh.geometry.dispose();
    }
    this.hillMaterial.dispose();
    this.cloudMaterial.dispose();
  }
}
