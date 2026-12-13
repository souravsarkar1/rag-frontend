'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChatView } from '@/components/chat/ChatView';
import { useAppSelector } from '@/hooks/redux';
import { Loader2 } from 'lucide-react';

function ChatPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { conversations, loading } = useAppSelector((state) => state.chat);
  const isNewChat = searchParams.get('new') === '1';

  useEffect(() => {
    if (!isNewChat && !loading && conversations.length > 0) {
      router.push(`/dashboard/chat/${conversations[0].id}`);
    }
  }, [conversations, isNewChat, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return <ChatView />;
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 text-indigo-600 animate-spin" /></div>}>
      <ChatPageContent />
    </Suspense>
  );
}