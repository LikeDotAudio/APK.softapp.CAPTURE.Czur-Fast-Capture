/**
 * CZUR Fast Capture Point — TypeScript Core Types
 */

export interface CropBox {
  x: number; // Normalized 0..1
  y: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface ImageFilters {
  brightness: number; // 0..200, default 100
  contrast: number;   // 0..200, default 100
  sharpness: number;  // 0..100, default 0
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

export const PRESET_RESOLUTIONS: ResolutionOption[] = [
  { label: "13MP Max (4160 x 3120)", width: 4160, height: 3120 },
  { label: "4K UHD (3840 x 2160)", width: 3840, height: 2160 },
  { label: "1080p Full HD (1920 x 1080)", width: 1920, height: 1080 },
  { label: "720p HD (1280 x 720)", width: 1280, height: 720 }
];
