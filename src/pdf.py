import os
import cv2
import img2pdf
from datetime import datetime
from tkinter import messagebox
import subprocess

def assemble(session_dir, small=False):
    files = [os.path.join(session_dir, f) for f in os.listdir(session_dir) if f.endswith(".jpg")]
    files.sort()

    if not files:
        messagebox.showwarning("No Files", "No JPEG images found in this session folder.")
        return

    prefix = "small_assembled_" if small else "assembled_"
    pdf_path = os.path.join(session_dir, f"{prefix}{datetime.now().strftime('%H%M%S')}.pdf")
    
    try:
        if small:
            data = _prepare_small_data(files)
        else:
            data = files

        with open(pdf_path, "wb") as f:
            f.write(img2pdf.convert(data))
        
        final_size_mb = os.path.getsize(pdf_path) / (1024 * 1024)
        messagebox.showinfo("Success", f"PDF assembled ({final_size_mb:.2f} MB):\n{pdf_path}")
        subprocess.run(["xdg-open", pdf_path])
    except Exception as e:
        messagebox.showerror("Error", f"Could not assemble PDF: {str(e)}")

# Small-PDF budget: lower JPEG quality first, then shrink the page and start again from
# QUALITY_AFTER_SCALE. MIN_SCALE is the floor: a page that still does not fit there is kept at
# the floor's size rather than shrunk toward nothing.
SMALL_PDF_BYTES = 9.5 * 1024 * 1024
QUALITY_START = 70
QUALITY_FLOOR = 40
QUALITY_STEP = 10
QUALITY_AFTER_SCALE = 60
SCALE_STEP = 0.7
MIN_SCALE = 0.2


def _prepare_small_data(files):
    target_per_page = SMALL_PDF_BYTES / len(files)
    processed_data = []

    for f in files:
        img = cv2.imread(f)
        if img is None:
            continue
        processed_data.append(_fit_page(img, target_per_page))
    return processed_data


def _fit_page(img, target_bytes):
    """Encode one page as JPEG no bigger than target_bytes, or as small as the floors allow."""
    quality = QUALITY_START
    scale = 0.5 if target_bytes < 200000 else 1.0

    while True:
        if scale != 1.0:
            h, w = img.shape[:2]
            size = (max(1, round(w * scale)), max(1, round(h * scale)))
            page = cv2.resize(img, size, interpolation=cv2.INTER_AREA)
        else:
            page = img
        _, buf = cv2.imencode(".jpg", page, [cv2.IMWRITE_JPEG_QUALITY, quality])
        data = buf.tobytes()

        if len(data) <= target_bytes:
            return data
        if quality - QUALITY_STEP >= QUALITY_FLOOR:
            quality -= QUALITY_STEP
        elif scale * SCALE_STEP >= MIN_SCALE:
            scale *= SCALE_STEP
            quality = QUALITY_AFTER_SCALE
        else:
            return data  # both floors reached: best effort, never a zero-size page
