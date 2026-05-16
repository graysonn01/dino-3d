export const COLORS = {
  day: {
    sky: 0xf7f7f7,
    ground: 0xe8e8e8,
    groundLine: 0x535353,
    dino: 0x535353,
    cactus: 0x0f9d58,
    ptero: 0x535353,
    cloud: 0xd3d3d3,
    hill: 0xe0e0e0,
  },
  night: {
    sky: 0x212121,
    ground: 0x2a2a2a,
    groundLine: 0x888888,
    dino: 0xc4c4c4,
    cactus: 0x0a7a45,
    ptero: 0xc4c4c4,
    cloud: 0x444444,
    hill: 0x333333,
  },
} as const;

export const PHYSICS = {
  gravity: -42,
  jumpVelocity: 14,
  groundY: 0,
} as const;

export const PLAYER = {
  x: 0,
  runHeight: 0.9,
  duckHeight: 0.5,
  width: 0.9,
  depth: 0.4,
} as const;

export const SPEED = {
  initial: 8,
  max: 22,
  rampPerSecond: 0.35,
} as const;

export const SPAWN = {
  minGap: 3.5,
  maxGap: 7,
  minInterval: 0.9,
  maxInterval: 2.2,
} as const;

export const PTERO_HEIGHTS = {
  low: 1.1,
  mid: 1.8,
  high: 2.5,
} as const;

export const NIGHT_SCORE_INTERVAL = 700;

export const GROUND = {
  segmentLength: 4,
  segmentCount: 12,
  width: 2,
} as const;

export const HI_SCORE_KEY = 'dino3d-hi-score';
