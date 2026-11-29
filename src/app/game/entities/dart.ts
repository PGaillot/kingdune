import { Hitbox } from "../../hitbox";
import { Camera } from "../camera";
import { GameMeter, GROUND, METER_UNIT, MeterPerSecond, Pixel, Radian, ScreenPoint, Second } from "../config";
import { applyPhysics, PhysicsEvent } from "../physics";

const HEIGHT: GameMeter = 0.1;
const WIDTH: GameMeter = 0.1;
const IMAGE_HEIGHT: GameMeter = 3 / 16;
const IMAGE_WIDTH: GameMeter = 1;
const DEPTH_OF_INSERTION: GameMeter = 0.15;
const DART_IMAGE: HTMLImageElement = new Image();
DART_IMAGE.src = 'ressources/dart/dart.png'
export class Dart {

    vX: MeterPerSecond;
    vY: MeterPerSecond;

    hitAngle: Radian | undefined;

    get hasHitground(): boolean {
        return this.hitAngle !== undefined;
    }

    constructor(public x: GameMeter, public y: GameMeter, vX: MeterPerSecond, vY: MeterPerSecond) {
        this.vX = vX;
        this.vY = vY;
    }

    get angle(): Radian {
        return this.hitAngle === undefined ? Math.atan2(-this.vY, this.vX) : this.hitAngle;
    }

    get hitbox(): Hitbox {
        return {
            height: HEIGHT,
            width: WIDTH,
            x: this.x - (WIDTH / 2),
            y: this.y,
            strokeDebugColor: "#ff00c8"
        }
    }

    public update(deltaSeconds: Second): void {
        let event: PhysicsEvent | undefined
        if (this.hitAngle === undefined) {
            event = applyPhysics(deltaSeconds, this, GROUND);
            if (event !== undefined && event.type === 'hitGround') this.hitAngle = Math.atan2(-event.vY, event.vX);
        }
    }

    public draw(ctx: CanvasRenderingContext2D, camera: Camera): void {
        const imageWidth: Pixel = IMAGE_WIDTH * METER_UNIT;
        const imageHeight: Pixel = IMAGE_HEIGHT * METER_UNIT;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#37ff00';
        const positionInCamera: ScreenPoint = camera.convert({ x: this.hitbox.x + (this.hitbox.width / 2), y: this.hitbox.y + (this.hitbox.height / 2) });
        ctx.translate(positionInCamera.x, positionInCamera.y);
        ctx.rotate(this.angle)
        const position: { dX: Pixel, dY: Pixel } = { dX: -(imageWidth - (DEPTH_OF_INSERTION * METER_UNIT)), dY: -(imageHeight / 2) }
        const dimention: { dW: Pixel, dH: Pixel } = { dW: imageWidth, dH: imageHeight }
        ctx.drawImage(
            DART_IMAGE,
            position.dX,
            position.dY,
            dimention.dW,
            dimention.dH
        );
        ctx.restore();
    }
}