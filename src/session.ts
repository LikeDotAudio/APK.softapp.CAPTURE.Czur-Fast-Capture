/**
 * CZUR Fast Capture Point — Session Gallery & Storage Manager
 */

import { SessionItem } from "./types.js";

export class SessionManager {
  private items: SessionItem[] = [];

  public addItem(dataUrl: string, width: number, height: number, rotation: number): SessionItem {
    const item: SessionItem = {
      id: `scan_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleTimeString(),
      dataUrl,
      width,
      height,
      rotation
    };

    this.items.push(item);
    return item;
  }

  public removeItem(id: string): void {
    this.items = this.items.filter((item) => item.id !== id);
  }

  public clearSession(): void {
    this.items = [];
  }

  public getItems(): SessionItem[] {
    return [...this.items];
  }

  public getItemCount(): number {
    return this.items.length;
  }
}
