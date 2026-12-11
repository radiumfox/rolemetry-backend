export interface MappedError {
  status: number;
  code: string;
  message: string;
}

export interface HttpStatusError {
  status: number;
  message: string;
}