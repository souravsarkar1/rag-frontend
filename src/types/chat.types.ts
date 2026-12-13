export interface Citation {
  documentId: string;
  documentName: string;
  pageNumber: number;
  excerpt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  documentId: string | null;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

export interface SendMessageRequest {
  message: string;
  conversationId?: string;
  documentId?: string;
}

export interface SendMessageResponse {
  message: ChatMessage;
  conversation: Conversation;
}

export interface ConversationsResponse {
  conversations: Conversation[];
  total: number;
}

export interface ChatState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
}