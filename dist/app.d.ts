/**
 * CZUR Fast Capture Point — Main TypeScript Application Class
 */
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
