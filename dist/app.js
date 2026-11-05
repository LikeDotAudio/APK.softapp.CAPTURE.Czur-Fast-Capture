/**
 * CZUR Fast Capture Point — Main TypeScript Application Class
 */
import { CameraManager } from "./camera.js";
import { CropManager } from "./crop.js";
import { ControlPanel } from "./controls.js";
import { SessionManager } from "./session.js";
import { PdfAssembler } from "./pdf.js";
import { PRESET_RESOLUTIONS } from "./types.js";
import { outputSize, sourceCrop } from "./geometry.js";
import { cameraProblem, sdk } from "./sdk.js";
export class CzurFastCaptureApp {
    videoElement;
    overlayCanvas;
    camera;
    crop;
    controls;
    session;
    pdf;
    selectedResolution = PRESET_RESOLUTIONS[0];
    constructor() {
        sdk()?.inheritTheme(); // framed in an OS window: wear the desk's --apk-* tokens
        sdk()?.describe({
            name: "CZUR Fast Capture Point",
            does: "Streams a CZUR scanner (or any webcam), crops and rotates each page as you capture it, and assembles the session into a PDF in the browser.",
            inputs: [
                { name: "Camera", from: "the scanner or webcam picked in the camera list (Auto = the browser default)", kind: "video" },
                { name: "Crop box", from: "drag on the live preview" }
            ],
            outputs: [
                { name: "Session Scans", to: "the gallery drawer: one cropped, rotated PNG per capture (kept in this tab only)" },
                { name: "PDF", to: "CZUR_Scan_<date>_full.pdf or _compressed.pdf download; page images if jsPDF cannot load", kind: "file" }
            ],
            controls: [
                { name: "Start Stream / Stop", how: "Open or release the camera; changing camera or resolution restarts it" },
                { name: "CAPTURE PAGE", how: "Click, or press Space, to add the cropped page to the session" },
                { name: "Brightness, Contrast, Grayscale", how: "Sliders and checkbox; applied to preview and capture" },
                { name: "Rotate 90 / Reset Crop", how: "Turn the page or put the crop box back to full frame" },
                { name: "ASSEMBLE PDF / PDF (<10MB)", how: "Download the session as a PNG or JPEG PDF" },
                { name: "Clear Session, x on a scan", how: "Drop all scans, or one" }
            ],
            problems: ["permission_denied", "device_busy", "device_unreachable", "unsupported_browser", "fetch_failed", "bad_input"]
        });
        this.initElements();
        this.initManagers();
        this.setupUIListeners();
        this.populateCameraDevices();
        // Start video loop
        requestAnimationFrame(() => this.renderLoop());
    }
    initElements() {
        this.videoElement = document.getElementById("video-feed");
        this.overlayCanvas = document.getElementById("crop-canvas");
        if (!this.videoElement || !this.overlayCanvas) {
            throw new Error("Required DOM elements (#video-feed, #crop-canvas) missing!");
        }
    }
    initManagers() {
        this.camera = new CameraManager(this.videoElement);
        this.crop = new CropManager(this.overlayCanvas);
        this.controls = new ControlPanel();
        this.session = new SessionManager();
        this.pdf = new PdfAssembler();
    }
    async populateCameraDevices() {
        const cameraSelect = document.getElementById("select-camera");
        if (!cameraSelect)
            return;
        cameraSelect.innerHTML = "<option value=''>Auto Select CZUR Scanner / Webcam</option>";
        let devices = [];
        try {
            devices = await this.camera.getDevices();
        }
        catch (err) {
            const s = sdk();
            if (s)
                s.showProblem(cameraProblem(s, err, "camera list"), { onRetry: () => this.populateCameraDevices() });
        }
        devices.forEach((device, idx) => {
            const opt = document.createElement("option");
            opt.value = device.deviceId;
            opt.textContent = device.label || `Camera Device ${idx + 1}`;
            cameraSelect.appendChild(opt);
        });
        const resSelect = document.getElementById("select-resolution");
        if (resSelect) {
            resSelect.innerHTML = "";
            PRESET_RESOLUTIONS.forEach((res, idx) => {
                const opt = document.createElement("option");
                opt.value = idx.toString();
                opt.textContent = res.label;
                resSelect.appendChild(opt);
            });
        }
    }
    setupUIListeners() {
        // Start / Stop Stream
        document.getElementById("btn-start")?.addEventListener("click", () => this.startCamera());
        document.getElementById("btn-stop")?.addEventListener("click", () => this.stopCamera());
        // Camera & Resolution Dropdowns
        const cameraSelect = document.getElementById("select-camera");
        cameraSelect?.addEventListener("change", () => this.startCamera());
        const resSelect = document.getElementById("select-resolution");
        resSelect?.addEventListener("change", (e) => {
            const idx = parseInt(e.target.value, 10);
            if (!isNaN(idx) && PRESET_RESOLUTIONS[idx]) {
                this.selectedResolution = PRESET_RESOLUTIONS[idx];
                this.startCamera();
            }
        });
        // Capture Trigger
        document.getElementById("btn-capture")?.addEventListener("click", () => this.captureFrame());
        // Space Bar Keyboard Shortcut Trigger
        window.addEventListener("keydown", (e) => {
            if (e.code === "Space" && e.target === document.body) {
                e.preventDefault();
                this.captureFrame();
            }
        });
        // Controls & Sliders
        const sliderB = document.getElementById("slider-brightness");
        sliderB?.addEventListener("input", (e) => {
            this.controls.setFilter("brightness", parseFloat(e.target.value));
            this.updateVideoFilters();
        });
        const sliderC = document.getElementById("slider-contrast");
        sliderC?.addEventListener("input", (e) => {
            this.controls.setFilter("contrast", parseFloat(e.target.value));
            this.updateVideoFilters();
        });
        const chkGray = document.getElementById("chk-grayscale");
        chkGray?.addEventListener("change", (e) => {
            this.controls.setFilter("grayscale", e.target.checked);
            this.updateVideoFilters();
        });
        // Rotate & Reset Crop
        document.getElementById("btn-rotate")?.addEventListener("click", () => {
            this.controls.rotateClockwise();
            this.updateVideoFilters();
        });
        document.getElementById("btn-reset-crop")?.addEventListener("click", () => {
            this.crop.resetCrop();
        });
        // PDF Assembly Buttons
        document.getElementById("btn-pdf-full")?.addEventListener("click", () => {
            this.pdf.assemblePdf(this.session.getItems(), false);
        });
        document.getElementById("btn-pdf-small")?.addEventListener("click", () => {
            this.pdf.assemblePdf(this.session.getItems(), true);
        });
        // Clear Session Button
        document.getElementById("btn-clear-session")?.addEventListener("click", () => {
            if (confirm("Are you sure you want to clear all scans in the session?")) {
                this.session.clearSession();
                this.updateGalleryUI();
            }
        });
    }
    async startCamera() {
        const cameraSelect = document.getElementById("select-camera");
        const deviceId = cameraSelect?.value || undefined;
        const success = await this.camera.startStream(deviceId, this.selectedResolution);
        const statusLbl = document.getElementById("status-camera");
        if (statusLbl) {
            if (success) {
                const res = this.camera.getResolution();
                setLiveness(statusLbl, "online", ` (${res.width}x${res.height})`);
            }
            else {
                // "unavailable" (state.json: dead) -- the stream could not be opened.
                setLiveness(statusLbl, "unavailable");
            }
        }
        if (!success) {
            const s = sdk();
            const name = cameraSelect?.selectedOptions?.[0]?.textContent || "camera";
            if (s)
                s.showProblem(cameraProblem(s, this.camera.lastError, name), { onRetry: () => this.startCamera() });
        }
        else if (cameraSelect && cameraSelect.options.length <= 1) {
            // Labels and ids appear only once a camera is allowed: fill the list now.
            this.populateCameraDevices();
        }
    }
    stopCamera() {
        this.camera.stopStream();
        const statusLbl = document.getElementById("status-camera");
        if (statusLbl) {
            setLiveness(statusLbl, "offline");
        }
    }
    updateVideoFilters() {
        const filterString = this.controls.buildCssFilterString();
        const rot = this.controls.getRotation();
        this.videoElement.style.filter = filterString;
        this.videoElement.style.transform = `rotate(${rot}deg)`;
    }
    captureFrame() {
        if (!this.camera.isStreaming()) {
            const s = sdk();
            if (!s) {
                alert("Camera stream is not active. Click 'Start Camera Stream' first!");
                return;
            }
            s.showProblem("device_unreachable", {
                subject: "camera stream",
                detail: "CAPTURE PAGE was pressed with no live stream",
                fix: ["Click Start Stream (top right) and wait for the badge to read ONLINE, then capture."],
                onRetry: () => this.startCamera()
            });
            return;
        }
        const videoW = this.videoElement.videoWidth;
        const videoH = this.videoElement.videoHeight;
        if (videoW <= 0 || videoH <= 0)
            return;
        const rot = this.controls.getRotation();
        // The crop box is drawn over the rotated preview; turn it back into source-frame terms.
        const cropBox = sourceCrop(this.crop.getCrop(), rot);
        const cropX = cropBox.x * videoW;
        const cropY = cropBox.y * videoH;
        const cropW = cropBox.width * videoW;
        const cropH = cropBox.height * videoH;
        if (cropW < 1 || cropH < 1)
            return;
        // The saved pixels carry the rotation the preview shows: 90/270 swap the page's sides.
        const { width: outW, height: outH } = outputSize(this.crop.getCrop(), rot, videoW, videoH);
        const offCanvas = document.createElement("canvas");
        const offCtx = offCanvas.getContext("2d");
        if (!offCtx)
            return;
        offCanvas.width = outW;
        offCanvas.height = outH;
        offCtx.filter = this.controls.buildCssFilterString();
        offCtx.translate(outW / 2, outH / 2);
        offCtx.rotate((rot * Math.PI) / 180);
        offCtx.drawImage(this.videoElement, cropX, cropY, cropW, cropH, -cropW / 2, -cropH / 2, cropW, cropH);
        const dataUrl = offCanvas.toDataURL("image/png", 0.95);
        this.session.addItem(dataUrl, outW, outH, rot);
        // Visual Flash Feedback
        this.flashFeedback();
        this.updateGalleryUI();
    }
    flashFeedback() {
        const flashEl = document.getElementById("flash-overlay");
        if (flashEl) {
            flashEl.style.opacity = "0.7";
            setTimeout(() => {
                flashEl.style.opacity = "0";
            }, 120);
        }
    }
    updateGalleryUI() {
        const galleryContainer = document.getElementById("gallery-container");
        const countLbl = document.getElementById("lbl-scan-count");
        const items = this.session.getItems();
        if (countLbl) {
            countLbl.textContent = `${items.length} Scans`;
        }
        if (!galleryContainer)
            return;
        galleryContainer.innerHTML = "";
        if (items.length === 0) {
            galleryContainer.innerHTML = "<div class='empty-gallery'>No captured pages in current session yet.<br>Press <strong>Space Bar</strong> or click <strong>CAPTURE PAGE</strong>.</div>";
            return;
        }
        items.forEach((item, index) => {
            const card = document.createElement("div");
            card.className = "gallery-card";
            card.innerHTML = `
        <div class="card-thumb">
          <img src="${item.dataUrl}" alt="Scan ${index + 1}">
          <span class="card-num">#${index + 1}</span>
        </div>
        <div class="card-info">
          <div class="card-res">${item.width}x${item.height}</div>
          <div class="card-time">${item.timestamp}</div>
        </div>
        <button class="btn-del" data-id="${item.id}" title="Delete Scan">✕</button>
      `;
            card.querySelector(".btn-del")?.addEventListener("click", (e) => {
                const id = e.currentTarget.getAttribute("data-id");
                if (id) {
                    this.session.removeItem(id);
                    this.updateGalleryUI();
                }
            });
            galleryContainer.appendChild(card);
        });
    }
    renderLoop() {
        if (this.videoElement && this.overlayCanvas) {
            const rect = this.videoElement.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                this.crop.drawOverlay(rect.width, rect.height);
            }
        }
        requestAnimationFrame(() => this.renderLoop());
    }
}
/** A liveness badge: a contracts/tokens/state.json word, toned by apk-tokens.css. */
function setLiveness(el, word, detail = "") {
    el.className = "badge";
    el.dataset.apkState = word;
    el.textContent = word.toUpperCase() + detail;
}
// Instantiate App when DOM Ready
window.addEventListener("DOMContentLoaded", () => {
    new CzurFastCaptureApp();
});
