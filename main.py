# CAPTURE.Czur-Fast-Capture — the desktop capture app. Run as a script, a common
# mistake (opencv-python, img2pdf, pillow or tkinter not installed, no desktop
# to open on) prints apkaudio_contracts.problems' problem_text with its fix and
# exits 1, not a traceback: cli_problems.install() is set before the imports
# that might fail (ROAD-3522).
if __name__ == "__main__":
    import cli_problems
    cli_problems.install()

import subprocess
import tkinter as tk
from tkinter import filedialog, messagebox
from PIL import Image, ImageTk

# Import modular components. Pixels are handled in src/frames.py and
# src/camera.py; this file is the UI and the desktop (dialogs, xdg-open).
from src import frames
from src.camera import CameraManager
from src.saving import StorageManager
from src.crop import CropManager
from src.pdf import NoImagesError, assemble
from src.control import ControlPanel


def open_on_desktop(path):
    """Hand a file or folder to the desktop's default application."""
    subprocess.run(["xdg-open", path])

class CzurFastCapture:
    def __init__(self, window):
        self.window = window
        self.window.title("CZUR Fast Capture")
        self.window.geometry("1200x850")

        # Initialize Managers
        self.storage = StorageManager("~/Pictures/czur")
        self.camera = CameraManager()
        self.crop = CropManager()
        
        # State
        self.rotation = 0  # 0, 90, 180, 270
        self.current_frame = None
        self.preview_info = {"w": 1, "h": 1, "x_off": 0, "y_off": 0}

        # UI Setup
        self.setup_ui()

        # Start Hardware
        if not self.camera.open():
            messagebox.showerror("Error", "Could not open CZUR Scanner. Is it connected?")
        
        self.update_camera_settings()

        # Start Loop
        self.update_loop()

    def setup_ui(self):
        # Top Bar
        self.top_frame = tk.Frame(self.window, pady=10)
        self.top_frame.pack(side=tk.TOP, fill=tk.X)

        tk.Button(self.top_frame, text="Set Base Directory", command=self.set_base_dir).pack(side=tk.LEFT, padx=10)
        tk.Button(self.top_frame, text="Open Session Folder", command=lambda: open_on_desktop(self.storage.session_dir)).pack(side=tk.LEFT, padx=5)
        tk.Button(self.top_frame, text="ASSEMBLE PDF", command=lambda: self.assemble_pdf(False), bg="#4CAF50", fg="white").pack(side=tk.LEFT, padx=5)
        tk.Button(self.top_frame, text="ASSEMBLE SMALL PDF (<10MB)", command=lambda: self.assemble_pdf(True), bg="#2196F3", fg="white").pack(side=tk.LEFT, padx=5)

        self.lbl_session = tk.Label(self.top_frame, text=f"Session: {self.storage.session_dir}", fg="blue")
        self.lbl_session.pack(side=tk.LEFT, padx=10)

        tk.Button(self.top_frame, text="Rotate 90°", command=self.rotate).pack(side=tk.RIGHT, padx=10)

        # Main Layout
        self.container = tk.Frame(self.window)
        self.container.pack(expand=True, fill=tk.BOTH)

        # Canvas (Preview)
        self.canvas = tk.Canvas(self.container, width=800, height=600, bg="black")
        self.canvas.pack(side=tk.LEFT, expand=True, fill=tk.BOTH)
        
        self.canvas.bind("<Button-1>", lambda e: self.crop.start_dragging(e.x, e.y, self.preview_info))
        self.canvas.bind("<B1-Motion>", lambda e: self.crop.handle_drag(e.x, e.y, self.preview_info))
        self.canvas.bind("<ButtonRelease-1>", lambda e: self.crop.stop_dragging())

        # Sidebar (Controls)
        self.controls = ControlPanel(self.container, self.update_camera_settings)
        self.controls.pack(side=tk.RIGHT, fill=tk.Y, padx=5)

        # Bottom Bar
        self.bottom_frame = tk.Frame(self.window, pady=20)
        self.bottom_frame.pack(side=tk.BOTTOM, fill=tk.X)

        self.btn_capture = tk.Button(self.bottom_frame, text="CAPTURE", command=self.capture, 
                                     bg="red", fg="white", font=("Arial", 20, "bold"), padx=40, pady=10)
        self.btn_capture.pack()

        self.window.bind("<space>", lambda e: self.capture())

    def set_base_dir(self):
        directory = filedialog.askdirectory()
        if self.storage.set_base_dir(directory):
            self.lbl_session.config(text=f"Session: {self.storage.session_dir}")

    def assemble_pdf(self, small):
        try:
            pdf_path, size = assemble(self.storage.session_dir, small)
        except NoImagesError:
            messagebox.showwarning("No Files", "No JPEG images found in this session folder.")
            return
        except Exception as e:
            messagebox.showerror("Error", f"Could not assemble PDF: {e}")
            return
        messagebox.showinfo("Success", f"PDF assembled ({size / (1024 * 1024):.2f} MB):\n{pdf_path}")
        open_on_desktop(pdf_path)

    def rotate(self):
        self.rotation = (self.rotation + 90) % 360

    def update_camera_settings(self):
        vals = self.controls.get_values()
        self.camera.apply_settings(vals["brightness"], vals["contrast"], 
                                   vals["sharpness"], vals["auto_focus"], vals["focus"])

    def capture(self):
        ret, frame = self.camera.get_frame()
        if ret:
            # Rotate as the preview shows it, then crop
            cropped = frames.capture(frame, self.rotation, self.crop.coords)

            # Save
            path = self.storage.save_image(cropped)
            print(f"Captured: {path}")

            # Visual feedback
            self.canvas.config(bg="white")
            self.window.after(100, lambda: self.canvas.config(bg="black"))

    def update_loop(self):
        ret, frame = self.camera.get_frame()
        if ret:
            # 1. Process for preview (RGB + Rotation), 2. fit to the canvas
            cw, ch = self.canvas.winfo_width(), self.canvas.winfo_height()
            fitted = frames.fit(frames.rotate(frames.to_rgb(frame), self.rotation), cw, ch)

            if fitted is not None:
                preview, info = fitted
                self.preview_info.update(info)

                self.photo = ImageTk.PhotoImage(image=Image.fromarray(preview))
                self.canvas.delete("all")
                self.canvas.create_image(cw//2, ch//2, image=self.photo, anchor=tk.CENTER)

                # 3. Draw Overlay
                handles = self.crop.get_handle_positions(self.preview_info)
                self.canvas.create_rectangle(handles[0][0], handles[0][1], handles[3][0], handles[3][1], 
                                             outline="green", width=2, dash=(5, 5))
                for hx, hy in handles:
                    self.canvas.create_rectangle(hx-5, hy-5, hx+5, hy+5, fill="yellow", outline="black")
                
                # Crosshair
                self.canvas.create_line(cw//2-20, ch//2, cw//2+20, ch//2, fill="red")
                self.canvas.create_line(cw//2, ch//2-20, cw//2, ch//2+20, fill="red")

        self.window.after(10, self.update_loop)

if __name__ == "__main__":
    root = tk.Tk()
    app = CzurFastCapture(root)
    root.mainloop()
