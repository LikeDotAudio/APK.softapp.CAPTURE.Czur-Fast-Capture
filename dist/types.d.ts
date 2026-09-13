/**
 * CZUR Fast Capture Point — TypeScript Core Types
 */
export interface CropBox {
    x: number;
    y: number;
    width: number;
    height: number;
}
export interface Point {
    x: number;
    y: number;
}
export interface ImageFilters {
    brightness: number;
    contrast: number;
    sharpness: number;
    grayscale: boolean;
}
export interface SessionItem {
    id: string;
    timestamp: string;
    dataUrl: string;
    width: number;
    height: number;
    rotation: number;
}
export interface ResolutionOption {
    label: string;
    width: number;
    height: number;
}
export declare const PRESET_RESOLUTIONS: ResolutionOption[];
