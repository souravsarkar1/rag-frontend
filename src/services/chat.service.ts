import { axiosClient } from '@/lib/axios';
import type { SendMessageRequest, SendMessageResponse, ConversationsResponse, Conversation, ChatMessage } from '@/types/chat.types';

function mapBackendConversation(conv: {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
}): Conversation {
  return {
    id: conv.id,
    title: conv.title,
    documentId: null,
    createdAt: conv.created_at,
    updatedAt: conv.updated_at,
    messageCount: conv.message_count,
  };
}

function mapBackendMessage(msg: {
  id: string;
  role: string;
  content: string;
  sources: Array<{
    document_id: string;
    document_name: string;
    page_number: number;
    excerpt: string;
  }>;
  created_at: string;
}): ChatMessage {
  return {
    id: msg.id,
    role: msg.role as 'user' | 'assistant',
    content: msg.content,
    citations: msg.sources?.map(s => ({
      documentId: s.document_id,
      documentName: s.document_name,
      pageNumber: s.page_number,
      excerpt: s.excerpt,
    })) || [],
    createdAt: msg.created_at,
  };
}

export const chatService = {
  async sendMessage(data: SendMessageRequest): Promise<SendMessageResponse> {
    const conversationId =
      data.conversationId && data.conversationId !== 'new' ? data.conversationId : undefined;

    const response = await axiosClient.post<{
      conversation_id: string;
      message: {
        id: string;
        role: string;
        content: string;
        sources: Array<{
          document_id: string;
          document_name: string;
          page_number: number;
          excerpt: string;
        }>;
        created_at: string;
      };
    }>('/chat', {
      question: data.message,
      conversation_id: conversationId,
    });

    const trimmed = data.message.trim();
    const fallbackTitle = trimmed.length > 60 ? `${trimmed.slice(0, 57)}...` : trimmed || 'New Conversation';

    return {
      message: mapBackendMessage(response.data.message),
      conversation: mapBackendConversation({
        id: response.data.conversation_id,
        title: fallbackTitle,
        created_at: response.data.message.created_at,
        updated_at: response.data.message.created_at,
        message_count: 1,
      }),
    };
  },

  async getConversations(page = 1, pageSize = 20): Promise<ConversationsResponse> {
    const response = await axiosClient.get<{
      conversations: Array<{
        id: string;
        title: string;
        created_at: string;
        updated_at: string;
        message_count: number;
      }>;
      total: number;
      page: number;
      page_size: number;
      total_pages: number;
    }>(`/chat/conversations?page=${page}&page_size=${pageSize}`);

    return {
      conversations: response.data.conversations.map(mapBackendConversation),
      total: response.data.total,
    };
  },

  async getConversation(id: string): Promise<{ conversation: Conversation; messages: ChatMessage[] }> {
    const response = await axiosClient.get<{
      id: string;
      title: string;
      created_at: string;
      updated_at: string;
      messages: Array<{
        id: string;
        role: string;
        content: string;
        sources: Array<{
          document_id: string;
          document_name: string;
          page_number: number;
          excerpt: string;
        }>;
        created_at: string;
      }>;
    }>(`/chat/conversations/${id}`);
    
    return {
      conversation: mapBackendConversation({
        ...response.data,
        message_count: response.data.messages?.length || 0,
      }),
      messages: response.data.messages.map(mapBackendMessage),
    };
  },

  async deleteConversation(id: string): Promise<void> {
    await axiosClient.delete(`/chat/conversations/${id}`);
  },
};