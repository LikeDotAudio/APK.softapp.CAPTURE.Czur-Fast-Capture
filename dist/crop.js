/**
 * CZUR Fast Capture Point — Interactive Crop Overlay Manager
 */
export class CropManager {
    canvas;
    ctx;
    crop = { x: 0.1, y: 0.1, width: 0.8, height: 0.8 };
    activeHandle = null;
    isDragging = false;
    dragOffset = { x: 0, y: 0 };
    constructor(canvas) {
        this.canvas = canvas;
        const context = canvas.getContext("2d");
        if (!context)
            throw new Error("Could not get 2D context from canvas");
        this.ctx = context;
        this.attachEventListeners();
    }
    getCrop() {
        return { ...this.crop };
    }
    setCrop(crop) {
        this.crop = { ...this.crop, ...crop };
    }
    resetCrop() {
        this.crop = { x: 0.05, y: 0.05, width: 0.9, height: 0.9 };
    }
    attachEventListeners() {
        this.canvas.addEventListener("mousedown", (e) => this.onMouseDown(e));
        this.canvas.addEventListener("mousemove", (e) => this.onMouseMove(e));
        this.canvas.addEventListener("mouseup", () => this.onMouseUp());
        this.canvas.addEventListener("mouseleave", () => this.onMouseUp());
        // Touch support
        this.canvas.addEventListener("touchstart", (e) => {
            if (e.touches.length > 0) {
                const touch = e.touches[0];
                const rect = this.canvas.getBoundingClientRect();
                this.handleStart(touch.clientX - rect.left, touch.clientY - rect.top);
            }
        });
        this.canvas.addEventListener("touchmove", (e) => {
            if (e.touches.length > 0) {
                const touch = e.touches[0];
                const rect = this.canvas.getBoundingClientRect();
                this.handleMove(touch.clientX - rect.left, touch.clientY - rect.top);
            }
        });
        this.canvas.addEventListener("touchend", () => this.onMouseUp());
    }
    onMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        this.handleStart(mx, my);
    }
    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        this.handleMove(mx, my);
    }
    onMouseUp() {
        this.isDragging = false;
        this.activeHandle = null;
    }
    handleStart(mx, my) {
        const handles = this.getHandlePixelPositions();
        const hitRadius = 12;
        for (let i = 0; i < handles.length; i++) {
            const dist = Math.hypot(mx - handles[i].x, my - handles[i].y);
            if (dist <= hitRadius) {
                this.activeHandle = i;
                this.isDragging = true;
                return;
            }
        }
        // Check if inside crop box for box panning
        const px = this.crop.x * this.canvas.width;
        const py = this.crop.y * this.canvas.height;
        const pw = this.crop.width * this.canvas.width;
        const ph = this.crop.height * this.canvas.height;
        if (mx >= px && mx <= px + pw && my >= py && my <= py + ph) {
            this.activeHandle = 99; // Move box handle
            this.isDragging = true;
            this.dragOffset = { x: mx - px, y: my - py };
        }
    }
    handleMove(mx, my) {
        if (!this.isDragging)
            return;
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        if (cw <= 0 || ch <= 0)
            return;
        const nx = Math.max(0, Math.min(1, mx / cw));
        const ny = Math.max(0, Math.min(1, my / ch));
        if (this.activeHandle === 0) {
            // Top-Left
            const newW = this.crop.x + this.crop.width - nx;
            const newH = this.crop.y + this.crop.height - ny;
            if (newW > 0.05 && newH > 0.05) {
                this.crop.x = nx;
                this.crop.y = ny;
                this.crop.width = newW;
                this.crop.height = newH;
            }
        }
        else if (this.activeHandle === 1) {
            // Top-Right
            const newH = this.crop.y + this.crop.height - ny;
            if (nx - this.crop.x > 0.05 && newH > 0.05) {
                this.crop.y = ny;
                this.crop.width = nx - this.crop.x;
                this.crop.height = newH;
            }
        }
        else if (this.activeHandle === 2) {
            // Bottom-Right
            if (nx - this.crop.x > 0.05 && ny - this.crop.y > 0.05) {
                this.crop.width = nx - this.crop.x;
                this.crop.height = ny - this.crop.y;
            }
        }
        else if (this.activeHandle === 3) {
            // Bottom-Left
            const newW = this.crop.x + this.crop.width - nx;
            if (newW > 0.05 && ny - this.crop.y > 0.05) {
                this.crop.x = nx;
                this.crop.width = newW;
                this.crop.height = ny - this.crop.y;
            }
        }
        else if (this.activeHandle === 99) {
            // Move entire crop box
            const targetPx = mx - this.dragOffset.x;
            const targetPy = my - this.dragOffset.y;
            this.crop.x = Math.max(0, Math.min(1 - this.crop.width, targetPx / cw));
            this.crop.y = Math.max(0, Math.min(1 - this.crop.height, targetPy / ch));
        }
    }
    getHandlePixelPositions() {
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        const x1 = this.crop.x * cw;
        const y1 = this.crop.y * ch;
        const x2 = (this.crop.x + this.crop.width) * cw;
        const y2 = (this.crop.y + this.crop.height) * ch;
        return [
            { x: x1, y: y1 }, // 0: Top-Left
            { x: x2, y: y1 }, // 1: Top-Right
            { x: x2, y: y2 }, // 2: Bottom-Right
            { x: x1, y: y2 } // 3: Bottom-Left
        ];
    }
    drawOverlay(cw, ch) {
        this.canvas.width = cw;
        this.canvas.height = ch;
        this.ctx.clearRect(0, 0, cw, ch);
        const x1 = this.crop.x * cw;
        const y1 = this.crop.y * ch;
        const w = this.crop.width * cw;
        const h = this.crop.height * ch;
        // Darkened background outside crop
        this.ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        this.ctx.fillRect(0, 0, cw, y1);
        this.ctx.fillRect(0, y1, x1, h);
        this.ctx.fillRect(x1 + w, y1, cw - (x1 + w), h);
        this.ctx.fillRect(0, y1 + h, cw, ch - (y1 + h));
        // Green dashed crop bounding box
        this.ctx.strokeStyle = "#00ff66";
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([6, 6]);
        this.ctx.strokeRect(x1, y1, w, h);
        this.ctx.setLineDash([]);
        // Corner yellow handles
        const handles = this.getHandlePixelPositions();
        this.ctx.fillStyle = "#ff9000";
        this.ctx.strokeStyle = "#ffffff";
        this.ctx.lineWidth = 2;
        for (const handle of handles) {
            this.ctx.beginPath();
            this.ctx.arc(handle.x, handle.y, 6, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
        }
        // Center Crosshair
        const cx = cw / 2;
        const cy = ch / 2;
        this.ctx.strokeStyle = "rgba(0, 229, 255, 0.7)";
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(cx - 15, cy);
        this.ctx.lineTo(cx + 15, cy);
        this.ctx.moveTo(cx, cy - 15);
        this.ctx.lineTo(cx, cy + 15);
        this.ctx.stroke();
    }
}
