import { centerX, Hitbox } from "../../hitbox";
import { throwCollectible } from "../../utils/throw-collectible";
import { DELAY_BETWEEN_THROW_COLLECTIBLE, GameMeter, GRAVITY, MeterPerSecond, Second, Side } from "../config";
import { Cooldown } from "../cooldown";
import { CollectibleThrower } from "../interfaces/collectible-thrower";
import { CharacterOptions } from "./character";
import { Collectible } from "./collectible";
import { Dart } from "./dart";
import { Muaddib } from "./muaddib";
import { Npc, WorldContext } from "./npc";
import { Purse } from "./purse";

export type Obstacle = { height: GameMeter, distance: GameMeter };

const DEFAULT_OPTIONS: Partial<CharacterOptions> = { color: 'black', viewDistance: 8 }
const DELAY_BETWEEN_TWO_SHOTS: Second = 3;

export class Hunter extends Npc<'hunt' | 'protect_sietch' | 'shot'> implements CollectibleThrower {

    purse: Purse = new Purse();

    target: Muaddib | undefined;

    shotCooldown: Cooldown = new Cooldown(DELAY_BETWEEN_TWO_SHOTS)

    private readonly pistolHeightHold: GameMeter = 1.3;

    private throwCollectibleCooldown: Cooldown = new Cooldown(DELAY_BETWEEN_THROW_COLLECTIBLE);

    constructor(x: GameMeter, y: GameMeter, public assignedSide: Side, worldContext: WorldContext, options?: Partial<CharacterOptions>) {
        super(x, y, 2, 4, worldContext, { ...DEFAULT_OPTIONS, ...options });
        this.state = 'hunt'
    }

    throwCollectible(throwDistance: GameMeter): Collectible | undefined {
        return throwCollectible(this, throwDistance, this.throwCollectibleCooldown)
    }


    private positionXHuntZone(side: Side): GameMeter {
        return side === -1 ? this.worldContext.world.start : this.worldContext.sietchZone.x + this.worldContext.sietchZone.width;
    }

    private widthHuntZone(side: Side): GameMeter {
        return side === -1 ? this.worldContext.sietchZone.x - this.worldContext.world.start : this.worldContext.world.end - (this.worldContext.sietchZone.x + this.worldContext.sietchZone.width)
    }

    get huntZone(): Hitbox {
        return {
            height: 0.5,
            width: this.widthHuntZone(this.assignedSide),
            x: this.positionXHuntZone(this.assignedSide),
            y: 0,
            strokeDebugColor: 'hotpink'
        }
    }

    getShotSpeeds(target: Hitbox, firstObstacle?: Obstacle): { vX: MeterPerSecond, vY: MeterPerSecond } {
        const minDistanceShot: GameMeter = 1;
        const obstacle: Obstacle = firstObstacle ?? { height: this.pistolHeightHold, distance: minDistanceShot };
        const distance: GameMeter = centerX(target) - centerX(this.hitbox)
        const vY: MeterPerSecond = Math.sqrt(2 * GRAVITY * (obstacle.height - this.pistolHeightHold));
        const shootDuration: Second = (vY / GRAVITY) + Math.sqrt((2 * obstacle.height) / GRAVITY)
        const vX: MeterPerSecond = distance / shootDuration;
        return { vX, vY }
    }

    shoot(target: Hitbox): Dart | undefined {
        if (!this.shotCooldown.isReady) return
        this.shotCooldown.start();
        const shotSpeeds: { vX: MeterPerSecond, vY: MeterPerSecond } = this.getShotSpeeds(target)
        return new Dart(
            centerX(this.hitbox),
            this.hitbox.y + this.pistolHeightHold,
            shotSpeeds.vX,
            shotSpeeds.vY)
    }

    override update(deltaSeconds: Second): Dart | undefined {
        this.shotCooldown.update(deltaSeconds)
        switch (this.state) {
            case "hunt":
                if (this.worldContext.clock.timeOfDay === 'night') this.state = 'protect_sietch';
                if (this.target !== undefined) this.state = 'shot'
                this.idleInArea(deltaSeconds, this.huntZone, 'walk')
                break
            case 'protect_sietch':
                if (this.worldContext.clock.timeOfDay === 'day') this.state = 'hunt';
                this.goToHitbox(this.worldContext.sideWalls[this.assignedSide].hitbox, deltaSeconds, 'run')
                break;
            case "shot":
                if (this.worldContext.clock.timeOfDay === 'night') this.state = 'protect_sietch';
                if (this.target === undefined) {
                    this.state = 'hunt'
                    break
                };
                return this.shoot(this.target.hitbox);
        }
        return undefined
    }
}