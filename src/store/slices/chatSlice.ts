import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { chatService } from '@/services/chat.service';
import type { Conversation, ChatMessage, ConversationsResponse, SendMessageResponse } from '@/types/chat.types';
import type { RootState } from '@/store';

interface ChatState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  totalConversations: number;
  conversationsLoading: boolean;
  conversationsLoaded: boolean;
}

const initialState: ChatState = {
  conversations: [],
  currentConversation: null,
  messages: [],
  loading: false,
  error: null,
  totalConversations: 0,
  conversationsLoading: false,
  conversationsLoaded: false,
};

export const fetchConversations = createAsyncThunk<
  ConversationsResponse,
  { page?: number; pageSize?: number },
  { state: RootState; rejectValue: string }
>(
  'chat/fetchConversations',
  async (params: { page?: number; pageSize?: number } = {}, { rejectWithValue }) => {
    try {
      const response = await chatService.getConversations(params?.page, params?.pageSize);
      return response;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
  {
    condition: (_, { getState }) => {
      const { conversationsLoading, conversationsLoaded } = getState().chat;
      return !conversationsLoading && !conversationsLoaded;
    },
  }
);

export const fetchConversation = createAsyncThunk(
  'chat/fetchConversation',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await chatService.getConversation(id);
      return response;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (data: { message: string; conversationId?: string; documentId?: string }, { rejectWithValue }) => {
    try {
      const response = await chatService.sendMessage(data);
      return response;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const deleteConversation = createAsyncThunk(
  'chat/deleteConversation',
  async (id: string, { rejectWithValue }) => {
    try {
      await chatService.deleteConversation(id);
      return id;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setCurrentConversation: (state, action: PayloadAction<Conversation | null>) => {
      state.currentConversation = action.payload;
    },
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
    },
    setMessages: (state, action: PayloadAction<ChatMessage[]>) => {
      state.messages = action.payload;
    },
    clearMessages: (state) => {
      state.messages = [];
    },
    clearError: (state) => {
      state.error = null;
    },
    addConversation: (state, action: PayloadAction<Conversation>) => {
      state.conversations.unshift(action.payload);
      state.totalConversations += 1;
    },
    removeConversation: (state, action: PayloadAction<string>) => {
      state.conversations = state.conversations.filter((c) => c.id !== action.payload);
      state.totalConversations -= 1;
      if (state.currentConversation?.id === action.payload) {
        state.currentConversation = null;
        state.messages = [];
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConversations.pending, (state) => {
        state.loading = true;
        state.conversationsLoading = true;
        state.error = null;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.loading = false;
        state.conversationsLoading = false;
        state.conversationsLoaded = true;
        state.conversations = action.payload.conversations;
        state.totalConversations = action.payload.total;
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.loading = false;
        state.conversationsLoading = false;
        state.conversationsLoaded = true;
        state.error = action.payload as string || 'Failed to fetch conversations';
      })
      .addCase(fetchConversation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchConversation.fulfilled, (state, action) => {
        state.loading = false;
        state.currentConversation = action.payload.conversation;
        state.messages = action.payload.messages;
      })
      .addCase(fetchConversation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to fetch conversation';
      })
      .addCase(sendMessage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.messages.push(action.payload.message);
        if (!state.currentConversation) {
          state.currentConversation = action.payload.conversation;
          state.conversations.unshift(action.payload.conversation);
          state.totalConversations += 1;
        } else if (state.currentConversation.id !== action.payload.conversation.id) {
          state.currentConversation = action.payload.conversation;
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to send message';
      })
      .addCase(deleteConversation.fulfilled, (state, action) => {
        state.conversations = state.conversations.filter((c) => c.id !== action.payload);
        state.totalConversations -= 1;
        if (state.currentConversation?.id === action.payload) {
          state.currentConversation = null;
          state.messages = [];
        }
      });
  },
});

export const {
  setCurrentConversation,
  addMessage,
  setMessages,
  clearMessages,
  clearError,
  addConversation,
  removeConversation,
} = chatSlice.actions;
export default chatSlice.reducer;