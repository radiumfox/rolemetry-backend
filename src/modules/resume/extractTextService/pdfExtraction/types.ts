export interface PdfExtractionJob {
    buffer: Uint8Array;
}

export interface PdfExtractionSuccess {
    status: 'success';
    text: string;
}

export interface PdfExtractionFailure {
    status: 'failure';
    code: string;
    message: string;
}

export type PdfExtractionResult = PdfExtractionSuccess | PdfExtractionFailure;