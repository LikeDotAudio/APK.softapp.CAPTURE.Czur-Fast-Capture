/**
 * CZUR Fast Capture Point — Controls & Image Filters Manager
 */
export class ControlPanel {
    filters = {
        brightness: 100,
        contrast: 100,
        sharpness: 0,
        grayscale: false
    };
    rotation = 0; // 0, 90, 180, 270
    getFilters() {
        return { ...this.filters };
    }
    setFilter(key, value) {
        this.filters[key] = value;
    }
    resetFilters() {
        this.filters = {
            brightness: 100,
            contrast: 100,
            sharpness: 0,
            grayscale: false
        };
        this.rotation = 0;
    }
    rotateClockwise() {
        this.rotation = (this.rotation + 90) % 360;
    }
    getRotation() {
        return this.rotation;
    }
    buildCssFilterString() {
        const b = this.filters.brightness / 100;
        const c = this.filters.contrast / 100;
        const g = this.filters.grayscale ? 1 : 0;
        return `brightness(${b}) contrast(${c}) grayscale(${g})`;
    }
}
