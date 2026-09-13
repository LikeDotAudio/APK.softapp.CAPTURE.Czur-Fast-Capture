/**
 * CZUR Fast Capture Point — Session Gallery & Storage Manager
 */
export class SessionManager {
    items = [];
    addItem(dataUrl, width, height, rotation) {
        const item = {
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
    removeItem(id) {
        this.items = this.items.filter((item) => item.id !== id);
    }
    clearSession() {
        this.items = [];
    }
    getItems() {
        return [...this.items];
    }
    getItemCount() {
        return this.items.length;
    }
}
