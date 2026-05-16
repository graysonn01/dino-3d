import * as THREE from 'three';

export interface PterodactylModel {
  group: THREE.Group;
  update: (dt: number) => void;
}

export function createPterodactylModel(color: number): PterodactylModel {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.25), mat);
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.16), mat);
  head.position.set(0.32, 0.04, 0);
  head.castShadow = true;
  group.add(head);

  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.1), mat);
  beak.position.set(0.46, 0.02, 0);
  group.add(beak);

  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.04, 0.5), mat);
  wingL.position.set(-0.05, 0.08, 0.28);
  wingL.name = 'wingL';
  wingL.castShadow = true;
  group.add(wingL);

  const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.04, 0.5), mat);
  wingR.position.set(-0.05, 0.08, -0.28);
  wingR.name = 'wingR';
  wingR.castShadow = true;
  group.add(wingR);

  let t = 0;

  function update(dt: number) {
    t += dt;
    const flap = Math.sin(t * 14) * 0.5;
    const wingLMesh = group.getObjectByName('wingL') as THREE.Mesh;
    const wingRMesh = group.getObjectByName('wingR') as THREE.Mesh;
    if (wingLMesh && wingRMesh) {
      wingLMesh.rotation.x = flap;
      wingRMesh.rotation.x = -flap;
    }
  }

  return { group, update };
}
