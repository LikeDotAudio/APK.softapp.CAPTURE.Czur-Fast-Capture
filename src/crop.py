from . import frames

class CropManager:
    def __init__(self):
        # Normalized coordinates 0.0 to 1.0 (x1, y1, x2, y2)
        self.coords = [0.1, 0.1, 0.9, 0.9]
        self.dragging_handle = None

    def get_handle_positions(self, preview_info):
        x1, y1, x2, y2 = self.coords
        w, h = preview_info["w"], preview_info["h"]
        xo, yo = preview_info["x_off"], preview_info["y_off"]
        
        return [
            (xo + x1*w, yo + y1*h), # TL
            (xo + x2*w, yo + y1*h), # TR
            (xo + x1*w, yo + y2*h), # BL
            (xo + x2*w, yo + y2*h)  # BR
        ]

    def start_dragging(self, x, y, preview_info):
        handles = self.get_handle_positions(preview_info)
        for i, pos in enumerate(handles):
            hx, hy = pos
            if abs(x - hx) < 15 and abs(y - hy) < 15:
                self.dragging_handle = i
                return True
        return False

    def handle_drag(self, x, y, preview_info):
        if self.dragging_handle is None:
            return

        # Convert canvas x,y to normalized 0-1
        nx = (x - preview_info["x_off"]) / preview_info["w"]
        ny = (y - preview_info["y_off"]) / preview_info["h"]
        
        # Clamp to bounds
        nx = max(0, min(1, nx))
        ny = max(0, min(1, ny))

        if self.dragging_handle == 0: # Top-Left
            self.coords[0], self.coords[1] = nx, ny
        elif self.dragging_handle == 1: # Top-Right
            self.coords[2], self.coords[1] = nx, ny
        elif self.dragging_handle == 2: # Bottom-Left
            self.coords[0], self.coords[3] = nx, ny
        elif self.dragging_handle == 3: # Bottom-Right
            self.coords[2], self.coords[3] = nx, ny
        
        # Internal normalization (prevent inversion)
        self._normalize_coords()

    def _normalize_coords(self):
        if self.coords[0] > self.coords[2]: 
            self.coords[0], self.coords[2] = self.coords[2], self.coords[0]
            self.dragging_handle = {0:1, 1:0, 2:3, 3:2}.get(self.dragging_handle, self.dragging_handle)
        if self.coords[1] > self.coords[3]:
            self.coords[1], self.coords[3] = self.coords[3], self.coords[1]
            self.dragging_handle = {0:2, 2:0, 1:3, 3:1}.get(self.dragging_handle, self.dragging_handle)

    def stop_dragging(self):
        self.dragging_handle = None

    def apply(self, img):
        return frames.crop(img, self.coords)
