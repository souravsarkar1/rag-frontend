import { axiosClient } from '@/lib/axios';
import type { AxiosProgressEvent } from 'axios';
import type { Document, UploadDocumentResponse, DocumentsResponse, DocumentFilters, ReplaceDocumentRequest } from '@/types/document.types';

function mapBackendDocument(doc: {
  id: string;
  original_filename: string;
  file_size: number;
  mime_type: string;
  total_pages: number;
  status: string;
  processing_error?: string | null;
  version_number: number;
  is_active_version: boolean;
  created_at: string;
  updated_at: string;
}): Document {
  return {
    id: doc.id,
    name: doc.original_filename,
    fileSize: doc.file_size,
    pageCount: doc.total_pages || null,
    status: doc.status as Document['status'],
    processingError: doc.processing_error ?? null,
    createdAt: doc.created_at,
    updatedAt: doc.updated_at,
  };
}

interface BackendDocument {
  id: string;
  original_filename: string;
  file_size: number;
  mime_type: string;
  total_pages: number;
  status: string;
  processing_error?: string | null;
  version_number: number;
  is_active_version: boolean;
  created_at: string;
  updated_at: string;
}

export const documentService = {
  async upload(file: File, onProgress?: (progress: number) => void): Promise<UploadDocumentResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axiosClient.post<BackendDocument>('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent: AxiosProgressEvent) => {
        if (progressEvent.total && onProgress) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    return {
      document: mapBackendDocument(response.data),
      message: 'Document uploaded successfully',
    };
  },

  async getAll(filters?: DocumentFilters): Promise<DocumentsResponse> {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.pageSize) params.append('page_size', filters.pageSize.toString());

    const response = await axiosClient.get<{
      documents: BackendDocument[];
      total: number;
      page: number;
      page_size: number;
      total_pages: number;
    }>(`/documents?${params.toString()}`);

    return {
      documents: response.data.documents.map(mapBackendDocument),
      total: response.data.total,
    };
  },

  async getById(id: string): Promise<Document> {
    const response = await axiosClient.get<BackendDocument>(`/documents/${id}`);

    return mapBackendDocument(response.data);
  },

  async delete(id: string): Promise<void> {
    await axiosClient.delete(`/documents/${id}`);
  },

  async replace(id: string, file: File, onProgress?: (progress: number) => void): Promise<UploadDocumentResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axiosClient.post<{
      new_document_id: string;
      message: string;
    }>(`/documents/${id}/replace`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent: AxiosProgressEvent) => {
        if (progressEvent.total && onProgress) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    return {
      document: {
        id: response.data.new_document_id,
        name: file.name,
        fileSize: file.size,
        pageCount: null,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      message: response.data.message,
    };
  },
};