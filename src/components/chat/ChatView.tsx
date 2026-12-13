'use client';

import { useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MessageSquare, Loader2 } from 'lucide-react';
import { ConversationSidebar } from './ConversationSidebar';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { useAppSelector, useAppDispatch } from '@/hooks/redux';
import {
  addMessage,
  clearMessages,
  fetchConversation,
  sendMessage,
  setCurrentConversation,
} from '@/store/slices/chatSlice';

const QUICK_PROMPTS = [
  'Summarize my uploaded documents',
  'What are the key highlights and skills?',
  'Fetch all important details from the PDF',
];

export function ChatView({ conversationId: propConversationId }: { conversationId?: string }) {
  const router = useRouter();
  const params = useParams();
  const dispatch = useAppDispatch();
  const { currentConversation, messages, loading, error } = useAppSelector((state) => state.chat);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const tempSeqRef = useRef(0);

  const rawConversationId = propConversationId || params.id?.toString();
  const conversationId = rawConversationId && rawConversationId !== 'new' ? rawConversationId : undefined;

  useEffect(() => {
    if (conversationId) {
      dispatch(fetchConversation(conversationId));
    } else {
      dispatch(setCurrentConversation(null));
      dispatch(clearMessages());
    }
  }, [conversationId, dispatch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, loading]);

  const handleQuickPrompt = async (promptText: string) => {
    if (loading) return;
    tempSeqRef.current += 1;
    dispatch(
      addMessage({
        id: `temp-${tempSeqRef.current}`,
        role: 'user',
        content: promptText,
        citations: [],
        createdAt: '',
      })
    );
    try {
      const result = await dispatch(sendMessage({ message: promptText, conversationId })).unwrap();
      if (!conversationId && result.conversation?.id) {
        router.replace(`/dashboard/chat/${result.conversation.id}`);
      }
    } catch {
      // Error state handled by chatSlice
    }
  };

  const isLoadingConversation = loading && conversationId && !currentConversation && messages.length === 0;

  if (isLoadingConversation) {
    return (
      <div className="flex h-[calc(100vh-4rem)] bg-white overflow-hidden">
        <ConversationSidebar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-50 overflow-hidden">
      <ConversationSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {error && (
            <div className="max-w-3xl mx-auto p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg" role="alert">
              {error}
            </div>
          )}
          {conversationId && !currentConversation && messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Loader2 className="h-12 w-12 text-indigo-600 animate-spin mb-4" />
              <p className="text-gray-500">Loading conversation...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
                <MessageSquare className="h-6 w-6 text-indigo-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {conversationId ? 'No messages yet' : 'Ask a Question About Your Documents'}
              </h2>
              <p className="text-sm text-gray-500 max-w-md mx-auto mb-6">
                Type your question below to search your processed PDF documents and get answers with citations.
              </p>
              {!conversationId && (
                <div className="flex flex-wrap justify-center gap-2 max-w-xl">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleQuickPrompt(prompt)}
                      disabled={loading}
                      className="px-3.5 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-full hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors shadow-xs"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.map((message, index) => (
                <ChatMessage key={`${message.id}-${index}`} message={message} />
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-sm text-gray-500 pl-11">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                  <span>Thinking...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
        <ChatInput conversationId={conversationId} />
      </div>
    </div>
  );
}