/**
 * CZUR Fast Capture Point — Session Gallery & Storage Manager
 */
import { SessionItem } from "./types.js";
export declare class SessionManager {
    private items;
    addItem(dataUrl: string, width: number, height: number, rotation: number): SessionItem;
    removeItem(id: string): void;
    clearSession(): void;
    getItems(): SessionItem[];
    getItemCount(): number;
}
