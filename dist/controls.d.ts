/**
 * CZUR Fast Capture Point — Controls & Image Filters Manager
 */
import { ImageFilters } from "./types.js";
export declare class ControlPanel {
    private filters;
    private rotation;
    getFilters(): ImageFilters;
    setFilter<K extends keyof ImageFilters>(key: K, value: ImageFilters[K]): void;
    resetFilters(): void;
    rotateClockwise(): void;
    getRotation(): number;
    buildCssFilterString(): string;
}
