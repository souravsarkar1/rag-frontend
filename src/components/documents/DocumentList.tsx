'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Filter, ChevronDown, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { DocumentCard } from './DocumentCard';
import { FileUpload } from './FileUpload';
import { Spinner } from '@/components/ui/Spinner';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { fetchDocuments, deleteDocument, uploadDocument } from '@/store/slices/documentSlice';
import type { DocumentStatus } from '@/types/document.types';

export function DocumentList() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { documents, loading, error, total } = useAppSelector((state) => state.documents);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'all'>('all');
  const [showUpload, setShowUpload] = useState(false);

  useEffect(() => {
    dispatch(fetchDocuments({}));
  }, [dispatch]);

  useEffect(() => {
    const hasActiveProcessing = documents.some(
      (document) => document.status === 'pending' || document.status === 'processing'
    );
    if (!hasActiveProcessing) return;

    const intervalId = window.setInterval(() => {
      dispatch(fetchDocuments({}));
    }, 2000);

    return () => window.clearInterval(intervalId);
  }, [dispatch, documents]);

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = (id: string) => {
    dispatch(deleteDocument(id));
  };

  const handleReplace = () => {
    dispatch(fetchDocuments({ search, status: statusFilter !== 'all' ? statusFilter : undefined }));
  };

  const handleView = (id: string) => {
    router.push('/dashboard/chat?new=1');
  };

  const handleUploadComplete = () => {
    setShowUpload(false);
    dispatch(fetchDocuments({ search, status: statusFilter !== 'all' ? statusFilter : undefined }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Documents</h1>
          <p className="text-sm text-gray-500 mt-1">{total} document{total !== 1 ? 's' : ''} total</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Button variant="outline" onClick={() => setShowUpload(true)}>
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Upload Document
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Dropdown
          trigger={
            <Button variant="outline" className="gap-2">
              <Filter className="h-4 w-4" />
              <span>Status: {statusFilter === 'all' ? 'All' : statusFilter}</span>
              <ChevronDown className="h-4 w-4" />
            </Button>
          }
          items={[
            { label: 'All', onClick: () => setStatusFilter('all') },
            { label: 'Processed', onClick: () => setStatusFilter('processed') },
            { label: 'Processing', onClick: () => setStatusFilter('processing') },
            { label: 'Pending', onClick: () => setStatusFilter('pending') },
            { label: 'Failed', onClick: () => setStatusFilter('failed') },
          ]}
        />
      </div>

      {showUpload && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Upload Document</h2>
            <button
              type="button"
              onClick={() => setShowUpload(false)}
              className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              aria-label="Close upload panel"
            >
              <X className="h-5 w-5" />
            </button>
          </CardHeader>
          <CardContent>
            <FileUpload
              onUploadComplete={handleUploadComplete}
              multiple={true}
              maxFiles={5}
            />
          </CardContent>
        </Card>
      )}

      {error && (
        <div className="p-4 text-sm text-red-600 bg-red-50 rounded-lg" role="alert">
          {error}
        </div>
      )}

      {loading && filteredDocuments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Spinner />
            <p className="mt-4 text-gray-500">Loading documents...</p>
          </CardContent>
        </Card>
      ) : filteredDocuments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">No documents found</h3>
            <p className="mt-2 text-gray-500">
              {search || statusFilter !== 'all'
                ? 'Try adjusting your search or filter'
                : 'Get started by uploading your first document'}
            </p>
            {!search && statusFilter === 'all' && (
              <Button className="mt-4" onClick={() => setShowUpload(true)}>
                Upload Document
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDocuments.map((document) => (
            <DocumentCard
              key={document.id}
              document={document}
              onDelete={handleDelete}
              onReplace={handleReplace}
              onView={handleView}
            />
          ))}
        </div>
      )}
    </div>
  );
}