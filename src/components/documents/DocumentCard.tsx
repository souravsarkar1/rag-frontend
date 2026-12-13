'use client';

import { MoreVertical, Trash2, RefreshCw, FileText, MessageSquare } from 'lucide-react';
import { formatFileSize, formatDate, getStatusColor } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { Modal } from '@/components/ui/Modal';
import { useState } from 'react';
import type { Document } from '@/types/document.types';

interface DocumentCardProps {
  document: Document;
  onDelete: (id: string) => void;
  onReplace: (id: string) => void;
  onView: (id: string) => void;
}

export function DocumentCard({ document, onDelete, onReplace, onView }: DocumentCardProps) {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);

  const dropdownItems: DropdownItem[] = [
    { label: 'View', onClick: () => onView(document.id), icon: <FileText className="h-4 w-4" /> },
    { label: 'Replace', onClick: () => setShowReplaceModal(true), icon: <RefreshCw className="h-4 w-4" /> },
    { label: 'Delete', onClick: () => setShowDeleteModal(true), icon: <Trash2 className="h-4 w-4" />, danger: true },
  ];

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <FileText className="h-6 w-6 text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">{document.name}</h3>
                  <div className="mt-1 flex items-center gap-3 text-sm text-gray-500">
                    <span>{formatFileSize(document.fileSize)}</span>
                    <span>•</span>
                    <span>
                      {document.pageCount
                        ? `${document.pageCount} pages`
                        : document.status === 'failed'
                        ? 'Failed'
                        : document.status === 'processed'
                        ? '0 pages'
                        : document.status === 'pending'
                        ? 'Queued...'
                        : 'Processing...'}
                    </span>
                    <span>•</span>
                    <span>{formatDate(document.createdAt)}</span>
                  </div>
                </div>
                <Dropdown
                  trigger={
                    <button className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                      <MoreVertical className="h-5 w-5" />
                    </button>
                  }
                  items={dropdownItems}
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <Badge variant={document.status === 'processed' ? 'success' : document.status === 'processing' ? 'info' : document.status === 'pending' ? 'warning' : 'danger'}>
                  {document.status.charAt(0).toUpperCase() + document.status.slice(1)}
                </Badge>
                {document.status === 'processed' && (
                  <Button size="sm" variant="outline" onClick={() => onView(document.id)} className="gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5" />
                    Ask Question
                  </Button>
                )}
              </div>
              {document.status === 'failed' && document.processingError && (
                <p className="mt-2 text-xs text-red-600 line-clamp-2" title={document.processingError}>
                  {document.processingError}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Document"
        description="This action cannot be undone."
      >
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => { onDelete(document.id); setShowDeleteModal(false); }}>
            Delete
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={showReplaceModal}
        onClose={() => setShowReplaceModal(false)}
        title="Replace Document"
        description="Upload a new version of this document. The previous version will be replaced."
      >
        <FileUpload
          replaceDocumentId={document.id}
          onUploadComplete={() => {
            setShowReplaceModal(false);
            onReplace(document.id);
          }}
          multiple={false}
          maxFiles={1}
        />
        <div className="mt-4 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowReplaceModal(false)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </>
  );
}

import { FileUpload } from './FileUpload';