export type DocumentStatus = 'pending' | 'processing' | 'processed' | 'failed';

export interface Document {
  id: string;
  name: string;
  fileSize: number;
  pageCount: number | null;
  status: DocumentStatus;
  processingError?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UploadDocumentResponse {
  document: Document;
  message: string;
}

export interface DocumentsResponse {
  documents: Document[];
  total: number;
}

export interface ReplaceDocumentRequest {
  file: File;
}

export interface DocumentFilters {
  search?: string;
  status?: DocumentStatus;
  page?: number;
  pageSize?: number;
}