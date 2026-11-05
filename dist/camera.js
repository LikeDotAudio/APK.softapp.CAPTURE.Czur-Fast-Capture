/**
 * CZUR Fast Capture Point — Camera & V4L2 Stream Manager
 */
export class CameraManager {
    videoElement;
    currentStream = null;
    selectedDeviceId = null;
    /** Why the last startStream() failed (the fallback's error), for the problem card. */
    lastError = null;
    constructor(videoElement) {
        this.videoElement = videoElement;
    }
    async getDevices() {
        if (!navigator.mediaDevices?.enumerateDevices) {
            return [];
        }
        const devices = await navigator.mediaDevices.enumerateDevices();
        return devices.filter((d) => d.kind === "videoinput");
    }
    async startStream(deviceId, resolution) {
        this.stopStream();
        this.lastError = null;
        if (deviceId) {
            this.selectedDeviceId = deviceId;
        }
        const targetW = resolution?.width ?? 4160;
        const targetH = resolution?.height ?? 3120;
        const constraints = {
            video: {
                deviceId: this.selectedDeviceId ? { exact: this.selectedDeviceId } : undefined,
                width: { ideal: targetW },
                height: { ideal: targetH },
                frameRate: { ideal: 30 }
            },
            audio: false
        };
        try {
            this.currentStream = await navigator.mediaDevices.getUserMedia(constraints);
            this.videoElement.srcObject = this.currentStream;
            await this.videoElement.play();
            return true;
        }
        catch (err) {
            console.warn("Failed to open camera stream with exact constraints, trying default video...", err);
            try {
                this.currentStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
                this.videoElement.srcObject = this.currentStream;
                await this.videoElement.play();
                return true;
            }
            catch (fallbackErr) {
                console.error("Camera access failed completely:", fallbackErr);
                this.lastError = fallbackErr;
                return false;
            }
        }
    }
    stopStream() {
        if (this.currentStream) {
            this.currentStream.getTracks().forEach((track) => track.stop());
            this.currentStream = null;
        }
        this.videoElement.srcObject = null;
    }
    isStreaming() {
        return this.currentStream !== null && this.videoElement.readyState >= 2;
    }
    getResolution() {
        return {
            width: this.videoElement.videoWidth || 1280,
            height: this.videoElement.videoHeight || 720
        };
    }
}
