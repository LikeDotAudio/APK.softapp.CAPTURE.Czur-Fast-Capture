/**
 * CZUR Fast Capture Point — Controls & Image Filters Manager
 */

import { ImageFilters } from "./types.js";

export class ControlPanel {
  private filters: ImageFilters = {
    brightness: 100,
    contrast: 100,
    sharpness: 0,
    grayscale: false
  };

  private rotation = 0; // 0, 90, 180, 270

  public getFilters(): ImageFilters {
    return { ...this.filters };
  }

  public setFilter<K extends keyof ImageFilters>(key: K, value: ImageFilters[K]): void {
    this.filters[key] = value;
  }

  public resetFilters(): void {
    this.filters = {
      brightness: 100,
      contrast: 100,
      sharpness: 0,
      grayscale: false
    };
    this.rotation = 0;
  }

  public rotateClockwise(): void {
    this.rotation = (this.rotation + 90) % 360;
  }

  public getRotation(): number {
    return this.rotation;
  }

  public buildCssFilterString(): string {
    const b = this.filters.brightness / 100;
    const c = this.filters.contrast / 100;
    const g = this.filters.grayscale ? 1 : 0;

    return `brightness(${b}) contrast(${c}) grayscale(${g})`;
  }
}
