/**
 * CZUR Fast Capture Point — Camera & V4L2 Stream Manager
 */
import { ResolutionOption } from "./types.js";
export declare class CameraManager {
    private videoElement;
    private currentStream;
    private selectedDeviceId;
    constructor(videoElement: HTMLVideoElement);
    getDevices(): Promise<MediaDeviceInfo[]>;
    startStream(deviceId?: string, resolution?: ResolutionOption): Promise<boolean>;
    stopStream(): void;
    isStreaming(): boolean;
    getResolution(): {
        width: number;
        height: number;
    };
}
