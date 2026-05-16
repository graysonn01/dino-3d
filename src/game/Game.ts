import * as THREE from 'three';
import { Player } from '../entities/Player';
import { Obstacle } from '../entities/Obstacle';
import { Ground } from '../world/Ground';
import { Background } from '../world/Background';
import { ObstacleSpawner } from '../world/ObstacleSpawner';
import { Input } from '../systems/Input';
import { aabbOverlap } from '../systems/Collision';
import { HUD } from '../ui/HUD';
import {
  COLORS,
  NIGHT_SCORE_INTERVAL,
  SPEED,
} from '../utils/constants';

type GameState = 'idle' | 'playing' | 'gameOver';

export class Game {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private clock = new THREE.Clock();
  private state: GameState = 'idle';
  private input: Input;
  private player: Player;
  private ground: Ground;
  private background: Background;
  private spawner: ObstacleSpawner;
  private hud: HUD;
  private ambientLight: THREE.AmbientLight;
  private dirLight: THREE.DirectionalLight;

  private speed: number = SPEED.initial;
  private distance = 0;
  private nightMode = false;
  private animationId = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(COLORS.day.sky);
    this.scene.fog = new THREE.Fog(COLORS.day.sky, 15, 45);

    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    this.camera.position.set(-2, 3.5, 12);
    this.camera.lookAt(2, 1.2, 0);

    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    this.dirLight.position.set(5, 12, 8);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 0.5;
    this.dirLight.shadow.camera.far = 40;
    this.dirLight.shadow.camera.left = -15;
    this.dirLight.shadow.camera.right = 15;
    this.dirLight.shadow.camera.top = 10;
    this.dirLight.shadow.camera.bottom = -2;
    this.scene.add(this.dirLight);

    this.input = new Input(canvas);
    this.player = new Player(this.scene, COLORS.day.dino);
    this.ground = new Ground(this.scene);
    this.background = new Background(this.scene);
    this.spawner = new ObstacleSpawner(8, () => new Obstacle(this.scene));
    this.hud = new HUD();

    this.onResize();
    window.addEventListener('resize', this.onResize);
    canvas.addEventListener('click', () => this.onCanvasClick());

    this.loop();
  }

  private onResize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };

  private onCanvasClick(): void {
    if (this.state === 'idle' || this.state === 'gameOver') {
      this.tryStartOrRestart();
    }
  };

  private tryStartOrRestart(): void {
    if (this.state === 'idle') {
      this.startGame();
    } else if (this.state === 'gameOver') {
      this.restartGame();
    }
  }

  private startGame(): void {
    this.state = 'playing';
    this.speed = SPEED.initial;
    this.distance = 0;
    this.hud.hideGameOver();
    this.hud.setIdleMessage(false);
    this.spawner.start();
    this.clock.getDelta();
  }

  private restartGame(): void {
    this.player.reset();
    this.spawner.reset();
    this.speed = SPEED.initial;
    this.distance = 0;
    this.hud.hideGameOver();
    this.startGame();
  }

  private endGame(): void {
    this.state = 'gameOver';
    this.spawner.stop();
    this.player.die();
    this.hud.showGameOver(this.distance);
  }

  private applyNightMode(night: boolean): void {
    if (this.nightMode === night) return;
    this.nightMode = night;
    const palette = night ? COLORS.night : COLORS.day;

    this.scene.background = new THREE.Color(palette.sky);
    if (this.scene.fog) {
      (this.scene.fog as THREE.Fog).color.setHex(palette.sky);
    }

    this.ambientLight.intensity = night ? 0.35 : 0.65;
    this.dirLight.intensity = night ? 0.45 : 0.85;

    this.player.setColor(palette.dino);
    this.ground.setNightMode(night);
    this.background.setNightMode(night);
    this.hud.setNightMode(night);
  }

  private updateNightFromScore(): void {
    const cycle = Math.floor(this.distance / NIGHT_SCORE_INTERVAL);
    this.applyNightMode(cycle % 2 === 1);
  }

  private update(dt: number): void {
    if (this.state === 'idle') {
      if (this.input.consumeAction()) {
        this.startGame();
      }
      this.player.update(dt, 0);
      return;
    }

    if (this.state === 'gameOver') {
      if (this.input.consumeAction()) {
        this.restartGame();
      }
      return;
    }

    // playing
    this.speed = Math.min(SPEED.max, this.speed + SPEED.rampPerSecond * dt);
    this.distance += this.speed * dt;
    this.hud.setScore(this.distance);
    this.updateNightFromScore();

    if (this.input.consumeJump() && this.player.isGrounded()) {
      this.player.jump();
    }

    this.player.setDucking(this.input.isDucking() && this.player.isGrounded());
    this.player.update(dt, this.speed);

    this.ground.update(dt, this.speed);
    this.background.update(dt, this.speed);

    const palette = this.nightMode ? COLORS.night : COLORS.day;
    const obstacles = this.spawner.update(
      dt,
      this.speed,
      16,
      palette.cactus,
      palette.ptero,
    );

    const playerBox = this.player.getHitbox();
    for (const obs of obstacles) {
      if (aabbOverlap(playerBox, obs.getHitbox())) {
        this.endGame();
        break;
      }
    }
  }

  private loop = (): void => {
    this.animationId = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.update(dt);
    this.renderer.render(this.scene, this.camera);
  };

  dispose(): void {
    cancelAnimationFrame(this.animationId);
    window.removeEventListener('resize', this.onResize);
    this.input.dispose();
    this.ground.dispose();
    this.background.dispose();
    this.renderer.dispose();
  }
}
