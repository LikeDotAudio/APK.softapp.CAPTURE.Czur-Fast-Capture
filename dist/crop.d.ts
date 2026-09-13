/**
 * CZUR Fast Capture Point — Interactive Crop Overlay Manager
 */
import { CropBox } from "./types.js";
export declare class CropManager {
    private canvas;
    private ctx;
    private crop;
    private activeHandle;
    private isDragging;
    private dragOffset;
    constructor(canvas: HTMLCanvasElement);
    getCrop(): CropBox;
    setCrop(crop: Partial<CropBox>): void;
    resetCrop(): void;
    private attachEventListeners;
    private onMouseDown;
    private onMouseMove;
    private onMouseUp;
    private handleStart;
    private handleMove;
    private getHandlePixelPositions;
    drawOverlay(cw: number, ch: number): void;
}
