import * as THREE from 'three';

export type DinoPose = 'run' | 'jump' | 'duck' | 'dead';

export interface DinoModel {
  group: THREE.Group;
  setPose: (pose: DinoPose) => void;
  update: (dt: number, speed: number) => void;
}

function box(
  w: number,
  h: number,
  d: number,
  color: number,
  castShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color }),
  );
  mesh.castShadow = castShadow;
  mesh.receiveShadow = false;
  return mesh;
}

export function createDinoModel(color: number): DinoModel {
  const group = new THREE.Group();

  const torso = box(0.55, 0.45, 0.35, color);
  torso.position.set(0, 0.55, 0);
  group.add(torso);

  const neck = box(0.2, 0.25, 0.28, color);
  neck.position.set(0.32, 0.78, 0);
  group.add(neck);

  const head = box(0.42, 0.32, 0.3, color);
  head.position.set(0.58, 0.88, 0);
  head.name = 'head';
  group.add(head);

  const snout = box(0.22, 0.14, 0.22, color);
  snout.position.set(0.82, 0.84, 0);
  snout.name = 'snout';
  group.add(snout);

  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 8, 8),
    new THREE.MeshLambertMaterial({ color: 0xffffff }),
  );
  eye.position.set(0.72, 0.95, 0.12);
  eye.name = 'eye';
  group.add(eye);

  const armL = box(0.12, 0.1, 0.1, color);
  armL.position.set(0.35, 0.62, 0.18);
  group.add(armL);

  const armR = box(0.12, 0.1, 0.1, color);
  armR.position.set(0.35, 0.62, -0.18);
  group.add(armR);

  const tail1 = box(0.2, 0.15, 0.2, color);
  tail1.position.set(-0.38, 0.58, 0);
  tail1.name = 'tail1';
  group.add(tail1);

  const tail2 = box(0.18, 0.12, 0.16, color);
  tail2.position.set(-0.55, 0.62, 0);
  tail2.name = 'tail2';
  group.add(tail2);

  const legFL = box(0.14, 0.35, 0.14, color);
  legFL.position.set(0.18, 0.18, 0.12);
  legFL.name = 'legFL';
  group.add(legFL);

  const legFR = box(0.14, 0.35, 0.14, color);
  legFR.position.set(0.18, 0.18, -0.12);
  legFR.name = 'legFR';
  group.add(legFR);

  const legBL = box(0.14, 0.35, 0.14, color);
  legBL.position.set(-0.12, 0.18, 0.12);
  legBL.name = 'legBL';
  group.add(legBL);

  const legBR = box(0.14, 0.35, 0.14, color);
  legBR.position.set(-0.12, 0.18, -0.12);
  legBR.name = 'legBR';
  group.add(legBR);

  let pose: DinoPose = 'run';
  let animTime = 0;
  const baseY = 0;

  const legs = [legFL, legFR, legBL, legBR] as THREE.Mesh[];

  function setPose(p: DinoPose) {
    pose = p;
    group.rotation.z = p === 'dead' ? -0.4 : 0;

    if (p === 'duck') {
      group.scale.set(1.15, 0.55, 1);
      group.position.y = baseY - 0.15;
      head.position.y = 0.72;
      snout.position.y = 0.68;
      eye.position.y = 0.78;
    } else {
      group.scale.set(1, 1, 1);
      group.position.y = baseY;
      head.position.y = 0.88;
      snout.position.y = 0.84;
      eye.position.y = 0.95;
    }

    if (p === 'jump') {
      for (const leg of legs) {
        leg.rotation.x = -0.6;
      }
    }
  }

  function update(dt: number, speed: number) {
    animTime += dt * speed * 0.8;

    if (pose === 'run') {
      const swing = Math.sin(animTime * 12) * 0.55;
      legFL.rotation.x = swing;
      legBR.rotation.x = swing;
      legFR.rotation.x = -swing;
      legBL.rotation.x = -swing;

      const tail1Mesh = group.getObjectByName('tail1') as THREE.Mesh;
      const tail2Mesh = group.getObjectByName('tail2') as THREE.Mesh;
      if (tail1Mesh && tail2Mesh) {
        tail1Mesh.rotation.z = Math.sin(animTime * 8) * 0.15;
        tail2Mesh.rotation.z = Math.sin(animTime * 8 + 0.5) * 0.2;
      }
    }
  }

  setPose('run');

  return { group, setPose, update };
}
