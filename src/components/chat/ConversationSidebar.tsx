'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Plus, Trash2, MessageSquare, Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { formatDateTime } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { fetchConversations, deleteConversation, setCurrentConversation, clearMessages } from '@/store/slices/chatSlice';
import { cn } from '@/lib/utils';

export function ConversationSidebar() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { conversations, loading, totalConversations } = useAppSelector((state) => state.chat);

  useEffect(() => {
    dispatch(fetchConversations({}));
  }, [dispatch]);

  const handleNewChat = () => {
    dispatch(setCurrentConversation(null));
    dispatch(clearMessages());
    router.push('/dashboard/chat?new=1');
  };

  const handleDelete = (id: string) => {
    dispatch(deleteConversation(id));
  };

  const handleSelect = (conversationId: string) => {
    router.push(`/dashboard/chat/${conversationId}`);
  };

  return (
    <div className="w-64 md:w-72 flex-shrink-0 flex flex-col h-full border-r border-gray-200 bg-white">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Conversations</h2>
          <Button variant="ghost" size="sm" onClick={handleNewChat} className="gap-1 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New Chat</span>
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {loading && conversations.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="h-6 w-6 text-indigo-600 animate-spin" />
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-4 text-sm font-medium text-gray-900">No conversations yet</h3>
            <p className="mt-1 text-sm text-gray-500">Start a new chat to begin</p>
            <Button className="mt-4" onClick={handleNewChat}>
              New Chat
            </Button>
          </div>
        ) : (
          <ul className="space-y-1" role="list">
            {conversations.map((conversation) => {
              const isActive = pathname === `/dashboard/chat/${conversation.id}`;

              return (
                <li key={conversation.id} className="group flex items-center gap-1">
                  <Link
                    href={`/dashboard/chat/${conversation.id}`}
                    onClick={() => handleSelect(conversation.id)}
                    className={cn(
                      'flex-1 min-w-0 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <MessageSquare className="h-4 w-4 flex-shrink-0 text-gray-400" />
                    <div className="flex-1 min-w-0 text-left">
                      <p className="font-medium truncate">{conversation.title || 'Untitled Chat'}</p>
                      <p className="text-xs text-gray-400 truncate">{formatDateTime(conversation.updatedAt)}</p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(conversation.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                    aria-label={`Delete conversation ${conversation.title || 'Untitled Chat'}`}
                    title="Delete conversation"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className="p-3 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">{totalConversations} conversation{totalConversations !== 1 ? 's' : ''}</p>
      </div>
    </div>
  );
}