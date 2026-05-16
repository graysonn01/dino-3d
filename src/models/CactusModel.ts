import * as THREE from 'three';

export type CactusVariant = 'small' | 'large' | 'double';

export function createCactusModel(
  variant: CactusVariant,
  color: number,
  scaleJitter = 1,
): THREE.Group {
  const root = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color });

  function addTrunk(
    parent: THREE.Group,
    height: number,
    x: number,
    withArms: boolean,
  ) {
    const trunk = new THREE.Mesh(
      new THREE.BoxGeometry(0.22 * scaleJitter, height, 0.22 * scaleJitter),
      mat,
    );
    trunk.position.set(x, height / 2, 0);
    trunk.castShadow = true;
    parent.add(trunk);

    if (withArms) {
      const armH = height * 0.35;
      const armY = height * 0.55;

      const armL = new THREE.Mesh(
        new THREE.BoxGeometry(0.16 * scaleJitter, armH, 0.16 * scaleJitter),
        mat,
      );
      armL.position.set(x - 0.2 * scaleJitter, armY, 0);
      armL.castShadow = true;
      parent.add(armL);

      const armR = new THREE.Mesh(
        new THREE.BoxGeometry(0.16 * scaleJitter, armH, 0.16 * scaleJitter),
        mat,
      );
      armR.position.set(x + 0.2 * scaleJitter, armY + armH * 0.15, 0);
      armR.castShadow = true;
      parent.add(armR);
    }
  }

  switch (variant) {
    case 'small':
      addTrunk(root, 0.55 * scaleJitter, 0, false);
      break;
    case 'large':
      addTrunk(root, 0.95 * scaleJitter, 0, true);
      break;
    case 'double':
      addTrunk(root, 0.7 * scaleJitter, -0.28, false);
      addTrunk(root, 0.85 * scaleJitter, 0.28, true);
      break;
  }

  return root;
}

export function getCactusHitbox(
  variant: CactusVariant,
  x: number,
  scaleJitter: number,
): { minX: number; maxX: number; minY: number; maxY: number } {
  const h =
    variant === 'small'
      ? 0.55
      : variant === 'large'
        ? 0.95
        : 0.85;
  const height = h * scaleJitter;
  const halfW =
    variant === 'double' ? 0.5 * scaleJitter : 0.15 * scaleJitter;

  return {
    minX: x - halfW,
    maxX: x + halfW,
    minY: 0,
    maxY: height,
  };
}
