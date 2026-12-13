'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Send, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { addMessage, sendMessage } from '@/store/slices/chatSlice';

export function ChatInput({ conversationId, documentId }: { conversationId?: string; documentId?: string }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.chat);
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || loading) return;

    dispatch(
      addMessage({
        id: `temp-${Date.now()}`,
        role: 'user',
        content: trimmed,
        citations: [],
        createdAt: new Date().toISOString(),
      })
    );
    setMessage('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }

    try {
      const result = await dispatch(sendMessage({ message: trimmed, conversationId, documentId })).unwrap();
      if (!conversationId && result.conversation?.id) {
        router.replace(`/dashboard/chat/${result.conversation.id}`);
      }
    } catch {
      // Error state handled by chatSlice
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full border-t border-gray-200 bg-white px-4 py-3">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-end gap-2">
          <div className="flex-1 flex items-end gap-1.5 border border-gray-300 rounded-xl bg-white pl-3.5 pr-1.5 py-1.5 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your documents..."
              className="flex-1 py-1 text-sm leading-6 text-gray-900 placeholder:text-gray-400 resize-none focus:outline-none bg-transparent max-h-[180px]"
              disabled={loading}
              rows={1}
            />
            <button
              type="button"
              onClick={() => router.push('/dashboard/documents')}
              className="h-8 w-8 flex-shrink-0 inline-flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              aria-label="Upload or manage documents"
              title="Upload or manage documents"
            >
              <Paperclip className="h-4 w-4" />
            </button>
          </div>
          <Button
            type="submit"
            size="icon"
            className="rounded-xl flex-shrink-0"
            disabled={!message.trim() || loading}
            aria-label="Send message"
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
        <p className="mt-1.5 text-xs text-gray-500 text-center">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </form>
  );
}