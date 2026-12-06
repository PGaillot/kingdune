import { World } from './game/world/world';
import { Camera } from './game/camera';
import { SCREEN_HEIGHT, SCREEN_WIDTH, WORLD_RADIUS } from './game/config';
import { PlayerCharacter } from './game/entities/player-character';
import { InputManager } from './game/input-manager';
import { PlayerController } from './game/entities/player-controller';
import { Hitbox } from './hitbox';
import { drawDebugWaterringsCount, drawDebugHitbox, drawViewHitbox } from './debug';
import { AudioManager } from './game/audio-manager';
import { PurseHolder } from './game/entities/purse';
import { PauseMenu } from './game/menu/pause-menu';

type HitboxObject = { hitbox: Hitbox };
type ViewObject = { view: Hitbox };

export class Game {

  constructor(canvas: HTMLCanvasElement) {
    canvas.height = SCREEN_HEIGHT;
    canvas.width = SCREEN_WIDTH;
    const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
    if (ctx === null) throw new Error("Pas de context 2D dans le canvas ...")
    this.ctx = ctx;


    window.addEventListener('keydown', (event: KeyboardEvent) => { this.inputManager.inputPress(event); this.audioManager.audioResume() });
    window.addEventListener('keyup', (event: KeyboardEvent) => this.inputManager.inputRelease(event));
    window.addEventListener('blur', () => {
      this.inputManager.onBlur();
      this.pauseMenu.open();
    });
  }

  private ctx: CanvasRenderingContext2D;
  private lastTimestamp = 0;

  // Monde

  private audioManager: AudioManager = new AudioManager();
  private inputManager: InputManager = new InputManager();
  public readonly world: World = new World(WORLD_RADIUS, this.audioManager);
  private playerController: PlayerController = new PlayerController(this.inputManager, this.player);
  public readonly camera: Camera = new Camera(SCREEN_HEIGHT, SCREEN_WIDTH, { x: this.player.x, y: this.player.y })

  private pauseMenu: PauseMenu = new PauseMenu();

  private readonly hitboxDebug: boolean = true;
  private readonly viewsDebug: boolean = false;

  private readonly waterringsCountDebug: boolean = false;

  // player
  get player(): PlayerCharacter {
    return this.world.player;
  }

  start(): void {
    requestAnimationFrame((instant) => this.loop(instant));
  }

  private get hitboxObjects(): HitboxObject[] {
    // const huntZones:{hitbox:Hitbox}[] = this.world.hunters.map((hunter:Hunter) => ({hitbox:hunter.huntZone}));
    return [
      // this.world.sietch,
      // { hitbox: this.world.sietchZone },
      // ...this.world.walls,
      // ...huntZones
    ]
  }

  private get charactersViews(): ViewObject[] {
    return [
      ...this.world.hunters,
      ...this.world.workers,
      ...this.world.fremens,
      ...this.world.pyons
    ]
  }

  private loop(timestamp: number): void {
    const deltaSeconds = this.lastTimestamp ? (timestamp - this.lastTimestamp) / 1000 : 0;
    this.lastTimestamp = timestamp;
    this.inputManager.updateClock(timestamp);
    if (this.inputManager.isActive('pause')) this.pauseMenu.toggle();
    this.playerController.update(deltaSeconds, this.world);
    this.world.update(deltaSeconds)
    this.camera.follow({ x: this.player.x, y: this.player.y })
    this.render();
    requestAnimationFrame((next: number) => this.loop(next))
  }

  private render(): void {
    this.world.draw(this.ctx, this.camera);

    // HITBOX DEBUG
    if (this.hitboxDebug) {
      this.hitboxObjects.forEach((object: HitboxObject) => {
        drawDebugHitbox(this.ctx, this.camera, object.hitbox)
      })
    }

    // VIEWS DEBUG
    if (this.viewsDebug) {
      this.charactersViews.forEach((object: ViewObject) => {
        drawViewHitbox(this.ctx, this.camera, object.view)
      })
    }

    if (this.waterringsCountDebug) {
      this.world.purseHolders.forEach((character: PurseHolder) => {
        drawDebugWaterringsCount(this.ctx, this.camera, character)
      })
    }

    this.pauseMenu.draw(this.ctx)
  }
}