/**
 * CZUR Fast Capture Point — Main TypeScript Application Class
 */
import { CropBox } from "./types.js";
export declare class CzurFastCaptureApp {
    private videoElement;
    private overlayCanvas;
    private camera;
    private crop;
    private controls;
    private session;
    private pdf;
    private selectedResolution;
    constructor();
    private initElements;
    private initManagers;
    private populateCameraDevices;
    private setupUIListeners;
    startCamera(): Promise<void>;
    stopCamera(): void;
    private updateVideoFilters;
    captureFrame(): void;
    private flashFeedback;
    private updateGalleryUI;
    private renderLoop;
}
/**
 * The crop box as drawn over the preview (rotated clockwise by `rot` degrees), mapped back to
 * the unrotated video frame. All boxes are normalised 0..1.
 */
export declare function sourceCrop(box: CropBox, rot: number): CropBox;
