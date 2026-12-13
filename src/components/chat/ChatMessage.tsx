'use client';

import { formatDateTime } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import { ChevronDown, ChevronUp, FileText, Copy } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { ChatMessage, Citation } from '@/types/chat.types';

interface ChatMessageProps {
  message: ChatMessage;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const [showCitations, setShowCitations] = useState(false);
  const [copiedCitation, setCopiedCitation] = useState<string | null>(null);

  const copyToClipboard = (text: string, citationId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCitation(citationId);
    setTimeout(() => setCopiedCitation(null), 2000);
  };

  return (
    <div className={cn('flex gap-3', message.role === 'assistant' ? '' : 'flex-row-reverse')}>
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-medium',
          message.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'
        )}
      >
        {message.role === 'user' ? 'You' : 'AI'}
      </div>
      <div className={cn('flex-1 min-w-0 flex flex-col', message.role === 'user' ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed text-left',
            message.role === 'user'
              ? 'bg-indigo-600 text-white rounded-tr-sm'
              : 'bg-white border border-gray-200 text-gray-900 rounded-tl-sm shadow-xs'
          )}
        >
          <ReactMarkdown
            components={{
              h1: ({ children }) => <h1 className="text-base font-bold mt-3 mb-1.5 first:mt-0">{children}</h1>,
              h2: ({ children }) => <h2 className="text-sm font-bold mt-2.5 mb-1 first:mt-0">{children}</h2>,
              h3: ({ children }) => <h3 className="text-sm font-semibold mt-2 mb-1 first:mt-0">{children}</h3>,
              p: ({ children }) => <p className="whitespace-pre-wrap mb-2 last:mb-0">{children}</p>,
              code: ({ children }) => (
                <code
                  className={cn(
                    'px-1.5 py-0.5 rounded text-xs font-mono',
                    message.role === 'user' ? 'bg-indigo-700 text-white' : 'bg-gray-100 text-gray-900'
                  )}
                >
                  {children}
                </code>
              ),
              pre: ({ children }) => (
                <pre className="bg-gray-900 text-gray-100 p-3 rounded-lg overflow-x-auto my-2 text-xs">
                  {children}
                </pre>
              ),
              strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
              em: ({ children }) => <em className="italic">{children}</em>,
              ul: ({ children }) => <ul className="list-disc pl-5 space-y-1 my-1.5">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1 my-1.5">{children}</ol>,
              li: ({ children }) => <li className="leading-relaxed">{children}</li>,
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-indigo-400 pl-3 italic text-gray-600 my-2">
                  {children}
                </blockquote>
              ),
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>
        <div className={cn('mt-1 flex items-center gap-2 text-xs text-gray-400', message.role === 'user' ? 'justify-end' : '')}>
          <span>{formatDateTime(message.createdAt)}</span>
        </div>
        {message.role === 'assistant' && message.citations && message.citations.length > 0 && (
          <div className="mt-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCitations(!showCitations)}
              className="gap-1 text-gray-500 hover:text-gray-700"
            >
              <FileText className="h-3.5 w-3.5" />
              Sources ({message.citations.length})
              {showCitations ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </Button>
            {showCitations && (
              <div className="mt-2 space-y-2" role="region" aria-label="Source citations">
                {message.citations.map((citation, index) => (
                    <CitationCard
                      key={index}
                      citation={citation}
                      index={index}
                      onCopy={copyToClipboard}
                      copied={copiedCitation === String(index)}
                    />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function CitationCard({
  citation,
  index,
  onCopy,
  copied,
}: {
  citation: Citation;
  index: number;
  onCopy: (text: string, id: string) => void;
  copied: boolean;
}) {
  return (
    <Card className="border-indigo-200 bg-indigo-50">
      <CardContent className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-indigo-900">{citation.documentName}</span>
              <Badge variant="info" size="sm">
                Page {citation.pageNumber}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-indigo-800 bg-white p-2 rounded border border-indigo-100">
              {citation.excerpt}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onCopy(citation.excerpt, `${index}`)}
            aria-label={copied ? 'Copied' : 'Copy excerpt'}
          >
            {copied ? (
              <span className="text-xs text-green-600">Copied!</span>
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}