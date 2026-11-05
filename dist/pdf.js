/**
 * CZUR Fast Capture Point — Client-Side PDF Assembler
 */
import { sdk } from "./sdk.js";
/** jsPDF ships a UMD build: as a classic script it sets `window.jspdf`; imported as an ES
 * module it exports nothing. So it is loaded with a <script> tag, once, and read off window. */
const JSPDF_URL = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
let jsPdfLoad = null;
function loadJsPdf() {
    if (!jsPdfLoad) {
        jsPdfLoad = new Promise((resolve, reject) => {
            const ready = () => window.jspdf?.jsPDF;
            if (ready())
                return resolve(ready());
            const tag = document.createElement("script");
            tag.src = JSPDF_URL;
            tag.onload = () => (ready() ? resolve(ready()) : reject(new Error("jsPDF loaded without window.jspdf")));
            tag.onerror = () => reject(new Error(`could not load ${JSPDF_URL}`));
            document.head.appendChild(tag);
        }).catch((err) => {
            jsPdfLoad = null; // let the next click try again
            throw err;
        });
    }
    return jsPdfLoad;
}
export class PdfAssembler {
    /**
     * Assembles session items into a PDF document and triggers download.
     */
    async assemblePdf(items, compress = false) {
        if (items.length === 0) {
            const s = sdk();
            if (!s) {
                alert("No scanned images in session to assemble!");
                return;
            }
            s.showProblem("bad_input", {
                subject: "PDF",
                detail: "the session has no captured page yet",
                fix: ["Capture at least one page (Space or CAPTURE PAGE), then assemble the PDF."]
            });
            return;
        }
        try {
            const jsPDF = await loadJsPdf();
            let pdf = null;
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
                }
                else {
                    pdf.addPage([imgWidth, imgHeight], orientation);
                }
                const compressionQuality = compress ? "JPEG" : "PNG";
                pdf.addImage(img, compressionQuality, 0, 0, imgWidth, imgHeight);
            }
            const filename = `CZUR_Scan_${new Date().toISOString().slice(0, 10)}_${compress ? "compressed" : "full"}.pdf`;
            pdf.save(filename);
        }
        catch (err) {
            console.warn("jsPDF unavailable, downloading each page as an image instead", err);
            const s = sdk();
            if (s) {
                const p = s.explain(err, { subject: "jsPDF" });
                p.fix = ["Your pages were downloaded one by one as images instead; nothing is lost.",
                    "For a single PDF, reconnect this machine to the internet (jsPDF loads from cdnjs) and click ASSEMBLE PDF again."].concat(p.fix);
                s.showProblem(p);
            }
            this.generateCanvasPdfFallback(items, compress);
        }
    }
    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }
    async generateCanvasPdfFallback(items, compress) {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx)
            return;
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
