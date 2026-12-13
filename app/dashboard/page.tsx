'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { FileText, MessageSquare, Upload, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DocumentList } from '@/components/documents/DocumentList';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { fetchDocuments } from '@/store/slices/documentSlice';
import { fetchConversations } from '@/store/slices/chatSlice';
import { formatDate } from '@/lib/utils';

const stats = [
  { name: 'Total Documents', icon: FileText, color: 'text-indigo-600 bg-indigo-100', key: 'total' },
  { name: 'Processed', icon: CheckCircle, color: 'text-green-600 bg-green-100', key: 'processed' },
  { name: 'Processing', icon: Clock, color: 'text-yellow-600 bg-yellow-100', key: 'processing' },
  { name: 'Pending', icon: Clock, color: 'text-blue-600 bg-blue-100', key: 'pending' },
  { name: 'Chat Sessions', icon: MessageSquare, color: 'text-purple-600 bg-purple-100', key: 'chats' },
];

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { documents, total } = useAppSelector((state) => state.documents);
  console.log('DashboardPage render line 26', { documents, total });
  const { totalConversations } = useAppSelector((state) => state.chat);
  const recentDocuments = documents.slice(0, 5);
  const processedCount = documents.filter((d) => d.status === 'processed').length;
  const processingCount = documents.filter((d) => d.status === 'processing').length;
  const pendingCount = documents.filter((d) => d.status === 'pending').length;

  useEffect(() => {
    dispatch(fetchDocuments({}));
    dispatch(fetchConversations({}));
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

  const statValues = {
    total,
    processed: processedCount,
    processing: processingCount,
    pending: pendingCount,
    chats: totalConversations,
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
          <p className="text-gray-500 mt-1">Welcome back! Here&apos;s what&apos;s happening with your documents.</p>
        </div>
        <Link href="/dashboard/documents">
          <Button>
            <Upload className="mr-2 h-4 w-4" />
            Upload Document
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={cn('p-3 rounded-xl', stat.color)}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{statValues[stat.key as keyof typeof statValues]}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Documents</h2>
              <Link href="/dashboard/documents" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                View all
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentDocuments.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="mx-auto h-12 w-12 text-gray-300" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">No documents yet</h3>
                <p className="mt-1 text-gray-500">Upload your first document to get started</p>
                <Link href="/dashboard/documents">
                  <Button className="mt-4" size="sm">Upload Document</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentDocuments.map((doc) => (
                  <Link
                    key={doc.id}
                    href={doc.status === 'processed' ? '/dashboard/chat?new=1' : '/dashboard/documents'}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{doc.name}</p>
                      <p className="text-sm text-gray-500">{formatDate(doc.createdAt)} • {doc.status}</p>
                    </div>
                    <Badge variant={doc.status === 'processed' ? 'success' : doc.status === 'processing' ? 'info' : 'warning'}>
                      {doc.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              <Link href="/dashboard/documents" className="block">
                <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2 text-gray-700">
                  <Upload className="h-7 w-7 text-indigo-600" />
                  <span>Upload Document</span>
                </Button>
              </Link>
              <Link href="/dashboard/chat?new=1" className="block">
                <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2 text-gray-700">
                  <MessageSquare className="h-7 w-7 text-indigo-600" />
                  <span>New Chat</span>
                </Button>
              </Link>
              <Link href="/dashboard/documents" className="block">
                <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2 text-gray-700">
                  <FileText className="h-7 w-7 text-indigo-600" />
                  <span>Browse Documents</span>
                </Button>
              </Link>
              <Link href="/dashboard/settings" className="block">
                <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2 text-gray-700">
                  <TrendingUp className="h-7 w-7 text-indigo-600" />
                  <span>Settings</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { cn } from '@/lib/utils';