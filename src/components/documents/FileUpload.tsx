'use client';

import { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatFileSize } from '@/lib/utils';
import { toast } from 'sonner';
import { documentService } from '@/services/document.service';

interface UploadedFile {
  file: File;
  id: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  documentId?: string;
}

interface FileUploadProps {
  onUploadComplete?: (documentId: string) => void;
  replaceDocumentId?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  acceptedTypes?: string[];
}

export function FileUpload({
  onUploadComplete,
  replaceDocumentId,
  multiple = false,
  maxFiles = 5,
  maxSize = 25 * 1024 * 1024,
  acceptedTypes = ['application/pdf'],
}: FileUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const validateFile = useCallback((file: File): string | null => {
    const isPdfMime = acceptedTypes.includes(file.type);
    const isPdfName = file.name.toLowerCase().endsWith('.pdf');
    if (!isPdfMime && !(file.type === '' && isPdfName)) {
      return 'Only PDF files are allowed';
    }
    if (file.size > maxSize) {
      return `File size must be less than ${formatFileSize(maxSize)}`;
    }
    return null;
  }, [acceptedTypes, maxSize]);

  const handleFiles = useCallback(
    (newFiles: File[]) => {
      const validFiles: UploadedFile[] = [];
      for (const file of newFiles) {
        const error = validateFile(file);
        if (error) {
          toast.error(error);
          continue;
        }
        if (files.length + validFiles.length >= maxFiles) {
          toast.error(`Maximum ${maxFiles} files allowed`);
          break;
        }
        validFiles.push({
          file,
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          progress: 0,
          status: 'pending',
        });
      }
      if (validFiles.length > 0) {
        setFiles((prev) => [...prev, ...validFiles]);
      }
    },
    [files.length, maxFiles, validateFile]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      handleFiles(acceptedFiles);
      setIsDragging(false);
    },
    [handleFiles]
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple,
    maxFiles,
    validator: (file) => {
      const error = validateFile(file);
      if (error) return { code: 'invalid-type', message: error };
      return null;
    },
  });

  const uploadFile = async (uploadedFile: UploadedFile) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === uploadedFile.id ? { ...f, status: 'uploading' as const } : f))
    );

    try {
      const onProgress = (progress: number) => {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === uploadedFile.id ? { ...f, progress } : f
          )
        );
      };
      const response = replaceDocumentId
        ? await documentService.replace(replaceDocumentId, uploadedFile.file, onProgress)
        : await documentService.upload(uploadedFile.file, onProgress);

      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadedFile.id
            ? { ...f, progress: 100, status: 'success' as const, documentId: response.document.id }
            : f
        )
      );
      toast.success(`${uploadedFile.file.name} uploaded successfully`);
      if (onUploadComplete && response.document.id) {
        onUploadComplete(response.document.id);
      }
    } catch (error) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadedFile.id
            ? { ...f, status: 'error' as const, error: (error as Error).message }
            : f
        )
      );
      toast.error(`Failed to upload ${uploadedFile.file.name}: ${(error as Error).message}`);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const retryUpload = (uploadedFile: UploadedFile) => {
    uploadFile(uploadedFile);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    open();
  };

  const pendingFiles = files.filter((f) => f.status === 'pending' || f.status === 'error');
  const uploadingFiles = files.filter((f) => f.status === 'uploading');
  const completedFiles = files.filter((f) => f.status === 'success');

  if (files.length === 0) {
    return (
      <div
        {...getRootProps()}
        className={cn(
          'relative border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer',
          isDragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400'
        )}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-4 text-lg font-medium text-gray-900">Drop PDF files here</h3>
        <p className="mt-2 text-sm text-gray-500">
          or <button type="button" onClick={handleClick} className="text-indigo-600 hover:text-indigo-500 font-medium">
            browse
          </button>
        </p>
        <p className="mt-4 text-xs text-gray-400">
          PDF only, up to {formatFileSize(maxSize)} per file
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-900">
          {files.length} file{files.length !== 1 ? 's' : ''} selected
        </h3>
        {pendingFiles.length > 0 && (
          <Button onClick={() => pendingFiles.forEach(uploadFile)} disabled={uploadingFiles.length > 0} size="sm">
            Upload All
          </Button>
        )}
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {files.map((uploadedFile) => (
          <div key={uploadedFile.id} className="flex items-center gap-4 p-3 bg-white border border-gray-200 rounded-lg">
            <FileText className="h-10 w-10 text-gray-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{uploadedFile.file.name}</p>
              <p className="text-xs text-gray-500">{formatFileSize(uploadedFile.file.size)}</p>
              {uploadedFile.status === 'uploading' && (
                <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${uploadedFile.progress}%` }}
                  />
                </div>
              )}
              {uploadedFile.status === 'error' && (
                <p className="mt-1 text-xs text-red-600">{uploadedFile.error}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {uploadedFile.status === 'pending' && (
                <Button size="sm" variant="primary" onClick={() => uploadFile(uploadedFile)}>
                  Upload
                </Button>
              )}
              {uploadedFile.status === 'uploading' && (
                <Loader2 className="h-5 w-5 text-indigo-600 animate-spin" />
              )}
              {uploadedFile.status === 'success' && (
                <CheckCircle className="h-5 w-5 text-green-500" />
              )}
              {uploadedFile.status === 'error' && (
                <Button variant="ghost" size="sm" onClick={() => retryUpload(uploadedFile)}>
                  <AlertCircle className="h-4 w-4 text-red-500" />
                </Button>
              )}
              <button
                onClick={() => removeFile(uploadedFile.id)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}