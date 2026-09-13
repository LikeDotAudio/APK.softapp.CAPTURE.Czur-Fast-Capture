/**
 * CZUR Fast Capture Point — Client-Side PDF Assembler
 */
import { SessionItem } from "./types.js";
export declare class PdfAssembler {
    /**
     * Assembles session items into a PDF document and triggers download.
     */
    assemblePdf(items: SessionItem[], compress?: boolean): Promise<void>;
    private loadImage;
    private generateCanvasPdfFallback;
}
