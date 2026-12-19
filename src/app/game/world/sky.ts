import { Camera } from "../camera";
import { Clock } from "../clock";
import { DAY_LIGHT_GRADIENT, GROUND, NIGHT_GRADIENT, SCREEN_HEIGHT, SCREEN_WIDTH } from "../config";
import { Celestial } from "../entities/celestial";



const MOON_IMAGE: HTMLImageElement = new Image();
const SUN_IMAGE: HTMLImageElement = new Image();
MOON_IMAGE.src = 'ressources/celestial/moon.png';
SUN_IMAGE.src = 'ressources/celestial/sun.png';

export class Sky {

    sun: Celestial;
    moon: Celestial;
    celestialsBodies: Celestial[] = [];

    constructor(private clock: Clock) {
        this.sun = new Celestial(3, SUN_IMAGE, this.clock, 0);
        this.moon = new Celestial(3, MOON_IMAGE, this.clock, 180)
        this.celestialsBodies = [this.sun, this.moon]
    }

    public draw(ctx: CanvasRenderingContext2D, camera: Camera): void {
        const gradient: CanvasGradient = ctx.createLinearGradient(0, 0, 0, camera.convert({ x: 0, y: GROUND }).y)
        const gradientColors: string[] = this.clock.timeOfDay === 'day' ? DAY_LIGHT_GRADIENT : NIGHT_GRADIENT;
        gradientColors.forEach((color: string, index: number) => gradient.addColorStop(index / (gradientColors.length - 1), color))
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
        this.celestialsBodies.forEach((celestial: Celestial) => celestial.draw(ctx, camera))
    }
}