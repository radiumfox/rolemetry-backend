export interface UploadedFile {
  originalname: string;
  buffer: Buffer;
}

export interface ExtractedResumeText {
  fileName: string;
  text: string;
}
