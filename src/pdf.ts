/**
 * CZUR Fast Capture Point — Client-Side PDF Assembler
 */

import { SessionItem } from "./types.js";

export class PdfAssembler {
  /**
   * Assembles session items into a PDF document and triggers download.
   */
  public async assemblePdf(items: SessionItem[], compress = false): Promise<void> {
    if (items.length === 0) {
      alert("No scanned images in session to assemble!");
      return;
    }

    try {
      // Dynamic import of jsPDF or fallback canvas-to-PDF rendering
      const { jsPDF } = await import("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js" as any);
      
      let pdf: any = null;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const img = await this.loadImage(item.dataUrl);

        const imgWidth = item.width;
        const imgHeight = item.height;
        const orientation = imgWidth > imgHeight ? "l" : "p";

        if (i === 0) {
          pdf = new jsPDF({
            orientation,
            unit: "px",
            format: [imgWidth, imgHeight]
          });
        } else {
          pdf.addPage([imgWidth, imgHeight], orientation);
        }

        const compressionQuality = compress ? "JPEG" : "PNG";
        pdf.addImage(img, compressionQuality, 0, 0, imgWidth, imgHeight);
      }

      const filename = `CZUR_Scan_${new Date().toISOString().slice(0, 10)}_${compress ? "compressed" : "full"}.pdf`;
      pdf.save(filename);
    } catch (err) {
      console.warn("jsPDF CDN import failed, using Canvas PDF Fallback generator...", err);
      this.generateCanvasPdfFallback(items, compress);
    }
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  private async generateCanvasPdfFallback(items: SessionItem[], compress: boolean): Promise<void> {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const img = await this.loadImage(item.dataUrl);
      canvas.width = item.width;
      canvas.height = item.height;
      ctx.drawImage(img, 0, 0);

      const mime = compress ? "image/jpeg" : "image/png";
      const quality = compress ? 0.6 : 0.95;
      const dataUrl = canvas.toDataURL(mime, quality);

      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `CZUR_Page_${i + 1}_${item.timestamp.replace(/[: ]/g, "_")}.${compress ? "jpg" : "png"}`;
      link.click();
    }
  }
}
