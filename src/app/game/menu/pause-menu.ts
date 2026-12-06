import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../config";

export class PauseMenu {

    private menuOpen: boolean = false;

    public toggle(): void {
        this.menuOpen = !this.menuOpen
    }

    public open(): void {
        this.menuOpen = true;
    }

    public close(): void {
        this.menuOpen = false;
    }

    get isOpen(): boolean {
        return this.menuOpen;
    }

    public draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        ctx.fillStyle = "black";
        ctx.globalAlpha = 0.7;
        if (this.isOpen) ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
        ctx.restore();
    }
}